import React from 'react';
import { PageHeader, StatCard } from '@/shared/components';
import { Users, Building2, Briefcase, Wallet } from 'lucide-react';

export const AdminDashboardTest: React.FC = () => {
  return (
    <div className="animate-fade-in">
      <PageHeader 
        title="Admin Dashboard Test" 
        subtitle="Testing if basic components work"
      />
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Test"
          value="123"
          subtitle="Testing"
          icon={Users}
          variant="primary"
        />
      </div>
      
      <div className="p-4 bg-white rounded-lg shadow">
        <h2 className="text-xl font-bold">Admin Dashboard is Working!</h2>
        <p>If you can see this, the basic components are loading correctly.</p>
      </div>
    </div>
  );
};

export default AdminDashboardTest;