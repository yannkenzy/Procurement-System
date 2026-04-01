/**
 * API Route: Batch Process Tenders
 * POST /api/process-batch
 *
 * Processes multiple tenders in the background for AI classification and compliance.
 * Can be triggered manually or via cron job.
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import { analyzeTender, TenderInput } from '../../lib/services/claudeService';
import analysisCache, { generateTenderHash, getCacheStats } from '../../lib/services/analysisCache';

// Batch size for processing
const BATCH_SIZE = 5;
// Delay between batches (ms)
const BATCH_DELAY = 2000;
// Delay between individual requests (ms)
const REQUEST_DELAY = 1000;

interface BatchRequest {
  // Optional: specific OCIDs to process
  ocids?: string[];
  // Optional: tender data to process
  tenders?: Array<{
    ocid: string;
    title: string;
    description: string;
    items?: string[];
    procuringEntity: string;
    mainCategory?: string;
  }>;
  // Force reanalysis even if cached
  forceReanalyze?: boolean;
  // Maximum number to process (default: 50)
  limit?: number;
}

interface BatchResponse {
  success: boolean;
  message: string;
  stats: {
    total: number;
    processed: number;
    skipped: number;
    failed: number;
    itRelated: number;
    nonIT: number;
  };
  results?: Array<{
    ocid: string;
    isITRelated: boolean;
    complianceStatus: string;
  }>;
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<BatchResponse>
) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      message: 'Method not allowed',
      stats: { total: 0, processed: 0, skipped: 0, failed: 0, itRelated: 0, nonIT: 0 },
      error: 'Method not allowed. Use POST.',
    });
  }

  // Check if Claude is enabled
  if (process.env.NEXT_PUBLIC_CLAUDE_ENABLED !== 'true') {
    return res.status(503).json({
      success: false,
      message: 'Claude AI not enabled',
      stats: { total: 0, processed: 0, skipped: 0, failed: 0, itRelated: 0, nonIT: 0 },
      error: 'Claude AI analysis is not enabled.',
    });
  }

  // Check for API key
  if (!process.env.CLAUDE_API_KEY || process.env.CLAUDE_API_KEY === 'your-api-key-here') {
    return res.status(503).json({
      success: false,
      message: 'API key not configured',
      stats: { total: 0, processed: 0, skipped: 0, failed: 0, itRelated: 0, nonIT: 0 },
      error: 'Claude API key not configured.',
    });
  }

  try {
    const body: BatchRequest = req.body || {};
    const limit = Math.min(body.limit || 50, 100); // Max 100 per batch

    // Need either tenders data or OCIDs
    if (!body.tenders || body.tenders.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No tenders to process',
        stats: { total: 0, processed: 0, skipped: 0, failed: 0, itRelated: 0, nonIT: 0 },
        error: 'Please provide tenders array with tender data.',
      });
    }

    const tendersToProcess = body.tenders.slice(0, limit);
    const stats = {
      total: tendersToProcess.length,
      processed: 0,
      skipped: 0,
      failed: 0,
      itRelated: 0,
      nonIT: 0,
    };
    const results: Array<{ ocid: string; isITRelated: boolean; complianceStatus: string }> = [];

    // Process in batches
    for (let i = 0; i < tendersToProcess.length; i += BATCH_SIZE) {
      const batch = tendersToProcess.slice(i, i + BATCH_SIZE);

      for (const tender of batch) {
        try {
          // Generate hash
          const tenderHash = generateTenderHash({
            title: tender.title,
            description: tender.description,
            items: tender.items,
          });

          // Check cache (unless force reanalyze)
          if (!body.forceReanalyze) {
            const cached = await analysisCache.getCachedAnalysis(tender.ocid);
            if (cached && cached.tenderHash === tenderHash) {
              stats.skipped++;
              if (cached.classification.isITRelated) {
                stats.itRelated++;
              } else {
                stats.nonIT++;
              }
              results.push({
                ocid: tender.ocid,
                isITRelated: cached.classification.isITRelated,
                complianceStatus: cached.compliance.status,
              });
              continue;
            }
          }

          // Prepare tender input
          const tenderInput: TenderInput = {
            ocid: tender.ocid,
            title: tender.title,
            description: tender.description,
            items: tender.items,
            procuringEntity: tender.procuringEntity,
            mainCategory: tender.mainCategory,
          };

          // Analyze with Claude
          const { classification, compliance } = await analyzeTender(tenderInput);

          // Cache results
          await analysisCache.setCachedAnalysis(tender.ocid, {
            classification,
            compliance,
            tenderHash,
          });

          stats.processed++;
          if (classification.isITRelated) {
            stats.itRelated++;
          } else {
            stats.nonIT++;
          }

          results.push({
            ocid: tender.ocid,
            isITRelated: classification.isITRelated,
            complianceStatus: compliance.status,
          });

          // Delay between requests
          await new Promise(resolve => setTimeout(resolve, REQUEST_DELAY));
        } catch (error) {
          console.error(`Error processing tender ${tender.ocid}:`, error);
          stats.failed++;
        }
      }

      // Delay between batches
      if (i + BATCH_SIZE < tendersToProcess.length) {
        await new Promise(resolve => setTimeout(resolve, BATCH_DELAY));
      }
    }

    return res.status(200).json({
      success: true,
      message: `Batch processing complete. Processed ${stats.processed}, skipped ${stats.skipped}, failed ${stats.failed}.`,
      stats,
      results,
    });
  } catch (error) {
    console.error('Batch process API error:', error);
    return res.status(500).json({
      success: false,
      message: 'Batch processing failed',
      stats: { total: 0, processed: 0, skipped: 0, failed: 0, itRelated: 0, nonIT: 0 },
      error: error instanceof Error ? error.message : 'Internal server error',
    });
  }
}

// Increase API route timeout for batch processing
export const config = {
  api: {
    responseLimit: false,
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};
