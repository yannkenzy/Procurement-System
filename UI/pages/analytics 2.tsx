import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { TrendingUp, Download, Calendar, BarChart3, Activity, Users, MessageSquare, Globe, Target, AlertTriangle } from 'lucide-react';
import Layout from '../components/Layout';
import { isAuthenticated } from '../lib/auth';
import { 
  sentimentData, 
  socialMediaData, 
  trendingTopics, 
  geographicData, 
  performanceMetrics 
} from '../lib/mockData';
import { formatNumber } from '../lib/utils';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { useSearch, RegionType } from '../lib/searchContext';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const performanceRadarData = [
  { subject: 'Scraping Success', value: 96.8, fullMark: 100 },
  { subject: 'Sentiment Accuracy', value: 89.2, fullMark: 100 },
  { subject: 'System Uptime', value: 99.7, fullMark: 100 },
  { subject: 'Response Time', value: 85, fullMark: 100 },
  { subject: 'Data Quality', value: 92.3, fullMark: 100 },
  { subject: 'Alert Efficiency', value: 87.6, fullMark: 100 },
];

export default function Analytics() {
  const router = useRouter();
  const { selectedRegion, setSelectedRegion } = useSearch();
  const [dateRange, setDateRange] = useState('30d');
  const [reportType, setReportType] = useState('overview');

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  // Get region-specific analytics data
  const getAnalyticsData = () => {
    switch (selectedRegion) {
      case 'rwanda':
        return {
          regionName: 'Rwanda',
          metrics: {
            totalReach: 387000,
            engagement: 78.5,
            sentimentScore: 0.89,
            growthRate: 23.5
          },
          timeSeriesData: [
            { period: 'Jan', mentions: 45000, sentiment: 0.82, engagement: 12.4 },
            { period: 'Feb', mentions: 52000, sentiment: 0.85, engagement: 13.8 },
            { period: 'Mar', mentions: 48000, sentiment: 0.79, engagement: 11.9 },
            { period: 'Apr', mentions: 63000, sentiment: 0.88, engagement: 15.2 },
            { period: 'May', mentions: 71000, sentiment: 0.91, engagement: 16.7 },
            { period: 'Jun', mentions: 89000, sentiment: 0.89, engagement: 18.3 }
          ],
          topKeywords: [
            { keyword: 'Digital Rwanda', volume: 23000, trend: '+234%' },
            { keyword: 'Innovation City', volume: 18000, trend: '+189%' },
            { keyword: 'Tourism Rwanda', volume: 15000, trend: '+156%' },
            { keyword: 'Kigali Tech', volume: 12000, trend: '+123%' },
            { keyword: 'Rwanda Rising', volume: 9800, trend: '+89%' }
          ],
          demographicData: [
            { age: '18-24', percentage: 32, sentiment: 0.85 },
            { age: '25-34', percentage: 38, sentiment: 0.88 },
            { age: '35-44', percentage: 22, sentiment: 0.92 },
            { age: '45+', percentage: 8, sentiment: 0.89 }
          ]
        };
      case 'eastAfrica':
        return {
          regionName: 'East Africa',
          metrics: {
            totalReach: 782000,
            engagement: 74.2,
            sentimentScore: 0.83,
            growthRate: 28.7
          },
          timeSeriesData: [
            { period: 'Jan', mentions: 123000, sentiment: 0.78, engagement: 14.2 },
            { period: 'Feb', mentions: 145000, sentiment: 0.81, engagement: 15.6 },
            { period: 'Mar', mentions: 167000, sentiment: 0.79, engagement: 13.9 },
            { period: 'Apr', mentions: 189000, sentiment: 0.85, engagement: 16.8 },
            { period: 'May', mentions: 234000, sentiment: 0.87, engagement: 18.1 },
            { period: 'Jun', mentions: 267000, sentiment: 0.83, engagement: 19.4 }
          ],
          topKeywords: [
            { keyword: 'EAC Trade', volume: 234000, trend: '+312%' },
            { keyword: 'East Africa Rising', volume: 189000, trend: '+267%' },
            { keyword: 'Digital Africa', volume: 156000, trend: '+234%' },
            { keyword: 'Swahili Language', volume: 134000, trend: '+189%' },
            { keyword: 'Regional Integration', volume: 98000, trend: '+145%' }
          ],
          demographicData: [
            { age: '18-24', percentage: 35, sentiment: 0.81 },
            { age: '25-34', percentage: 42, sentiment: 0.85 },
            { age: '35-44', percentage: 18, sentiment: 0.88 },
            { age: '45+', percentage: 5, sentiment: 0.82 }
          ]
        };
      case 'africa':
        return {
          regionName: 'Africa',
          metrics: {
            totalReach: 2340000,
            engagement: 79.8,
            sentimentScore: 0.86,
            growthRate: 35.2
          },
          timeSeriesData: [
            { period: 'Jan', mentions: 345000, sentiment: 0.82, engagement: 15.7 },
            { period: 'Feb', mentions: 423000, sentiment: 0.85, engagement: 17.2 },
            { period: 'Mar', mentions: 512000, sentiment: 0.83, engagement: 16.8 },
            { period: 'Apr', mentions: 634000, sentiment: 0.88, engagement: 18.9 },
            { period: 'May', mentions: 756000, sentiment: 0.91, engagement: 20.3 },
            { period: 'Jun', mentions: 890000, sentiment: 0.86, engagement: 21.7 }
          ],
          topKeywords: [
            { keyword: 'Polio Free Africa', volume: 723000, trend: '+456%' },
            { keyword: 'AfCFTA', volume: 567000, trend: '+234%' },
            { keyword: 'Africa Innovates', volume: 445000, trend: '+189%' },
            { keyword: 'Continental Growth', volume: 389000, trend: '+167%' },
            { keyword: 'Ubuntu Philosophy', volume: 234000, trend: '+123%' }
          ],
          demographicData: [
            { age: '18-24', percentage: 40, sentiment: 0.84 },
            { age: '25-34', percentage: 35, sentiment: 0.87 },
            { age: '35-44', percentage: 20, sentiment: 0.89 },
            { age: '45+', percentage: 5, sentiment: 0.85 }
          ]
        };
      default: // global
        return {
          regionName: 'Global',
          metrics: {
            totalReach: 2847156000,
            engagement: 67.8,
            sentimentScore: 0.73,
            growthRate: 12.4
          },
          timeSeriesData: [
            { period: 'Jan', mentions: 12450000, sentiment: 0.69, engagement: 8.4 },
            { period: 'Feb', mentions: 15670000, sentiment: 0.71, engagement: 9.2 },
            { period: 'Mar', mentions: 18920000, sentiment: 0.68, engagement: 8.9 },
            { period: 'Apr', mentions: 23450000, sentiment: 0.75, engagement: 10.1 },
            { period: 'May', mentions: 28670000, sentiment: 0.78, engagement: 11.3 },
            { period: 'Jun', mentions: 34120000, sentiment: 0.73, engagement: 12.4 }
          ],
          topKeywords: [
            { keyword: 'GPT-5 Launch', volume: 12800000, trend: '+2340%' },
            { keyword: 'Taylor Swift Tour', volume: 45000000, trend: '+5678%' },
            { keyword: 'Mars Colony', volume: 5400000, trend: '+890%' },
            { keyword: 'Tokyo Earthquake', volume: 8700000, trend: '+1234%' },
            { keyword: 'AI Revolution', volume: 3200000, trend: '+567%' }
          ],
          demographicData: [
            { age: '18-24', percentage: 28, sentiment: 0.71 },
            { age: '25-34', percentage: 42, sentiment: 0.74 },
            { age: '35-44', percentage: 22, sentiment: 0.76 },
            { age: '45+', percentage: 8, sentiment: 0.72 }
          ]
        };
    }
  };

  const analyticsData = getAnalyticsData();

  return (
    <Layout title="Analytics">
      <div className="space-y-6">
        {/* Header with Region Selector */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {analyticsData.regionName} Analytics
            </h1>
            <p className="mt-2 text-gray-600">
              Advanced analytics and insights for {analyticsData.regionName.toLowerCase()} social media monitoring
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Region:</label>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value as RegionType)}
              className="input-field w-auto min-w-[120px]"
            >
              <option value="global">Global</option>
              <option value="africa">Africa</option>
              <option value="eastAfrica">East Africa</option>
              <option value="rwanda">Rwanda</option>
            </select>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card bg-blue-50 border-l-4 border-blue-600">
            <div className="flex items-center">
              <Users className="w-8 h-8 text-blue-600" />
              <div className="ml-5">
                <p className="text-sm font-medium text-gray-500">Total Reach</p>
                <p className="text-2xl font-bold text-blue-600">
                  {selectedRegion === 'global' ? formatNumber(analyticsData.metrics.totalReach) : formatNumber(analyticsData.metrics.totalReach, false)}
                </p>
              </div>
            </div>
          </div>

          <div className="card bg-green-50 border-l-4 border-green-600">
            <div className="flex items-center">
              <Activity className="w-8 h-8 text-green-600" />
              <div className="ml-5">
                <p className="text-sm font-medium text-gray-500">Engagement Rate</p>
                <p className="text-2xl font-bold text-green-600">{analyticsData.metrics.engagement}%</p>
              </div>
            </div>
          </div>

          <div className="card bg-purple-50 border-l-4 border-purple-600">
            <div className="flex items-center">
              <MessageSquare className="w-8 h-8 text-purple-600" />
              <div className="ml-5">
                <p className="text-sm font-medium text-gray-500">Sentiment Score</p>
                <p className="text-2xl font-bold text-purple-600">{Math.round(analyticsData.metrics.sentimentScore * 100)}%</p>
              </div>
            </div>
          </div>

          <div className="card bg-orange-50 border-l-4 border-orange-600">
            <div className="flex items-center">
              <TrendingUp className="w-8 h-8 text-orange-600" />
              <div className="ml-5">
                <p className="text-sm font-medium text-gray-500">Growth Rate</p>
                <p className="text-2xl font-bold text-orange-600">+{analyticsData.metrics.growthRate}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Time Series Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {analyticsData.regionName} Mention Volume Over Time
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analyticsData.timeSeriesData}>
                <defs>
                  <linearGradient id="colorMentions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip formatter={(value) => [formatNumber(Number(value)), 'Mentions']} />
                <Area type="monotone" dataKey="mentions" stroke="#3b82f6" fillOpacity={1} fill="url(#colorMentions)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Sentiment & Engagement Trends</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analyticsData.timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="sentiment" stroke="#10b981" strokeWidth={3} name="Sentiment" />
                <Line type="monotone" dataKey="engagement" stroke="#f59e0b" strokeWidth={3} name="Engagement %" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Keyword Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Top Keywords - {analyticsData.regionName}
            </h3>
            <div className="space-y-4">
              {analyticsData.topKeywords.map((keyword, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{keyword.keyword}</p>
                    <p className="text-sm text-gray-600">{formatNumber(keyword.volume)} mentions</p>
                  </div>
                  <span className="text-green-600 font-bold text-sm">{keyword.trend}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Audience Demographics</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analyticsData.demographicData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ age, percentage }) => `${age}: ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="percentage"
                >
                  {analyticsData.demographicData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Advanced AI Analytics Widgets */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Machine Learning Model Performance */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
              ML Model Performance Matrix
              <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">NEURAL NETWORK</span>
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart data={performanceRadarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" />
                <PolarRadiusAxis angle={90} domain={[0, 100]} />
                <Radar name="Performance" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} strokeWidth={2} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-3 gap-2 mt-4 text-center">
              <div className="bg-green-50 p-2 rounded">
                <div className="text-sm font-bold text-green-600">96.8%</div>
                <div className="text-xs text-green-800">Scraping</div>
              </div>
              <div className="bg-blue-50 p-2 rounded">
                <div className="text-sm font-bold text-blue-600">89.2%</div>
                <div className="text-xs text-blue-800">Sentiment</div>
              </div>
              <div className="bg-purple-50 p-2 rounded">
                <div className="text-sm font-bold text-purple-600">99.7%</div>
                <div className="text-xs text-purple-800">Uptime</div>
              </div>
            </div>
          </div>

          {/* Behavioral Pattern Analysis */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Target className="w-5 h-5 mr-2 text-purple-600" />
              Behavioral Pattern Recognition
              <span className="ml-2 px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">DEEP LEARNING</span>
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-red-50 rounded-lg">
                  <div className="text-xl font-bold text-red-600">234</div>
                  <div className="text-xs text-red-800">Bot Networks</div>
                </div>
                <div className="text-center p-3 bg-yellow-50 rounded-lg">
                  <div className="text-xl font-bold text-yellow-600">89.7%</div>
                  <div className="text-xs text-yellow-800">Detection Rate</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-red-50 rounded border border-red-200">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-red-900">Coordinated Activity</span>
                  </div>
                  <div className="text-xs text-red-600 bg-red-200 px-2 py-1 rounded">High Risk</div>
                </div>
                <div className="flex items-center justify-between p-3 bg-yellow-50 rounded border border-yellow-200">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span className="text-sm font-medium text-yellow-900">Suspicious Patterns</span>
                  </div>
                  <div className="text-xs text-yellow-600 bg-yellow-200 px-2 py-1 rounded">Medium Risk</div>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded border border-blue-200">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span className="text-sm font-medium text-blue-900">Verified Humans</span>
                  </div>
                  <div className="text-xs text-blue-600 bg-blue-200 px-2 py-1 rounded">Low Risk</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Real-time Intelligence Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Crisis Prediction Engine */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2 text-orange-600" />
              Crisis Prediction Engine
              <span className="ml-2 px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">PROPHET AI</span>
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="text-lg font-bold text-green-600">94.2%</div>
                  <div className="text-xs text-green-800">Accuracy</div>
                </div>
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="text-lg font-bold text-blue-600">6hrs</div>
                  <div className="text-xs text-blue-800">Early Warning</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="p-3 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg border-l-4 border-red-500">
                  <div className="text-sm font-medium text-red-900">High Risk Period</div>
                  <div className="text-xs text-red-700">Next 18-24 hours</div>
                  <div className="text-xs text-red-600 mt-1">Economic policy discussions trending</div>
                </div>
                <div className="p-3 bg-gradient-to-r from-yellow-50 to-amber-50 rounded-lg border-l-4 border-yellow-500">
                  <div className="text-sm font-medium text-yellow-900">Moderate Watch</div>
                  <div className="text-xs text-yellow-700">48-72 hours</div>
                  <div className="text-xs text-yellow-600 mt-1">Regional trade negotiations</div>
                </div>
              </div>
            </div>
          </div>

          {/* Engagement Velocity Tracker */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Activity className="w-5 h-5 mr-2 text-green-600" />
              Engagement Velocity
              <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">REAL-TIME</span>
            </h3>
            <div className="space-y-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">+2,347%</div>
                <div className="text-sm text-green-800">Growth Rate (Last Hour)</div>
                <div className="text-xs text-gray-600 mt-1">Peak velocity: 15:30 GMT</div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Digital Innovation</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div className="h-2 rounded-full bg-green-500" style={{ width: '89%' }}></div>
                    </div>
                    <span className="text-xs font-medium text-green-600">+89%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Tourism Content</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div className="h-2 rounded-full bg-blue-500" style={{ width: '73%' }}></div>
                    </div>
                    <span className="text-xs font-medium text-blue-600">+73%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Government Updates</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div className="h-2 rounded-full bg-purple-500" style={{ width: '56%' }}></div>
                    </div>
                    <span className="text-xs font-medium text-purple-600">+56%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Competitive Intelligence */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Globe className="w-5 h-5 mr-2 text-indigo-600" />
              Competitive Analysis
              <span className="ml-2 px-2 py-1 bg-indigo-100 text-indigo-800 text-xs rounded-full">STRATEGIC</span>
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="bg-indigo-50 p-3 rounded-lg">
                  <div className="text-lg font-bold text-indigo-600">23</div>
                  <div className="text-xs text-indigo-800">Competitors</div>
                </div>
                <div className="bg-cyan-50 p-3 rounded-lg">
                  <div className="text-lg font-bold text-cyan-600">89.3%</div>
                  <div className="text-xs text-cyan-800">Share of Voice</div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-indigo-500 rounded-full"></div>
                    <span className="text-sm font-medium">Rwanda Position</span>
                  </div>
                  <div className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">#1 EAC</div>
                </div>
                <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span className="text-sm font-medium">Digital Leadership</span>
                  </div>
                  <div className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Top 3 Africa</div>
                </div>
                <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                    <span className="text-sm font-medium">Innovation Index</span>
                  </div>
                  <div className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">Rising Fast</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Insights */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {analyticsData.regionName} Insights Summary
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2">Engagement Insights</h4>
              <p className="text-sm text-blue-800">
                {selectedRegion === 'rwanda' ? 
                  'Government communications and tourism content show highest engagement rates, with digital transformation topics driving conversations.' :
                selectedRegion === 'eastAfrica' ?
                  'Cross-border trade discussions and regional cooperation initiatives generate strong positive sentiment across EAC partner states.' :
                selectedRegion === 'africa' ?
                  'Continental milestones and pan-African initiatives create unified positive sentiment across all regions.' :
                  'Global events dominate conversation volume, with technology and entertainment driving engagement peaks.'
                }
              </p>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="font-semibold text-green-900 mb-2">Growth Opportunities</h4>
              <p className="text-sm text-green-800">
                {selectedRegion === 'rwanda' ?
                  'Innovation and technology content resonates strongly. Consider expanding coverage of startup ecosystem and tech education.' :
                selectedRegion === 'eastAfrica' ?
                  'Regional integration stories show growing interest. Focus on success stories of cross-border collaboration and trade.' :
                selectedRegion === 'africa' ?
                  'Continental success stories drive engagement. Highlighting innovation and development achievements builds positive momentum.' :
                  'Crisis monitoring and real-time response capabilities show strong user engagement and viral potential.'
                }
              </p>
            </div>

            <div className="bg-orange-50 p-4 rounded-lg">
              <h4 className="font-semibold text-orange-900 mb-2">Risk Assessment</h4>
              <p className="text-sm text-orange-800">
                {selectedRegion === 'rwanda' ?
                  'Low risk environment with stable positive sentiment. Monitor for economic policy discussions that may impact public opinion.' :
                selectedRegion === 'eastAfrica' ?
                  'Moderate risk from climate-related events and resource disputes. Strengthen crisis monitoring for Lake Victoria region.' :
                selectedRegion === 'africa' ?
                  'Diverse risk landscape requires continental monitoring. Economic and climate events can rapidly shift sentiment across regions.' :
                  'High volatility environment with rapid sentiment shifts. Maintain robust crisis detection and response protocols.'
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
} 