import React from 'react';
import { PageHeader, StatCard } from '@/shared/components';
import { CalendarDays, Clock, CheckCircle, XCircle, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

export const LeavesPage: React.FC = () => {
  const leaveRequests = [
    { id: 1, type: 'Casual Leave', from: '2026-01-15', to: '2026-01-17', days: 3, status: 'Pending', reason: 'Family function' },
    { id: 2, type: 'Sick Leave', from: '2026-01-03', to: '2026-01-03', days: 1, status: 'Approved', reason: 'Not feeling well' },
    { id: 3, type: 'Earned Leave', from: '2025-12-25', to: '2025-12-26', days: 2, status: 'Approved', reason: 'Christmas vacation' },
  ];

  const leaveBalance = [
    { type: 'Casual Leave', used: 4, total: 12 },
    { type: 'Sick Leave', used: 2, total: 6 },
    { type: 'Earned Leave', used: 2, total: 15 },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved': return 'bg-success hover:bg-success';
      case 'Pending': return 'bg-warning hover:bg-warning text-warning-foreground';
      case 'Rejected': return 'bg-destructive hover:bg-destructive';
      default: return '';
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader 
        title="Leaves" 
        subtitle="Manage your leave requests"
      >
        <Button className="btn-primary-gradient">
          <Plus className="h-4 w-4 mr-2" />
          Apply Leave
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard title="Available" value="21" subtitle="Days remaining" icon={CalendarDays} variant="success" />
        <StatCard title="Used" value="8" subtitle="This year" icon={Clock} variant="info" />
        <StatCard title="Pending" value="1" subtitle="Request" icon={CheckCircle} variant="warning" />
        <StatCard title="Rejected" value="0" subtitle="This year" icon={XCircle} variant="destructive" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Leave Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {leaveRequests.map((leave) => (
                <div key={leave.id} className="p-4 rounded-xl bg-muted/50 border border-border">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-medium">{leave.type}</p>
                      <p className="text-sm text-muted-foreground">{leave.reason}</p>
                    </div>
                    <Badge className={getStatusColor(leave.status)}>{leave.status}</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>{leave.from} - {leave.to}</span>
                    <span>•</span>
                    <span>{leave.days} day{leave.days > 1 ? 's' : ''}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Leave Balance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {leaveBalance.map((leave) => (
              <div key={leave.type}>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">{leave.type}</span>
                  <span className="text-sm text-muted-foreground">{leave.total - leave.used} / {leave.total}</span>
                </div>
                <Progress value={(leave.used / leave.total) * 100} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LeavesPage;
