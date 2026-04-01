import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/router';
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  MessageSquare,
  Save,
  Eye,
  FileText,
  Clock,
  Building,
  Shield,
  Bell,
  X,
  AlertCircle,
  Wifi,
  RefreshCw,
  Loader2
} from 'lucide-react';
import Layout from '../components/Layout';
import { isAuthenticated } from '../lib/auth';
import { useTenders } from '../hooks/useTenders';

interface TenderReview {
  tenderId: string;
  agentNotes: string;
  wasAware: boolean | null;
  reviewedAt: string | null;
  reviewer: string | null;
}

interface Alert {
  id: number;
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  type: 'compliance' | 'violation' | 'system' | 'review';
  status: 'unread' | 'read' | 'resolved';
  timestamp: string;
  tenderId?: string;
  framework?: string;
}

export default function ComplianceReview() {
  const router = useRouter();
  const [reviews, setReviews] = useState<Record<string, TenderReview>>({});
  const [selectedTender, setSelectedTender] = useState<string | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([
    {
      id: 1,
      title: 'Critical IT Compliance Violation',
      description: 'Cloud Services tender violates data sovereignty requirements - missing Rwanda data center specification',
      severity: 'critical',
      type: 'violation',
      status: 'unread',
      timestamp: '5 minutes ago',
      tenderId: 'TEND-2025-0457',
      framework: 'Cloud Services'
    },
    {
      id: 2,
      title: 'Network Security Non-Compliance',
      description: 'Network Security Equipment tender missing latest encryption standards compliance',
      severity: 'high',
      type: 'violation',
      status: 'unread',
      timestamp: '15 minutes ago',
      tenderId: 'TEND-2025-0459',
      framework: 'Network Equipment'
    },
    {
      id: 3,
      title: 'IT Framework Update Required',
      description: 'Desktop Computers Framework updated to v2025.2 - 23 tenders need re-scan',
      severity: 'medium',
      type: 'system',
      status: 'unread',
      timestamp: '1 hour ago',
      framework: 'Desktop Computers'
    }
  ]);

  // Fetch tenders from live API
  const {
    tenders,
    loading,
    error,
    refetch
  } = useTenders({
    limit: 100,
    itOnly: true,
    useAIClassification: true,
  });

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  // Filter only non-compliant government tenders
  const nonCompliantTenders = useMemo(() => {
    return tenders.filter(
      (tender) => tender.type === 'Government' && tender.complianceStatus === 'non-compliant'
    );
  }, [tenders]);

  const handleAwarenessChange = (tenderId: string, aware: boolean) => {
    setReviews((prev) => ({
      ...prev,
      [tenderId]: {
        ...prev[tenderId],
        tenderId,
        wasAware: aware,
        agentNotes: prev[tenderId]?.agentNotes || '',
        reviewedAt: null,
        reviewer: null
      }
    }));
  };

  const handleNotesChange = (tenderId: string, notes: string) => {
    setReviews((prev) => ({
      ...prev,
      [tenderId]: {
        ...prev[tenderId],
        tenderId,
        agentNotes: notes,
        wasAware: prev[tenderId]?.wasAware ?? null,
        reviewedAt: null,
        reviewer: null
      }
    }));
  };

  const handleSaveReview = (tenderId: string) => {
    setReviews((prev) => ({
      ...prev,
      [tenderId]: {
        ...prev[tenderId],
        reviewedAt: new Date().toISOString(),
        reviewer: 'RISA Administrator'
      }
    }));
    alert('Review saved successfully!');
  };

  const getAwarenessColor = (aware: boolean | null) => {
    if (aware === null) return 'bg-gray-100 text-gray-600';
    return aware ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800';
  };

  const getAwarenessText = (aware: boolean | null) => {
    if (aware === null) return 'Not Reviewed';
    return aware ? 'Was Aware' : 'Not Aware';
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const dismissAlert = (id: number) => {
    setAlerts(alerts.filter(alert => alert.id !== id));
  };

  const markAlertAsResolved = (id: number) => {
    setAlerts(alerts.map(alert =>
      alert.id === id ? { ...alert, status: 'resolved' } : alert
    ));
  };

  const unreadAlertsCount = alerts.filter(a => a.status === 'unread').length;

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Compliance Review & Violation Alerts
            </h1>
            <p className="text-gray-600">
              Monitor IT tender compliance violations and review non-compliant government tenders
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {nonCompliantTenders.length} Non-Compliant Tenders • {unreadAlertsCount} Unread Alerts
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* Data source indicator */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-green-100 text-green-800">
              <Wifi className="w-4 h-4" />
              Live API
            </div>
            <button
              onClick={() => refetch()}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <div className="flex items-center gap-2 px-4 py-2 bg-orange-50 border border-orange-200 rounded-lg">
              <Bell className="w-5 h-5 text-orange-600" />
              <span className="text-sm font-medium text-orange-800">
                {unreadAlertsCount} New Alerts
              </span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <span className="text-sm font-medium text-red-800">
                {nonCompliantTenders.filter((t) => !reviews[t.id]?.reviewedAt).length} Pending Reviews
              </span>
            </div>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            <p className="font-medium">Error loading tenders</p>
            <p className="text-sm mt-1">{error.message}</p>
          </div>
        )}

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Non-Compliant</p>
                <p className="text-2xl font-bold text-red-600">{nonCompliantTenders.length}</p>
              </div>
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Reviewed</p>
                <p className="text-2xl font-bold text-green-600">
                  {Object.values(reviews).filter((r) => r.reviewedAt).length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Was Aware</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {Object.values(reviews).filter((r) => r.wasAware === true).length}
                </p>
              </div>
              <Eye className="w-8 h-8 text-yellow-600" />
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Not Aware</p>
                <p className="text-2xl font-bold text-blue-600">
                  {Object.values(reviews).filter((r) => r.wasAware === false).length}
                </p>
              </div>
              <Shield className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>

        {/* Violation Alerts Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Violation Alerts</h2>
          </div>
          <div className="p-4 space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`border-l-4 p-4 rounded-lg ${
                  alert.status === 'unread' ? 'bg-orange-50 border-orange-500' : 'bg-gray-50 border-gray-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(alert.severity)}`}>
                        {alert.severity.toUpperCase()}
                      </span>
                      {alert.framework && (
                        <span className="text-xs text-purple-600 font-medium">
                          Framework: {alert.framework}
                        </span>
                      )}
                      {alert.status === 'unread' && (
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                          NEW
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1">{alert.title}</h3>
                    <p className="text-sm text-gray-700 mb-2">{alert.description}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>{alert.timestamp}</span>
                      {alert.tenderId && (
                        <span className="font-medium text-blue-600">Tender: {alert.tenderId}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    {alert.status !== 'resolved' && (
                      <button
                        onClick={() => markAlertAsResolved(alert.id)}
                        className="px-3 py-1 text-xs bg-green-600 text-white rounded-md hover:bg-green-700"
                      >
                        Resolve
                      </button>
                    )}
                    <button
                      onClick={() => dismissAlert(alert.id)}
                      className="p-1 hover:bg-gray-200 rounded-md"
                      title="Dismiss"
                    >
                      <X className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {alerts.length === 0 && (
              <div className="text-center py-8">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
                <p className="text-gray-600">No active alerts</p>
              </div>
            )}
          </div>
        </div>

        {/* Non-Compliant Tenders List */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">Non-Compliant IT Tender Reviews</h2>

          {loading ? (
            <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
              <Loader2 className="w-12 h-12 text-blue-600 mx-auto mb-4 animate-spin" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Loading Tenders</h3>
              <p className="text-gray-600">Fetching tender data from OCDS API...</p>
            </div>
          ) : nonCompliantTenders.length > 0 ? (
            nonCompliantTenders.map((tender, index) => {
              const review = reviews[tender.id];
              const isExpanded = selectedTender === tender.id;

              return (
                <div
                  key={`${tender.id}-${index}`}
                  className="bg-white border-2 border-red-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {/* Tender Header */}
                  <div className="p-6 bg-red-50">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{tender.title}</h3>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${getAwarenessColor(
                              review?.wasAware ?? null
                            )}`}
                          >
                            {getAwarenessText(review?.wasAware ?? null)}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Building className="w-4 h-4" />
                            {tender.organization}
                          </span>
                          <span className="flex items-center gap-1">
                            <Shield className="w-4 h-4" />
                            {tender.category}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {new Date(tender.publishedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => setSelectedTender(isExpanded ? null : tender.id)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                      >
                        {isExpanded ? 'Collapse' : 'Review'}
                      </button>
                    </div>

                    {/* Compliance Score */}
                    <div className="flex items-center gap-4">
                      <div className="flex-1 bg-white rounded-lg p-3">
                        <p className="text-xs text-gray-600 mb-1">Compliance Score</p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-red-600 h-2 rounded-full"
                              style={{ width: `${tender.complianceScore}%` }}
                            />
                          </div>
                          <span className="text-sm font-bold text-red-600">{tender.complianceScore}%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Violations */}
                  <div className="p-6 border-t border-red-200">
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">
                      Compliance Violations ({tender.violations?.length || 0})
                    </h4>
                    <div className="space-y-2">
                      {tender.violations && tender.violations.length > 0 ? (
                        tender.violations.map((violation, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg"
                          >
                            <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                            <p className="text-sm text-gray-700">{violation}</p>
                          </div>
                        ))
                      ) : (
                        <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600">
                          No specific violations recorded. Compliance analysis pending.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Expanded Review Section */}
                  {isExpanded && (
                    <div className="p-6 bg-gray-50 border-t border-red-200">
                      <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <MessageSquare className="w-4 h-4" />
                        RISA Agent Review
                      </h4>

                      {/* Awareness Question */}
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                          Was your organization aware of this non-compliance?
                        </label>
                        <div className="flex gap-4">
                          <button
                            onClick={() => handleAwarenessChange(tender.id, true)}
                            className={`flex-1 py-3 px-4 rounded-lg border-2 font-medium transition-all ${
                              review?.wasAware === true
                                ? 'bg-yellow-100 border-yellow-500 text-yellow-800'
                                : 'bg-white border-gray-300 text-gray-700 hover:border-yellow-400'
                            }`}
                          >
                            <Eye className="w-5 h-5 mx-auto mb-1" />
                            Yes, We Were Aware
                          </button>
                          <button
                            onClick={() => handleAwarenessChange(tender.id, false)}
                            className={`flex-1 py-3 px-4 rounded-lg border-2 font-medium transition-all ${
                              review?.wasAware === false
                                ? 'bg-green-100 border-green-500 text-green-800'
                                : 'bg-white border-gray-300 text-gray-700 hover:border-green-400'
                            }`}
                          >
                            <Shield className="w-5 h-5 mx-auto mb-1" />
                            No, We Were Not Aware
                          </button>
                        </div>
                      </div>

                      {/* Comments */}
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Agent Comments & Notes
                        </label>
                        <textarea
                          value={review?.agentNotes || ''}
                          onChange={(e) => handleNotesChange(tender.id, e.target.value)}
                          rows={4}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Add your review notes, corrective actions, or explanations here..."
                        />
                      </div>

                      {/* Review Metadata */}
                      {review?.reviewedAt && (
                        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                          <div className="flex items-center gap-2 text-sm text-green-800">
                            <CheckCircle className="w-4 h-4" />
                            <span className="font-medium">Reviewed by {review.reviewer}</span>
                            <span className="text-green-600">
                              on {new Date(review.reviewedAt).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleSaveReview(tender.id)}
                          disabled={review?.wasAware === null}
                          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                        >
                          <Save className="w-4 h-4" />
                          Save Review
                        </button>
                        <button
                          onClick={() => setSelectedTender(null)}
                          className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
              <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                All Clear!
              </h3>
              <p className="text-gray-600">
                No non-compliant government tenders found at this time.
              </p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
