/**
 * Script to process tenders with Claude AI
 * Run: npx tsx scripts/process-tenders.ts
 */

import Anthropic from '@anthropic-ai/sdk';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as crypto from 'crypto';

// Configuration
const OCDS_API_URL = 'https://ocds.umucyo.gov.rw/opendata/api/v1';
const CLAUDE_API_KEY = process.env.CLAUDE_API_KEY || '';
const MODEL = 'claude-3-5-haiku-20241022';
const CACHE_DIR = path.join(process.cwd(), 'data', 'analysis-cache');
const BATCH_SIZE = 10;
const DELAY_BETWEEN_REQUESTS = 500; // ms

// Initialize Anthropic
const anthropic = new Anthropic({ apiKey: CLAUDE_API_KEY });

// IT Categories
const IT_CATEGORIES = [
  'Computers & Laptops', 'Servers & Data Centers', 'Network Equipment',
  'Software & Licenses', 'Cloud Services', 'Cybersecurity',
  'IT Services & Consulting', 'CCTV & Surveillance', 'UPS & Power Systems',
  'Storage Solutions', 'Printers & Peripherals', 'Internet & Connectivity',
];

// RISA Frameworks (simplified for classification)
const FRAMEWORK_KEYWORDS: Record<string, string[]> = {
  'fw-001': ['laptop', 'computer', 'desktop', 'pc', 'workstation'],
  'fw-002': ['server', 'rack', 'blade', 'data center'],
  'fw-003': ['ups', 'power supply', 'battery', 'backup power'],
  'fw-004': ['router', 'switch', 'firewall', 'wifi', 'network'],
  'fw-005': ['storage', 'san', 'nas', 'backup', 'disk'],
  'fw-006': ['printer', 'scanner', 'copier'],
  'fw-007': ['cloud', 'saas', 'paas', 'iaas', 'hosting'],
  'fw-008': ['security', 'antivirus', 'firewall', 'cyber'],
  'fw-009': ['software', 'license', 'application', 'erp'],
  'fw-010': ['cctv', 'camera', 'surveillance', 'video'],
};

interface TenderRelease {
  ocid: string;
  date: string;
  tender?: {
    title?: string;
    description?: string;
    procuringEntity?: { name?: string };
    value?: { amount?: number; currency?: string };
    mainProcurementCategory?: string;
  };
  buyer?: { name?: string };
}

interface ClassificationResult {
  isITRelated: boolean;
  confidence: number;
  category: string | null;
  subcategory: string | null;
  reasoning: string;
  keywords: string[];
}

interface ComplianceResult {
  overallScore: number;
  status: 'compliant' | 'non-compliant' | 'partial' | 'not-applicable';
  applicableFrameworks: string[];
  violations: any[];
  compliantItems: any[];
  summary: string;
}

// Helper functions
function generateHash(content: string): string {
  return crypto.createHash('md5').update(content).digest('hex');
}

function sanitizeOcid(ocid: string): string {
  return ocid.replace(/[/\\:*?"<>|]/g, '_');
}

async function ensureCacheDir(): Promise<void> {
  await fs.mkdir(CACHE_DIR, { recursive: true });
}

async function getCachedAnalysis(ocid: string): Promise<any | null> {
  try {
    const filePath = path.join(CACHE_DIR, `${sanitizeOcid(ocid)}.json`);
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch {
    return null;
  }
}

async function setCachedAnalysis(ocid: string, analysis: any): Promise<void> {
  const filePath = path.join(CACHE_DIR, `${sanitizeOcid(ocid)}.json`);
  await fs.writeFile(filePath, JSON.stringify(analysis, null, 2));
}

async function updateCacheIndex(entries: Record<string, any>): Promise<void> {
  const indexPath = path.join(CACHE_DIR, 'index.json');
  let index: any = { lastUpdated: '', totalAnalyzed: 0, entries: {} };

  try {
    const data = await fs.readFile(indexPath, 'utf-8');
    index = JSON.parse(data);
  } catch {}

  index.entries = { ...index.entries, ...entries };
  index.totalAnalyzed = Object.keys(index.entries).length;
  index.lastUpdated = new Date().toISOString();

  await fs.writeFile(indexPath, JSON.stringify(index, null, 2));
}

// Fetch tenders from OCDS API
async function fetchTenders(limit: number, offset: number): Promise<TenderRelease[]> {
  const url = `${OCDS_API_URL}/releases/all?limit=${limit}&offset=${offset}&sort_field=date&sort_direction=desc`;
  const response = await fetch(url);
  const data = await response.json();
  return data.releases || [];
}

// Classify tender with Claude
async function classifyTender(tender: TenderRelease): Promise<ClassificationResult> {
  const description = tender.tender?.description || tender.tender?.title || '';
  const org = tender.buyer?.name || tender.tender?.procuringEntity?.name || '';
  const category = tender.tender?.mainProcurementCategory || '';

  const prompt = `Analyze this Rwanda government tender and determine if it's IT-related.

Title: ${tender.tender?.title || 'N/A'}
Description: ${description}
Organization: ${org}
Category: ${category}

IT Categories: ${IT_CATEGORIES.join(', ')}

IMPORTANT: Be strict. Construction, cleaning, furniture, vehicles are NOT IT.
Only classify as IT if the PRIMARY purpose is IT equipment, software, or services.

Respond ONLY with valid JSON:
{
  "isITRelated": true/false,
  "confidence": 0-100,
  "category": "IT category or null",
  "subcategory": "specific type or null",
  "reasoning": "Brief explanation",
  "keywords": ["detected", "keywords"]
}`;

  try {
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const result = JSON.parse(text);

    return {
      isITRelated: result.isITRelated ?? false,
      confidence: result.confidence ?? 0,
      category: result.category ?? null,
      subcategory: result.subcategory ?? null,
      reasoning: result.reasoning ?? '',
      keywords: result.keywords ?? [],
    };
  } catch (error) {
    console.error(`Classification error for ${tender.ocid}:`, error);
    return {
      isITRelated: false,
      confidence: 0,
      category: null,
      subcategory: null,
      reasoning: 'Classification failed',
      keywords: [],
    };
  }
}

// Simple compliance check (without API call for non-IT)
function quickComplianceCheck(classification: ClassificationResult): ComplianceResult {
  if (!classification.isITRelated) {
    return {
      overallScore: 0,
      status: 'not-applicable',
      applicableFrameworks: [],
      violations: [],
      compliantItems: [],
      summary: 'Not an IT tender - RISA frameworks do not apply.',
    };
  }

  // Find applicable frameworks based on category
  const applicableFrameworks: string[] = [];
  const categoryLower = (classification.category || '').toLowerCase();

  for (const [fwId, keywords] of Object.entries(FRAMEWORK_KEYWORDS)) {
    if (keywords.some(kw => categoryLower.includes(kw))) {
      applicableFrameworks.push(fwId);
    }
  }

  return {
    overallScore: 50, // Default pending full analysis
    status: 'partial',
    applicableFrameworks,
    violations: [],
    compliantItems: [],
    summary: `IT tender detected. ${applicableFrameworks.length} framework(s) may apply. Full compliance check pending.`,
  };
}

// Main processing function
async function processTenders(totalToProcess: number): Promise<void> {
  console.log(`\n🚀 Starting tender analysis for ${totalToProcess} tenders...\n`);

  await ensureCacheDir();

  let processed = 0;
  let itRelated = 0;
  let skipped = 0;
  let offset = 0;
  const indexEntries: Record<string, any> = {};

  while (processed + skipped < totalToProcess) {
    // Fetch batch
    const batchSize = Math.min(100, totalToProcess - processed - skipped);
    console.log(`📥 Fetching tenders ${offset + 1} to ${offset + batchSize}...`);

    const tenders = await fetchTenders(batchSize, offset);
    if (tenders.length === 0) {
      console.log('No more tenders available.');
      break;
    }

    // Process each tender
    for (const tender of tenders) {
      if (processed + skipped >= totalToProcess) break;

      // Check cache
      const cached = await getCachedAnalysis(tender.ocid);
      if (cached) {
        skipped++;
        if (cached.classification?.isITRelated) itRelated++;
        indexEntries[tender.ocid] = {
          analyzedAt: cached.analyzedAt,
          isITRelated: cached.classification?.isITRelated || false,
          complianceStatus: cached.compliance?.status || 'pending',
        };
        continue;
      }

      // Classify with Claude
      process.stdout.write(`\r🔍 Analyzing: ${tender.ocid.substring(0, 50)}...`);

      const classification = await classifyTender(tender);
      const compliance = quickComplianceCheck(classification);

      const analysis = {
        ocid: tender.ocid,
        analyzedAt: new Date().toISOString(),
        classification,
        compliance,
        tenderHash: generateHash(JSON.stringify(tender)),
      };

      // Save to cache
      await setCachedAnalysis(tender.ocid, analysis);

      indexEntries[tender.ocid] = {
        analyzedAt: analysis.analyzedAt,
        isITRelated: classification.isITRelated,
        complianceStatus: compliance.status,
      };

      processed++;
      if (classification.isITRelated) {
        itRelated++;
        console.log(`\r✅ IT TENDER: ${tender.ocid.substring(0, 40)} → ${classification.category}`);
      }

      // Rate limiting
      await new Promise(r => setTimeout(r, DELAY_BETWEEN_REQUESTS));
    }

    offset += tenders.length;

    // Update index periodically
    if (processed % 50 === 0) {
      await updateCacheIndex(indexEntries);
      console.log(`\n📊 Progress: ${processed} processed, ${itRelated} IT-related, ${skipped} skipped\n`);
    }
  }

  // Final index update
  await updateCacheIndex(indexEntries);

  console.log(`\n\n${'='.repeat(50)}`);
  console.log(`✅ COMPLETE!`);
  console.log(`${'='.repeat(50)}`);
  console.log(`📊 Total Processed: ${processed}`);
  console.log(`🖥️  IT-Related: ${itRelated}`);
  console.log(`📦 Non-IT: ${processed - itRelated}`);
  console.log(`⏭️  Skipped (cached): ${skipped}`);
  console.log(`${'='.repeat(50)}\n`);
}

// Run
const count = parseInt(process.argv[2] || '1000', 10);
processTenders(count).catch(console.error);
