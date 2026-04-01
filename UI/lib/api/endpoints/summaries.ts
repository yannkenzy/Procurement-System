/**
 * OCDS Summaries & Rankings API Endpoints
 * Handles fetching annual summaries and rankings
 */

import { get } from '../client';
import { apiCache, withCache } from '../cache';
import { API_CONFIG } from '../config';
import type {
  YearSummary,
  RankingResponse,
  RankingItem,
  RankingQueryParams,
} from '../types';

/**
 * Fetch summary statistics for a specific year
 */
export async function getSummaryByYear(year: number): Promise<YearSummary> {
  const endpoint = `${API_CONFIG.ENDPOINTS.SUMMARIES}/${year}`;
  const cacheKey = apiCache.generateKey(endpoint, {});

  return withCache(
    cacheKey,
    API_CONFIG.CACHE_TTL.SUMMARIES,
    () => get<YearSummary>(endpoint)
  );
}

/**
 * Fetch summaries for multiple years
 */
export async function getSummariesForYears(years: number[]): Promise<Map<number, YearSummary>> {
  const summaries = new Map<number, YearSummary>();

  await Promise.all(
    years.map(async (year) => {
      try {
        const summary = await getSummaryByYear(year);
        summaries.set(year, summary);
      } catch (error) {
        console.warn(`Failed to fetch summary for year ${year}:`, error);
      }
    })
  );

  return summaries;
}

/**
 * Get current year summary
 */
export async function getCurrentYearSummary(): Promise<YearSummary> {
  const currentYear = new Date().getFullYear();
  return getSummaryByYear(currentYear);
}

/**
 * Get previous year summary
 */
export async function getPreviousYearSummary(): Promise<YearSummary> {
  const previousYear = new Date().getFullYear() - 1;
  return getSummaryByYear(previousYear);
}

/**
 * Fetch top suppliers ranking
 */
export async function getTopSuppliers(
  params?: Partial<RankingQueryParams>
): Promise<RankingItem[]> {
  const queryParams: Record<string, any> = {
    financial_year: params?.financial_year || API_CONFIG.getCurrentFinancialYear(),
    quantity: params?.quantity || 10,
  };

  const cacheKey = apiCache.generateKey(API_CONFIG.ENDPOINTS.RANKING_SUPPLIER, queryParams);

  const response = await withCache(
    cacheKey,
    API_CONFIG.CACHE_TTL.RANKINGS,
    () => get<RankingResponse>(API_CONFIG.ENDPOINTS.RANKING_SUPPLIER, queryParams)
  );

  return response.data || [];
}

/**
 * Fetch top buyers (procuring entities) ranking
 */
export async function getTopBuyers(
  params?: Partial<RankingQueryParams>
): Promise<RankingItem[]> {
  const queryParams: Record<string, any> = {
    financial_year: params?.financial_year || API_CONFIG.getCurrentFinancialYear(),
    quantity: params?.quantity || 10,
  };

  const cacheKey = apiCache.generateKey(API_CONFIG.ENDPOINTS.RANKING_BUYER, queryParams);

  const response = await withCache(
    cacheKey,
    API_CONFIG.CACHE_TTL.RANKINGS,
    () => get<RankingResponse>(API_CONFIG.ENDPOINTS.RANKING_BUYER, queryParams)
  );

  return response.data || [];
}

/**
 * Get both supplier and buyer rankings
 */
export async function getAllRankings(
  params?: Partial<RankingQueryParams>
): Promise<{
  suppliers: RankingItem[];
  buyers: RankingItem[];
}> {
  const [suppliers, buyers] = await Promise.all([
    getTopSuppliers(params),
    getTopBuyers(params),
  ]);

  return { suppliers, buyers };
}

/**
 * Calculate year-over-year growth
 */
export async function calculateYearOverYearGrowth(): Promise<{
  tenders: number;
  awardedValue: number;
  suppliers: number;
  entities: number;
}> {
  const currentYear = new Date().getFullYear();

  try {
    const [current, previous] = await Promise.all([
      getSummaryByYear(currentYear),
      getSummaryByYear(currentYear - 1),
    ]);

    const calcGrowth = (curr: number, prev: number): number => {
      if (prev === 0) return curr > 0 ? 100 : 0;
      return ((curr - prev) / prev) * 100;
    };

    return {
      tenders: calcGrowth(current.published_tenders, previous.published_tenders),
      awardedValue: calcGrowth(current.awarded_procurement_value, previous.awarded_procurement_value),
      suppliers: calcGrowth(current.awarded_suppliers, previous.awarded_suppliers),
      entities: calcGrowth(current.published_procurement_entities, previous.published_procurement_entities),
    };
  } catch {
    // Return zeros if we can't calculate
    return { tenders: 0, awardedValue: 0, suppliers: 0, entities: 0 };
  }
}

export const summariesApi = {
  getByYear: getSummaryByYear,
  getForYears: getSummariesForYears,
  getCurrent: getCurrentYearSummary,
  getPrevious: getPreviousYearSummary,
  getTopSuppliers,
  getTopBuyers,
  getAllRankings,
  calculateYearOverYearGrowth,
};

export default summariesApi;
