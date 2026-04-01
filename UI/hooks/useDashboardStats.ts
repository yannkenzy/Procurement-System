/**
 * useDashboardStats Hook
 * Fetches and manages dashboard statistics from OCDS API (Live Data Only)
 */

import { useState, useEffect, useCallback } from 'react';
import { summariesApi } from '../lib/api';
import { transformSummaryToStats, createDashboardCards, estimateMonthlyTrends } from '../lib/transformers';
import type { UIDashboardStats, YearSummary, UIRanking } from '../lib/api/types';

interface UseDashboardStatsResult {
  stats: UIDashboardStats;
  cards: ReturnType<typeof createDashboardCards>;
  monthlyTrends: ReturnType<typeof estimateMonthlyTrends>;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

const defaultStats: UIDashboardStats = {
  totalTendersScraped: 0,
  governmentTenders: 0,
  privateTenders: 0,
  ngoTenders: 0,
  complianceViolations: 0,
  awardedValue: 0,
  registeredSuppliers: 0,
  totalAwardedValue: 0,
  awardedSuppliers: 0,
  procurementPlans: 0,
  totalAwards: 0,
  weeklyGrowth: {
    scrapedTenders: 0,
    violations: 0,
    processingSpeed: 0,
    complianceRate: 0,
  },
};

export function useDashboardStats(year?: number): UseDashboardStatsResult {
  const targetYear = year || new Date().getFullYear();

  const [stats, setStats] = useState<UIDashboardStats>(defaultStats);
  const [yearSummaries, setYearSummaries] = useState<Map<number, YearSummary>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch current and previous year summaries
      const summaries = await summariesApi.getForYears([targetYear, targetYear - 1]);
      setYearSummaries(summaries);

      const currentSummary = summaries.get(targetYear);
      const previousSummary = summaries.get(targetYear - 1);

      if (currentSummary) {
        const transformedStats = transformSummaryToStats(currentSummary, previousSummary);
        setStats(transformedStats);
      } else {
        throw new Error('No data available for current year');
      }
    } catch (err) {
      console.error('Failed to fetch dashboard stats:', err);
      setError(err as Error);
      setStats(defaultStats);
    } finally {
      setLoading(false);
    }
  }, [targetYear]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Generate dashboard cards
  const cards = createDashboardCards(stats);

  // Generate monthly trends
  const monthlyTrends = estimateMonthlyTrends(yearSummaries);

  return {
    stats,
    cards,
    monthlyTrends,
    loading,
    error,
    refetch: fetchStats,
  };
}

/**
 * Hook for fetching rankings
 */
export function useRankings(options: { quantity?: number; financialYear?: string } = {}) {
  const { quantity = 10, financialYear } = options;

  const [suppliers, setSuppliers] = useState<UIRanking[]>([]);
  const [buyers, setBuyers] = useState<UIRanking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchRankings = async () => {
      setLoading(true);
      setError(null);

      try {
        const params = { quantity, financial_year: financialYear };
        const { suppliers: suppliersData, buyers: buyersData } = await summariesApi.getAllRankings(params);

        // Transform to UI format
        setSuppliers(
          suppliersData.map((item, index) => ({
            rank: index + 1,
            name: item.entity,
            value: item.value,
            formattedValue: formatRWF(item.value),
          }))
        );

        setBuyers(
          buyersData.map((item, index) => ({
            rank: index + 1,
            name: item.entity,
            value: item.value,
            formattedValue: formatRWF(item.value),
          }))
        );
      } catch (err) {
        console.error('Failed to fetch rankings:', err);
        setError(err as Error);
        setSuppliers([]);
        setBuyers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRankings();
  }, [quantity, financialYear]);

  return { suppliers, buyers, loading, error };
}

/**
 * Hook for year-over-year growth metrics
 */
export function useYearOverYearGrowth() {
  const [growth, setGrowth] = useState<{
    tenders: number;
    awardedValue: number;
    suppliers: number;
    entities: number;
  }>({ tenders: 0, awardedValue: 0, suppliers: 0, entities: 0 });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchGrowth = async () => {
      setLoading(true);
      try {
        const growthData = await summariesApi.calculateYearOverYearGrowth();
        setGrowth(growthData);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchGrowth();
  }, []);

  return { growth, loading, error };
}

// Helper function to format RWF currency
function formatRWF(value: number): string {
  if (value >= 1_000_000_000_000) {
    return `${(value / 1_000_000_000_000).toFixed(1)}T RWF`;
  }
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(1)}B RWF`;
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)}M RWF`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)}K RWF`;
  }
  return `${value} RWF`;
}

export default useDashboardStats;
