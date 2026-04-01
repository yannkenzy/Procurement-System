import { useEffect } from 'react';
import { useRouter } from 'next/router';
import {
  Download,
  Calendar,
  FileText,
  RefreshCw,
  Loader2,
  Wifi,
  Database,
  ExternalLink,
  FolderOpen,
} from 'lucide-react';
import Layout from '../components/Layout';
import { isAuthenticated } from '../lib/auth';
import { useAvailableDatasets } from '../hooks/useEntities';

export default function Export() {
  const router = useRouter();

  const {
    datasets,
    years,
    loading,
    error,
    getDownloadUrl,
  } = useAvailableDatasets();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  const getTotalFiles = () => {
    return Object.values(datasets).reduce((sum, files) => sum + files.length, 0);
  };

  const handleDownload = (year: string, file: string) => {
    const url = getDownloadUrl(year, file);
    window.open(url, '_blank');
  };

  if (loading) {
    return (
      <Layout>
        <div className="p-6 flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Datasets</h2>
            <p className="text-gray-600">Fetching available data files...</p>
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Data Export</h1>
            <p className="text-gray-600">Download historical procurement data by year and month</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-green-100 text-green-800">
              <Wifi className="w-4 h-4" />
              Live Data
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            <p className="font-medium">Error loading datasets</p>
            <p className="text-sm mt-1">{error.message}</p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Available Years</p>
                <p className="text-3xl font-bold text-blue-600 mt-1">{years.length}</p>
              </div>
              <Calendar className="w-10 h-10 text-blue-200" />
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Files</p>
                <p className="text-3xl font-bold text-green-600 mt-1">{getTotalFiles()}</p>
              </div>
              <FileText className="w-10 h-10 text-green-200" />
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Data Format</p>
                <p className="text-3xl font-bold text-purple-600 mt-1">OCDS</p>
              </div>
              <Database className="w-10 h-10 text-purple-200" />
            </div>
          </div>
        </div>

        {/* Datasets by Year */}
        <div className="space-y-6">
          {years.map((year) => {
            const files = datasets[year] || [];
            return (
              <div key={year} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-blue-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FolderOpen className="w-6 h-6 text-blue-600" />
                      <div>
                        <h2 className="text-lg font-semibold text-gray-900">{year}</h2>
                        <p className="text-sm text-gray-600">{files.length} files available</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  {files.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {files.map((file, index) => (
                        <button
                          key={index}
                          onClick={() => handleDownload(year, file)}
                          className="flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors group"
                        >
                          <div className="flex items-center gap-3">
                            <FileText className="w-5 h-5 text-gray-400 group-hover:text-blue-600" />
                            <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                              {file}
                            </span>
                          </div>
                          <Download className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      No files available for {year}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {years.length === 0 && !loading && (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <Database className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Datasets Available</h3>
            <p className="text-gray-600">Check back later for downloadable data files</p>
          </div>
        )}

        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <p className="font-medium text-blue-900">About OCDS Data Format</p>
              <p className="text-sm text-blue-700 mt-1">
                Data is provided in the Open Contracting Data Standard (OCDS) format.
                Each file contains procurement releases including tender announcements,
                awards, and contract information from the Rwanda Public Procurement Authority.
              </p>
              <a
                href="https://standard.open-contracting.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline mt-2"
              >
                Learn more about OCDS
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Data Source */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-2 rounded-lg">
              <Wifi className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Live Data Source</p>
              <p className="text-sm text-gray-600">OCDS API - Available Datasets</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
