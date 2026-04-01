/**
 * React Hooks - Barrel Export
 */

export { useTenders, useTender, useTenderSearch } from './useTenders';
export type { UITenderWithAnalysis } from './useTenders';
export { useDashboardStats, useRankings, useYearOverYearGrowth } from './useDashboardStats';
export {
  useProcuringEntities,
  useSupplyingEntities,
  useEntityStats,
  useAvailableDatasets,
} from './useEntities';
export {
  useClaudeAnalysis,
  useBatchAnalysis,
  useAnalysesCache,
} from './useClaudeAnalysis';
export type {
  ClassificationResult,
  ComplianceResult,
  ComplianceViolation,
  CachedAnalysis,
  AnalysisStats,
} from './useClaudeAnalysis';
