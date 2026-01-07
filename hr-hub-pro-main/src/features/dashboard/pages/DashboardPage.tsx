import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/shared/constants/roles';
import { EmployeeDashboard } from '@/features/dashboard/components/EmployeeDashboard';
import { ManagerDashboard } from '@/features/dashboard/components/ManagerDashboard';
import { HRDashboard } from '@/features/dashboard/components/HRDashboard';
import { AdminDashboard } from '@/features/dashboard/components/AdminDashboard';
import { SuperAdminDashboard } from '@/features/dashboard/components/SuperAdminDashboard';
import { ErrorBoundary } from '@/components/ErrorBoundary';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  if (!user) return null;

  const renderDashboard = () => {
    switch (user.role) {
      case UserRole.SUPER_ADMIN:
        return <SuperAdminDashboard />;
      case UserRole.ADMIN:
        return <AdminDashboard />;
      case UserRole.HR:
        return <HRDashboard />;
      case UserRole.MANAGER:
        return <ManagerDashboard />;
      case UserRole.EMPLOYEE:
      default:
        return <EmployeeDashboard />;
    }
  };

  return (
    <ErrorBoundary>
      {renderDashboard()}
    </ErrorBoundary>
  );
};

export default DashboardPage;
