import { useRouter } from 'next/router';
import { Home, Search, FileText, Shield, ArrowLeft } from 'lucide-react';

export default function Custom404() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <img
              src="/risalogo.jpg"
              alt="RISA Logo"
              className="w-24 h-24 object-contain rounded-lg"
            />
          </div>
        </div>

        {/* 404 Error */}
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-blue-600 mb-4">404</h1>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Page Not Found</h2>
          <p className="text-lg text-gray-600 mb-8">
            The page you're looking for doesn't exist in the A.R.C system.
          </p>
        </div>

        {/* Quick Links */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Navigation</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors text-left"
            >
              <Home className="w-6 h-6 text-blue-600 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-900">Dashboard</p>
                <p className="text-sm text-gray-600">View system overview</p>
              </div>
            </button>

            <button
              onClick={() => router.push('/compliance-review')}
              className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors text-left"
            >
              <Shield className="w-6 h-6 text-red-600 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-900">Compliance Review</p>
                <p className="text-sm text-gray-600">Review non-compliant tenders</p>
              </div>
            </button>

            <button
              onClick={() => router.push('/scraping')}
              className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors text-left"
            >
              <Search className="w-6 h-6 text-green-600 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-900">Web Scraping</p>
                <p className="text-sm text-gray-600">Monitor tender sources</p>
              </div>
            </button>

            <button
              onClick={() => router.push('/reports')}
              className="flex items-center gap-3 p-4 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors text-left"
            >
              <FileText className="w-6 h-6 text-purple-600 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-900">Reports</p>
                <p className="text-sm text-gray-600">Generate compliance reports</p>
              </div>
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => router.back()}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
          >
            <ArrowLeft className="w-5 h-5" />
            Go Back
          </button>
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            <Home className="w-5 h-5" />
            Go to Dashboard
          </button>
        </div>

        {/* Footer */}
        <div className="mt-12 text-sm text-gray-500">
          <p>A.R.C - AI Review for Compliance</p>
          <p>Ministry of ICT & RISA</p>
        </div>
      </div>
    </div>
  );
}
