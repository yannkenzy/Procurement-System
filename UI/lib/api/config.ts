/**
 * OCDS API Configuration
 * Rwanda Umucyo Procurement Portal
 */

export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_OCDS_API_URL || 'https://ocds.umucyo.gov.rw/opendata/api/v1',
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,

  CACHE_TTL: {
    RELEASES: 5 * 60 * 1000,      // 5 minutes
    SUMMARIES: 15 * 60 * 1000,    // 15 minutes
    RANKINGS: 30 * 60 * 1000,     // 30 minutes
    ENTITIES: 30 * 60 * 1000,     // 30 minutes
    DATASETS: 60 * 60 * 1000,     // 1 hour
  },

  ENDPOINTS: {
    // System
    PING: '/system/ping',
    HEALTH: '/system/health',
    READY: '/system/ready',
    LIVE: '/system/live',

    // Releases
    RELEASES_ALL: '/releases/all',
    RELEASE_BY_OCID: '/releases/',

    // UI Summaries
    SUMMARIES: '/ui/summaries',
    RANKING_SUPPLIER: '/ui/ranking/supplier',
    RANKING_BUYER: '/ui/ranking/buyer',

    // Entities
    PROCURING_ENTITIES: '/ui/search_pe/procuring_entities',
    SUPPLYING_ENTITIES: '/ui/search_pe/supplying_entities',
    CONTRACT_VALUES: '/ui/search_pe/contract_values',

    // Search
    SEARCH_RELEASES: '/ui/releases/search',
    SEARCH_BY_OCID: '/ui/releases/search_by_ocid',

    // Datasets
    AVAILABLE_DATASETS: '/ui/data_set/available_datasets',
    DOWNLOAD_DATASET: '/ui/data_set/download',
  },

  // Default pagination
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,

  // Financial year format (YYYY/YYYY)
  getCurrentFinancialYear: (): string => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    // Rwanda fiscal year runs July to June
    if (month >= 6) { // July onwards
      return `${year}/${year + 1}`;
    }
    return `${year - 1}/${year}`;
  },
};

export default API_CONFIG;
