import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import {
  Building,
  Users,
  Search,
  RefreshCw,
  Loader2,
  Wifi,
  Building2,
  Briefcase,
  Globe,
} from 'lucide-react';
import Layout from '../components/Layout';
import { isAuthenticated } from '../lib/auth';
import { useProcuringEntities, useSupplyingEntities } from '../hooks/useEntities';
import { entitiesApi } from '../lib/api';

type TabType = 'buyers' | 'suppliers';

export default function Entities() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('buyers');

  const {
    entities: procuringEntities,
    filteredEntities: filteredBuyers,
    loading: buyersLoading,
    error: buyersError,
    search: searchBuyers,
    searchQuery: buyerSearch,
    refetch: refetchBuyers,
  } = useProcuringEntities();

  const {
    entities: supplyingEntities,
    filteredEntities: filteredSuppliers,
    loading: suppliersLoading,
    error: suppliersError,
    search: searchSuppliers,
    searchQuery: supplierSearch,
    refetch: refetchSuppliers,
  } = useSupplyingEntities();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  const loading = activeTab === 'buyers' ? buyersLoading : suppliersLoading;
  const error = activeTab === 'buyers' ? buyersError : suppliersError;
  const entities = activeTab === 'buyers' ? filteredBuyers : filteredSuppliers;
  const searchQuery = activeTab === 'buyers' ? buyerSearch : supplierSearch;
  const search = activeTab === 'buyers' ? searchBuyers : searchSuppliers;
  const refetch = activeTab === 'buyers' ? refetchBuyers : refetchSuppliers;
  const totalCount = activeTab === 'buyers' ? procuringEntities.length : supplyingEntities.length;

  // Categorize entities
  const categorizeEntity = (name: string): 'Government' | 'Private' | 'NGO' | 'Unknown' => {
    return entitiesApi.categorize(name);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Government': return 'bg-blue-100 text-blue-800';
      case 'Private': return 'bg-green-100 text-green-800';
      case 'NGO': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Government': return <Building2 className="w-4 h-4" />;
      case 'Private': return <Briefcase className="w-4 h-4" />;
      case 'NGO': return <Globe className="w-4 h-4" />;
      default: return <Building className="w-4 h-4" />;
    }
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Entities Directory</h1>
            <p className="text-gray-600">Browse all procuring entities and suppliers</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-green-100 text-green-800">
              <Wifi className="w-4 h-4" />
              Live Data
            </div>
            <button
              onClick={() => refetch()}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            onClick={() => setActiveTab('buyers')}
            className={`cursor-pointer rounded-lg p-6 transition-all ${
              activeTab === 'buyers'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-white border border-gray-200 hover:shadow-md'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className={activeTab === 'buyers' ? 'text-blue-100' : 'text-gray-600'}>Procuring Entities</p>
                <p className="text-3xl font-bold mt-1">{procuringEntities.length.toLocaleString()}</p>
                <p className={`text-sm mt-2 ${activeTab === 'buyers' ? 'text-blue-200' : 'text-gray-500'}`}>
                  Government buyers & institutions
                </p>
              </div>
              <Building className={`w-12 h-12 ${activeTab === 'buyers' ? 'text-blue-200' : 'text-blue-600'}`} />
            </div>
          </div>

          <div
            onClick={() => setActiveTab('suppliers')}
            className={`cursor-pointer rounded-lg p-6 transition-all ${
              activeTab === 'suppliers'
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-white border border-gray-200 hover:shadow-md'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className={activeTab === 'suppliers' ? 'text-green-100' : 'text-gray-600'}>Suppliers</p>
                <p className="text-3xl font-bold mt-1">{supplyingEntities.length.toLocaleString()}</p>
                <p className={`text-sm mt-2 ${activeTab === 'suppliers' ? 'text-green-200' : 'text-gray-500'}`}>
                  Registered vendors & contractors
                </p>
              </div>
              <Users className={`w-12 h-12 ${activeTab === 'suppliers' ? 'text-green-200' : 'text-green-600'}`} />
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => search(e.target.value)}
              placeholder={`Search ${activeTab === 'buyers' ? 'procuring entities' : 'suppliers'}...`}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-sm text-gray-600">
            <span>
              Showing {entities.length.toLocaleString()} of {totalCount.toLocaleString()} {activeTab === 'buyers' ? 'entities' : 'suppliers'}
            </span>
            {searchQuery && (
              <button onClick={() => search('')} className="text-blue-600 hover:underline">
                Clear search
              </button>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            <p className="font-medium">Error loading entities</p>
            <p className="text-sm mt-1">{error.message}</p>
          </div>
        )}

        {/* Entities List */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-200 bg-gray-50">
            <h2 className="font-semibold text-gray-900">
              {activeTab === 'buyers' ? 'Procuring Entities' : 'Suppliers'} ({entities.length})
            </h2>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <span className="ml-3 text-gray-600">Loading entities...</span>
            </div>
          ) : (
            <div className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
              {entities.slice(0, 100).map((entity, index) => {
                const category = categorizeEntity(entity);
                return (
                  <div
                    key={index}
                    className="p-4 hover:bg-gray-50 transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className={`p-2 rounded-lg ${getCategoryColor(category)}`}>
                        {getCategoryIcon(category)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 truncate">{entity}</p>
                        <p className="text-sm text-gray-500">#{index + 1}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(category)}`}>
                      {category}
                    </span>
                  </div>
                );
              })}
              {entities.length === 0 && (
                <div className="p-12 text-center text-gray-500">
                  {searchQuery ? 'No entities match your search' : 'No entities found'}
                </div>
              )}
              {entities.length > 100 && (
                <div className="p-4 text-center text-gray-500 bg-gray-50">
                  Showing first 100 results. Use search to filter.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Data Source */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-2 rounded-lg">
              <Wifi className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Live Data Source</p>
              <p className="text-sm text-gray-600">OCDS API - Entity Registry</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
