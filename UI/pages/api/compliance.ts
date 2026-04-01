/**
 * API Route: Check Compliance Only
 * POST /api/compliance
 *
 * Checks a tender against RISA frameworks for compliance.
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import { checkCompliance, classifyTender, TenderInput, RISA_FRAMEWORKS } from '../../lib/services/claudeService';
import type { ClassificationResult, ComplianceResult } from '../../lib/services/analysisCache';

interface ComplianceRequest {
  ocid: string;
  title?: string;
  description: string;
  items?: string[];
  procuringEntity?: string;
  category?: string;
  // If classification is already known, pass it to skip re-classification
  classification?: ClassificationResult;
}

interface ComplianceResponse {
  success: boolean;
  ocid: string;
  compliance?: ComplianceResult;
  applicableFrameworks?: Array<{
    id: string;
    name: string;
    category: string;
  }>;
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ComplianceResponse>
) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      ocid: '',
      error: 'Method not allowed. Use POST.',
    });
  }

  // Check if Claude is enabled
  if (process.env.NEXT_PUBLIC_CLAUDE_ENABLED !== 'true') {
    return res.status(503).json({
      success: false,
      ocid: '',
      error: 'Claude AI analysis is not enabled.',
    });
  }

  // Check for API key
  if (!process.env.CLAUDE_API_KEY || process.env.CLAUDE_API_KEY === 'your-api-key-here') {
    return res.status(503).json({
      success: false,
      ocid: '',
      error: 'Claude API key not configured.',
    });
  }

  try {
    const body: ComplianceRequest = req.body;

    // Validate required fields
    if (!body.ocid || !body.description) {
      return res.status(400).json({
        success: false,
        ocid: body.ocid || '',
        error: 'Missing required fields: ocid, description',
      });
    }

    // Prepare tender input
    const tenderInput: TenderInput = {
      ocid: body.ocid,
      title: body.title || '',
      description: body.description,
      items: body.items,
      procuringEntity: body.procuringEntity || 'Unknown',
      mainCategory: body.category,
    };

    // Use provided classification or classify first
    let classification: ClassificationResult;
    if (body.classification) {
      classification = body.classification;
    } else {
      classification = await classifyTender(tenderInput);
    }

    // Check compliance
    const compliance = await checkCompliance(tenderInput, classification);

    // Get applicable framework details
    const applicableFrameworks = RISA_FRAMEWORKS
      .filter(f => compliance.applicableFrameworks.includes(f.id))
      .map(f => ({
        id: f.id,
        name: f.name,
        category: f.category,
      }));

    return res.status(200).json({
      success: true,
      ocid: body.ocid,
      compliance,
      applicableFrameworks,
    });
  } catch (error) {
    console.error('Compliance API error:', error);
    return res.status(500).json({
      success: false,
      ocid: req.body?.ocid || '',
      error: error instanceof Error ? error.message : 'Internal server error',
    });
  }
}
