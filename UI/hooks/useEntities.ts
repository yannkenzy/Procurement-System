/**
 * useEntities Hook
 * Fetches and manages entity data (procuring/supplying) from OCDS API
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { entitiesApi } from '../lib/api';

interface UseEntitiesResult {
  entities: string[];
  filteredEntities: string[];
  loading: boolean;
  error: Error | null;
  search: (query: string) => void;
  searchQuery: string;
  refetch: () => Promise<void>;
}

/**
 * Hook for fetching procuring entities (buyers)
 */
export function useProcuringEntities(): UseEntitiesResult {
  const [entities, setEntities] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchEntities = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await entitiesApi.getProcuring();
      setEntities(data);
    } catch (err) {
      console.error('Failed to fetch procuring entities:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEntities();
  }, [fetchEntities]);

  const filteredEntities = useMemo(() => {
    if (!searchQuery.trim()) return entities;
    const lowerQuery = searchQuery.toLowerCase();
    return entities.filter(entity =>
      entity.toLowerCase().includes(lowerQuery)
    );
  }, [entities, searchQuery]);

  return {
    entities,
    filteredEntities,
    loading,
    error,
    search: setSearchQuery,
    searchQuery,
    refetch: fetchEntities,
  };
}

/**
 * Hook for fetching supplying entities (suppliers)
 */
export function useSupplyingEntities(): UseEntitiesResult {
  const [entities, setEntities] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchEntities = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await entitiesApi.getSupplying();
      setEntities(data);
    } catch (err) {
      console.error('Failed to fetch supplying entities:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEntities();
  }, [fetchEntities]);

  const filteredEntities = useMemo(() => {
    if (!searchQuery.trim()) return entities;
    const lowerQuery = searchQuery.toLowerCase();
    return entities.filter(entity =>
      entity.toLowerCase().includes(lowerQuery)
    );
  }, [entities, searchQuery]);

  return {
    entities,
    filteredEntities,
    loading,
    error,
    search: setSearchQuery,
    searchQuery,
    refetch: fetchEntities,
  };
}

/**
 * Hook for entity statistics
 */
export function useEntityStats() {
  const [stats, setStats] = useState<{
    procuringCount: number;
    supplyingCount: number;
  }>({ procuringCount: 0, supplyingCount: 0 });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await entitiesApi.getStats();
        setStats(data);
      } catch (err) {
        console.error('Failed to fetch entity stats:', err);
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return { stats, loading, error };
}

/**
 * Hook for available datasets
 */
export function useAvailableDatasets() {
  const [datasets, setDatasets] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchDatasets = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await entitiesApi.getAvailableDatasets();
        setDatasets(data);
      } catch (err) {
        console.error('Failed to fetch datasets:', err);
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchDatasets();
  }, []);

  const years = useMemo(() => Object.keys(datasets).sort((a, b) => Number(b) - Number(a)), [datasets]);

  const getDownloadUrl = useCallback((year: string, file: string) => {
    return entitiesApi.getDatasetDownloadUrl(year, file);
  }, []);

  return { datasets, years, loading, error, getDownloadUrl };
}

export default {
  useProcuringEntities,
  useSupplyingEntities,
  useEntityStats,
  useAvailableDatasets,
};
