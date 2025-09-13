export interface SystemSettings {
  organization: {
    companyName: string;
    address: string;
    contactEmail: string;
    contactPhone: string;
    website: string;
    logo: string;
    favicon: string;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
  };
  localization: {
    timezone: string;
    workingHours: {
      start: string;
      end: string;
      workdays: string[];
    };
    dateFormat: string;
    timeFormat: '12h' | '24h';
    language: string;
    currency: string;
    currencySymbol: string;
  };
  system: {
    assetNumberingFormat: string;
    assetNumberingPrefix: string;
    assetNumberingDigits: number;
    lifecycleStages: string[];
    autoDiscovery: boolean;
    barcodeGeneration: boolean;
    qrCodeGeneration: boolean;
    enableAuditTrail: boolean;
  };
  userExperience: {
    defaultLandingPage: string;
    itemsPerPage: number;
    themeMode: 'light' | 'dark' | 'auto';
    enableNotifications: boolean;
    enablePopups: boolean;
    enableSounds: boolean;
    compactMode: boolean;
  };
  security: {
    passwordMinLength: number;
    passwordRequireUppercase: boolean;
    passwordRequireLowercase: boolean;
    passwordRequireNumbers: boolean;
    passwordRequireSpecialChars: boolean;
    sessionTimeout: number;
    enableMFA: boolean;
    maxLoginAttempts: number;
    lockoutDuration: number;
    enableGDPR: boolean;
    dataRetentionPeriod: number;
  };
  backup: {
    autoBackup: boolean;
    backupFrequency: 'daily' | 'weekly' | 'monthly';
    retentionPeriod: number;
    backupLocation: string;
    enableEncryption: boolean;
  };
  maintenance: {
    autoUpdates: boolean;
    maintenanceWindow: {
      start: string;
      end: string;
      timezone: string;
    };
    enableErrorReporting: boolean;
    enableUsageAnalytics: boolean;
    enablePerformanceMonitoring: boolean;
  };
  notifications: {
    email: {
      enabled: boolean;
      smtpHost: string;
      smtpPort: number;
      smtpUsername: string;
      smtpPassword: string;
      fromEmail: string;
      fromName: string;
      encryption: 'none' | 'tls' | 'ssl';
    };
    alerts: {
      warrantyExpiry: boolean;
      licenseExpiry: boolean;
      maintenanceReminders: boolean;
      lowStockAlerts: boolean;
      complianceViolations: boolean;
      alertDays: number;
    };
  };
}

export interface UserRole {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
  isSystemRole: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Permission {
  id: string;
  name: string;
  description: string;
  resource: string;
  action: string;
}

export const DEFAULT_PERMISSIONS = [
  { id: 'assets.read', name: 'View Assets', description: 'Can view asset information', resource: 'assets', action: 'read' },
  { id: 'assets.write', name: 'Manage Assets', description: 'Can create and edit assets', resource: 'assets', action: 'write' },
  { id: 'assets.delete', name: 'Delete Assets', description: 'Can delete assets', resource: 'assets', action: 'delete' },
  { id: 'licenses.read', name: 'View Licenses', description: 'Can view license information', resource: 'licenses', action: 'read' },
  { id: 'licenses.write', name: 'Manage Licenses', description: 'Can create and edit licenses', resource: 'licenses', action: 'write' },
  { id: 'licenses.delete', name: 'Delete Licenses', description: 'Can delete licenses', resource: 'licenses', action: 'delete' },
  { id: 'users.read', name: 'View Users', description: 'Can view user information', resource: 'users', action: 'read' },
  { id: 'users.write', name: 'Manage Users', description: 'Can create and edit users', resource: 'users', action: 'write' },
  { id: 'users.delete', name: 'Delete Users', description: 'Can delete users', resource: 'users', action: 'delete' },
  { id: 'reports.read', name: 'View Reports', description: 'Can view reports', resource: 'reports', action: 'read' },
  { id: 'reports.write', name: 'Create Reports', description: 'Can create custom reports', resource: 'reports', action: 'write' },
  { id: 'settings.read', name: 'View Settings', description: 'Can view system settings', resource: 'settings', action: 'read' },
  { id: 'settings.write', name: 'Manage Settings', description: 'Can modify system settings', resource: 'settings', action: 'write' },
  { id: 'admin', name: 'Administrator', description: 'Full system access', resource: '*', action: '*' }
];

export const DEFAULT_ROLES = [
  {
    id: 'admin',
    name: 'Administrator',
    description: 'Full system access with all permissions',
    permissions: ['admin'],
    isSystemRole: true
  },
  {
    id: 'manager',
    name: 'Manager',
    description: 'Can manage assets and view reports',
    permissions: ['assets.read', 'assets.write', 'licenses.read', 'licenses.write', 'users.read', 'reports.read', 'reports.write'],
    isSystemRole: true
  },
  {
    id: 'user',
    name: 'Standard User',
    description: 'Can view assets and create requests',
    permissions: ['assets.read', 'licenses.read', 'users.read', 'reports.read'],
    isSystemRole: true
  },
  {
    id: 'viewer',
    name: 'Viewer',
    description: 'Read-only access to assets and reports',
    permissions: ['assets.read', 'licenses.read', 'reports.read'],
    isSystemRole: true
  }
];