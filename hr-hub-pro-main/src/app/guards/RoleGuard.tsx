import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { UserRole, canAccessRoute } from '@/shared/constants/roles';
import { ShieldX } from 'lucide-react';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  fallback?: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ 
  children, 
  allowedRoles,
  fallback 
}) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }

  const hasAccess = canAccessRoute(user.role, allowedRoles);

  if (!hasAccess) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 p-8">
        <div className="rounded-full bg-destructive-light p-4">
          <ShieldX className="h-12 w-12 text-destructive" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">Access Denied</h2>
        <p className="text-center text-muted-foreground">
          You don't have permission to access this resource.
          <br />
          Please contact your administrator if you believe this is an error.
        </p>
      </div>
    );
  }

  return <>{children}</>;
};

// Helper component for conditional rendering based on role
interface RoleBasedProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
}

export const RoleBased: React.FC<RoleBasedProps> = ({ children, allowedRoles }) => {
  const { user } = useAuth();

  if (!user || !canAccessRoute(user.role, allowedRoles)) {
    return null;
  }

  return <>{children}</>;
};
