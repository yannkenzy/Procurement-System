/**
 * API Route: Get Cached Analyses
 * GET /api/analyses - Get all cached analyses or specific OCIDs
 * GET /api/analyses?ocids=ocid1,ocid2 - Get specific analyses
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import analysisCache, { CachedAnalysis } from '../../lib/services/analysisCache';

interface AnalysesResponse {
  success: boolean;
  analyses: Record<string, CachedAnalysis>;
  stats: {
    totalAnalyzed: number;
    itRelatedCount: number;
    nonItCount: number;
    compliantCount: number;
    nonCompliantCount: number;
    lastUpdated: string;
  };
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AnalysesResponse>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      analyses: {},
      stats: {
        totalAnalyzed: 0,
        itRelatedCount: 0,
        nonItCount: 0,
        compliantCount: 0,
        nonCompliantCount: 0,
        lastUpdated: new Date().toISOString(),
      },
      error: 'Method not allowed. Use GET.',
    });
  }

  try {
    // Get stats
    const stats = await analysisCache.getCacheStats();

    // Check if specific OCIDs requested
    const ocidsParam = req.query.ocids;
    const ocids = typeof ocidsParam === 'string' ? ocidsParam.split(',') : [];

    let analyses: Record<string, CachedAnalysis> = {};

    if (ocids.length > 0) {
      // Get specific analyses
      const cachedMap = await analysisCache.getCachedAnalyses(ocids);
      cachedMap.forEach((analysis, ocid) => {
        analyses[ocid] = analysis;
      });
    } else {
      // Get all IT-related analyses (for display)
      const itOcids = await analysisCache.getITRelatedOcids();
      const cachedMap = await analysisCache.getCachedAnalyses(itOcids);
      cachedMap.forEach((analysis, ocid) => {
        analyses[ocid] = analysis;
      });
    }

    return res.status(200).json({
      success: true,
      analyses,
      stats,
    });
  } catch (error) {
    console.error('Analyses API error:', error);
    return res.status(500).json({
      success: false,
      analyses: {},
      stats: {
        totalAnalyzed: 0,
        itRelatedCount: 0,
        nonItCount: 0,
        compliantCount: 0,
        nonCompliantCount: 0,
        lastUpdated: new Date().toISOString(),
      },
      error: error instanceof Error ? error.message : 'Internal server error',
    });
  }
}
