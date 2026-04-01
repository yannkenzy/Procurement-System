/**
 * Stats Data Transformer
 * Converts OCDS Summary data to UI Dashboard Stats format
 */

import type { YearSummary, UIDashboardStats, RankingItem, UIRanking } from '../api/types';

/**
 * Format large numbers with abbreviations
 */
function formatValue(value: number): string {
  if (value >= 1_000_000_000_000) {
    return `${(value / 1_000_000_000_000).toFixed(1)}T`;
  }
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(1)}B`;
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)}K`;
  }
  return value.toString();
}

/**
 * Calculate percentage growth between two values
 */
function calculateGrowth(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

/**
 * Transform OCDS Year Summary to UI Dashboard Stats
 */
export function transformSummaryToStats(
  summary: YearSummary,
  previousSummary?: YearSummary
): UIDashboardStats {
  // Calculate weekly growth estimates
  // Since we don't have weekly data, we estimate from year-over-year
  const weeklyGrowth = previousSummary
    ? {
        scrapedTenders: calculateGrowth(summary.published_tenders, previousSummary.published_tenders) / 52,
        violations: 0, // Not available in OCDS
        processingSpeed: 0, // Not available
        complianceRate: 0, // Not available
      }
    : {
        scrapedTenders: 0,
        violations: 0,
        processingSpeed: 0,
        complianceRate: 0,
      };

  return {
    totalTendersScraped: summary.published_tenders || 0,
    governmentTenders: summary.published_procurement_entities || 0,
    privateTenders: 0, // Not directly available, would need entity categorization
    ngoTenders: 0, // Not directly available
    complianceViolations: 0, // Not in OCDS, computed by compliance engine
    awardedValue: summary.awarded_procurement_value || 0,
    registeredSuppliers: summary.registered_suppliers || 0,
    weeklyGrowth,
  };
}

/**
 * Transform ranking item to UI format
 */
export function transformRankingToUI(
  item: RankingItem,
  rank: number
): UIRanking {
  return {
    rank,
    name: item.entity,
    value: item.value,
    formattedValue: `${formatValue(item.value)} RWF`,
  };
}

/**
 * Transform multiple ranking items
 */
export function transformRankingsToUI(items: RankingItem[]): UIRanking[] {
  return items.map((item, index) => transformRankingToUI(item, index + 1));
}

/**
 * Create dashboard summary cards data
 */
export function createDashboardCards(stats: UIDashboardStats) {
  return [
    {
      title: 'Total Tenders',
      value: stats.totalTendersScraped,
      formattedValue: formatValue(stats.totalTendersScraped),
      change: stats.weeklyGrowth.scrapedTenders,
      changeText: `${stats.weeklyGrowth.scrapedTenders > 0 ? '+' : ''}${stats.weeklyGrowth.scrapedTenders.toFixed(1)}%`,
      trend: stats.weeklyGrowth.scrapedTenders >= 0 ? 'up' : 'down',
      color: 'blue',
    },
    {
      title: 'Procuring Entities',
      value: stats.governmentTenders,
      formattedValue: formatValue(stats.governmentTenders),
      change: 0,
      changeText: 'Active',
      trend: 'neutral',
      color: 'green',
    },
    {
      title: 'Registered Suppliers',
      value: stats.registeredSuppliers,
      formattedValue: formatValue(stats.registeredSuppliers),
      change: 0,
      changeText: 'Verified',
      trend: 'neutral',
      color: 'purple',
    },
    {
      title: 'Awarded Value',
      value: stats.awardedValue,
      formattedValue: `${formatValue(stats.awardedValue)} RWF`,
      change: 0,
      changeText: 'This Year',
      trend: 'up',
      color: 'yellow',
    },
  ];
}

/**
 * Calculate monthly trends from summaries
 * Note: OCDS provides yearly data, so we estimate monthly
 */
export function estimateMonthlyTrends(
  yearSummaries: Map<number, YearSummary>
): Array<{ month: string; government: number; private: number; ngo: number }> {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const currentSummary = yearSummaries.get(currentYear);
  const previousSummary = yearSummaries.get(currentYear - 1);

  if (!currentSummary) {
    return months.slice(0, currentMonth + 1).map(month => ({
      month,
      government: 0,
      private: 0,
      ngo: 0,
    }));
  }

  // Estimate monthly average from yearly totals
  const monthlyAvg = Math.round(currentSummary.published_tenders / 12);

  // Create trend data with slight variation
  return months.slice(0, currentMonth + 1).map((month, index) => {
    const factor = 0.8 + (index / 12) * 0.4; // Gradual increase through year
    const total = Math.round(monthlyAvg * factor);

    // Estimate distribution (70% government, 20% private, 10% NGO)
    return {
      month,
      government: Math.round(total * 0.7),
      private: Math.round(total * 0.2),
      ngo: Math.round(total * 0.1),
    };
  });
}

/**
 * Create multi-year comparison data
 */
export function createYearComparison(
  yearSummaries: Map<number, YearSummary>
): Array<{ year: number; tenders: number; value: number; suppliers: number }> {
  const result: Array<{ year: number; tenders: number; value: number; suppliers: number }> = [];

  yearSummaries.forEach((summary, year) => {
    result.push({
      year,
      tenders: summary.published_tenders,
      value: summary.awarded_procurement_value,
      suppliers: summary.awarded_suppliers,
    });
  });

  return result.sort((a, b) => a.year - b.year);
}

export default {
  transformSummary: transformSummaryToStats,
  transformRanking: transformRankingToUI,
  transformRankings: transformRankingsToUI,
  createDashboardCards,
  estimateMonthlyTrends,
  createYearComparison,
  formatValue,
  calculateGrowth,
};
