/**
 * OCDS Entities API Endpoints
 * Handles fetching procuring and supplying entities
 */

import { get } from '../client';
import { apiCache, withCache } from '../cache';
import { API_CONFIG } from '../config';
import type { EntitiesResponse, DatasetsResponse } from '../types';

/**
 * Fetch all procuring entities (buyers)
 */
export async function getProcuringEntities(): Promise<string[]> {
  const cacheKey = apiCache.generateKey(API_CONFIG.ENDPOINTS.PROCURING_ENTITIES, {});

  const response = await withCache(
    cacheKey,
    API_CONFIG.CACHE_TTL.ENTITIES,
    () => get<EntitiesResponse>(API_CONFIG.ENDPOINTS.PROCURING_ENTITIES)
  );

  return response.pe_list || [];
}

/**
 * Fetch all supplying entities (suppliers)
 */
export async function getSupplyingEntities(): Promise<string[]> {
  const cacheKey = apiCache.generateKey(API_CONFIG.ENDPOINTS.SUPPLYING_ENTITIES, {});

  const response = await withCache(
    cacheKey,
    API_CONFIG.CACHE_TTL.ENTITIES,
    () => get<EntitiesResponse>(API_CONFIG.ENDPOINTS.SUPPLYING_ENTITIES)
  );

  return response.pe_list || [];
}

/**
 * Search procuring entities by name (client-side filter)
 */
export async function searchProcuringEntities(query: string): Promise<string[]> {
  const entities = await getProcuringEntities();
  const lowerQuery = query.toLowerCase();

  return entities.filter(entity =>
    entity.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Search supplying entities by name (client-side filter)
 */
export async function searchSupplyingEntities(query: string): Promise<string[]> {
  const entities = await getSupplyingEntities();
  const lowerQuery = query.toLowerCase();

  return entities.filter(entity =>
    entity.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Get available datasets for download
 */
export async function getAvailableDatasets(): Promise<Record<string, string[]>> {
  const cacheKey = apiCache.generateKey(API_CONFIG.ENDPOINTS.AVAILABLE_DATASETS, {});

  const response = await withCache(
    cacheKey,
    API_CONFIG.CACHE_TTL.DATASETS,
    () => get<DatasetsResponse>(API_CONFIG.ENDPOINTS.AVAILABLE_DATASETS)
  );

  return response.datasets || {};
}

/**
 * Get dataset download URL
 */
export function getDatasetDownloadUrl(year: string, monthFile: string): string {
  const baseUrl = API_CONFIG.BASE_URL;
  const params = new URLSearchParams({ year, month_file: monthFile });
  return `${baseUrl}${API_CONFIG.ENDPOINTS.DOWNLOAD_DATASET}?${params.toString()}`;
}

/**
 * Get entity statistics
 */
export async function getEntityStats(): Promise<{
  procuringCount: number;
  supplyingCount: number;
}> {
  const [procuring, supplying] = await Promise.all([
    getProcuringEntities(),
    getSupplyingEntities(),
  ]);

  return {
    procuringCount: procuring.length,
    supplyingCount: supplying.length,
  };
}

/**
 * Categorize entity by name (heuristic)
 */
export function categorizeEntity(name: string): 'Government' | 'Private' | 'NGO' | 'Unknown' {
  const nameLower = name.toLowerCase();

  // Government indicators
  const govKeywords = [
    'ministry', 'district', 'sector', 'cell', 'village',
    'authority', 'board', 'agency', 'commission', 'office',
    'rwanda', 'national', 'public', 'government', 'state',
    'rdb', 'rra', 'rppa', 'risa', 'minict', 'mininfra',
    'health center', 'hospital', 'school', 'university',
    'prison', 'police', 'military', 'army', 'defense',
    'city', 'kigali', 'province'
  ];

  // NGO indicators
  const ngoKeywords = [
    'ngo', 'undp', 'unicef', 'world bank', 'usaid',
    'foundation', 'association', 'organization', 'ong',
    'charity', 'relief', 'humanitarian', 'development',
    'red cross', 'caritas', 'care', 'oxfam'
  ];

  // Check for government
  for (const keyword of govKeywords) {
    if (nameLower.includes(keyword)) {
      return 'Government';
    }
  }

  // Check for NGO
  for (const keyword of ngoKeywords) {
    if (nameLower.includes(keyword)) {
      return 'NGO';
    }
  }

  // Check for common company suffixes (Private)
  const privateKeywords = ['ltd', 'limited', 'plc', 's.a.', 'sarl', 'company', 'corp', 'inc'];
  for (const keyword of privateKeywords) {
    if (nameLower.includes(keyword)) {
      return 'Private';
    }
  }

  return 'Unknown';
}

export const entitiesApi = {
  getProcuring: getProcuringEntities,
  getSupplying: getSupplyingEntities,
  searchProcuring: searchProcuringEntities,
  searchSupplying: searchSupplyingEntities,
  getAvailableDatasets,
  getDatasetDownloadUrl,
  getStats: getEntityStats,
  categorize: categorizeEntity,
};

export default entitiesApi;
