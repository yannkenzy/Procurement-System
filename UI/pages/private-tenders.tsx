import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/router';
import {
  Building2,
  TrendingUp,
  DollarSign,
  Calendar,
  Tag,
  ExternalLink,
  Search,
  Filter,
  Beaker,
  Briefcase,
  Globe,
  Users,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import Layout from '../components/Layout';
import { isAuthenticated } from '../lib/auth';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

interface PrivateTender {
  id: string;
  title: string;
  company: string;
  companyType: 'telecom' | 'banking' | 'manufacturing' | 'retail' | 'ngo' | 'media';
  category: string;
  budget: number;
  currency: string;
  publishedAt: string;
  deadline: string;
  source: string;
  sourceUrl: string;
  aiCategory: string;
  aiConfidence: number;
}

// Mock private sector tenders
const mockPrivateTenders: PrivateTender[] = [
  {
    id: 'PVT-001',
    title: 'Enterprise Network Infrastructure Upgrade',
    company: 'MTN Rwanda',
    companyType: 'telecom',
    category: 'IT Infrastructure',
    budget: 450000000,
    currency: 'RWF',
    publishedAt: '2026-01-12T10:00:00Z',
    deadline: '2026-02-15T17:00:00Z',
    source: 'MTN Procurement Portal',
    sourceUrl: 'https://www.mtn.co.rw/procurement',
    aiCategory: 'Networking Equipment',
    aiConfidence: 94,
  },
  {
    id: 'PVT-002',
    title: 'Core Banking System Modernization',
    company: 'Bank of Kigali',
    companyType: 'banking',
    category: 'Software',
    budget: 1200000000,
    currency: 'RWF',
    publishedAt: '2026-01-10T08:00:00Z',
    deadline: '2026-03-01T17:00:00Z',
    source: 'BK Tenders',
    sourceUrl: 'https://www.bk.rw/tenders',
    aiCategory: 'Enterprise Systems',
    aiConfidence: 98,
  },
  {
    id: 'PVT-003',
    title: 'Cloud Migration Services',
    company: 'Airtel Rwanda',
    companyType: 'telecom',
    category: 'Cloud Services',
    budget: 380000000,
    currency: 'RWF',
    publishedAt: '2026-01-11T14:00:00Z',
    deadline: '2026-02-20T17:00:00Z',
    source: 'Airtel Procurement',
    sourceUrl: 'https://www.airtel.co.rw/procurement',
    aiCategory: 'Cloud Services',
    aiConfidence: 96,
  },
  {
    id: 'PVT-004',
    title: 'Data Center Security Enhancement',
    company: 'I&M Bank Rwanda',
    companyType: 'banking',
    category: 'Cybersecurity',
    budget: 280000000,
    currency: 'RWF',
    publishedAt: '2026-01-09T09:00:00Z',
    deadline: '2026-02-10T17:00:00Z',
    source: 'New Times Jobs',
    sourceUrl: 'https://jobs.newtimes.co.rw/',
    aiCategory: 'Cybersecurity',
    aiConfidence: 91,
  },
  {
    id: 'PVT-005',
    title: 'Digital Transformation Consulting',
    company: 'UNDP Rwanda',
    companyType: 'ngo',
    category: 'Consulting',
    budget: 150000000,
    currency: 'RWF',
    publishedAt: '2026-01-08T11:00:00Z',
    deadline: '2026-02-28T17:00:00Z',
    source: 'UNDP Procurement',
    sourceUrl: 'https://www.undp.org/rwanda/procurement',
    aiCategory: 'IT Consulting',
    aiConfidence: 89,
  },
  {
    id: 'PVT-006',
    title: 'ERP Implementation for Supply Chain',
    company: 'Bralirwa',
    companyType: 'manufacturing',
    category: 'Software',
    budget: 520000000,
    currency: 'RWF',
    publishedAt: '2026-01-07T10:00:00Z',
    deadline: '2026-02-25T17:00:00Z',
    source: 'Igihe Tenders',
    sourceUrl: 'https://igihe.com/',
    aiCategory: 'Enterprise Systems',
    aiConfidence: 93,
  },
  {
    id: 'PVT-007',
    title: 'Mobile App Development - Customer Portal',
    company: 'Equity Bank Rwanda',
    companyType: 'banking',
    category: 'Software Development',
    budget: 180000000,
    currency: 'RWF',
    publishedAt: '2026-01-06T15:00:00Z',
    deadline: '2026-02-18T17:00:00Z',
    source: 'KT Press Business',
    sourceUrl: 'https://www.ktpress.rw/',
    aiCategory: 'Software Development',
    aiConfidence: 97,
  },
  {
    id: 'PVT-008',
    title: 'Server Room UPS Systems',
    company: 'RwandAir',
    companyType: 'manufacturing',
    category: 'Hardware',
    budget: 95000000,
    currency: 'RWF',
    publishedAt: '2026-01-05T09:00:00Z',
    deadline: '2026-02-05T17:00:00Z',
    source: 'New Times Jobs',
    sourceUrl: 'https://jobs.newtimes.co.rw/',
    aiCategory: 'UPS & Power Systems',
    aiConfidence: 99,
  },
];

export default function PrivateTenders() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  const filteredTenders = useMemo(() => {
    return mockPrivateTenders.filter(tender => {
      const matchesSearch = tender.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tender.company.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = filterType === 'all' || tender.companyType === filterType;
      return matchesSearch && matchesType;
    });
  }, [searchQuery, filterType]);

  // Calculate stats
  const stats = useMemo(() => {
    const totalBudget = mockPrivateTenders.reduce((sum, t) => sum + t.budget, 0);
    const byType = mockPrivateTenders.reduce((acc, t) => {
      acc[t.companyType] = (acc[t.companyType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const byCategory = mockPrivateTenders.reduce((acc, t) => {
      acc[t.aiCategory] = (acc[t.aiCategory] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return { totalBudget, byType, byCategory };
  }, []);

  const pieData = Object.entries(stats.byType).map(([name, value]) => ({ name, value }));
  const barData = Object.entries(stats.byCategory).map(([category, count]) => ({ category, count }));
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const formatBudget = (amount: number): string => {
    if (amount >= 1_000_000_000) return `${(amount / 1_000_000_000).toFixed(1)}B RWF`;
    if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(0)}M RWF`;
    return `${(amount / 1_000).toFixed(0)}K RWF`;
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'telecom': return <Globe className="w-4 h-4" />;
      case 'banking': return <Building2 className="w-4 h-4" />;
      case 'manufacturing': return <Briefcase className="w-4 h-4" />;
      case 'ngo': return <Users className="w-4 h-4" />;
      default: return <Building2 className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'telecom': return 'bg-blue-100 text-blue-800';
      case 'banking': return 'bg-green-100 text-green-800';
      case 'manufacturing': return 'bg-orange-100 text-orange-800';
      case 'ngo': return 'bg-purple-100 text-purple-800';
      case 'retail': return 'bg-pink-100 text-pink-800';
      case 'media': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Private Sector & NGO Tenders</h1>
            <p className="text-gray-600">AI-analyzed tenders from private companies and NGOs</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-amber-100 text-amber-800 border border-amber-300">
              <Beaker className="w-4 h-4" />
              Demo Data
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Tenders</p>
                <p className="text-2xl font-bold text-blue-600">{mockPrivateTenders.length}</p>
              </div>
              <Briefcase className="w-8 h-8 text-blue-200" />
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Value</p>
                <p className="text-2xl font-bold text-green-600">{formatBudget(stats.totalBudget)}</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-200" />
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Companies</p>
                <p className="text-2xl font-bold text-purple-600">{new Set(mockPrivateTenders.map(t => t.company)).size}</p>
              </div>
              <Building2 className="w-8 h-8 text-purple-200" />
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg AI Confidence</p>
                <p className="text-2xl font-bold text-orange-600">
                  {Math.round(mockPrivateTenders.reduce((sum, t) => sum + t.aiConfidence, 0) / mockPrivateTenders.length)}%
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-orange-200" />
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">By Company Type</h2>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, value }) => `${name}: ${value}`}
                  dataKey="value"
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">By IT Category (AI Classified)</h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={barData}>
                <XAxis dataKey="category" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tenders or companies..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option value="all">All Types</option>
              <option value="telecom">Telecom</option>
              <option value="banking">Banking</option>
              <option value="manufacturing">Manufacturing</option>
              <option value="ngo">NGO</option>
              <option value="retail">Retail</option>
              <option value="media">Media</option>
            </select>
          </div>
        </div>

        {/* Tenders List */}
        <div className="space-y-4">
          {filteredTenders.map((tender) => (
            <div key={tender.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{tender.title}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 ${getTypeColor(tender.companyType)}`}>
                      {getTypeIcon(tender.companyType)}
                      {tender.companyType}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                    <span className="flex items-center gap-1">
                      <Building2 className="w-4 h-4" />
                      {tender.company}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      Deadline: {new Date(tender.deadline).toLocaleDateString()}
                    </span>
                    <a
                      href={tender.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-blue-600 hover:underline"
                    >
                      <Globe className="w-4 h-4" />
                      {tender.source}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                      {tender.aiCategory}
                    </span>
                    <span className="text-xs text-gray-500">
                      AI Confidence: <span className="font-medium text-green-600">{tender.aiConfidence}%</span>
                    </span>
                  </div>
                </div>
                <div className="text-right ml-4">
                  <p className="text-2xl font-bold text-gray-900">{formatBudget(tender.budget)}</p>
                  <p className="text-sm text-gray-500">Est. Budget</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Info Box */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Beaker className="w-5 h-5 text-amber-600 mt-0.5" />
            <div>
              <p className="font-medium text-amber-900">Demo Mode - AI Analysis Preview</p>
              <p className="text-sm text-amber-700 mt-1">
                This page shows simulated private sector tenders with AI categorization.
                In production, tenders would be scraped from job boards, news sites, and
                corporate procurement portals, then analyzed using NLP to extract IT-related
                opportunities and classify them into RISA framework categories.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
