import React from 'react';
import { PageHeader, StatCard } from '@/shared/components';
import { 
  Building2, 
  Users, 
  Globe, 
  Shield,
  TrendingUp,
  Server,
  Activity,
  Settings,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export const SuperAdminDashboard: React.FC = () => {
  const organizations = [
    { id: 1, name: 'TechCorp Inc.', employees: 156, plan: 'Enterprise', status: 'Active' },
    { id: 2, name: 'StartupXYZ', employees: 45, plan: 'Professional', status: 'Active' },
    { id: 3, name: 'MegaRetail', employees: 320, plan: 'Enterprise', status: 'Active' },
    { id: 4, name: 'FinanceHub', employees: 89, plan: 'Professional', status: 'Trial' },
  ];

  const systemMetrics = [
    { label: 'API Uptime', value: '99.9%', status: 'healthy' },
    { label: 'Avg Response', value: '45ms', status: 'healthy' },
    { label: 'Active Sessions', value: '1,234', status: 'healthy' },
    { label: 'Queue Jobs', value: '12', status: 'healthy' },
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader 
        title="Super Admin Dashboard" 
        subtitle="System-wide overview and management"
      >
        <Button variant="outline">
          <Settings className="h-4 w-4 mr-2" />
          System Settings
        </Button>
        <Button className="btn-primary-gradient">
          <Building2 className="h-4 w-4 mr-2" />
          Add Organization
        </Button>
      </PageHeader>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Organizations"
          value="24"
          subtitle="Active clients"
          icon={Building2}
          variant="primary"
          trend={{ value: 8, isPositive: true }}
        />
        <StatCard
          title="Total Users"
          value="3,456"
          subtitle="Across all orgs"
          icon={Users}
          variant="info"
          trend={{ value: 15, isPositive: true }}
        />
        <StatCard
          title="API Requests"
          value="2.4M"
          subtitle="This month"
          icon={Globe}
          variant="success"
        />
        <StatCard
          title="System Health"
          value="99.9%"
          subtitle="Uptime"
          icon={Shield}
          variant="success"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Organizations */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Organizations
            </CardTitle>
            <Button variant="ghost" size="sm">View All</Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {organizations.map((org) => (
                <div 
                  key={org.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border border-border hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center">
                      <span className="text-lg font-bold text-primary-foreground">
                        {org.name.substring(0, 2).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">{org.name}</p>
                      <p className="text-sm text-muted-foreground">{org.employees} employees</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">{org.plan}</Badge>
                    <Badge 
                      variant={org.status === 'Active' ? 'default' : 'secondary'}
                      className={org.status === 'Active' ? 'bg-success hover:bg-success' : 'bg-warning hover:bg-warning'}
                    >
                      {org.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* System Health */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Server className="h-5 w-5" />
              System Health
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {systemMetrics.map((metric) => (
              <div 
                key={metric.label}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
              >
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
                  <span className="text-sm font-medium">{metric.label}</span>
                </div>
                <span className="text-sm font-semibold">{metric.value}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Platform Analytics */}
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Platform Analytics
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">Last 7 Days</Button>
              <Button variant="ghost" size="sm">Export</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {[
                { label: 'New Signups', value: '127', icon: Users, change: '+23%' },
                { label: 'Active Users', value: '2,845', icon: Activity, change: '+12%' },
                { label: 'Revenue', value: '$89.4K', icon: TrendingUp, change: '+18%' },
                { label: 'Churn Rate', value: '2.3%', icon: TrendingUp, change: '-5%' },
                { label: 'NPS Score', value: '72', icon: Shield, change: '+8' },
              ].map((item) => (
                <div key={item.label} className="p-4 rounded-xl bg-muted/50 text-center">
                  <item.icon className="h-6 w-6 mx-auto mb-2 text-primary" />
                  <p className="text-2xl font-bold text-foreground">{item.value}</p>
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                  <p className="text-xs text-success font-medium mt-1">{item.change}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
