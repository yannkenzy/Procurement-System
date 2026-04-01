/**
 * API Route: Analyze Single Tender
 * POST /api/analyze
 *
 * Analyzes a tender using Claude AI for IT classification and compliance checking.
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import { analyzeTender, TenderInput } from '../../lib/services/claudeService';
import analysisCache, { generateTenderHash } from '../../lib/services/analysisCache';

interface AnalyzeRequest {
  ocid: string;
  title: string;
  description: string;
  items?: string[];
  procuringEntity: string;
  mainCategory?: string;
  forceReanalyze?: boolean;
}

interface AnalyzeResponse {
  success: boolean;
  ocid: string;
  classification?: {
    isITRelated: boolean;
    confidence: number;
    category: string | null;
    subcategory: string | null;
    reasoning: string;
    keywords: string[];
  };
  compliance?: {
    overallScore: number;
    status: string;
    applicableFrameworks: string[];
    violations: any[];
    compliantItems: any[];
    summary: string;
  };
  cached: boolean;
  analyzedAt: string;
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AnalyzeResponse>
) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      ocid: '',
      cached: false,
      analyzedAt: new Date().toISOString(),
      error: 'Method not allowed. Use POST.',
    });
  }

  // Check if Claude is enabled
  if (process.env.NEXT_PUBLIC_CLAUDE_ENABLED !== 'true') {
    return res.status(503).json({
      success: false,
      ocid: '',
      cached: false,
      analyzedAt: new Date().toISOString(),
      error: 'Claude AI analysis is not enabled.',
    });
  }

  // Check for API key
  if (!process.env.CLAUDE_API_KEY || process.env.CLAUDE_API_KEY === 'your-api-key-here') {
    return res.status(503).json({
      success: false,
      ocid: '',
      cached: false,
      analyzedAt: new Date().toISOString(),
      error: 'Claude API key not configured.',
    });
  }

  try {
    const body: AnalyzeRequest = req.body;

    // Validate required fields
    if (!body.ocid || !body.description) {
      return res.status(400).json({
        success: false,
        ocid: body.ocid || '',
        cached: false,
        analyzedAt: new Date().toISOString(),
        error: 'Missing required fields: ocid, description',
      });
    }

    // Generate hash for cache checking
    const tenderHash = generateTenderHash({
      title: body.title,
      description: body.description,
      items: body.items,
    });

    // Check cache first (unless force reanalyze)
    if (!body.forceReanalyze) {
      const cached = await analysisCache.getCachedAnalysis(body.ocid);
      if (cached && cached.tenderHash === tenderHash) {
        return res.status(200).json({
          success: true,
          ocid: body.ocid,
          classification: cached.classification,
          compliance: cached.compliance,
          cached: true,
          analyzedAt: cached.analyzedAt,
        });
      }
    }

    // Prepare tender input
    const tenderInput: TenderInput = {
      ocid: body.ocid,
      title: body.title || '',
      description: body.description,
      items: body.items,
      procuringEntity: body.procuringEntity || 'Unknown',
      mainCategory: body.mainCategory,
    };

    // Analyze with Claude
    const { classification, compliance } = await analyzeTender(tenderInput);

    // Cache the results
    await analysisCache.setCachedAnalysis(body.ocid, {
      classification,
      compliance,
      tenderHash,
    });

    return res.status(200).json({
      success: true,
      ocid: body.ocid,
      classification,
      compliance,
      cached: false,
      analyzedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Analyze API error:', error);
    return res.status(500).json({
      success: false,
      ocid: req.body?.ocid || '',
      cached: false,
      analyzedAt: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Internal server error',
    });
  }
}
