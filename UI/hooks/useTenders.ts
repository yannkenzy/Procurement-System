/**
 * useTenders Hook
 * Fetches and manages tender data from OCDS API (Live Data Only)
 * Now integrates with Claude AI analysis for IT classification and compliance
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { releasesApi } from '../lib/api';
import { transformOCDSToTenders, filterTendersByQuery, sortTendersByDate, filterITTenders } from '../lib/transformers';
import type { UITender, ReleasesQueryParams } from '../lib/api/types';
import type { CachedAnalysis, ClassificationResult, ComplianceResult } from './useClaudeAnalysis';

// Extended UITender with AI analysis data
export interface UITenderWithAnalysis extends UITender {
  aiClassification?: ClassificationResult;
  aiCompliance?: ComplianceResult;
  aiAnalyzedAt?: string;
  aiIsITRelated?: boolean;
}

interface UseTendersOptions {
  limit?: number;
  offset?: number;
  dateFrom?: string;
  dateTo?: string;
  sortField?: string;
  sortDirection?: 'asc' | 'desc';
  searchQuery?: string;
  filterType?: 'all' | 'Government' | 'Private' | 'NGO';
  filterStatus?: 'all' | 'compliant' | 'non-compliant' | 'under-review' | 'pending';
  itOnly?: boolean; // Filter to show only IT-related tenders
  useAIClassification?: boolean; // Use AI classification instead of keyword-based
}

interface UseTendersResult {
  tenders: UITenderWithAnalysis[];
  filteredTenders: UITenderWithAnalysis[];
  total: number;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  analysisLoading: boolean;
  analysisStats: {
    totalAnalyzed: number;
    itRelatedCount: number;
  } | null;
}

export function useTenders(options: UseTendersOptions = {}): UseTendersResult {
  const {
    limit = 20,
    offset = 0,
    dateFrom,
    dateTo,
    sortField = 'date',
    sortDirection = 'desc',
    searchQuery = '',
    filterType = 'all',
    filterStatus = 'all',
    itOnly = true, // Default to IT-only tenders for A.R.C system
    useAIClassification = true, // Use AI classification when available
  } = options;

  const [tenders, setTenders] = useState<UITenderWithAnalysis[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [analysisData, setAnalysisData] = useState<Record<string, CachedAnalysis>>({});
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisStats, setAnalysisStats] = useState<{ totalAnalyzed: number; itRelatedCount: number } | null>(null);

  // Fetch cached analyses for tenders
  // If itOnly is true, fetch ALL IT-related analyses (not just for current tenders)
  const fetchAnalyses = useCallback(async (ocids: string[], fetchAllIT: boolean = false) => {
    setAnalysisLoading(true);
    try {
      // If we want IT-only tenders, fetch all IT analyses from cache
      // This ensures we only show tenders that have been AI-verified as IT
      const url = fetchAllIT
        ? '/api/analyses' // Gets all IT-related analyses
        : `/api/analyses?ocids=${ocids.map(encodeURIComponent).join(',')}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        setAnalysisData(data.analyses);
        setAnalysisStats({
          totalAnalyzed: data.stats.totalAnalyzed,
          itRelatedCount: data.stats.itRelatedCount,
        });
      }
    } catch (err) {
      console.error('Failed to fetch analyses:', err);
    } finally {
      setAnalysisLoading(false);
    }
  }, []);

  const fetchTenders = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params: ReleasesQueryParams = {
        limit,
        offset,
        sort_field: sortField,
        sort_direction: sortDirection,
      };

      if (dateFrom) params.date_from = dateFrom;
      if (dateTo) params.date_to = dateTo;

      const response = await releasesApi.getAll(params);
      const transformed = transformOCDSToTenders(response.releases || []);

      setTenders(transformed);
      setTotal(response.total || transformed.length);

      // Fetch AI analyses
      // If itOnly mode, fetch ALL IT analyses to filter properly
      // Otherwise, fetch just for the current tenders
      if (itOnly && useAIClassification) {
        await fetchAnalyses([], true); // Fetch all IT-related analyses
      } else {
        const ocids = transformed.map(t => t.id);
        await fetchAnalyses(ocids, false);
      }
    } catch (err) {
      console.error('Failed to fetch tenders:', err);
      setError(err as Error);
      setTenders([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [limit, offset, dateFrom, dateTo, sortField, sortDirection, fetchAnalyses, itOnly, useAIClassification]);

  // Merge tenders with AI analysis data
  const tendersWithAnalysis = useMemo(() => {
    return tenders.map(tender => {
      const analysis = analysisData[tender.id];
      if (analysis) {
        return {
          ...tender,
          aiClassification: analysis.classification,
          aiCompliance: analysis.compliance,
          aiAnalyzedAt: analysis.analyzedAt,
          aiIsITRelated: analysis.classification.isITRelated,
          // Update compliance status from AI if available
          complianceStatus: analysis.compliance.status === 'not-applicable'
            ? tender.complianceStatus
            : analysis.compliance.status as UITender['complianceStatus'],
          complianceScore: analysis.compliance.overallScore,
          // Update category from AI if available
          category: analysis.classification.category || tender.category,
        };
      }
      return tender;
    });
  }, [tenders, analysisData]);

  // Apply client-side filtering
  const filteredTenders = useMemo(() => {
    let result = [...tendersWithAnalysis];

    // Filter to IT-only tenders
    if (itOnly) {
      if (useAIClassification) {
        // Only show tenders that AI has confirmed are IT-related
        // Don't fall back to keyword-based - only trust AI classification
        result = result.filter(t => t.aiIsITRelated === true);
      } else {
        // Use keyword-based filtering
        result = filterITTenders(result);
      }
    }

    // Filter by search query
    if (searchQuery) {
      result = filterTendersByQuery(result, searchQuery);
    }

    // Filter by type
    if (filterType !== 'all') {
      result = result.filter(t => t.type === filterType);
    }

    // Filter by status
    if (filterStatus !== 'all') {
      result = result.filter(t => t.complianceStatus === filterStatus);
    }

    // Sort
    result = sortTendersByDate(result, sortDirection === 'asc');

    return result;
  }, [tendersWithAnalysis, searchQuery, filterType, filterStatus, sortDirection, itOnly, useAIClassification]);

  useEffect(() => {
    fetchTenders();
  }, [fetchTenders]);

  return {
    tenders: tendersWithAnalysis,
    filteredTenders,
    total,
    loading,
    error,
    refetch: fetchTenders,
    analysisLoading,
    analysisStats,
  };
}

/**
 * Hook for fetching a single tender by OCID
 */
export function useTender(ocid: string | null) {
  const [tender, setTender] = useState<UITender | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!ocid) {
      setTender(null);
      return;
    }

    const fetchTender = async () => {
      setLoading(true);
      setError(null);

      try {
        const releases = await releasesApi.searchByOcid(ocid);
        if (releases && releases.length > 0) {
          const transformed = transformOCDSToTenders(releases);
          setTender(transformed[0] || null);
        } else {
          setTender(null);
        }
      } catch (err) {
        setError(err as Error);
        setTender(null);
      } finally {
        setLoading(false);
      }
    };

    fetchTender();
  }, [ocid]);

  return { tender, loading, error };
}

/**
 * Hook for searching tenders
 */
export function useTenderSearch(query: string, options: { debounceMs?: number } = {}) {
  const { debounceMs = 300 } = options;
  const [results, setResults] = useState<UITender[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timeoutId = setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        // Get recent tenders and filter client-side
        const response = await releasesApi.getAll({ limit: 100 });
        const transformed = transformOCDSToTenders(response.releases || []);
        const filtered = filterTendersByQuery(transformed, query);
        setResults(filtered);
      } catch (err) {
        setError(err as Error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, debounceMs);

    return () => clearTimeout(timeoutId);
  }, [query, debounceMs]);

  return { results, loading, error };
}

export default useTenders;
