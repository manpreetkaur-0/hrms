import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Building2, 
  Briefcase, 
  Users, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Department {
  id: string;
  name: string;
  employees: number;
  employeeCount?: number;
  attendance: number;
  attendanceRate?: number;
  manager: string;
  leaveUtilization?: number;
  performance?: 'excellent' | 'good' | 'needs-attention' | 'critical';
}

interface DepartmentOverviewProps {
  departments: Department[];
  onDepartmentClick?: (departmentId: string) => void;
  onManageClick?: () => void;
  highlightLowPerformance?: boolean;
  attendanceThreshold?: number;
}

const getPerformanceStatus = (attendance: number, threshold: number = 85) => {
  if (attendance >= 95) return 'excellent';
  if (attendance >= 90) return 'good';
  if (attendance >= threshold) return 'needs-attention';
  return 'critical';
};

const getPerformanceColor = (performance: string) => {
  switch (performance) {
    case 'excellent':
      return 'text-success';
    case 'good':
      return 'text-info';
    case 'needs-attention':
      return 'text-warning';
    case 'critical':
      return 'text-destructive';
    default:
      return 'text-muted-foreground';
  }
};

const getPerformanceIcon = (performance: string) => {
  switch (performance) {
    case 'excellent':
      return CheckCircle;
    case 'good':
      return TrendingUp;
    case 'needs-attention':
      return AlertTriangle;
    case 'critical':
      return TrendingDown;
    default:
      return Building2;
  }
};

const getPerformanceBadge = (performance: string) => {
  switch (performance) {
    case 'excellent':
      return { variant: 'default' as const, label: 'Excellent' };
    case 'good':
      return { variant: 'secondary' as const, label: 'Good' };
    case 'needs-attention':
      return { variant: 'warning' as const, label: 'Needs Attention' };
    case 'critical':
      return { variant: 'destructive' as const, label: 'Critical' };
    default:
      return null;
  }
};

export const DepartmentOverview: React.FC<DepartmentOverviewProps> = ({
  departments,
  onDepartmentClick,
  onManageClick,
  highlightLowPerformance = true,
  attendanceThreshold = 85,
}) => {
  // Sort departments by performance (lowest attendance first if highlighting low performance)
  const sortedDepartments = [...departments].sort((a, b) => {
    if (highlightLowPerformance) {
      return a.attendance - b.attendance; // Lowest first
    }
    return b.attendance - a.attendance; // Highest first
  });

  // Add performance status to departments
  const departmentsWithPerformance = sortedDepartments.map(dept => ({
    ...dept,
    performance: getPerformanceStatus(dept.attendance, attendanceThreshold),
  }));

  if (!departments || departments.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Department Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Building2 className="h-12 w-12 mx-auto mb-4" />
            <p className="text-lg font-medium">No departments found</p>
            <p className="text-sm">Departments will appear here once they are created</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          Department Overview
          <Badge variant="secondary" className="ml-2">
            {departments.length}
          </Badge>
        </CardTitle>
        {onManageClick && (
          <Button variant="ghost" size="sm" onClick={onManageClick}>
            Manage
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {departmentsWithPerformance.map((dept) => {
            const PerformanceIcon = getPerformanceIcon(dept.performance);
            const performanceBadge = getPerformanceBadge(dept.performance);
            const isLowPerformance = dept.attendance < attendanceThreshold;
            
            return (
              <div
                key={dept.id}
                className={cn(
                  "flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer",
                  "hover:border-primary/30 hover:shadow-sm",
                  isLowPerformance && highlightLowPerformance && "border-destructive/30 bg-destructive/5",
                  !isLowPerformance && "bg-muted/50 border-border"
                )}
                onClick={() => onDepartmentClick?.(dept.id)}
              >
                <div className="flex items-center gap-4">
                  {/* Department Icon */}
                  <div className={cn(
                    "h-10 w-10 rounded-lg flex items-center justify-center",
                    isLowPerformance && highlightLowPerformance 
                      ? "bg-destructive/10" 
                      : "bg-primary/10"
                  )}>
                    <Briefcase className={cn(
                      "h-5 w-5",
                      isLowPerformance && highlightLowPerformance 
                        ? "text-destructive" 
                        : "text-primary"
                    )} />
                  </div>
                  
                  {/* Department Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium">{dept.name}</p>
                      {performanceBadge && (
                        <Badge variant={performanceBadge.variant} className="text-xs">
                          {performanceBadge.label}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {dept.employees} employees
                      </span>
                      <span>Manager: {dept.manager}</span>
                    </div>
                  </div>
                </div>

                {/* Performance Metrics */}
                <div className="text-right">
                  <div className="flex items-center gap-2 mb-1">
                    <PerformanceIcon className={cn("h-4 w-4", getPerformanceColor(dept.performance))} />
                    <p className={cn(
                      "font-semibold text-lg",
                      getPerformanceColor(dept.performance)
                    )}>
                      {dept.attendance}%
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">Attendance Rate</p>
                  
                  {dept.leaveUtilization !== undefined && (
                    <div className="mt-2">
                      <p className="text-xs text-muted-foreground">
                        Leave: {dept.leaveUtilization}%
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Performance Summary */}
        <div className="mt-6 pt-4 border-t border-border">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-success">
                {departmentsWithPerformance.filter(d => d.performance === 'excellent').length}
              </p>
              <p className="text-xs text-muted-foreground">Excellent</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-info">
                {departmentsWithPerformance.filter(d => d.performance === 'good').length}
              </p>
              <p className="text-xs text-muted-foreground">Good</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-warning">
                {departmentsWithPerformance.filter(d => d.performance === 'needs-attention').length}
              </p>
              <p className="text-xs text-muted-foreground">Needs Attention</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-destructive">
                {departmentsWithPerformance.filter(d => d.performance === 'critical').length}
              </p>
              <p className="text-xs text-muted-foreground">Critical</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default DepartmentOverview;