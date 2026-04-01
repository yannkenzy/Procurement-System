/**
 * OCDS API - Barrel Export
 * Central export point for all API functionality
 */

// Configuration
export { API_CONFIG } from './config';

// Client
export { get, post, getClient, checkAPIHealth, APIError } from './client';

// Cache
export { apiCache, withCache } from './cache';

// Types
export * from './types';

// Endpoints
export { releasesApi } from './endpoints/releases';
export { summariesApi } from './endpoints/summaries';
export { entitiesApi } from './endpoints/entities';

// Convenience re-exports for common operations
export {
  getAllReleases,
  getReleaseByOcid,
  searchReleases,
  getRecentReleases,
} from './endpoints/releases';

export {
  getSummaryByYear,
  getTopSuppliers,
  getTopBuyers,
  getCurrentYearSummary,
} from './endpoints/summaries';

export {
  getProcuringEntities,
  getSupplyingEntities,
  categorizeEntity,
} from './endpoints/entities';
