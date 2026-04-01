import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/router';
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  Calendar,
  RefreshCw,
  Loader2,
  Wifi,
  DollarSign,
  FileText,
  Users,
  Building,
  Award,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import Layout from '../components/Layout';
import { isAuthenticated } from '../lib/auth';
import { summariesApi } from '../lib/api';
import type { YearSummary } from '../lib/api/types';

export default function Analytics() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [summaries, setSummaries] = useState<Map<number, YearSummary>>(new Map());
  const [selectedYear, setSelectedYear] = useState(2025);

  const years = [2023, 2024, 2025];

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await summariesApi.getForYears(years);
      setSummaries(data);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Transform data for charts
  const trendData = useMemo(() => {
    return years.map(year => {
      const summary = summaries.get(year);
      return {
        year: year.toString(),
        tenders: summary?.published_tenders || 0,
        awards: summary?.awards || 0,
        suppliers: summary?.registered_suppliers || 0,
        entities: summary?.published_procurement_entities || 0,
        value: summary?.awarded_procurement_value || 0,
      };
    });
  }, [summaries]);

  // Calculate growth rates
  const growthRates = useMemo(() => {
    const current = summaries.get(2025);
    const previous = summaries.get(2024);

    if (!current || !previous) return null;

    const calcGrowth = (curr: number, prev: number) => {
      if (prev === 0) return curr > 0 ? 100 : 0;
      return ((curr - prev) / prev) * 100;
    };

    return {
      tenders: calcGrowth(current.published_tenders, previous.published_tenders),
      awards: calcGrowth(current.awards, previous.awards),
      suppliers: calcGrowth(current.registered_suppliers, previous.registered_suppliers),
      value: calcGrowth(current.awarded_procurement_value, previous.awarded_procurement_value),
    };
  }, [summaries]);

  const formatCurrency = (value: number): string => {
    if (value >= 1_000_000_000_000) return `${(value / 1_000_000_000_000).toFixed(1)}T`;
    if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B`;
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
    if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
    return value.toString();
  };

  const selectedSummary = summaries.get(selectedYear);

  if (loading) {
    return (
      <Layout>
        <div className="p-6 flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Analytics</h2>
            <p className="text-gray-600">Fetching historical data...</p>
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics</h1>
            <p className="text-gray-600">Year-over-year procurement trends and insights</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-green-100 text-green-800">
              <Wifi className="w-4 h-4" />
              Live Data
            </div>
            <button
              onClick={fetchData}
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
            <p className="font-medium">Error loading analytics</p>
            <p className="text-sm mt-1">{error.message}</p>
          </div>
        )}

        {/* Growth Cards */}
        {growthRates && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <FileText className="w-8 h-8 text-blue-600" />
                <span className={`flex items-center text-sm font-medium ${growthRates.tenders >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {growthRates.tenders >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                  {Math.abs(growthRates.tenders).toFixed(1)}%
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{summaries.get(2025)?.published_tenders.toLocaleString() || 0}</p>
              <p className="text-sm text-gray-600">Published Tenders</p>
              <p className="text-xs text-gray-500 mt-1">vs 2024</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <Award className="w-8 h-8 text-green-600" />
                <span className={`flex items-center text-sm font-medium ${growthRates.awards >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {growthRates.awards >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                  {Math.abs(growthRates.awards).toFixed(1)}%
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{summaries.get(2025)?.awards.toLocaleString() || 0}</p>
              <p className="text-sm text-gray-600">Total Awards</p>
              <p className="text-xs text-gray-500 mt-1">vs 2024</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <Users className="w-8 h-8 text-purple-600" />
                <span className={`flex items-center text-sm font-medium ${growthRates.suppliers >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {growthRates.suppliers >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                  {Math.abs(growthRates.suppliers).toFixed(1)}%
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{summaries.get(2025)?.registered_suppliers.toLocaleString() || 0}</p>
              <p className="text-sm text-gray-600">Registered Suppliers</p>
              <p className="text-xs text-gray-500 mt-1">vs 2024</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <DollarSign className="w-8 h-8 text-yellow-600" />
                <span className={`flex items-center text-sm font-medium ${growthRates.value >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {growthRates.value >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                  {Math.abs(growthRates.value).toFixed(1)}%
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(summaries.get(2025)?.awarded_procurement_value || 0)} RWF</p>
              <p className="text-sm text-gray-600">Awarded Value</p>
              <p className="text-xs text-gray-500 mt-1">vs 2024</p>
            </div>
          </div>
        )}

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Tenders Trend */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Tenders & Awards Trend</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="year" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip />
                <Legend />
                <Bar dataKey="tenders" name="Published Tenders" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="awards" name="Awards" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Suppliers Trend */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Suppliers & Entities Growth</h2>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="year" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="suppliers" name="Registered Suppliers" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                <Area type="monotone" dataKey="entities" name="Procuring Entities" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Year Selector and Details */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Year Details</h2>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          </div>

          {selectedSummary ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-2xl font-bold text-blue-600">{selectedSummary.published_tenders.toLocaleString()}</p>
                <p className="text-sm text-gray-600">Tenders</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="text-2xl font-bold text-green-600">{selectedSummary.awards.toLocaleString()}</p>
                <p className="text-sm text-gray-600">Awards</p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <p className="text-2xl font-bold text-purple-600">{selectedSummary.registered_suppliers.toLocaleString()}</p>
                <p className="text-sm text-gray-600">Suppliers</p>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <p className="text-2xl font-bold text-yellow-600">{selectedSummary.awarded_suppliers.toLocaleString()}</p>
                <p className="text-sm text-gray-600">Awarded Suppliers</p>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <p className="text-2xl font-bold text-orange-600">{selectedSummary.published_procurement_entities.toLocaleString()}</p>
                <p className="text-sm text-gray-600">Entities</p>
              </div>
              <div className="text-center p-4 bg-pink-50 rounded-lg">
                <p className="text-2xl font-bold text-pink-600">{selectedSummary.procurement_plans.toLocaleString()}</p>
                <p className="text-sm text-gray-600">Plans</p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No data available for {selectedYear}
            </div>
          )}
        </div>

        {/* Awarded Value Trend */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Awarded Procurement Value (RWF)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="year" stroke="#6b7280" />
              <YAxis stroke="#6b7280" tickFormatter={(value) => formatCurrency(value)} />
              <Tooltip formatter={(value: number) => [`${formatCurrency(value)} RWF`, 'Awarded Value']} />
              <Legend />
              <Line
                type="monotone"
                dataKey="value"
                name="Awarded Value"
                stroke="#ef4444"
                strokeWidth={3}
                dot={{ fill: '#ef4444', strokeWidth: 2, r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Data Source */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-2 rounded-lg">
              <Wifi className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Live Data Source</p>
              <p className="text-sm text-gray-600">OCDS API - Annual Summaries (2023-2025)</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
