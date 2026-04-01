import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Download, FileText, Calendar, Filter, CheckCircle, Clock } from 'lucide-react';
import Layout from '../components/Layout';
import { isAuthenticated } from '../lib/auth';
import { useSearch } from '../lib/searchContext';

interface ExportJob {
  id: string;
  name: string;
  format: 'PDF' | 'Excel' | 'CSV' | 'JSON';
  status: 'completed' | 'processing' | 'queued';
  dateCreated: string;
  size: string;
}

export default function Export() {
  const router = useRouter();
  const { globalSearchResult: searchResults } = useSearch();
  const [exportJobs, setExportJobs] = useState<ExportJob[]>([]);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  useEffect(() => {
    const initialJobs: ExportJob[] = [
      {
        id: '1',
        name: 'Visit Rwanda Analysis Report',
        format: 'PDF',
        status: 'completed',
        dateCreated: '2024-01-15',
        size: '2.4 MB'
      },
      {
        id: '2',
        name: 'Sentiment Data Export',
        format: 'Excel',
        status: 'processing',
        dateCreated: '2024-01-15',
        size: 'Processing...'
      }
    ];
    setExportJobs(initialJobs);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50';
      case 'processing': return 'text-blue-600 bg-blue-50';
      case 'queued': return 'text-orange-600 bg-orange-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <Layout title="Export Center">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Export Center</h1>
            <p className="mt-2 text-gray-600">Export data and generate reports</p>
          </div>
          <button className="btn btn-primary">New Export</button>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Export Jobs</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {exportJobs.map((job) => (
              <div key={job.id} className="p-6 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <FileText className="w-5 h-5 text-gray-400" />
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">{job.name}</h4>
                    <p className="text-sm text-gray-500">{job.format} • {job.size}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(job.status)}`}>
                    {job.status === 'completed' && <CheckCircle className="w-3 h-3 mr-1" />}
                    {job.status === 'processing' && <Clock className="w-3 h-3 mr-1" />}
                    {job.status}
                  </span>
                  {job.status === 'completed' && (
                    <button className="btn btn-sm btn-outline">
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
} 