import React from 'react';
import { Shield, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface RoleGuardProps {
  children: React.ReactNode;
  requiredPermission?: string;
  requiredRole?: string;
  fallback?: React.ReactNode;
}

export default function RoleGuard({ 
  children, 
  requiredPermission, 
  requiredRole, 
  fallback 
}: RoleGuardProps) {
  const { hasPermission, hasRole, userProfile } = useAuth();

  const hasAccess = () => {
    if (requiredPermission && !hasPermission(requiredPermission)) {
      return false;
    }
    if (requiredRole && !hasRole(requiredRole)) {
      return false;
    }
    return true;
  };

  if (!hasAccess()) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <Shield className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-red-900 mb-2">Access Denied</h2>
          <p className="text-red-700 mb-4">
            You do not have the required permissions to access this feature.
          </p>
          <div className="text-sm text-red-600 bg-red-100 rounded-lg p-3">
            <p><strong>Required:</strong> {requiredPermission || requiredRole}</p>
            <p><strong>Your Role:</strong> {userProfile?.jobTitle || 'Unknown'}</p>
            <p><strong>Your Permissions:</strong> {userProfile?.permissions.join(', ') || 'None'}</p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}