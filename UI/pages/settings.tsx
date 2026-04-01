import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Settings, User, Shield, Bell, Database, Globe, Key, Save, Brain, Loader2, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import Layout from '../components/Layout';
import { isAuthenticated, getCurrentUser } from '../lib/auth';
import { useTenders } from '../hooks/useTenders';
import { useBatchAnalysis, useAnalysesCache } from '../hooks/useClaudeAnalysis';

export default function SettingsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('profile');
  const [settings, setSettings] = useState({
    profile: {
      name: 'RISA Administrator',
      email: 'admin@risa.gov.rw',
      role: 'System Administrator',
      timezone: 'Africa/Kigali',
      language: 'en'
    },
    notifications: {
      emailAlerts: true,
      pushNotifications: true,
      smsAlerts: false,
      slackIntegration: true,
      alertFrequency: 'immediate'
    },
    scraping: {
      maxConcurrentScrapes: 5,
      scrapingInterval: 15,
      userAgent: 'A.R.C Bot v1.0',
      respectRobotsTxt: true,
      retryAttempts: 3
    },
    sentiment: {
      apiProvider: 'azure',
      confidence: 0.7,
      languages: ['en', 'fr', 'rw'],
      enableMLTraining: true
    },
    security: {
      twoFactor: false,
      sessionTimeout: 30,
      passwordExpiry: 90,
      loginNotifications: true
    }
  });

  const user = getCurrentUser();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  // AI Analysis state
  const { tenders, loading: tendersLoading } = useTenders({ limit: 200, itOnly: false, useAIClassification: false });
  const { processing: batchProcessing, progress: batchProgress, results: batchResults, processBatch } = useBatchAnalysis();
  const { stats: analysisStats, loading: statsLoading, fetchAnalyses } = useAnalysesCache();

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'ai', label: 'AI Analysis', icon: Brain },
    { id: 'scraping', label: 'Web Scraping', icon: Globe },
    { id: 'sentiment', label: 'Sentiment Analysis', icon: Database },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'api', label: 'API Keys', icon: Key },
  ];

  const updateSetting = (category: string, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category as keyof typeof prev],
        [key]: value
      }
    }));
  };

  return (
    <Layout title="Settings">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
            <p className="mt-2 text-gray-600">Manage your account and system preferences</p>
          </div>
          <button className="btn-primary flex items-center">
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Settings Navigation */}
          <div className="lg:col-span-1">
            <div className="card p-0">
              <nav className="space-y-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center px-4 py-3 text-left text-sm font-medium rounded-t-lg ${
                      activeTab === tab.id
                        ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-600'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <tab.icon className="w-4 h-4 mr-3" />
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Settings Content */}
          <div className="lg:col-span-3">
            {/* Profile Settings */}
            {activeTab === 'profile' && (
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Profile Settings</h3>
                <div className="space-y-6">
                  <div className="flex items-center space-x-6">
                    <div className="flex-shrink-0">
                      <img
                        src={user?.avatar || 'https://via.placeholder.com/80'}
                        alt="Profile"
                        className="w-20 h-20 rounded-full"
                      />
                    </div>
                    <div>
                      <button className="btn-secondary text-sm">Change Avatar</button>
                      <p className="text-xs text-gray-500 mt-1">JPG, PNG or GIF. Max size 2MB.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                      <input
                        type="text"
                        value={settings.profile.name}
                        onChange={(e) => updateSetting('profile', 'name', e.target.value)}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                      <input
                        type="email"
                        value={settings.profile.email}
                        onChange={(e) => updateSetting('profile', 'email', e.target.value)}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                      <input
                        type="text"
                        value={settings.profile.role}
                        readOnly
                        className="input-field bg-gray-50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
                      <select
                        value={settings.profile.timezone}
                        onChange={(e) => updateSetting('profile', 'timezone', e.target.value)}
                        className="input-field"
                      >
                        <option value="Africa/Kigali">Africa/Kigali</option>
                        <option value="UTC">UTC</option>
                        <option value="America/New_York">America/New_York</option>
                        <option value="Europe/London">Europe/London</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Settings */}
            {activeTab === 'notifications' && (
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Notification Preferences</h3>
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-4">Alert Methods</h4>
                    <div className="space-y-4">
                      {[
                        { key: 'emailAlerts', label: 'Email Notifications', description: 'Receive alerts via email' },
                        { key: 'pushNotifications', label: 'Push Notifications', description: 'Browser push notifications' },
                        { key: 'smsAlerts', label: 'SMS Alerts', description: 'Text messages for critical alerts' },
                        { key: 'slackIntegration', label: 'Slack Integration', description: 'Send alerts to Slack channels' },
                      ].map((item) => (
                        <div key={item.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium text-gray-900">{item.label}</p>
                            <p className="text-sm text-gray-600">{item.description}</p>
                          </div>
                          <div className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                            settings.notifications[item.key as keyof typeof settings.notifications] 
                              ? 'bg-primary-600' : 'bg-gray-200'
                          }`}>
                            <span className={`inline-block h-4 w-4 rounded-full bg-white transition ${
                              settings.notifications[item.key as keyof typeof settings.notifications] 
                                ? 'translate-x-6' : 'translate-x-1'
                            }`} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Alert Frequency</label>
                    <select
                      value={settings.notifications.alertFrequency}
                      onChange={(e) => updateSetting('notifications', 'alertFrequency', e.target.value)}
                      className="input-field w-full"
                    >
                      <option value="immediate">Immediate</option>
                      <option value="hourly">Hourly Digest</option>
                      <option value="daily">Daily Digest</option>
                      <option value="weekly">Weekly Summary</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* AI Analysis Settings */}
            {activeTab === 'ai' && (
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Claude AI Analysis</h3>
                <div className="space-y-6">
                  {/* Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600">Total Analyzed</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {statsLoading ? '...' : analysisStats?.totalAnalyzed || 0}
                      </p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600">IT Related</p>
                      <p className="text-2xl font-bold text-green-600">
                        {statsLoading ? '...' : analysisStats?.itRelatedCount || 0}
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600">Non-IT</p>
                      <p className="text-2xl font-bold text-gray-600">
                        {statsLoading ? '...' : analysisStats?.nonItCount || 0}
                      </p>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600">Compliant</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {statsLoading ? '...' : analysisStats?.compliantCount || 0}
                      </p>
                    </div>
                  </div>

                  {/* Batch Processing */}
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Brain className="w-6 h-6 text-purple-600" />
                      <div>
                        <h4 className="font-semibold text-purple-900">Batch AI Analysis</h4>
                        <p className="text-sm text-purple-700">
                          Analyze all tenders using Claude AI for IT classification and compliance checking
                        </p>
                      </div>
                    </div>

                    {batchProcessing ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-purple-700">
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>Processing tenders... {batchProgress.current} of {batchProgress.total}</span>
                        </div>
                        <div className="w-full bg-purple-200 rounded-full h-2">
                          <div
                            className="bg-purple-600 h-2 rounded-full transition-all"
                            style={{ width: `${batchProgress.total > 0 ? (batchProgress.current / batchProgress.total) * 100 : 0}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <button
                          onClick={async () => {
                            if (tenders.length > 0) {
                              const tenderInputs = tenders.slice(0, 50).map(t => ({
                                ocid: t.id,
                                title: t.title,
                                description: t.title,
                                procuringEntity: t.organization,
                                mainCategory: t.category,
                              }));
                              await processBatch(tenderInputs);
                              fetchAnalyses();
                            }
                          }}
                          disabled={tendersLoading || tenders.length === 0}
                          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2"
                        >
                          <Brain className="w-4 h-4" />
                          Analyze Unprocessed Tenders
                        </button>
                        <button
                          onClick={() => fetchAnalyses()}
                          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center gap-2"
                        >
                          <RefreshCw className="w-4 h-4" />
                          Refresh Stats
                        </button>
                        <span className="text-sm text-gray-500">
                          {tendersLoading ? 'Loading tenders...' : `${tenders.length} tenders available`}
                        </span>
                      </div>
                    )}

                    {batchResults && batchResults.length > 0 && !batchProcessing && (
                      <div className="mt-4 pt-4 border-t border-purple-200">
                        <p className="text-sm font-medium text-purple-900 mb-2">Latest Batch Results:</p>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex items-center gap-2 text-sm">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span>{batchResults.filter(r => r.isITRelated).length} IT tenders</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <XCircle className="w-4 h-4 text-gray-600" />
                            <span>{batchResults.filter(r => !r.isITRelated).length} Non-IT tenders</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Configuration */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-4">AI Configuration</h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">Claude API Status</p>
                          <p className="text-sm text-gray-600">Using Claude 3.5 Haiku (most cost-effective)</p>
                        </div>
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                          Active
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">Auto-Analyze New Tenders</p>
                          <p className="text-sm text-gray-600">Automatically analyze tenders when they're fetched</p>
                        </div>
                        <div className="relative inline-flex h-6 w-11 items-center rounded-full bg-primary-600">
                          <span className="inline-block h-4 w-4 rounded-full bg-white transition translate-x-6" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-medium text-blue-900 mb-2">About Claude AI Analysis</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Claude AI accurately classifies tenders as IT-related or non-IT</li>
                      <li>• Compliance is checked against 10 RISA frameworks with 70+ requirements</li>
                      <li>• Results are cached to avoid repeated API calls</li>
                      <li>• Cost: ~$0.001 per tender (Haiku is 12x cheaper than Sonnet)</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Web Scraping Settings */}
            {activeTab === 'scraping' && (
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Web Scraping Configuration</h3>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Max Concurrent Scrapes</label>
                      <input
                        type="number"
                        value={settings.scraping.maxConcurrentScrapes}
                        onChange={(e) => updateSetting('scraping', 'maxConcurrentScrapes', parseInt(e.target.value))}
                        className="input-field"
                        min="1"
                        max="20"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Scraping Interval (minutes)</label>
                      <input
                        type="number"
                        value={settings.scraping.scrapingInterval}
                        onChange={(e) => updateSetting('scraping', 'scrapingInterval', parseInt(e.target.value))}
                        className="input-field"
                        min="5"
                        max="1440"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">User Agent</label>
                    <input
                      type="text"
                      value={settings.scraping.userAgent}
                      onChange={(e) => updateSetting('scraping', 'userAgent', e.target.value)}
                      className="input-field"
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Respect robots.txt</p>
                        <p className="text-sm text-gray-600">Follow website scraping guidelines</p>
                      </div>
                      <div className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                        settings.scraping.respectRobotsTxt ? 'bg-primary-600' : 'bg-gray-200'
                      }`}>
                        <span className={`inline-block h-4 w-4 rounded-full bg-white transition ${
                          settings.scraping.respectRobotsTxt ? 'translate-x-6' : 'translate-x-1'
                        }`} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Sentiment Analysis Settings */}
            {activeTab === 'sentiment' && (
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Sentiment Analysis Configuration</h3>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">API Provider</label>
                    <select
                      value={settings.sentiment.apiProvider}
                      onChange={(e) => updateSetting('sentiment', 'apiProvider', e.target.value)}
                      className="input-field w-full"
                    >
                      <option value="azure">Azure Cognitive Services</option>
                      <option value="google">Google Cloud Natural Language</option>
                      <option value="aws">AWS Comprehend</option>
                      <option value="custom">Custom Model</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Confidence Threshold: {settings.sentiment.confidence}
                    </label>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.1"
                      value={settings.sentiment.confidence}
                      onChange={(e) => updateSetting('sentiment', 'confidence', parseFloat(e.target.value))}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Low (0.1)</span>
                      <span>High (1.0)</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Supported Languages</label>
                    <div className="space-y-2">
                      {[
                        { code: 'en', name: 'English' },
                        { code: 'fr', name: 'French' },
                        { code: 'rw', name: 'Kinyarwanda' },
                        { code: 'sw', name: 'Swahili' },
                      ].map((lang) => (
                        <div key={lang.code} className="flex items-center">
                          <input
                            type="checkbox"
                            id={lang.code}
                            checked={settings.sentiment.languages.includes(lang.code)}
                            onChange={(e) => {
                              const languages = e.target.checked
                                ? [...settings.sentiment.languages, lang.code]
                                : settings.sentiment.languages.filter(l => l !== lang.code);
                              updateSetting('sentiment', 'languages', languages);
                            }}
                            className="rounded"
                          />
                          <label htmlFor={lang.code} className="ml-2 text-sm text-gray-700">{lang.name}</label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Security Settings */}
            {activeTab === 'security' && (
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Security Settings</h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">Two-Factor Authentication</p>
                      <p className="text-sm text-gray-600">Add an extra layer of security to your account</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">
                        {settings.security.twoFactor ? 'Enabled' : 'Disabled'}
                      </span>
                      <button className="btn-secondary text-sm">
                        {settings.security.twoFactor ? 'Disable' : 'Enable'}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Session Timeout (minutes)</label>
                      <select
                        value={settings.security.sessionTimeout}
                        onChange={(e) => updateSetting('security', 'sessionTimeout', parseInt(e.target.value))}
                        className="input-field"
                      >
                        <option value="15">15 minutes</option>
                        <option value="30">30 minutes</option>
                        <option value="60">1 hour</option>
                        <option value="240">4 hours</option>
                        <option value="480">8 hours</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Password Expiry (days)</label>
                      <select
                        value={settings.security.passwordExpiry}
                        onChange={(e) => updateSetting('security', 'passwordExpiry', parseInt(e.target.value))}
                        className="input-field"
                      >
                        <option value="30">30 days</option>
                        <option value="60">60 days</option>
                        <option value="90">90 days</option>
                        <option value="180">180 days</option>
                        <option value="365">1 year</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <button className="btn-secondary w-full">Change Password</button>
                    <button className="btn-secondary w-full">Download Account Data</button>
                    <button className="btn-secondary w-full text-red-600 border-red-300 hover:bg-red-50">
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* API Keys */}
            {activeTab === 'api' && (
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">API Keys</h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <p className="text-gray-600">Manage API keys for external integrations</p>
                    <button className="btn-primary text-sm">Generate New Key</button>
                  </div>

                  <div className="space-y-4">
                    {[
                      { name: 'Production API Key', key: 'pk_live_****************************', created: '2024-01-10', lastUsed: '2 hours ago' },
                      { name: 'Development API Key', key: 'pk_test_****************************', created: '2024-01-05', lastUsed: '5 days ago' },
                    ].map((apiKey, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{apiKey.name}</p>
                          <p className="text-sm text-gray-500 font-mono">{apiKey.key}</p>
                          <p className="text-xs text-gray-500">Created {apiKey.created} • Last used {apiKey.lastUsed}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button className="btn-secondary text-sm">Copy</button>
                          <button className="btn-secondary text-sm text-red-600">Revoke</button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h4 className="font-medium text-yellow-900 mb-2">API Usage Guidelines</h4>
                    <ul className="text-sm text-yellow-800 space-y-1">
                      <li>• Keep your API keys secure and never share them publicly</li>
                      <li>• Use different keys for production and development environments</li>
                      <li>• Monitor API usage and rotate keys regularly</li>
                      <li>• Report any suspicious activity immediately</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
} 