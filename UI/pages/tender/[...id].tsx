import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import {
  ArrowLeft,
  Building,
  Calendar,
  DollarSign,
  FileText,
  Users,
  Award,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Wifi,
  ExternalLink,
  Tag,
  Briefcase,
  MapPin,
  Mail,
  Phone,
  Globe,
  File,
} from 'lucide-react';
import Layout from '../../components/Layout';
import { isAuthenticated } from '../../lib/auth';
import { releasesApi } from '../../lib/api';
import type { OCDSRelease } from '../../lib/api/types';

export default function TenderDetail() {
  const router = useRouter();
  const { id } = router.query;

  const [release, setRelease] = useState<OCDSRelease | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Reconstruct the OCID from path segments (catch-all route)
  const ocid = Array.isArray(id) ? id.join('/') : id;

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  useEffect(() => {
    if (!ocid) return;

    const fetchRelease = async () => {
      setLoading(true);
      setError(null);
      try {
        // Try to fetch by OCID
        const results = await releasesApi.searchByOcid(ocid);
        if (results && results.length > 0) {
          setRelease(results[0]);
        } else {
          setError(new Error('Tender not found'));
        }
      } catch (err) {
        console.error('Failed to fetch tender:', err);
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchRelease();
  }, [ocid]);

  const formatCurrency = (amount: number | undefined, currency: string = 'RWF'): string => {
    if (!amount) return 'N/A';
    if (amount >= 1_000_000_000) return `${(amount / 1_000_000_000).toFixed(2)}B ${currency}`;
    if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(2)}M ${currency}`;
    if (amount >= 1_000) return `${(amount / 1_000).toFixed(2)}K ${currency}`;
    return `${amount.toLocaleString()} ${currency}`;
  };

  const formatDate = (dateStr: string | undefined): string => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-RW', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getStatusColor = (status: string | undefined) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'complete': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'planning': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="p-6 flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Tender</h2>
            <p className="text-gray-600">Fetching tender details...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !release) {
    return (
      <Layout>
        <div className="p-6">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
            <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-red-900 mb-2">Tender Not Found</h2>
            <p className="text-red-600">{error?.message || 'The requested tender could not be found'}</p>
            <button
              onClick={() => router.push('/tenders')}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Browse All Tenders
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  const tender = release.tender;
  const buyer = release.buyer;
  const awards = release.awards || [];
  const contracts = release.contracts || [];
  const parties = release.parties || [];

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Tenders
        </button>

        {/* Header */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(tender?.status)}`}>
                  {tender?.status?.toUpperCase() || 'UNKNOWN'}
                </span>
                <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                  <Wifi className="w-3 h-3" />
                  Live Data
                </span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {tender?.title || 'Untitled Tender'}
              </h1>
              <p className="text-gray-600 text-sm">{release.ocid}</p>
            </div>
          </div>

          {tender?.description && (
            <p className="text-gray-700 mt-4 p-4 bg-gray-50 rounded-lg">
              {tender.description}
            </p>
          )}
        </div>

        {/* Key Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-3 mb-2">
              <DollarSign className="w-5 h-5 text-green-600" />
              <span className="text-sm text-gray-600">Estimated Value</span>
            </div>
            <p className="text-xl font-bold text-gray-900">
              {formatCurrency(tender?.value?.amount, tender?.value?.currency)}
            </p>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-3 mb-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-gray-600">Published Date</span>
            </div>
            <p className="text-xl font-bold text-gray-900">
              {formatDate(release.date)}
            </p>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="w-5 h-5 text-yellow-600" />
              <span className="text-sm text-gray-600">Submission Deadline</span>
            </div>
            <p className="text-xl font-bold text-gray-900">
              {formatDate(tender?.tenderPeriod?.endDate)}
            </p>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-3 mb-2">
              <Tag className="w-5 h-5 text-purple-600" />
              <span className="text-sm text-gray-600">Category</span>
            </div>
            <p className="text-xl font-bold text-gray-900 capitalize">
              {tender?.mainProcurementCategory || 'N/A'}
            </p>
          </div>
        </div>

        {/* Buyer / Procuring Entity */}
        {(buyer || tender?.procuringEntity) && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Building className="w-5 h-5 text-blue-600" />
              Procuring Entity
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600 mb-1">Organization Name</p>
                <p className="font-medium text-gray-900">
                  {buyer?.name || tender?.procuringEntity?.name || 'N/A'}
                </p>
              </div>
              {(buyer?.contactPoint || tender?.procuringEntity?.contactPoint) && (
                <>
                  {(buyer?.contactPoint?.email || tender?.procuringEntity?.contactPoint?.email) && (
                    <div>
                      <p className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                        <Mail className="w-3 h-3" /> Email
                      </p>
                      <p className="font-medium text-gray-900">
                        {buyer?.contactPoint?.email || tender?.procuringEntity?.contactPoint?.email}
                      </p>
                    </div>
                  )}
                  {(buyer?.contactPoint?.telephone || tender?.procuringEntity?.contactPoint?.telephone) && (
                    <div>
                      <p className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                        <Phone className="w-3 h-3" /> Phone
                      </p>
                      <p className="font-medium text-gray-900">
                        {buyer?.contactPoint?.telephone || tender?.procuringEntity?.contactPoint?.telephone}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* Procurement Details */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-purple-600" />
            Procurement Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600 mb-1">Procurement Method</p>
              <p className="font-medium text-gray-900 capitalize">
                {tender?.procurementMethod || 'N/A'}
              </p>
            </div>
            {tender?.procurementMethodDetails && (
              <div>
                <p className="text-sm text-gray-600 mb-1">Method Details</p>
                <p className="font-medium text-gray-900">{tender.procurementMethodDetails}</p>
              </div>
            )}
            {tender?.awardCriteria && (
              <div>
                <p className="text-sm text-gray-600 mb-1">Award Criteria</p>
                <p className="font-medium text-gray-900">{tender.awardCriteria}</p>
              </div>
            )}
            {tender?.numberOfTenderers !== undefined && (
              <div>
                <p className="text-sm text-gray-600 mb-1">Number of Tenderers</p>
                <p className="font-medium text-gray-900">{tender.numberOfTenderers}</p>
              </div>
            )}
            {tender?.submissionMethod && tender.submissionMethod.length > 0 && (
              <div>
                <p className="text-sm text-gray-600 mb-1">Submission Method</p>
                <p className="font-medium text-gray-900">{tender.submissionMethod.join(', ')}</p>
              </div>
            )}
          </div>
        </div>

        {/* Awards */}
        {awards.length > 0 && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-600" />
              Awards ({awards.length})
            </h2>
            <div className="space-y-4">
              {awards.map((award, index) => (
                <div key={award.id || index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-medium text-gray-900">{award.title || `Award #${index + 1}`}</p>
                      <p className="text-sm text-gray-500">ID: {award.id}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(award.status)}`}>
                      {award.status?.toUpperCase() || 'UNKNOWN'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Award Date</p>
                      <p className="font-medium">{formatDate(award.date)}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Value</p>
                      <p className="font-medium">{formatCurrency(award.value?.amount, award.value?.currency)}</p>
                    </div>
                    {award.suppliers && award.suppliers.length > 0 && (
                      <div>
                        <p className="text-gray-600">Supplier(s)</p>
                        <p className="font-medium">{award.suppliers.map(s => s.name).join(', ')}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Documents */}
        {tender?.documents && tender.documents.length > 0 && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-green-600" />
              Documents ({tender.documents.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {tender.documents.map((doc, index) => (
                <a
                  key={doc.id || index}
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <File className="w-5 h-5 text-gray-400" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{doc.title || doc.id}</p>
                    {doc.documentType && (
                      <p className="text-xs text-gray-500">{doc.documentType}</p>
                    )}
                  </div>
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Parties */}
        {parties.length > 0 && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              Parties ({parties.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {parties.map((party, index) => (
                <div key={party.id || index} className="border border-gray-200 rounded-lg p-4">
                  <p className="font-medium text-gray-900">{party.name}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {party.roles.map((role, roleIndex) => (
                      <span
                        key={roleIndex}
                        className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Data Source */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-2 rounded-lg">
              <Wifi className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Live Data Source</p>
              <p className="text-sm text-gray-600">OCDS API - Release Detail</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
