/**
 * Hook: useClaudeAnalysis
 * Provides Claude AI analysis for tenders
 */

import { useState, useEffect, useCallback } from 'react';

// Types for analysis results (matching API responses)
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

export interface AnalysisStats {
  totalAnalyzed: number;
  itRelatedCount: number;
  nonItCount: number;
  compliantCount: number;
  nonCompliantCount: number;
  lastUpdated: string;
}

interface TenderInput {
  ocid: string;
  title: string;
  description: string;
  items?: string[];
  procuringEntity: string;
  mainCategory?: string;
}

/**
 * Hook for single tender analysis
 */
export function useClaudeAnalysis(ocid: string | undefined) {
  const [analysis, setAnalysis] = useState<CachedAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Fetch cached analysis on mount
  useEffect(() => {
    if (!ocid) return;

    const fetchCachedAnalysis = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/analyses?ocids=${encodeURIComponent(ocid)}`);
        const data = await response.json();

        if (data.success && data.analyses[ocid]) {
          setAnalysis(data.analyses[ocid]);
        }
      } catch (err) {
        console.error('Error fetching cached analysis:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCachedAnalysis();
  }, [ocid]);

  // Trigger new analysis
  const triggerAnalysis = useCallback(async (tender: TenderInput) => {
    setAnalyzing(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tender),
      });

      const data = await response.json();

      if (data.success) {
        setAnalysis({
          ocid: data.ocid,
          analyzedAt: data.analyzedAt,
          classification: data.classification,
          compliance: data.compliance,
          tenderHash: '', // Not returned by API
        });
      } else {
        throw new Error(data.error || 'Analysis failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setAnalyzing(false);
    }
  }, []);

  return {
    analysis,
    loading,
    analyzing,
    error,
    triggerAnalysis,
    hasAnalysis: !!analysis,
    isITRelated: analysis?.classification.isITRelated ?? null,
    complianceStatus: analysis?.compliance.status ?? null,
    complianceScore: analysis?.compliance.overallScore ?? null,
  };
}

/**
 * Hook for batch analysis of multiple tenders
 */
export function useBatchAnalysis() {
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [results, setResults] = useState<Array<{
    ocid: string;
    isITRelated: boolean;
    complianceStatus: string;
  }> | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const processBatch = useCallback(async (tenders: TenderInput[], forceReanalyze = false) => {
    setProcessing(true);
    setError(null);
    setProgress({ current: 0, total: tenders.length });

    try {
      const response = await fetch('/api/process-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenders,
          forceReanalyze,
          limit: tenders.length,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setResults(data.results);
        setProgress({ current: data.stats.processed + data.stats.skipped, total: tenders.length });
      } else {
        throw new Error(data.error || 'Batch processing failed');
      }

      return data;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      return null;
    } finally {
      setProcessing(false);
    }
  }, []);

  return {
    processing,
    progress,
    results,
    error,
    processBatch,
  };
}

/**
 * Hook for fetching all cached analyses
 */
export function useAnalysesCache() {
  const [analyses, setAnalyses] = useState<Record<string, CachedAnalysis>>({});
  const [stats, setStats] = useState<AnalysisStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAnalyses = useCallback(async (ocids?: string[]) => {
    setLoading(true);
    try {
      const url = ocids?.length
        ? `/api/analyses?ocids=${ocids.map(encodeURIComponent).join(',')}`
        : '/api/analyses';

      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        setAnalyses(data.analyses);
        setStats(data.stats);
      } else {
        throw new Error(data.error || 'Failed to fetch analyses');
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch on mount
  useEffect(() => {
    fetchAnalyses();
  }, [fetchAnalyses]);

  // Get analysis for specific OCID
  const getAnalysis = useCallback((ocid: string) => {
    return analyses[ocid] || null;
  }, [analyses]);

  return {
    analyses,
    stats,
    loading,
    error,
    fetchAnalyses,
    getAnalysis,
  };
}

export default useClaudeAnalysis;
