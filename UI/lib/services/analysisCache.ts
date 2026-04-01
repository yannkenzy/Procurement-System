/**
 * Analysis Cache Service
 * File-based caching for Claude AI tender analysis results
 */

import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

// Types
export interface ClassificationResult {
  isITRelated: boolean;
  confidence: number;
  category: string | null;
  subcategory: string | null;
  reasoning: string;
  keywords: string[];
}

export interface ComplianceViolation {
  frameworkId: string;
  frameworkName: string;
  requirement: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  explanation: string;
  recommendation: string;
}

export interface ComplianceResult {
  overallScore: number;
  status: 'compliant' | 'non-compliant' | 'partial' | 'not-applicable';
  applicableFrameworks: string[];
  violations: ComplianceViolation[];
  compliantItems: Array<{
    frameworkId: string;
    requirement: string;
  }>;
  summary: string;
}

export interface CachedAnalysis {
  ocid: string;
  analyzedAt: string;
  classification: ClassificationResult;
  compliance: ComplianceResult;
  tenderHash: string;
}

export interface CacheIndex {
  lastUpdated: string;
  totalAnalyzed: number;
  entries: Record<string, {
    analyzedAt: string;
    isITRelated: boolean;
    complianceStatus: string;
  }>;
}

// Cache directory path
const CACHE_DIR = path.join(process.cwd(), 'data', 'analysis-cache');
const INDEX_FILE = path.join(CACHE_DIR, 'index.json');

/**
 * Ensure cache directory exists
 */
async function ensureCacheDir(): Promise<void> {
  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
  } catch (error) {
    // Directory might already exist
  }
}

/**
 * Generate a hash for tender content to detect changes
 */
export function generateTenderHash(tender: {
  title?: string;
  description?: string;
  items?: string[];
}): string {
  const content = JSON.stringify({
    title: tender.title || '',
    description: tender.description || '',
    items: tender.items || [],
  });
  return crypto.createHash('md5').update(content).digest('hex');
}

/**
 * Sanitize OCID for use as filename
 */
function sanitizeOcid(ocid: string): string {
  return ocid.replace(/[/\\:*?"<>|]/g, '_');
}

/**
 * Get the file path for a cached analysis
 */
function getCacheFilePath(ocid: string): string {
  return path.join(CACHE_DIR, `${sanitizeOcid(ocid)}.json`);
}

/**
 * Read the cache index
 */
async function readIndex(): Promise<CacheIndex> {
  try {
    const data = await fs.readFile(INDEX_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return {
      lastUpdated: new Date().toISOString(),
      totalAnalyzed: 0,
      entries: {},
    };
  }
}

/**
 * Write the cache index
 */
async function writeIndex(index: CacheIndex): Promise<void> {
  await ensureCacheDir();
  await fs.writeFile(INDEX_FILE, JSON.stringify(index, null, 2));
}

/**
 * Get cached analysis for a tender by OCID
 */
export async function getCachedAnalysis(ocid: string): Promise<CachedAnalysis | null> {
  try {
    const filePath = getCacheFilePath(ocid);
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch {
    return null;
  }
}

/**
 * Get cached analyses for multiple OCIDs
 */
export async function getCachedAnalyses(ocids: string[]): Promise<Map<string, CachedAnalysis>> {
  const results = new Map<string, CachedAnalysis>();

  await Promise.all(
    ocids.map(async (ocid) => {
      const analysis = await getCachedAnalysis(ocid);
      if (analysis) {
        results.set(ocid, analysis);
      }
    })
  );

  return results;
}

/**
 * Store analysis result in cache
 */
export async function setCachedAnalysis(
  ocid: string,
  analysis: Omit<CachedAnalysis, 'ocid' | 'analyzedAt'>
): Promise<void> {
  await ensureCacheDir();

  const cachedAnalysis: CachedAnalysis = {
    ocid,
    analyzedAt: new Date().toISOString(),
    ...analysis,
  };

  // Write individual file
  const filePath = getCacheFilePath(ocid);
  await fs.writeFile(filePath, JSON.stringify(cachedAnalysis, null, 2));

  // Update index
  const index = await readIndex();
  index.entries[ocid] = {
    analyzedAt: cachedAnalysis.analyzedAt,
    isITRelated: cachedAnalysis.classification.isITRelated,
    complianceStatus: cachedAnalysis.compliance.status,
  };
  index.totalAnalyzed = Object.keys(index.entries).length;
  index.lastUpdated = new Date().toISOString();
  await writeIndex(index);
}

/**
 * Get list of OCIDs that haven't been analyzed yet
 */
export async function getUnanalyzedOcids(allOcids: string[]): Promise<string[]> {
  const index = await readIndex();
  return allOcids.filter((ocid) => !index.entries[ocid]);
}

/**
 * Check if analysis is stale (tender content has changed)
 */
export async function isAnalysisStale(
  ocid: string,
  currentHash: string
): Promise<boolean> {
  const cached = await getCachedAnalysis(ocid);
  if (!cached) return true;
  return cached.tenderHash !== currentHash;
}

/**
 * Invalidate cached analysis for a tender
 */
export async function invalidateCache(ocid: string): Promise<void> {
  try {
    const filePath = getCacheFilePath(ocid);
    await fs.unlink(filePath);

    // Update index
    const index = await readIndex();
    delete index.entries[ocid];
    index.totalAnalyzed = Object.keys(index.entries).length;
    index.lastUpdated = new Date().toISOString();
    await writeIndex(index);
  } catch {
    // File might not exist
  }
}

/**
 * Clear all cached analyses
 */
export async function clearCache(): Promise<void> {
  try {
    const files = await fs.readdir(CACHE_DIR);
    await Promise.all(
      files.map((file) => fs.unlink(path.join(CACHE_DIR, file)))
    );
  } catch {
    // Directory might not exist
  }
}

/**
 * Get cache statistics
 */
export async function getCacheStats(): Promise<{
  totalAnalyzed: number;
  itRelatedCount: number;
  nonItCount: number;
  compliantCount: number;
  nonCompliantCount: number;
  lastUpdated: string;
}> {
  const index = await readIndex();

  let itRelatedCount = 0;
  let compliantCount = 0;

  for (const entry of Object.values(index.entries)) {
    if (entry.isITRelated) itRelatedCount++;
    if (entry.complianceStatus === 'compliant') compliantCount++;
  }

  return {
    totalAnalyzed: index.totalAnalyzed,
    itRelatedCount,
    nonItCount: index.totalAnalyzed - itRelatedCount,
    compliantCount,
    nonCompliantCount: index.totalAnalyzed - compliantCount,
    lastUpdated: index.lastUpdated,
  };
}

/**
 * Get all IT-related tender OCIDs from cache
 */
export async function getITRelatedOcids(): Promise<string[]> {
  const index = await readIndex();
  return Object.entries(index.entries)
    .filter(([_, entry]) => entry.isITRelated)
    .map(([ocid]) => ocid);
}

export default {
  getCachedAnalysis,
  getCachedAnalyses,
  setCachedAnalysis,
  getUnanalyzedOcids,
  isAnalysisStale,
  invalidateCache,
  clearCache,
  getCacheStats,
  getITRelatedOcids,
  generateTenderHash,
};
