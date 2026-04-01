import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/router';
import {
  FileText,
  TrendingUp,
  CheckCircle,
  Building,
  Shield,
  BarChart3,
  Clock,
  Eye,
  RefreshCw,
  FileCheck,
  XCircle,
  AlertCircle,
  Wifi,
  Loader2,
  DollarSign,
  Users,
  Award,
  ArrowUp,
} from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import Layout from '../components/Layout';
import { isAuthenticated } from '../lib/auth';
import { formatNumber } from '../lib/utils';

// Hooks for live data
import { useTenders } from '../hooks/useTenders';
import { useDashboardStats, useRankings } from '../hooks/useDashboardStats';

export default function Dashboard() {
  const router = useRouter();
  const [currentTime, setCurrentTime] = useState(new Date());

  // Live data hooks
  const { stats, loading: statsLoading, error: statsError, refetch: refetchStats } = useDashboardStats();
  const { tenders: liveTenders, loading: tendersLoading, error: tendersError, refetch: refetchTenders } = useTenders({
    limit: 10,
    itOnly: true,
    useAIClassification: true,
  });
  const { suppliers: topSuppliers, buyers: topBuyers, loading: rankingsLoading } = useRankings({ quantity: 5 });

  const isLoading = statsLoading || tendersLoading;
  const hasError = statsError || tendersError;

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Refresh all data
  const handleRefresh = async () => {
    await Promise.all([refetchStats(), refetchTenders()]);
  };

  // Calculate tender distribution by status from live data
  const tenderStatusDistribution = useMemo(() => {
    const statusCounts: Record<string, number> = {};
    liveTenders.forEach(tender => {
      const status = tender.complianceStatus || 'pending';
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });
    return Object.entries(statusCounts).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1).replace('-', ' '),
      value,
      color: name === 'compliant' ? '#10b981' : name === 'non-compliant' ? '#ef4444' : name === 'pending' ? '#6b7280' : '#f59e0b'
    }));
  }, [liveTenders]);

  // Calculate tender type distribution from live data
  const tenderTypeDistribution = useMemo(() => {
    const typeCounts: Record<string, number> = {};
    liveTenders.forEach(tender => {
      const type = tender.type || 'Other';
      typeCounts[type] = (typeCounts[type] || 0) + 1;
    });
    return Object.entries(typeCounts).map(([name, value]) => ({
      name,
      value,
      color: name === 'Government' ? '#3b82f6' : name === 'Private' ? '#10b981' : '#8b5cf6'
    }));
  }, [liveTenders]);

  // Format currency for display
  const formatCurrency = (value: number): string => {
    if (value >= 1_000_000_000_000) {
      return `${(value / 1_000_000_000_000).toFixed(1)}T RWF`;
    }
    if (value >= 1_000_000_000) {
      return `${(value / 1_000_000_000).toFixed(1)}B RWF`;
    }
    if (value >= 1_000_000) {
      return `${(value / 1_000_000).toFixed(1)}M RWF`;
    }
    return `${formatNumber(value)} RWF`;
  };

  const getComplianceColor = (status: string) => {
    switch (status) {
      case 'compliant':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'non-compliant':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'under-review':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'pending':
        return 'text-gray-600 bg-gray-50 border-gray-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  // Loading state
  if (isLoading && !stats.totalTendersScraped) {
    return (
      <Layout>
        <div className="p-6 flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Dashboard</h2>
            <p className="text-gray-600">Fetching live data from OCDS API...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Error Banner */}
        {hasError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
            <XCircle className="w-5 h-5 text-red-600" />
            <div>
              <p className="font-medium text-red-800">Error loading data</p>
              <p className="text-sm text-red-600">{statsError?.message || tendersError?.message}</p>
            </div>
            <button onClick={handleRefresh} className="ml-auto px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700">
              Retry
            </button>
          </div>
        )}

        {/* Header */}
        <div className="flex justify-between items-start">
          <div className="flex items-start gap-4">
            <img
              src="/risalogo.jpg"
              alt="RISA Logo"
              className="w-16 h-16 object-contain rounded-lg border-2 border-gray-200"
            />
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                A.R.C Dashboard
              </h1>
              <p className="text-gray-600">
                AI Review for Compliance - Rwanda IT Tender Monitoring System
              </p>
              <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                Ministry of ICT & RISA • {currentTime.toLocaleString('en-RW', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                })}
                <span className="flex items-center gap-1 text-green-600 font-medium">
                  <Wifi className="w-3 h-3" /> Live Data
                </span>
              </p>
            </div>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            {isLoading ? 'Loading...' : 'Refresh Data'}
          </button>
        </div>

        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1">Total Tenders</p>
                <p className="text-3xl font-bold text-gray-900 mb-2">
                  {formatNumber(stats.totalTendersScraped)}
                </p>
                <div className="flex items-center gap-1">
                  <ArrowUp className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-green-600">
                    FY 2025/2026
                  </span>
                </div>
              </div>
              <div className="bg-blue-50 text-blue-600 p-3 rounded-lg">
                <FileText className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1">Procuring Entities</p>
                <p className="text-3xl font-bold text-gray-900 mb-2">
                  {formatNumber(stats.governmentTenders)}
                </p>
                <span className="text-sm font-medium text-blue-600">Active Entities</span>
              </div>
              <div className="bg-green-50 text-green-600 p-3 rounded-lg">
                <Building className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1">Registered Suppliers</p>
                <p className="text-3xl font-bold text-gray-900 mb-2">
                  {formatNumber(stats.registeredSuppliers)}
                </p>
                <span className="text-sm font-medium text-purple-600">Verified Suppliers</span>
              </div>
              <div className="bg-purple-50 text-purple-600 p-3 rounded-lg">
                <Users className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1">Awarded Value</p>
                <p className="text-3xl font-bold text-gray-900 mb-2">
                  {formatCurrency(stats.totalAwardedValue)}
                </p>
                <span className="text-sm font-medium text-green-600">Total Awarded</span>
              </div>
              <div className="bg-yellow-50 text-yellow-600 p-3 rounded-lg">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Procurement Plans</p>
                <p className="text-3xl font-bold mt-1">{formatNumber(stats.procurementPlans)}</p>
              </div>
              <BarChart3 className="w-10 h-10 text-blue-200" />
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Total Awards</p>
                <p className="text-3xl font-bold mt-1">{formatNumber(stats.totalAwards)}</p>
              </div>
              <Award className="w-10 h-10 text-green-200" />
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">Awarded Suppliers</p>
                <p className="text-3xl font-bold mt-1">{formatNumber(stats.awardedSuppliers)}</p>
              </div>
              <Shield className="w-10 h-10 text-purple-200" />
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Tender Type Distribution */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Tender Type Distribution</h2>
              <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">Live Data</span>
            </div>
            {tenderTypeDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={tenderTypeDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    dataKey="value"
                  >
                    {tenderTypeDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[250px] text-gray-500">
                No tender data available
              </div>
            )}
          </div>

          {/* Compliance Status Distribution */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Compliance Status</h2>
              <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">Live Data</span>
            </div>
            {tenderStatusDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={tenderStatusDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {tenderStatusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[250px] text-gray-500">
                No compliance data available
              </div>
            )}
          </div>
        </div>

        {/* Recent Tenders and Top Rankings */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Tenders */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Recent Tenders</h2>
              <div className="flex items-center gap-2">
                <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">Live</span>
                <Eye className="w-5 h-5 text-gray-400" />
              </div>
            </div>
            {tendersLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="animate-pulse border border-gray-200 rounded-lg p-4">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {liveTenders.slice(0, 5).map((tender, index) => (
                  <div key={`${tender.id}-${index}`} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 text-sm mb-1 line-clamp-1">{tender.title}</h3>
                        <p className="text-xs text-gray-600">{tender.organization}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getComplianceColor(tender.complianceStatus)}`}>
                        {tender.complianceStatus === 'compliant' && <CheckCircle className="w-3 h-3 inline mr-1" />}
                        {tender.complianceStatus === 'non-compliant' && <XCircle className="w-3 h-3 inline mr-1" />}
                        {tender.complianceStatus === 'under-review' && <AlertCircle className="w-3 h-3 inline mr-1" />}
                        {tender.complianceStatus === 'pending' && <Clock className="w-3 h-3 inline mr-1" />}
                        {tender.complianceStatus.replace('-', ' ').toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <FileCheck className="w-3 h-3" />
                        {tender.budget > 0 ? formatCurrency(tender.budget) : 'Budget TBD'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(tender.publishedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
                {liveTenders.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No tenders found
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Top Suppliers */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Top Suppliers</h2>
              <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">Live Data</span>
            </div>
            {rankingsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="animate-pulse flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
                    <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-1"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {topSuppliers.map((supplier) => (
                  <div key={supplier.rank} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-sm">
                        {supplier.rank}
                      </span>
                      <p className="font-medium text-sm text-gray-900">{supplier.name}</p>
                    </div>
                    <p className="text-sm font-semibold text-gray-700">{supplier.formattedValue}</p>
                  </div>
                ))}
                {topSuppliers.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No supplier data available
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Top Procuring Entities */}
        {topBuyers.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Top Procuring Entities</h2>
              <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">Live Data</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {topBuyers.map((buyer) => (
                <div key={buyer.rank} className="border border-gray-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow">
                  <span className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-2">
                    {buyer.rank}
                  </span>
                  <p className="font-medium text-sm text-gray-900 mb-1 line-clamp-2">{buyer.name}</p>
                  <p className="text-xs font-semibold text-green-600">{buyer.formattedValue}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Data Source Info */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-green-100 p-2 rounded-lg">
                <Wifi className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Live Data Source</p>
                <p className="text-sm text-gray-600">OCDS API - Rwanda Public Procurement Authority (RPPA)</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">Financial Year 2025/2026</p>
              <p className="text-xs text-gray-500">Last updated: {currentTime.toLocaleTimeString()}</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
