import React from 'react';
import { PageHeader } from '@/shared/components';
import { FileText, Download, Calendar, Clock, Wallet } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export const ReportsPage: React.FC = () => {
  const reports = [
    { title: 'Attendance Report', description: 'Monthly attendance summary', icon: Clock, type: 'attendance' },
    { title: 'Leave Report', description: 'Leave utilization details', icon: Calendar, type: 'leave' },
    { title: 'Payroll Report', description: 'Salary and tax details', icon: Wallet, type: 'payroll' },
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader 
        title="Reports" 
        subtitle="Generate and download reports"
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reports.map((report) => (
          <Card key={report.type} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-primary/10">
                  <report.icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg">{report.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">{report.description}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1">
                  <FileText className="h-4 w-4 mr-2" />
                  View
                </Button>
                <Button size="sm" className="flex-1 btn-primary-gradient">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ReportsPage;
