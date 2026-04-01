import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { Shield, FileText, CheckCircle, AlertTriangle } from 'lucide-react';
import Layout from '../components/Layout';
import { isAuthenticated } from '../lib/auth';
import { risaFrameworks } from '../lib/mockData';

export default function RISAFrameworks() {
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  return (
    <Layout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">RISA Frameworks</h1>
          <p className="text-gray-600">Active compliance frameworks for tender validation</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {risaFrameworks.map((framework) => (
            <div key={framework.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <Shield className="w-8 h-8 text-blue-600" />
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  framework.complianceRate >= 95 ? 'bg-green-100 text-green-800' :
                  framework.complianceRate >= 90 ? 'bg-blue-100 text-blue-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {framework.complianceRate}% Compliance
                </span>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 mb-2">{framework.name}</h3>
              <p className="text-sm text-gray-600 mb-4">{framework.category}</p>

              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Version</span>
                  <span className="font-medium text-gray-900">{framework.version}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Last Updated</span>
                  <span className="font-medium text-gray-900">{new Date(framework.lastUpdated).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Total Rules</span>
                  <span className="font-medium text-gray-900">{framework.totalRules}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-red-500" />
                    Critical Rules
                  </span>
                  <span className="font-medium text-red-600">{framework.criticalRules}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Applicable Tenders</span>
                  <span className="font-medium text-blue-600">{framework.applicableTenders}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center justify-center gap-2">
                  <FileText className="w-4 h-4" />
                  View Framework Details
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
