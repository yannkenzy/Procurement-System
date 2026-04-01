import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import {
  Globe,
  Play,
  Pause,
  RefreshCw,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Settings,
  ExternalLink,
  Zap,
  Database,
  TrendingUp,
  Calendar,
  Beaker,
} from 'lucide-react';
import Layout from '../components/Layout';
import { isAuthenticated } from '../lib/auth';

interface ScrapingSource {
  id: string;
  name: string;
  url: string;
  type: 'jobs' | 'news' | 'procurement' | 'corporate';
  status: 'active' | 'paused' | 'error';
  lastScraped: string;
  tendersFound: number;
  frequency: string;
  successRate: number;
}

// Mock data for scraping sources
const mockScrapingSources: ScrapingSource[] = [
  {
    id: '1',
    name: 'New Times Jobs',
    url: 'https://jobs.newtimes.co.rw/',
    type: 'jobs',
    status: 'active',
    lastScraped: '2026-01-14T09:30:00Z',
    tendersFound: 45,
    frequency: 'Every 6 hours',
    successRate: 98.5,
  },
  {
    id: '2',
    name: 'Igihe Tenders',
    url: 'https://igihe.com/amakuru/u-rwanda',
    type: 'news',
    status: 'active',
    lastScraped: '2026-01-14T08:00:00Z',
    tendersFound: 23,
    frequency: 'Every 4 hours',
    successRate: 95.2,
  },
  {
    id: '3',
    name: 'MTN Rwanda Procurement',
    url: 'https://www.mtn.co.rw/procurement',
    type: 'corporate',
    status: 'active',
    lastScraped: '2026-01-14T07:15:00Z',
    tendersFound: 12,
    frequency: 'Daily',
    successRate: 99.1,
  },
  {
    id: '4',
    name: 'Bank of Kigali Tenders',
    url: 'https://www.bk.rw/tenders',
    type: 'corporate',
    status: 'paused',
    lastScraped: '2026-01-13T18:00:00Z',
    tendersFound: 8,
    frequency: 'Daily',
    successRate: 92.0,
  },
  {
    id: '5',
    name: 'KT Press Business',
    url: 'https://www.ktpress.rw/category/business/',
    type: 'news',
    status: 'active',
    lastScraped: '2026-01-14T10:00:00Z',
    tendersFound: 34,
    frequency: 'Every 3 hours',
    successRate: 97.8,
  },
  {
    id: '6',
    name: 'Rwanda Today Jobs',
    url: 'https://rwandatoday.africa/jobs',
    type: 'jobs',
    status: 'error',
    lastScraped: '2026-01-14T06:00:00Z',
    tendersFound: 0,
    frequency: 'Every 6 hours',
    successRate: 45.0,
  },
  {
    id: '7',
    name: 'Airtel Rwanda',
    url: 'https://www.airtel.co.rw/procurement',
    type: 'corporate',
    status: 'active',
    lastScraped: '2026-01-14T09:00:00Z',
    tendersFound: 5,
    frequency: 'Daily',
    successRate: 100,
  },
  {
    id: '8',
    name: 'UNDP Rwanda',
    url: 'https://www.undp.org/rwanda/procurement',
    type: 'procurement',
    status: 'active',
    lastScraped: '2026-01-14T08:30:00Z',
    tendersFound: 18,
    frequency: 'Every 12 hours',
    successRate: 99.5,
  },
];

export default function Scraping() {
  const router = useRouter();
  const [sources, setSources] = useState<ScrapingSource[]>(mockScrapingSources);
  const [filter, setFilter] = useState<'all' | 'active' | 'paused' | 'error'>('all');

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  const filteredSources = sources.filter(s => filter === 'all' || s.status === filter);

  const stats = {
    total: sources.length,
    active: sources.filter(s => s.status === 'active').length,
    paused: sources.filter(s => s.status === 'paused').length,
    error: sources.filter(s => s.status === 'error').length,
    totalTenders: sources.reduce((sum, s) => sum + s.tendersFound, 0),
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'paused': return <Pause className="w-4 h-4 text-yellow-600" />;
      case 'error': return <XCircle className="w-4 h-4 text-red-600" />;
      default: return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'jobs': return 'bg-blue-100 text-blue-800';
      case 'news': return 'bg-purple-100 text-purple-800';
      case 'procurement': return 'bg-green-100 text-green-800';
      case 'corporate': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const toggleStatus = (id: string) => {
    setSources(sources.map(s => {
      if (s.id === id) {
        return { ...s, status: s.status === 'active' ? 'paused' : 'active' };
      }
      return s;
    }));
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Web Scraping Manager</h1>
            <p className="text-gray-600">Monitor and manage private sector tender sources</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Demo Data Label */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-amber-100 text-amber-800 border border-amber-300">
              <Beaker className="w-4 h-4" />
              Demo Data
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Globe className="w-4 h-4" />
              Add Source
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Sources</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <Database className="w-8 h-8 text-gray-400" />
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active</p>
                <p className="text-2xl font-bold text-green-600">{stats.active}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-400" />
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Paused</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.paused}</p>
              </div>
              <Pause className="w-8 h-8 text-yellow-400" />
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Errors</p>
                <p className="text-2xl font-bold text-red-600">{stats.error}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-400" />
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tenders Found</p>
                <p className="text-2xl font-bold text-blue-600">{stats.totalTenders}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-400" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          {(['all', 'active', 'paused', 'error'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {/* Sources List */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Scraping Sources ({filteredSources.length})</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {filteredSources.map((source) => (
              <div key={source.id} className="p-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Globe className="w-5 h-5 text-gray-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-gray-900">{source.name}</h3>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${getTypeColor(source.type)}`}>
                          {source.type}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium flex items-center gap-1 ${getStatusColor(source.status)}`}>
                          {getStatusIcon(source.status)}
                          {source.status}
                        </span>
                      </div>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                      >
                        {source.url}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{source.tendersFound} tenders</p>
                      <p className="text-xs text-gray-500">{source.frequency}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{source.successRate}%</p>
                      <p className="text-xs text-gray-500">Success rate</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(source.lastScraped).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleStatus(source.id)}
                        className={`p-2 rounded-lg transition-colors ${
                          source.status === 'active'
                            ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                        title={source.status === 'active' ? 'Pause' : 'Resume'}
                      >
                        {source.status === 'active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </button>
                      <button
                        className="p-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
                        title="Run Now"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                      <button
                        className="p-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
                        title="Settings"
                      >
                        <Settings className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Beaker className="w-5 h-5 text-amber-600 mt-0.5" />
            <div>
              <p className="font-medium text-amber-900">Demo Mode</p>
              <p className="text-sm text-amber-700 mt-1">
                This page displays simulated scraping data for demonstration purposes.
                In production, this would connect to actual web scrapers monitoring
                private sector job boards, news sites, and corporate procurement portals.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
