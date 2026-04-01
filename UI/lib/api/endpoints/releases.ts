/**
 * OCDS Releases API Endpoints
 * Handles fetching tenders/releases from the OCDS API
 */

import { get } from '../client';
import { apiCache, withCache } from '../cache';
import { API_CONFIG } from '../config';
import type {
  OCDSReleasePackage,
  OCDSRelease,
  ReleasesQueryParams,
  SearchQueryParams,
  SearchReleasesResponse,
} from '../types';

/**
 * Fetch all releases with pagination and filtering
 */
export async function getAllReleases(
  params: ReleasesQueryParams = {}
): Promise<OCDSReleasePackage> {
  const queryParams: Record<string, any> = {
    limit: params.limit || API_CONFIG.DEFAULT_LIMIT,
    offset: params.offset || 0,
  };

  if (params.date_from) queryParams.date_from = params.date_from;
  if (params.date_to) queryParams.date_to = params.date_to;
  if (params.sort_field) queryParams.sort_field = params.sort_field;
  if (params.sort_direction) queryParams.sort_direction = params.sort_direction;

  const cacheKey = apiCache.generateKey(API_CONFIG.ENDPOINTS.RELEASES_ALL, queryParams);

  return withCache(
    cacheKey,
    API_CONFIG.CACHE_TTL.RELEASES,
    () => get<OCDSReleasePackage>(API_CONFIG.ENDPOINTS.RELEASES_ALL, queryParams)
  );
}

/**
 * Fetch a single release by OCID
 */
export async function getReleaseByOcid(ocid: string): Promise<OCDSRelease> {
  const cacheKey = apiCache.generateKey(API_CONFIG.ENDPOINTS.RELEASE_BY_OCID, { ocid });

  return withCache(
    cacheKey,
    API_CONFIG.CACHE_TTL.RELEASES,
    () => get<OCDSRelease>(`${API_CONFIG.ENDPOINTS.RELEASE_BY_OCID}`, { ocid })
  );
}

/**
 * Search releases with query parameters
 */
export async function searchReleases(
  params: SearchQueryParams
): Promise<SearchReleasesResponse> {
  const queryParams: Record<string, any> = {
    query: params.query,
    procuring_type: params.procuring_type,
  };

  if (params.year) queryParams.year = params.year;
  if (params.procuring_entity) queryParams.procuring_entity = params.procuring_entity;
  if (params.page) queryParams.page = params.page;
  if (params.page_size) queryParams.page_size = params.page_size;

  const cacheKey = apiCache.generateKey(API_CONFIG.ENDPOINTS.SEARCH_RELEASES, queryParams);

  return withCache(
    cacheKey,
    API_CONFIG.CACHE_TTL.RELEASES,
    () => get<SearchReleasesResponse>(API_CONFIG.ENDPOINTS.SEARCH_RELEASES, queryParams)
  );
}

/**
 * Search release by OCID
 * Note: API returns a single object, we wrap it in an array for consistency
 */
export async function searchByOcid(ocid: string): Promise<OCDSRelease[]> {
  const cacheKey = apiCache.generateKey(API_CONFIG.ENDPOINTS.SEARCH_BY_OCID, { ocid });

  return withCache(
    cacheKey,
    API_CONFIG.CACHE_TTL.RELEASES,
    async () => {
      try {
        const result = await get<OCDSRelease>(API_CONFIG.ENDPOINTS.SEARCH_BY_OCID, { ocid });
        // API returns single object, wrap in array
        return result ? [result] : [];
      } catch (error: any) {
        // If not found, return empty array instead of throwing
        if (error?.statusCode === 404 || error?.message?.includes('not found')) {
          return [];
        }
        throw error;
      }
    }
  );
}

/**
 * Get recent releases (convenience method)
 */
export async function getRecentReleases(limit: number = 10): Promise<OCDSRelease[]> {
  const response = await getAllReleases({
    limit,
    sort_field: 'date',
    sort_direction: 'desc',
  });

  return response.releases || [];
}

/**
 * Get releases by date range
 */
export async function getReleasesByDateRange(
  dateFrom: string,
  dateTo: string,
  limit: number = 100
): Promise<OCDSRelease[]> {
  const response = await getAllReleases({
    date_from: dateFrom,
    date_to: dateTo,
    limit,
    sort_field: 'date',
    sort_direction: 'desc',
  });

  return response.releases || [];
}

/**
 * Get all releases (paginated fetch)
 * Warning: This can be slow for large datasets
 */
export async function getAllReleasesComplete(
  maxPages: number = 10
): Promise<OCDSRelease[]> {
  const allReleases: OCDSRelease[] = [];
  let offset = 0;
  const limit = API_CONFIG.MAX_LIMIT;
  let page = 0;

  while (page < maxPages) {
    const response = await getAllReleases({ offset, limit });
    const releases = response.releases || [];

    if (releases.length === 0) break;

    allReleases.push(...releases);
    offset += limit;
    page++;

    // If we got less than the limit, we've reached the end
    if (releases.length < limit) break;
  }

  return allReleases;
}

export const releasesApi = {
  getAll: getAllReleases,
  getByOcid: getReleaseByOcid,
  search: searchReleases,
  searchByOcid,
  getRecent: getRecentReleases,
  getByDateRange: getReleasesByDateRange,
  getAllComplete: getAllReleasesComplete,
};

export default releasesApi;
