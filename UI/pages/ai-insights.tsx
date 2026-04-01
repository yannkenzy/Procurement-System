import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import {
  Brain,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  PieChart as PieChartIcon,
  Lightbulb,
  Target,
  Zap,
  Building2,
  DollarSign,
  Calendar,
  ArrowRight,
  Beaker,
  Sparkles,
} from 'lucide-react';
import Layout from '../components/Layout';
import { isAuthenticated } from '../lib/auth';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';

interface AIInsight {
  id: string;
  type: 'trend' | 'opportunity' | 'risk' | 'recommendation';
  title: string;
  description: string;
  confidence: number;
  impact: 'high' | 'medium' | 'low';
  category: string;
  value?: number;
}

interface MarketTrend {
  month: string;
  telecom: number;
  banking: number;
  manufacturing: number;
  ngo: number;
}

// Mock AI insights
const mockInsights: AIInsight[] = [
  {
    id: '1',
    type: 'trend',
    title: 'Cloud Services Demand Surge',
    description: 'Private sector cloud services procurement increased 45% in Q4 2025. Banks and telecoms leading adoption.',
    confidence: 92,
    impact: 'high',
    category: 'Cloud Services',
    value: 45,
  },
  {
    id: '2',
    type: 'opportunity',
    title: 'Cybersecurity Gap Identified',
    description: 'Only 23% of private sector IT tenders include comprehensive security requirements. Major opportunity for security vendors.',
    confidence: 88,
    impact: 'high',
    category: 'Cybersecurity',
  },
  {
    id: '3',
    type: 'risk',
    title: 'Vendor Concentration Risk',
    description: '67% of enterprise software tenders awarded to just 3 vendors. Consider diversification strategies.',
    confidence: 85,
    impact: 'medium',
    category: 'Enterprise Systems',
  },
  {
    id: '4',
    type: 'recommendation',
    title: 'Mobile-First Strategy Needed',
    description: 'Banking sector showing 78% mobile app development focus. Government should align digital services accordingly.',
    confidence: 94,
    impact: 'high',
    category: 'Software Development',
  },
  {
    id: '5',
    type: 'trend',
    title: 'Local Supplier Preference',
    description: 'NGOs showing 35% increase in local IT supplier engagement vs international vendors.',
    confidence: 79,
    impact: 'medium',
    category: 'General IT',
    value: 35,
  },
  {
    id: '6',
    type: 'opportunity',
    title: 'Data Center Modernization Wave',
    description: 'Manufacturing sector initiating major data center upgrades. Estimated 2.5B RWF in upcoming contracts.',
    confidence: 91,
    impact: 'high',
    category: 'Servers',
    value: 2500000000,
  },
];

// Mock market trends data
const mockMarketTrends: MarketTrend[] = [
  { month: 'Aug', telecom: 12, banking: 8, manufacturing: 5, ngo: 3 },
  { month: 'Sep', telecom: 15, banking: 10, manufacturing: 7, ngo: 4 },
  { month: 'Oct', telecom: 18, banking: 14, manufacturing: 6, ngo: 6 },
  { month: 'Nov', telecom: 22, banking: 18, manufacturing: 9, ngo: 5 },
  { month: 'Dec', telecom: 25, banking: 22, manufacturing: 11, ngo: 8 },
  { month: 'Jan', telecom: 28, banking: 25, manufacturing: 14, ngo: 10 },
];

const mockCategorySpend = [
  { name: 'Cloud Services', value: 1800, color: '#3b82f6' },
  { name: 'Enterprise Software', value: 1500, color: '#10b981' },
  { name: 'Cybersecurity', value: 900, color: '#f59e0b' },
  { name: 'Hardware', value: 750, color: '#ef4444' },
  { name: 'Consulting', value: 600, color: '#8b5cf6' },
  { name: 'Other', value: 450, color: '#6b7280' },
];

export default function AIInsights() {
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'trend': return <TrendingUp className="w-5 h-5" />;
      case 'opportunity': return <Lightbulb className="w-5 h-5" />;
      case 'risk': return <AlertTriangle className="w-5 h-5" />;
      case 'recommendation': return <Target className="w-5 h-5" />;
      default: return <Zap className="w-5 h-5" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'trend': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'opportunity': return 'bg-green-100 text-green-800 border-green-200';
      case 'risk': return 'bg-red-100 text-red-800 border-red-200';
      case 'recommendation': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getImpactBadge = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-red-100 text-red-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'low': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const formatValue = (value?: number): string => {
    if (!value) return '';
    if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B RWF`;
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(0)}M RWF`;
    if (value > 100) return `${value.toLocaleString()}`;
    return `${value}%`;
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <Brain className="w-8 h-8 text-purple-600" />
              AI Market Insights
            </h1>
            <p className="text-gray-600">AI-powered analysis of private sector IT procurement trends</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-amber-100 text-amber-800 border border-amber-300">
              <Beaker className="w-4 h-4" />
              Demo Data
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-purple-100 text-purple-800">
              <Sparkles className="w-4 h-4" />
              Powered by AI
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Tenders Analyzed</p>
                <p className="text-3xl font-bold">1,247</p>
                <p className="text-blue-200 text-xs flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3" /> +23% vs last month
                </p>
              </div>
              <BarChart3 className="w-10 h-10 text-blue-300" />
            </div>
          </div>
          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Market Value</p>
                <p className="text-3xl font-bold">6.2B</p>
                <p className="text-green-200 text-xs">RWF Total Identified</p>
              </div>
              <DollarSign className="w-10 h-10 text-green-300" />
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">AI Accuracy</p>
                <p className="text-3xl font-bold">94.2%</p>
                <p className="text-purple-200 text-xs">Classification Rate</p>
              </div>
              <Brain className="w-10 h-10 text-purple-300" />
            </div>
          </div>
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm">Active Insights</p>
                <p className="text-3xl font-bold">{mockInsights.length}</p>
                <p className="text-orange-200 text-xs">Actionable Items</p>
              </div>
              <Lightbulb className="w-10 h-10 text-orange-300" />
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Trend Chart */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Private Sector IT Procurement Trends</h2>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={mockMarketTrends}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="telecom" stackId="1" stroke="#3b82f6" fill="#93c5fd" name="Telecom" />
                <Area type="monotone" dataKey="banking" stackId="1" stroke="#10b981" fill="#6ee7b7" name="Banking" />
                <Area type="monotone" dataKey="manufacturing" stackId="1" stroke="#f59e0b" fill="#fcd34d" name="Manufacturing" />
                <Area type="monotone" dataKey="ngo" stackId="1" stroke="#8b5cf6" fill="#c4b5fd" name="NGO" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Category Spend */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Spending by IT Category (M RWF)</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={mockCategorySpend}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}M`}
                >
                  {mockCategorySpend.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value}M RWF`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insights */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              AI-Generated Insights
            </h2>
          </div>
          <div className="divide-y divide-gray-200">
            {mockInsights.map((insight) => (
              <div key={insight.id} className="p-4 hover:bg-gray-50">
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-lg border ${getInsightColor(insight.type)}`}>
                    {getInsightIcon(insight.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-semibold text-gray-900">{insight.title}</h3>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${getImpactBadge(insight.impact)}`}>
                        {insight.impact} impact
                      </span>
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                        {insight.category}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mb-2">{insight.description}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Brain className="w-3 h-3" />
                        {insight.confidence}% confidence
                      </span>
                      {insight.value && (
                        <span className="font-medium text-blue-600">
                          {formatValue(insight.value)}
                        </span>
                      )}
                    </div>
                  </div>
                  <button className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1">
                    Details <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Comparison Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              Top Growing Categories
            </h3>
            <div className="space-y-3">
              {[
                { name: 'Cloud Services', growth: 45, value: '1.8B' },
                { name: 'Cybersecurity', growth: 38, value: '900M' },
                { name: 'Mobile Development', growth: 32, value: '650M' },
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.value} RWF</p>
                  </div>
                  <div className="flex items-center gap-2 text-green-600">
                    <TrendingUp className="w-4 h-4" />
                    <span className="font-medium">+{item.growth}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-600" />
              Most Active Sectors
            </h3>
            <div className="space-y-3">
              {[
                { name: 'Banking & Finance', tenders: 156, share: '35%' },
                { name: 'Telecommunications', tenders: 134, share: '28%' },
                { name: 'Manufacturing', tenders: 89, share: '19%' },
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.tenders} tenders</p>
                  </div>
                  <div className="text-right">
                    <span className="font-medium text-blue-600">{item.share}</span>
                    <p className="text-xs text-gray-500">market share</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Beaker className="w-5 h-5 text-amber-600 mt-0.5" />
            <div>
              <p className="font-medium text-amber-900">Demo Mode - AI Analysis Simulation</p>
              <p className="text-sm text-amber-700 mt-1">
                This page displays simulated AI insights for demonstration purposes.
                In production, the system would use NLP models to analyze scraped tender
                data, identify market trends, predict procurement patterns, and generate
                actionable recommendations for compliance and market intelligence.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
