import React, { useState, useEffect } from 'react';
import { 
  Save, 
  Building, 
  Globe, 
  Palette, 
  Clock, 
  Shield, 
  Database, 
  Bell, 
  User,
  Upload,
  Download,
  RefreshCw,
  Eye,
  EyeOff
} from 'lucide-react';
import { SystemSettings } from '../../types/settings';
import { useAuth } from '../../contexts/AuthContext';

interface EnhancedSettingsManagerProps {
  onSave: (settings: SystemSettings) => void;
}

export default function EnhancedSettingsManager({ onSave }: EnhancedSettingsManagerProps) {
  const { hasPermission } = useAuth();
  const [activeTab, setActiveTab] = useState('organization');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showPasswords, setShowPasswords] = useState(false);

  const [settings, setSettings] = useState<SystemSettings>({
    organization: {
      companyName: 'Your Company',
      address: '123 Business Street, City, State 12345',
      contactEmail: 'contact@company.com',
      contactPhone: '+1 (555) 123-4567',
      website: 'https://company.com',
      logo: '',
      favicon: '',
      primaryColor: '#3B82F6',
      secondaryColor: '#6366F1',
      accentColor: '#8B5CF6'
    },
    localization: {
      timezone: 'America/New_York',
      workingHours: {
        start: '09:00',
        end: '17:00',
        workdays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
      },
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12h',
      language: 'en',
      currency: 'USD',
      currencySymbol: '$'
    },
    system: {
      assetNumberingFormat: 'ASSET-{number}',
      assetNumberingPrefix: 'ASSET',
      assetNumberingDigits: 4,
      lifecycleStages: ['Procurement', 'Deployment', 'Active', 'Maintenance', 'Decommissioning', 'Disposal'],
      autoDiscovery: true,
      barcodeGeneration: true,
      qrCodeGeneration: true,
      enableAuditTrail: true
    },
    userExperience: {
      defaultLandingPage: 'dashboard',
      itemsPerPage: 25,
      themeMode: 'light',
      enableNotifications: true,
      enablePopups: true,
      enableSounds: false,
      compactMode: false
    },
    security: {
      passwordMinLength: 8,
      passwordRequireUppercase: true,
      passwordRequireLowercase: true,
      passwordRequireNumbers: true,
      passwordRequireSpecialChars: true,
      sessionTimeout: 30,
      enableMFA: false,
      maxLoginAttempts: 5,
      lockoutDuration: 15,
      enableGDPR: true,
      dataRetentionPeriod: 2555
    },
    backup: {
      autoBackup: true,
      backupFrequency: 'daily',
      retentionPeriod: 30,
      backupLocation: 'cloud',
      enableEncryption: true
    },
    maintenance: {
      autoUpdates: false,
      maintenanceWindow: {
        start: '02:00',
        end: '04:00',
        timezone: 'America/New_York'
      },
      enableErrorReporting: true,
      enableUsageAnalytics: true,
      enablePerformanceMonitoring: true
    },
    notifications: {
      email: {
        enabled: false,
        smtpHost: '',
        smtpPort: 587,
        smtpUsername: '',
        smtpPassword: '',
        fromEmail: '',
        fromName: 'AssetFlow',
        encryption: 'tls'
      },
      alerts: {
        warrantyExpiry: true,
        licenseExpiry: true,
        maintenanceReminders: true,
        lowStockAlerts: true,
        complianceViolations: true,
        alertDays: 30
      }
    }
  });

  // Check permissions
  const canViewSettings = hasPermission('settings.read');
  const canEditSettings = hasPermission('settings.write');

  useEffect(() => {
    // Load settings from localStorage or API
    const savedSettings = localStorage.getItem('systemSettings');
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (error) {
        console.error('Failed to parse saved settings:', error);
      }
    }
  }, []);

  const handleSave = async () => {
    if (!canEditSettings) {
      setMessage({ type: 'error', text: 'You do not have permission to modify settings.' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      // Save to localStorage (in a real app, this would be an API call)
      localStorage.setItem('systemSettings', JSON.stringify(settings));
      onSave(settings);
      setMessage({ type: 'success', text: 'Settings saved successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to save settings. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (section: keyof SystemSettings, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleNestedInputChange = (section: keyof SystemSettings, parent: string, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [parent]: {
          ...(prev[section] as any)[parent],
          [field]: value
        }
      }
    }));
  };

  const handleFileUpload = (section: keyof SystemSettings, field: string, file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      handleInputChange(section, field, e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const tabs = [
    { id: 'organization', label: 'Organization', icon: <Building className="w-4 h-4" /> },
    { id: 'localization', label: 'Localization', icon: <Globe className="w-4 h-4" /> },
    { id: 'system', label: 'System', icon: <Database className="w-4 h-4" /> },
    { id: 'userExperience', label: 'User Experience', icon: <User className="w-4 h-4" /> },
    { id: 'security', label: 'Security', icon: <Shield className="w-4 h-4" /> },
    { id: 'backup', label: 'Backup', icon: <Database className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> }
  ];

  if (!canViewSettings) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <Shield className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-red-900 mb-2">Access Denied</h2>
          <p className="text-red-700">You do not have permission to view system settings.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>
          <p className="text-gray-600">Configure your IT Asset Management system</p>
        </div>
        {canEditSettings && (
          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                const dataStr = JSON.stringify(settings, null, 2);
                const dataBlob = new Blob([dataStr], { type: 'application/json' });
                const url = URL.createObjectURL(dataBlob);
                const link = document.createElement('a');
                link.href = url;
                link.download = 'assetflow-settings.json';
                link.click();
                URL.revokeObjectURL(url);
              }}
              className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{loading ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Success/Error Message */}
      {message && (
        <div className={`mb-6 p-4 rounded-lg border ${
          message.type === 'success' 
            ? 'bg-green-50 border-green-200 text-green-700' 
            : 'bg-red-50 border-red-200 text-red-700'
        }`}>
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="flex">
          {/* Sidebar Navigation */}
          <div className="w-64 bg-gray-50 border-r border-gray-200">
            <nav className="p-4 space-y-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-3 rounded-lg text-left transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {tab.icon}
                  <span className="text-sm font-medium">{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Content Area */}
          <div className="flex-1 p-6 overflow-y-auto max-h-[calc(100vh-200px)]">
            {/* Organization Profile */}
            {activeTab === 'organization' && (
              <div className="space-y-6">
                <div className="border-b border-gray-200 pb-4">
                  <h2 className="text-xl font-semibold text-gray-900">Organization Profile</h2>
                  <p className="text-gray-600">Configure your company information and branding</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      value={settings.organization.companyName}
                      onChange={(e) => handleInputChange('organization', 'companyName', e.target.value)}
                      disabled={!canEditSettings}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contact Email *
                    </label>
                    <input
                      type="email"
                      value={settings.organization.contactEmail}
                      onChange={(e) => handleInputChange('organization', 'contactEmail', e.target.value)}
                      disabled={!canEditSettings}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contact Phone
                    </label>
                    <input
                      type="tel"
                      value={settings.organization.contactPhone}
                      onChange={(e) => handleInputChange('organization', 'contactPhone', e.target.value)}
                      disabled={!canEditSettings}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Website
                    </label>
                    <input
                      type="url"
                      value={settings.organization.website}
                      onChange={(e) => handleInputChange('organization', 'website', e.target.value)}
                      disabled={!canEditSettings}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Address
                    </label>
                    <textarea
                      value={settings.organization.address}
                      onChange={(e) => handleInputChange('organization', 'address', e.target.value)}
                      disabled={!canEditSettings}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                </div>

                {/* Branding Section */}
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Branding & Theme</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Primary Color
                      </label>
                      <div className="flex items-center space-x-3">
                        <input
                          type="color"
                          value={settings.organization.primaryColor}
                          onChange={(e) => handleInputChange('organization', 'primaryColor', e.target.value)}
                          disabled={!canEditSettings}
                          className="w-12 h-10 border border-gray-300 rounded cursor-pointer disabled:cursor-not-allowed"
                        />
                        <input
                          type="text"
                          value={settings.organization.primaryColor}
                          onChange={(e) => handleInputChange('organization', 'primaryColor', e.target.value)}
                          disabled={!canEditSettings}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Secondary Color
                      </label>
                      <div className="flex items-center space-x-3">
                        <input
                          type="color"
                          value={settings.organization.secondaryColor}
                          onChange={(e) => handleInputChange('organization', 'secondaryColor', e.target.value)}
                          disabled={!canEditSettings}
                          className="w-12 h-10 border border-gray-300 rounded cursor-pointer disabled:cursor-not-allowed"
                        />
                        <input
                          type="text"
                          value={settings.organization.secondaryColor}
                          onChange={(e) => handleInputChange('organization', 'secondaryColor', e.target.value)}
                          disabled={!canEditSettings}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Accent Color
                      </label>
                      <div className="flex items-center space-x-3">
                        <input
                          type="color"
                          value={settings.organization.accentColor}
                          onChange={(e) => handleInputChange('organization', 'accentColor', e.target.value)}
                          disabled={!canEditSettings}
                          className="w-12 h-10 border border-gray-300 rounded cursor-pointer disabled:cursor-not-allowed"
                        />
                        <input
                          type="text"
                          value={settings.organization.accentColor}
                          onChange={(e) => handleInputChange('organization', 'accentColor', e.target.value)}
                          disabled={!canEditSettings}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Company Logo
                      </label>
                      <div className="flex items-center space-x-4">
                        {canEditSettings && (
                          <label className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 cursor-pointer flex items-center space-x-2">
                            <Upload className="w-4 h-4" />
                            <span>Upload Logo</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleFileUpload('organization', 'logo', file);
                              }}
                              className="hidden"
                            />
                          </label>
                        )}
                        {settings.organization.logo && (
                          <div className="w-16 h-16 border border-gray-300 rounded-lg overflow-hidden">
                            <img src={settings.organization.logo} alt="Logo" className="w-full h-full object-contain" />
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Favicon
                      </label>
                      <div className="flex items-center space-x-4">
                        {canEditSettings && (
                          <label className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 cursor-pointer flex items-center space-x-2">
                            <Upload className="w-4 h-4" />
                            <span>Upload Favicon</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleFileUpload('organization', 'favicon', file);
                              }}
                              className="hidden"
                            />
                          </label>
                        )}
                        {settings.organization.favicon && (
                          <div className="w-8 h-8 border border-gray-300 rounded overflow-hidden">
                            <img src={settings.organization.favicon} alt="Favicon" className="w-full h-full object-contain" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Localization */}
            {activeTab === 'localization' && (
              <div className="space-y-6">
                <div className="border-b border-gray-200 pb-4">
                  <h2 className="text-xl font-semibold text-gray-900">Localization Settings</h2>
                  <p className="text-gray-600">Configure regional and language preferences</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Timezone *
                    </label>
                    <select
                      value={settings.localization.timezone}
                      onChange={(e) => handleInputChange('localization', 'timezone', e.target.value)}
                      disabled={!canEditSettings}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                      <option value="America/New_York">Eastern Time (ET)</option>
                      <option value="America/Chicago">Central Time (CT)</option>
                      <option value="America/Denver">Mountain Time (MT)</option>
                      <option value="America/Los_Angeles">Pacific Time (PT)</option>
                      <option value="UTC">UTC</option>
                      <option value="Europe/London">London (GMT)</option>
                      <option value="Europe/Paris">Paris (CET)</option>
                      <option value="Asia/Tokyo">Tokyo (JST)</option>
                      <option value="Asia/Shanghai">Shanghai (CST)</option>
                      <option value="Australia/Sydney">Sydney (AEST)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Language
                    </label>
                    <select
                      value={settings.localization.language}
                      onChange={(e) => handleInputChange('localization', 'language', e.target.value)}
                      disabled={!canEditSettings}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                      <option value="en">English</option>
                      <option value="es">Spanish</option>
                      <option value="fr">French</option>
                      <option value="de">German</option>
                      <option value="it">Italian</option>
                      <option value="pt">Portuguese</option>
                      <option value="zh">Chinese</option>
                      <option value="ja">Japanese</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date Format
                    </label>
                    <select
                      value={settings.localization.dateFormat}
                      onChange={(e) => handleInputChange('localization', 'dateFormat', e.target.value)}
                      disabled={!canEditSettings}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                      <option value="MM/DD/YYYY">MM/DD/YYYY (US)</option>
                      <option value="DD/MM/YYYY">DD/MM/YYYY (EU)</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD (ISO)</option>
                      <option value="DD-MM-YYYY">DD-MM-YYYY</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Time Format
                    </label>
                    <select
                      value={settings.localization.timeFormat}
                      onChange={(e) => handleInputChange('localization', 'timeFormat', e.target.value)}
                      disabled={!canEditSettings}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                      <option value="12h">12 Hour (AM/PM)</option>
                      <option value="24h">24 Hour</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Currency
                    </label>
                    <select
                      value={settings.localization.currency}
                      onChange={(e) => {
                        const currency = e.target.value;
                        const symbols: Record<string, string> = {
                          'USD': '$', 'EUR': '€', 'GBP': '£', 'JPY': '¥', 
                          'CAD': 'C$', 'AUD': 'A$', 'INR': '₹', 'CNY': '¥'
                        };
                        handleInputChange('localization', 'currency', currency);
                        handleInputChange('localization', 'currencySymbol', symbols[currency] || '$');
                      }}
                      disabled={!canEditSettings}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                      <option value="USD">US Dollar (USD)</option>
                      <option value="EUR">Euro (EUR)</option>
                      <option value="GBP">British Pound (GBP)</option>
                      <option value="JPY">Japanese Yen (JPY)</option>
                      <option value="CAD">Canadian Dollar (CAD)</option>
                      <option value="AUD">Australian Dollar (AUD)</option>
                      <option value="INR">Indian Rupee (INR)</option>
                      <option value="CNY">Chinese Yuan (CNY)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Currency Symbol
                    </label>
                    <input
                      type="text"
                      value={settings.localization.currencySymbol}
                      onChange={(e) => handleInputChange('localization', 'currencySymbol', e.target.value)}
                      disabled={!canEditSettings}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                </div>

                {/* Working Hours */}
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Working Hours</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Start Time
                      </label>
                      <input
                        type="time"
                        value={settings.localization.workingHours.start}
                        onChange={(e) => handleNestedInputChange('localization', 'workingHours', 'start', e.target.value)}
                        disabled={!canEditSettings}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        End Time
                      </label>
                      <input
                        type="time"
                        value={settings.localization.workingHours.end}
                        onChange={(e) => handleNestedInputChange('localization', 'workingHours', 'end', e.target.value)}
                        disabled={!canEditSettings}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Working Days
                    </label>
                    <div className="grid grid-cols-7 gap-2">
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                        <label key={day} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={settings.localization.workingHours.workdays.includes(day)}
                            onChange={(e) => {
                              const workdays = e.target.checked
                                ? [...settings.localization.workingHours.workdays, day]
                                : settings.localization.workingHours.workdays.filter(d => d !== day);
                              handleNestedInputChange('localization', 'workingHours', 'workdays', workdays);
                            }}
                            disabled={!canEditSettings}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                          />
                          <span className="text-sm text-gray-700">{day.slice(0, 3)}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* System Preferences */}
            {activeTab === 'system' && (
              <div className="space-y-6">
                <div className="border-b border-gray-200 pb-4">
                  <h2 className="text-xl font-semibold text-gray-900">System Preferences</h2>
                  <p className="text-gray-600">Configure system behavior and asset management settings</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Asset Numbering Prefix
                    </label>
                    <input
                      type="text"
                      value={settings.system.assetNumberingPrefix}
                      onChange={(e) => handleInputChange('system', 'assetNumberingPrefix', e.target.value)}
                      disabled={!canEditSettings}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      placeholder="ASSET"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Number of Digits
                    </label>
                    <input
                      type="number"
                      min="3"
                      max="8"
                      value={settings.system.assetNumberingDigits}
                      onChange={(e) => handleInputChange('system', 'assetNumberingDigits', parseInt(e.target.value))}
                      disabled={!canEditSettings}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Asset Numbering Format Preview
                    </label>
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                      <code className="text-sm text-gray-800">
                        {settings.system.assetNumberingPrefix}-{String(1).padStart(settings.system.assetNumberingDigits, '0')}
                      </code>
                    </div>
                  </div>
                </div>

                {/* Feature Toggles */}
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Feature Settings</h3>
                  
                  <div className="space-y-4">
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={settings.system.autoDiscovery}
                        onChange={(e) => handleInputChange('system', 'autoDiscovery', e.target.checked)}
                        disabled={!canEditSettings}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                      />
                      <div>
                        <span className="text-sm font-medium text-gray-700">Enable Auto-Discovery</span>
                        <p className="text-xs text-gray-500">Automatically discover and import assets from network scans</p>
                      </div>
                    </label>

                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={settings.system.barcodeGeneration}
                        onChange={(e) => handleInputChange('system', 'barcodeGeneration', e.target.checked)}
                        disabled={!canEditSettings}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                      />
                      <div>
                        <span className="text-sm font-medium text-gray-700">Generate Barcodes</span>
                        <p className="text-xs text-gray-500">Automatically generate barcodes for new assets</p>
                      </div>
                    </label>

                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={settings.system.qrCodeGeneration}
                        onChange={(e) => handleInputChange('system', 'qrCodeGeneration', e.target.checked)}
                        disabled={!canEditSettings}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                      />
                      <div>
                        <span className="text-sm font-medium text-gray-700">Generate QR Codes</span>
                        <p className="text-xs text-gray-500">Automatically generate QR codes for new assets</p>
                      </div>
                    </label>

                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={settings.system.enableAuditTrail}
                        onChange={(e) => handleInputChange('system', 'enableAuditTrail', e.target.checked)}
                        disabled={!canEditSettings}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                      />
                      <div>
                        <span className="text-sm font-medium text-gray-700">Enable Audit Trail</span>
                        <p className="text-xs text-gray-500">Track all changes and maintain detailed audit logs</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Lifecycle Stages */}
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Asset Lifecycle Stages</h3>
                  <div className="space-y-2">
                    {settings.system.lifecycleStages.map((stage, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <span className="text-sm text-gray-600 w-8">{index + 1}.</span>
                        <input
                          type="text"
                          value={stage}
                          onChange={(e) => {
                            const newStages = [...settings.system.lifecycleStages];
                            newStages[index] = e.target.value;
                            handleInputChange('system', 'lifecycleStages', newStages);
                          }}
                          disabled={!canEditSettings}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* User Experience */}
            {activeTab === 'userExperience' && (
              <div className="space-y-6">
                <div className="border-b border-gray-200 pb-4">
                  <h2 className="text-xl font-semibold text-gray-900">User Experience</h2>
                  <p className="text-gray-600">Customize the user interface and interaction preferences</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Default Landing Page
                    </label>
                    <select
                      value={settings.userExperience.defaultLandingPage}
                      onChange={(e) => handleInputChange('userExperience', 'defaultLandingPage', e.target.value)}
                      disabled={!canEditSettings}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                      <option value="dashboard">Dashboard</option>
                      <option value="assets">Assets</option>
                      <option value="licenses">Licenses</option>
                      <option value="reports">Reports</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Items Per Page
                    </label>
                    <select
                      value={settings.userExperience.itemsPerPage}
                      onChange={(e) => handleInputChange('userExperience', 'itemsPerPage', parseInt(e.target.value))}
                      disabled={!canEditSettings}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Theme Mode
                    </label>
                    <select
                      value={settings.userExperience.themeMode}
                      onChange={(e) => handleInputChange('userExperience', 'themeMode', e.target.value)}
                      disabled={!canEditSettings}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                      <option value="auto">Auto (System)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={settings.userExperience.enableNotifications}
                      onChange={(e) => handleInputChange('userExperience', 'enableNotifications', e.target.checked)}
                      disabled={!canEditSettings}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                    />
                    <div>
                      <span className="text-sm font-medium text-gray-700">Enable Notifications</span>
                      <p className="text-xs text-gray-500">Show system notifications and alerts</p>
                    </div>
                  </label>

                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={settings.userExperience.enablePopups}
                      onChange={(e) => handleInputChange('userExperience', 'enablePopups', e.target.checked)}
                      disabled={!canEditSettings}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                    />
                    <div>
                      <span className="text-sm font-medium text-gray-700">Enable Pop-up Notifications</span>
                      <p className="text-xs text-gray-500">Show pop-up notifications for important alerts</p>
                    </div>
                  </label>

                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={settings.userExperience.enableSounds}
                      onChange={(e) => handleInputChange('userExperience', 'enableSounds', e.target.checked)}
                      disabled={!canEditSettings}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                    />
                    <div>
                      <span className="text-sm font-medium text-gray-700">Enable Sound Notifications</span>
                      <p className="text-xs text-gray-500">Play sounds for notifications and alerts</p>
                    </div>
                  </label>

                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={settings.userExperience.compactMode}
                      onChange={(e) => handleInputChange('userExperience', 'compactMode', e.target.checked)}
                      disabled={!canEditSettings}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                    />
                    <div>
                      <span className="text-sm font-medium text-gray-700">Compact Mode</span>
                      <p className="text-xs text-gray-500">Use compact layout to show more information</p>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* Security */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <div className="border-b border-gray-200 pb-4">
                  <h2 className="text-xl font-semibold text-gray-900">Security Settings</h2>
                  <p className="text-gray-600">Configure authentication and security policies</p>
                </div>

                {/* Password Policy */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Password Policy</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Minimum Length
                      </label>
                      <input
                        type="number"
                        min="6"
                        max="20"
                        value={settings.security.passwordMinLength}
                        onChange={(e) => handleInputChange('security', 'passwordMinLength', parseInt(e.target.value))}
                        disabled={!canEditSettings}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Session Timeout (minutes)
                      </label>
                      <input
                        type="number"
                        min="5"
                        max="480"
                        value={settings.security.sessionTimeout}
                        onChange={(e) => handleInputChange('security', 'sessionTimeout', parseInt(e.target.value))}
                        disabled={!canEditSettings}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Max Login Attempts
                      </label>
                      <input
                        type="number"
                        min="3"
                        max="10"
                        value={settings.security.maxLoginAttempts}
                        onChange={(e) => handleInputChange('security', 'maxLoginAttempts', parseInt(e.target.value))}
                        disabled={!canEditSettings}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Lockout Duration (minutes)
                      </label>
                      <input
                        type="number"
                        min="5"
                        max="60"
                        value={settings.security.lockoutDuration}
                        onChange={(e) => handleInputChange('security', 'lockoutDuration', parseInt(e.target.value))}
                        disabled={!canEditSettings}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      />
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    <h4 className="text-md font-medium text-gray-900">Password Requirements</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <label className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={settings.security.passwordRequireUppercase}
                          onChange={(e) => handleInputChange('security', 'passwordRequireUppercase', e.target.checked)}
                          disabled={!canEditSettings}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                        />
                        <span className="text-sm text-gray-700">Require uppercase letters</span>
                      </label>

                      <label className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={settings.security.passwordRequireLowercase}
                          onChange={(e) => handleInputChange('security', 'passwordRequireLowercase', e.target.checked)}
                          disabled={!canEditSettings}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                        />
                        <span className="text-sm text-gray-700">Require lowercase letters</span>
                      </label>

                      <label className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={settings.security.passwordRequireNumbers}
                          onChange={(e) => handleInputChange('security', 'passwordRequireNumbers', e.target.checked)}
                          disabled={!canEditSettings}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                        />
                        <span className="text-sm text-gray-700">Require numbers</span>
                      </label>

                      <label className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={settings.security.passwordRequireSpecialChars}
                          onChange={(e) => handleInputChange('security', 'passwordRequireSpecialChars', e.target.checked)}
                          disabled={!canEditSettings}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                        />
                        <span className="text-sm text-gray-700">Require special characters</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Advanced Security */}
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Advanced Security</h3>
                  
                  <div className="space-y-4">
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={settings.security.enableMFA}
                        onChange={(e) => handleInputChange('security', 'enableMFA', e.target.checked)}
                        disabled={!canEditSettings}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                      />
                      <div>
                        <span className="text-sm font-medium text-gray-700">Enable Multi-Factor Authentication</span>
                        <p className="text-xs text-gray-500">Require additional verification for enhanced security</p>
                      </div>
                    </label>

                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={settings.security.enableGDPR}
                        onChange={(e) => handleInputChange('security', 'enableGDPR', e.target.checked)}
                        disabled={!canEditSettings}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                      />
                      <div>
                        <span className="text-sm font-medium text-gray-700">GDPR Compliance</span>
                        <p className="text-xs text-gray-500">Enable GDPR data privacy and consent features</p>
                      </div>
                    </label>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Data Retention Period (days)
                      </label>
                      <input
                        type="number"
                        min="30"
                        max="3650"
                        value={settings.security.dataRetentionPeriod}
                        onChange={(e) => handleInputChange('security', 'dataRetentionPeriod', parseInt(e.target.value))}
                        disabled={!canEditSettings}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Backup & Maintenance */}
            {activeTab === 'backup' && (
              <div className="space-y-6">
                <div className="border-b border-gray-200 pb-4">
                  <h2 className="text-xl font-semibold text-gray-900">Backup & Maintenance</h2>
                  <p className="text-gray-600">Configure data backup and system maintenance settings</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Backup Frequency
                    </label>
                    <select
                      value={settings.backup.backupFrequency}
                      onChange={(e) => handleInputChange('backup', 'backupFrequency', e.target.value)}
                      disabled={!canEditSettings}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Retention Period (days)
                    </label>
                    <input
                      type="number"
                      min="7"
                      max="365"
                      value={settings.backup.retentionPeriod}
                      onChange={(e) => handleInputChange('backup', 'retentionPeriod', parseInt(e.target.value))}
                      disabled={!canEditSettings}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Backup Location
                    </label>
                    <select
                      value={settings.backup.backupLocation}
                      onChange={(e) => handleInputChange('backup', 'backupLocation', e.target.value)}
                      disabled={!canEditSettings}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                      <option value="cloud">Cloud Storage</option>
                      <option value="local">Local Storage</option>
                      <option value="network">Network Drive</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={settings.backup.autoBackup}
                      onChange={(e) => handleInputChange('backup', 'autoBackup', e.target.checked)}
                      disabled={!canEditSettings}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                    />
                    <div>
                      <span className="text-sm font-medium text-gray-700">Enable Automatic Backups</span>
                      <p className="text-xs text-gray-500">Automatically backup data according to schedule</p>
                    </div>
                  </label>

                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={settings.backup.enableEncryption}
                      onChange={(e) => handleInputChange('backup', 'enableEncryption', e.target.checked)}
                      disabled={!canEditSettings}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                    />
                    <div>
                      <span className="text-sm font-medium text-gray-700">Encrypt Backups</span>
                      <p className="text-xs text-gray-500">Encrypt backup files for additional security</p>
                    </div>
                  </label>
                </div>

                {/* Maintenance Window */}
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Maintenance Window</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Start Time
                      </label>
                      <input
                        type="time"
                        value={settings.maintenance.maintenanceWindow.start}
                        onChange={(e) => handleNestedInputChange('maintenance', 'maintenanceWindow', 'start', e.target.value)}
                        disabled={!canEditSettings}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        End Time
                      </label>
                      <input
                        type="time"
                        value={settings.maintenance.maintenanceWindow.end}
                        onChange={(e) => handleNestedInputChange('maintenance', 'maintenanceWindow', 'end', e.target.value)}
                        disabled={!canEditSettings}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Timezone
                      </label>
                      <select
                        value={settings.maintenance.maintenanceWindow.timezone}
                        onChange={(e) => handleNestedInputChange('maintenance', 'maintenanceWindow', 'timezone', e.target.value)}
                        disabled={!canEditSettings}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      >
                        <option value="America/New_York">Eastern Time</option>
                        <option value="America/Chicago">Central Time</option>
                        <option value="America/Denver">Mountain Time</option>
                        <option value="America/Los_Angeles">Pacific Time</option>
                        <option value="UTC">UTC</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <div className="border-b border-gray-200 pb-4">
                  <h2 className="text-xl font-semibold text-gray-900">Notification Settings</h2>
                  <p className="text-gray-600">Configure email notifications and alert preferences</p>
                </div>

                {/* Email Configuration */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Email Configuration</h3>
                  
                  <div className="space-y-4">
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={settings.notifications.email.enabled}
                        onChange={(e) => handleNestedInputChange('notifications', 'email', 'enabled', e.target.checked)}
                        disabled={!canEditSettings}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                      />
                      <span className="text-sm font-medium text-gray-700">Enable Email Notifications</span>
                    </label>

                    {settings.notifications.email.enabled && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-6 border-l-2 border-blue-200">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            SMTP Host
                          </label>
                          <input
                            type="text"
                            value={settings.notifications.email.smtpHost}
                            onChange={(e) => handleNestedInputChange('notifications', 'email', 'smtpHost', e.target.value)}
                            disabled={!canEditSettings}
                            placeholder="smtp.gmail.com"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            SMTP Port
                          </label>
                          <input
                            type="number"
                            value={settings.notifications.email.smtpPort}
                            onChange={(e) => handleNestedInputChange('notifications', 'email', 'smtpPort', parseInt(e.target.value))}
                            disabled={!canEditSettings}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Username
                          </label>
                          <input
                            type="text"
                            value={settings.notifications.email.smtpUsername}
                            onChange={(e) => handleNestedInputChange('notifications', 'email', 'smtpUsername', e.target.value)}
                            disabled={!canEditSettings}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Password
                          </label>
                          <div className="relative">
                            <input
                              type={showPasswords ? 'text' : 'password'}
                              value={settings.notifications.email.smtpPassword}
                              onChange={(e) => handleNestedInputChange('notifications', 'email', 'smtpPassword', e.target.value)}
                              disabled={!canEditSettings}
                              className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPasswords(!showPasswords)}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                              {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            From Email
                          </label>
                          <input
                            type="email"
                            value={settings.notifications.email.fromEmail}
                            onChange={(e) => handleNestedInputChange('notifications', 'email', 'fromEmail', e.target.value)}
                            disabled={!canEditSettings}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            From Name
                          </label>
                          <input
                            type="text"
                            value={settings.notifications.email.fromName}
                            onChange={(e) => handleNestedInputChange('notifications', 'email', 'fromName', e.target.value)}
                            disabled={!canEditSettings}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Encryption
                          </label>
                          <select
                            value={settings.notifications.email.encryption}
                            onChange={(e) => handleNestedInputChange('notifications', 'email', 'encryption', e.target.value)}
                            disabled={!canEditSettings}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                          >
                            <option value="none">None</option>
                            <option value="tls">TLS</option>
                            <option value="ssl">SSL</option>
                          </select>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Alert Settings */}
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Alert Preferences</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Alert Days (days before expiry)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="365"
                        value={settings.notifications.alerts.alertDays}
                        onChange={(e) => handleNestedInputChange('notifications', 'alerts', 'alertDays', parseInt(e.target.value))}
                        disabled={!canEditSettings}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.entries(settings.notifications.alerts).filter(([key]) => key !== 'alertDays').map(([key, value]) => (
                        <label key={key} className="flex items-center space-x-3">
                          <input
                            type="checkbox"
                            checked={value as boolean}
                            onChange={(e) => handleNestedInputChange('notifications', 'alerts', key, e.target.checked)}
                            disabled={!canEditSettings}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                          />
                          <span className="text-sm text-gray-700 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}