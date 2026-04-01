import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Search, Building, Calendar, FileText, CheckCircle, XCircle, AlertCircle, Wifi, RefreshCw, Loader2, Clock, Brain, Sparkles } from 'lucide-react';
import Layout from '../components/Layout';
import { isAuthenticated } from '../lib/auth';
import { useTenders, UITenderWithAnalysis } from '../hooks/useTenders';

export default function TenderSearch() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'Government' | 'Private' | 'NGO'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'compliant' | 'non-compliant' | 'under-review' | 'pending'>('all');

  // Fetch tenders from live API with filtering
  const {
    filteredTenders,
    loading,
    error,
    refetch,
    analysisLoading,
    analysisStats
  } = useTenders({
    limit: 100,
    searchQuery,
    filterType,
    filterStatus,
    sortDirection: 'desc', // Newest first
  });

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  const getStatusColor = (status: string) => {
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant':
        return <CheckCircle className="w-4 h-4" />;
      case 'non-compliant':
        return <XCircle className="w-4 h-4" />;
      case 'under-review':
        return <AlertCircle className="w-4 h-4" />;
      case 'pending':
        return <Clock className="w-4 h-4" />;
      default:
        return null;
    }
  };

  // Format budget display
  const formatBudget = (budget: number): string => {
    if (budget >= 1_000_000_000) {
      return `${(budget / 1_000_000_000).toFixed(1)}B RWF`;
    }
    if (budget >= 1_000_000) {
      return `${(budget / 1_000_000).toFixed(1)}M RWF`;
    }
    if (budget >= 1_000) {
      return `${(budget / 1_000).toFixed(1)}K RWF`;
    }
    return `${budget} RWF`;
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Tender Search</h1>
            <p className="text-gray-600">Search and filter all scraped tenders</p>
          </div>
          <div className="flex items-center gap-3">
            {/* AI Analysis indicator */}
            {analysisStats && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-purple-100 text-purple-800">
                <Brain className="w-4 h-4" />
                {analysisStats.itRelatedCount} AI Analyzed
              </div>
            )}
            {/* Data source indicator */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-green-100 text-green-800">
              <Wifi className="w-4 h-4" />
              Live API
            </div>
            {/* Refresh button */}
            <button
              onClick={() => refetch()}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            <p className="font-medium">Error loading tenders</p>
            <p className="text-sm mt-1">{error.message}</p>
          </div>
        )}

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search Input */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Search Tenders</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title, organization, or ID..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Type Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as typeof filterType)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Types</option>
                <option value="Government">Government</option>
                <option value="Private">Private</option>
                <option value="NGO">NGO</option>
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="compliant">Compliant</option>
                <option value="non-compliant">Non-Compliant</option>
                <option value="under-review">Under Review</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>

          {/* Results Count */}
          <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Found <span className="font-semibold text-gray-900">{filteredTenders.length}</span> tender(s)
            </p>
            {loading && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                Searching...
              </div>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="space-y-4">
          {loading && filteredTenders.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
              <Loader2 className="w-12 h-12 text-blue-600 mx-auto mb-4 animate-spin" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Loading Tenders</h3>
              <p className="text-gray-600">Fetching data from the OCDS API...</p>
            </div>
          ) : filteredTenders.length > 0 ? (
            filteredTenders.map((tender, index) => (
              <div key={`${tender.id}-${index}`} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {tender.title} — {tender.organization}
                      </h3>
                    </div>
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      {/* AI Analysis Badge */}
                      {(tender as UITenderWithAnalysis).aiClassification && (
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 flex items-center gap-1">
                          <Brain className="w-3 h-3" />
                          AI: {(tender as UITenderWithAnalysis).aiClassification?.confidence}% confident
                        </span>
                      )}
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(tender.complianceStatus)} flex items-center gap-1`}>
                        {getStatusIcon(tender.complianceStatus)}
                        {tender.complianceStatus.replace('-', ' ').toUpperCase()}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        tender.type === 'Government' ? 'bg-blue-100 text-blue-800' :
                        tender.type === 'Private' ? 'bg-green-100 text-green-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                        {tender.type}
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                        {tender.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Building className="w-4 h-4" />
                        {tender.organization}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        Published: {new Date(tender.publishedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <p className="text-sm text-gray-600">Budget</p>
                    <p className="text-xl font-bold text-gray-900">{formatBudget(tender.budget)}</p>
                  </div>
                </div>

                {/* Details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-200">
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Budget</p>
                    <p className="text-sm font-medium text-gray-900">
                      {formatBudget(tender.budget)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Deadline</p>
                    <p className="text-sm font-medium text-gray-900">
                      {tender.deadline ? new Date(tender.deadline).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Category</p>
                    <p className="text-sm font-medium text-gray-900">{tender.category || 'N/A'}</p>
                  </div>
                </div>

                {/* Frameworks */}
                {tender.frameworksChecked && tender.frameworksChecked.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-xs text-gray-600 mb-2">Frameworks Checked:</p>
                    <div className="flex flex-wrap gap-2">
                      {tender.frameworksChecked.map((framework, index) => (
                        <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                          {framework}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* AI Compliance Analysis */}
                {(tender as UITenderWithAnalysis).aiCompliance && (tender as UITenderWithAnalysis).aiCompliance?.violations && (tender as UITenderWithAnalysis).aiCompliance!.violations.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-purple-200 bg-purple-50 -mx-6 px-6 pb-4 rounded-b-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Brain className="w-4 h-4 text-purple-600" />
                      <p className="text-xs font-medium text-purple-800">
                        AI Compliance Analysis - Score: {(tender as UITenderWithAnalysis).aiCompliance?.overallScore}%
                      </p>
                    </div>
                    <p className="text-xs text-purple-700 mb-2">
                      {(tender as UITenderWithAnalysis).aiCompliance?.summary}
                    </p>
                    {(tender as UITenderWithAnalysis).aiCompliance!.violations.slice(0, 3).map((violation, index) => (
                      <div key={index} className="text-xs text-gray-700 flex items-start gap-2 mb-1">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                          violation.severity === 'critical' ? 'bg-red-100 text-red-700' :
                          violation.severity === 'high' ? 'bg-orange-100 text-orange-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {violation.severity.toUpperCase()}
                        </span>
                        <span>{violation.explanation}</span>
                      </div>
                    ))}
                    {(tender as UITenderWithAnalysis).aiCompliance!.violations.length > 3 && (
                      <p className="text-xs text-purple-600 mt-1">
                        +{(tender as UITenderWithAnalysis).aiCompliance!.violations.length - 3} more violations
                      </p>
                    )}
                  </div>
                )}

                {/* Violations if any */}
                {tender.violations && tender.violations.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-red-200">
                    <p className="text-xs font-medium text-red-600 mb-2">Violations ({tender.violations.length}):</p>
                    <ul className="space-y-1">
                      {tender.violations.map((violation, index) => (
                        <li key={index} className="text-xs text-gray-700 flex items-start gap-2">
                          <span className="text-red-500">•</span>
                          {violation}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* View Details Button */}
                <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
                  <button
                    onClick={() => router.push(`/tender/${tender.id}`)}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    View Full Details →
                  </button>
                  <a
                    href={`https://umucyo.gov.rw/tenders/${encodeURIComponent(tender.id)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-500 hover:text-gray-700 text-sm font-medium flex items-center gap-1"
                  >
                    View on Umucyo ↗
                  </a>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
              <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Tenders Found</h3>
              <p className="text-gray-600">Try adjusting your search criteria or filters</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
