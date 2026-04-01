/**
 * Data Transformers - Barrel Export
 */

export {
  transformOCDSToTender,
  transformOCDSToTenders,
  groupTendersByType,
  countTendersByType,
  calculateTotalBudget,
  getTendersByComplianceStatus,
  sortTendersByDate,
  filterTendersByQuery,
  filterITTenders,
  isITRelatedTender,
  getITCategoryStats,
} from './tenderTransformer';

export {
  transformSummaryToStats,
  transformRankingToUI,
  transformRankingsToUI,
  createDashboardCards,
  estimateMonthlyTrends,
  createYearComparison,
} from './statsTransformer';

// Default exports as namespaces
import tenderTransformer from './tenderTransformer';
import statsTransformer from './statsTransformer';

export { tenderTransformer, statsTransformer };
