import React from 'react';
import { PageHeader, StatCard } from '@/shared/components';
import { Clock, CheckCircle, AlertCircle, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export const AttendancePage: React.FC = () => {
  const attendanceData = [
    { date: '2026-01-06', checkIn: '9:00 AM', checkOut: '6:30 PM', hours: '9h 30m', status: 'Present' },
    { date: '2026-01-05', checkIn: '9:15 AM', checkOut: '6:00 PM', hours: '8h 45m', status: 'Present' },
    { date: '2026-01-04', checkIn: '9:00 AM', checkOut: '6:15 PM', hours: '9h 15m', status: 'Present' },
    { date: '2026-01-03', checkIn: '--', checkOut: '--', hours: '--', status: 'Leave' },
    { date: '2026-01-02', checkIn: '9:30 AM', checkOut: '6:00 PM', hours: '8h 30m', status: 'Present' },
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader 
        title="Attendance" 
        subtitle="Track and manage your attendance"
      >
        <Button className="btn-primary-gradient">
          <Clock className="h-4 w-4 mr-2" />
          Clock In
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard title="Present Days" value="22" subtitle="This month" icon={CheckCircle} variant="success" />
        <StatCard title="Absent Days" value="1" subtitle="This month" icon={AlertCircle} variant="destructive" />
        <StatCard title="Late Check-ins" value="2" subtitle="This month" icon={Clock} variant="warning" />
        <StatCard title="Avg. Hours" value="8.5h" subtitle="Per day" icon={Calendar} variant="info" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Attendance History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Check In</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Check Out</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Working Hours</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {attendanceData.map((row, index) => (
                  <tr key={index} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
                    <td className="py-3 px-4 text-sm font-medium">{row.date}</td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">{row.checkIn}</td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">{row.checkOut}</td>
                    <td className="py-3 px-4 text-sm font-medium">{row.hours}</td>
                    <td className="py-3 px-4">
                      <Badge variant={row.status === 'Present' ? 'default' : 'secondary'} 
                        className={row.status === 'Present' ? 'bg-success hover:bg-success' : ''}>
                        {row.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AttendancePage;
