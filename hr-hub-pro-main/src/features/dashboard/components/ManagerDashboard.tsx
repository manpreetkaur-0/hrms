import React from 'react';
import { PageHeader, StatCard } from '@/shared/components';
import { 
  Users, 
  Clock, 
  CalendarDays, 
  AlertCircle,
  CheckCircle,
  XCircle,
  UserCheck,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export const ManagerDashboard: React.FC = () => {
  const pendingApprovals = [
    { id: 1, name: 'John Doe', type: 'Leave', days: 3, from: 'Jan 15', to: 'Jan 17' },
    { id: 2, name: 'Jane Smith', type: 'Attendance', date: 'Jan 10', hours: '9h 30m' },
    { id: 3, name: 'Mike Wilson', type: 'Leave', days: 1, from: 'Jan 20', to: 'Jan 20' },
  ];

  const teamMembers = [
    { id: 1, name: 'John Doe', designation: 'Software Engineer', status: 'Present' },
    { id: 2, name: 'Jane Smith', designation: 'UI Designer', status: 'Present' },
    { id: 3, name: 'Mike Wilson', designation: 'QA Engineer', status: 'On Leave' },
    { id: 4, name: 'Sarah Johnson', designation: 'Product Manager', status: 'Present' },
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader 
        title="Manager Dashboard" 
        subtitle="Monitor your team's performance and manage approvals"
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Team Size"
          value="12"
          subtitle="Active members"
          icon={Users}
          variant="primary"
        />
        <StatCard
          title="Present Today"
          value="10"
          subtitle="83% attendance"
          icon={UserCheck}
          variant="success"
          trend={{ value: 5, isPositive: true }}
        />
        <StatCard
          title="On Leave"
          value="2"
          subtitle="Team members"
          icon={CalendarDays}
          variant="info"
        />
        <StatCard
          title="Pending Approvals"
          value="5"
          subtitle="Requires action"
          icon={AlertCircle}
          variant="warning"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Approvals */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Pending Approvals</CardTitle>
            <Button variant="ghost" size="sm">View All</Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {pendingApprovals.map((item) => (
              <div 
                key={item.id} 
                className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border border-border"
              >
                <div className="flex items-center gap-4">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {item.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.type === 'Leave' 
                        ? `${item.days} day${item.days > 1 ? 's' : ''} • ${item.from} - ${item.to}`
                        : `${item.date} • ${item.hours}`
                      }
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{item.type}</Badge>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-success hover:text-success hover:bg-success-light">
                    <CheckCircle className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive-light">
                    <XCircle className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Team Overview */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Team Overview</CardTitle>
            <Button variant="ghost" size="sm">View All</Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {teamMembers.map((member) => (
              <div 
                key={member.id} 
                className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border border-border"
              >
                <div className="flex items-center gap-4">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{member.name}</p>
                    <p className="text-sm text-muted-foreground">{member.designation}</p>
                  </div>
                </div>
                <Badge 
                  variant={member.status === 'Present' ? 'default' : 'secondary'}
                  className={member.status === 'Present' ? 'bg-success hover:bg-success' : ''}
                >
                  {member.status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Team Attendance Chart Placeholder */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Team Attendance Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              <p>Attendance chart will be displayed here</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ManagerDashboard;
