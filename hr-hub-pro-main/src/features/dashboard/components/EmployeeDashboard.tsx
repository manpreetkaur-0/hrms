import React from 'react';
import { PageHeader, StatCard, QuickActionCard } from '@/shared/components';
import { 
  Clock, 
  CalendarDays, 
  Wallet, 
  FileText,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Calendar,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export const EmployeeDashboard: React.FC = () => {
  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <div className="animate-fade-in">
      <PageHeader 
        title="Good morning! 👋" 
        subtitle={today}
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Present Days"
          value="22"
          subtitle="This month"
          icon={CheckCircle}
          variant="success"
          trend={{ value: 5, isPositive: true }}
        />
        <StatCard
          title="Leave Balance"
          value="12"
          subtitle="Days remaining"
          icon={CalendarDays}
          variant="info"
        />
        <StatCard
          title="Working Hours"
          value="176h"
          subtitle="This month"
          icon={Clock}
          variant="primary"
        />
        <StatCard
          title="Pending Tasks"
          value="3"
          subtitle="Requires action"
          icon={AlertCircle}
          variant="warning"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <QuickActionCard
                title="Mark Attendance"
                description="Clock in for today"
                icon={Clock}
                variant="primary"
              />
              <QuickActionCard
                title="Apply Leave"
                description="Request time off"
                icon={CalendarDays}
              />
              <QuickActionCard
                title="View Payslip"
                description="Check latest salary"
                icon={Wallet}
              />
              <QuickActionCard
                title="My Reports"
                description="Performance summary"
                icon={FileText}
              />
            </CardContent>
          </Card>

          {/* Attendance This Week */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Attendance This Week</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day, index) => (
                  <div key={day} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`h-3 w-3 rounded-full ${index < 4 ? 'bg-success' : 'bg-muted'}`} />
                      <span className="text-sm font-medium">{day}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      {index < 4 ? (
                        <>
                          <span>9:00 AM - 6:00 PM</span>
                          <span className="text-success font-medium">9h</span>
                        </>
                      ) : (
                        <span>--</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Leave Balance */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Leave Balance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { type: 'Casual Leave', used: 4, total: 12, color: 'bg-info' },
                { type: 'Sick Leave', used: 2, total: 6, color: 'bg-warning' },
                { type: 'Earned Leave', used: 0, total: 15, color: 'bg-success' },
              ].map((leave) => (
                <div key={leave.type}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">{leave.type}</span>
                    <span className="text-sm text-muted-foreground">
                      {leave.total - leave.used} / {leave.total}
                    </span>
                  </div>
                  <Progress 
                    value={(leave.used / leave.total) * 100} 
                    className="h-2"
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Upcoming */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Upcoming
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { title: 'Team Meeting', date: 'Today, 3:00 PM', type: 'meeting' },
                { title: 'Quarterly Review', date: 'Tomorrow, 10:00 AM', type: 'review' },
                { title: 'Holiday - Republic Day', date: 'Jan 26', type: 'holiday' },
              ].map((event, index) => (
                <div 
                  key={index} 
                  className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                >
                  <TrendingUp className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">{event.title}</p>
                    <p className="text-xs text-muted-foreground">{event.date}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
