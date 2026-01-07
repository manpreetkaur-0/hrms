import React from 'react';
import { PageHeader, StatCard } from '@/shared/components';
import { Wallet, Download, TrendingUp, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export const PayrollPage: React.FC = () => {
  const payslips = [
    { month: 'December 2025', gross: '$8,500', deductions: '$1,200', net: '$7,300', status: 'Paid' },
    { month: 'November 2025', gross: '$8,500', deductions: '$1,200', net: '$7,300', status: 'Paid' },
    { month: 'October 2025', gross: '$8,500', deductions: '$1,180', net: '$7,320', status: 'Paid' },
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader 
        title="Payroll" 
        subtitle="View your salary and payslips"
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard title="Monthly Salary" value="$8,500" subtitle="Gross" icon={Wallet} variant="primary" />
        <StatCard title="Net Salary" value="$7,300" subtitle="After deductions" icon={TrendingUp} variant="success" />
        <StatCard title="YTD Earnings" value="$87,600" subtitle="This year" icon={Wallet} variant="info" />
        <StatCard title="Next Payday" value="Jan 31" subtitle="2026" icon={Calendar} variant="warning" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payslip History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {payslips.map((payslip, index) => (
              <div key={index} className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border border-border">
                <div>
                  <p className="font-medium">{payslip.month}</p>
                  <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                    <span>Gross: {payslip.gross}</span>
                    <span>•</span>
                    <span>Deductions: {payslip.deductions}</span>
                    <span>•</span>
                    <span className="text-success font-medium">Net: {payslip.net}</span>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PayrollPage;
