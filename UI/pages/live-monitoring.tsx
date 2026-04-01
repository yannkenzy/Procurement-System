import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Activity, RefreshCw, Wifi, Loader2, Clock, FileText, CheckCircle } from 'lucide-react';
import Layout from '../components/Layout';
import { isAuthenticated } from '../lib/auth';
import { useTenders } from '../hooks/useTenders';

export default function LiveMonitoring() {
  const router = useRouter();
  const [currentTime, setCurrentTime] = useState(new Date());

  // Fetch recent tenders from live API - only AI-verified IT tenders
  const {
    tenders: recentTenders,
    loading: tendersLoading,
    refetch
  } = useTenders({
    limit: 10,
    itOnly: true,
    useAIClassification: true,
  });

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

  return (
    <Layout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Live Monitor & Real-time Processing</h1>
            <p className="text-gray-600">Real-time tender activity from OCDS API</p>
            <p className="text-sm text-gray-500 mt-1">{currentTime.toLocaleTimeString()}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-green-100 text-green-800">
              <Wifi className="w-4 h-4" />
              Live API
            </div>
            <button
              onClick={() => refetch()}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <RefreshCw className={`w-4 h-4 ${tendersLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-2">
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{recentTenders.length}</p>
            <p className="text-sm text-gray-600">Recent Tenders</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {recentTenders.filter(t => t.complianceStatus === 'pending').length}
            </p>
            <p className="text-sm text-gray-600">Pending Review</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-2">
              <Activity className="w-8 h-8 text-purple-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">Active</p>
            <p className="text-sm text-gray-600">System Status</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-2">
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{currentTime.toLocaleTimeString()}</p>
            <p className="text-sm text-gray-600">Last Updated</p>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-green-600" />
            Recent Activity
            <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">
              Live Data
            </span>
          </h2>
          {tendersLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              <span className="ml-2 text-gray-600">Loading recent activity...</span>
            </div>
          ) : (
            <div className="space-y-2">
              {recentTenders.slice(0, 10).map((tender, index) => (
                <div key={`${tender.id}-${index}`} className="flex items-center justify-between p-3 border-l-4 border-blue-500 bg-blue-50 rounded">
                  <div>
                    <p className="text-sm font-medium text-gray-900 line-clamp-1">{tender.title}</p>
                    <p className="text-xs text-gray-600">{tender.organization}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded ${
                    tender.complianceStatus === 'compliant' ? 'bg-green-100 text-green-800' :
                    tender.complianceStatus === 'pending' ? 'bg-gray-100 text-gray-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {tender.complianceStatus}
                  </span>
                </div>
              ))}
              {recentTenders.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No recent activity found
                </div>
              )}
            </div>
          )}
        </div>

        {/* Data Source Info */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-2 rounded-lg">
              <Wifi className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Live Data Source</p>
              <p className="text-sm text-gray-600">OCDS API - Rwanda Public Procurement Authority (RPPA)</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
