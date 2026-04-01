import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import {
  Trophy,
  Building,
  Users,
  RefreshCw,
  Loader2,
  Wifi,
  TrendingUp,
  Medal,
  Crown,
  Award,
} from 'lucide-react';
import Layout from '../components/Layout';
import { isAuthenticated } from '../lib/auth';
import { useRankings } from '../hooks/useDashboardStats';

export default function Rankings() {
  const router = useRouter();
  const [quantity, setQuantity] = useState(20);

  const {
    suppliers: topSuppliers,
    buyers: topBuyers,
    loading,
    error,
    refetch,
  } = useRankings({ quantity });

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-5 h-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
    if (rank === 3) return <Medal className="w-5 h-5 text-amber-600" />;
    return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-gray-500">{rank}</span>;
  };

  const getRankBg = (rank: number) => {
    if (rank === 1) return 'bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-300';
    if (rank === 2) return 'bg-gradient-to-r from-gray-50 to-gray-100 border-gray-300';
    if (rank === 3) return 'bg-gradient-to-r from-amber-50 to-amber-100 border-amber-300';
    return 'bg-white border-gray-200';
  };

  if (loading) {
    return (
      <Layout>
        <div className="p-6 flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Rankings</h2>
            <p className="text-gray-600">Fetching top suppliers and buyers...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Rankings</h1>
            <p className="text-gray-600">Top suppliers and procuring entities by awarded value</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value={10}>Top 10</option>
              <option value={20}>Top 20</option>
              <option value={50}>Top 50</option>
            </select>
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

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            <p className="font-medium">Error loading rankings</p>
            <p className="text-sm mt-1">{error.message}</p>
          </div>
        )}

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Top Suppliers</p>
                <p className="text-3xl font-bold mt-1">{topSuppliers.length}</p>
                <p className="text-blue-200 text-sm mt-2">By awarded contract value</p>
              </div>
              <Users className="w-12 h-12 text-blue-200" />
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Top Procuring Entities</p>
                <p className="text-3xl font-bold mt-1">{topBuyers.length}</p>
                <p className="text-green-200 text-sm mt-2">By procurement value</p>
              </div>
              <Building className="w-12 h-12 text-green-200" />
            </div>
          </div>
        </div>

        {/* Rankings Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Suppliers */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-blue-100">
              <div className="flex items-center gap-3">
                <Trophy className="w-6 h-6 text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-900">Top Suppliers</h2>
              </div>
              <p className="text-sm text-gray-600 mt-1">Ranked by total awarded contract value</p>
            </div>
            <div className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
              {topSuppliers.map((supplier) => (
                <div
                  key={supplier.rank}
                  className={`p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors border-l-4 ${getRankBg(supplier.rank)}`}
                >
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    {getRankIcon(supplier.rank)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{supplier.name}</p>
                    <p className="text-sm text-gray-500">Rank #{supplier.rank}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-blue-600">{supplier.formattedValue}</p>
                    <p className="text-xs text-gray-500">Awarded</p>
                  </div>
                </div>
              ))}
              {topSuppliers.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  No supplier data available
                </div>
              )}
            </div>
          </div>

          {/* Top Buyers */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-green-50 to-green-100">
              <div className="flex items-center gap-3">
                <Award className="w-6 h-6 text-green-600" />
                <h2 className="text-lg font-semibold text-gray-900">Top Procuring Entities</h2>
              </div>
              <p className="text-sm text-gray-600 mt-1">Ranked by total procurement value</p>
            </div>
            <div className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
              {topBuyers.map((buyer) => (
                <div
                  key={buyer.rank}
                  className={`p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors border-l-4 ${getRankBg(buyer.rank)}`}
                >
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                    {getRankIcon(buyer.rank)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{buyer.name}</p>
                    <p className="text-sm text-gray-500">Rank #{buyer.rank}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">{buyer.formattedValue}</p>
                    <p className="text-xs text-gray-500">Procured</p>
                  </div>
                </div>
              ))}
              {topBuyers.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  No buyer data available
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Data Source */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-green-100 p-2 rounded-lg">
                <Wifi className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Live Data Source</p>
                <p className="text-sm text-gray-600">OCDS API - FY 2025/2026 Rankings</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">Financial Year 2025/2026</p>
              <p className="text-xs text-gray-500">Updated in real-time</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
