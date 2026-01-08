import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Wallet, 
  Lock, 
  Unlock, 
  Play, 
  Pause, 
  Download, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Shield,
  History
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface PayrollPeriod {
  id: string;
  month: number;
  year: number;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'LOCKED';
  isLocked: boolean;
  lockDate?: Date;
  lockedBy?: string;
  totals: {
    grossSalary: number;
    bonuses: number;
    deductions: number;
    netPayable: number;
  };
  employeeCount: number;
  processedDate?: Date;
  canExecute: boolean;
  blockingReasons?: string[];
}

interface PayrollAuditLog {
  id: string;
  action: 'RUN' | 'LOCK' | 'UNLOCK' | 'APPROVE';
  timestamp: Date;
  userId: string;
  userName: string;
  details: string;
  payrollPeriodId: string;
}

interface PayrollManagementProps {
  currentPeriod: PayrollPeriod;
  auditLogs: PayrollAuditLog[];
  onRunPayroll: () => Promise<void>;
  onLockPayroll: () => Promise<void>;
  onUnlockPayroll: () => Promise<void>;
  onDownloadReport: (type: 'summary' | 'detailed' | 'audit') => Promise<void>;
  hasElevatedPermissions?: boolean;
}

export const PayrollManagement: React.FC<PayrollManagementProps> = ({
  currentPeriod,
  auditLogs,
  onRunPayroll,
  onLockPayroll,
  onUnlockPayroll,
  onDownloadReport,
  hasElevatedPermissions = false,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState<'run' | 'lock' | 'unlock' | null>(null);

  const getStatusColor = (status: PayrollPeriod['status']) => {
    switch (status) {
      case 'PENDING':
        return 'warning';
      case 'PROCESSING':
        return 'info';
      case 'COMPLETED':
        return 'success';
      case 'LOCKED':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  const getStatusIcon = (status: PayrollPeriod['status']) => {
    switch (status) {
      case 'PENDING':
        return Clock;
      case 'PROCESSING':
        return Play;
      case 'COMPLETED':
        return CheckCircle;
      case 'LOCKED':
        return Lock;
      default:
        return Clock;
    }
  };

  const handleAction = async (action: 'run' | 'lock' | 'unlock') => {
    setIsProcessing(true);
    try {
      switch (action) {
        case 'run':
          await onRunPayroll();
          break;
        case 'lock':
          await onLockPayroll();
          break;
        case 'unlock':
          await onUnlockPayroll();
          break;
      }
    } catch (error) {
      console.error(`Failed to ${action} payroll:`, error);
    } finally {
      setIsProcessing(false);
      setShowConfirmDialog(null);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatPeriod = (month: number, year: number) => {
    const date = new Date(year, month - 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const StatusIcon = getStatusIcon(currentPeriod.status);

  return (
    <div className="space-y-6">
      {/* Payroll Status Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Payroll Status - {formatPeriod(currentPeriod.month, currentPeriod.year)}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant={getStatusColor(currentPeriod.status)} className="flex items-center gap-1">
              <StatusIcon className="h-3 w-3" />
              {currentPeriod.status}
            </Badge>
            {currentPeriod.isLocked && (
              <Badge variant="secondary" className="flex items-center gap-1">
                <Lock className="h-3 w-3" />
                LOCKED
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {/* Lock Status Warning */}
          {currentPeriod.isLocked && (
            <Alert className="mb-4" variant="destructive">
              <Shield className="h-4 w-4" />
              <AlertDescription>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Payroll is locked</p>
                    <p className="text-sm">
                      Locked on {currentPeriod.lockDate?.toLocaleDateString()} by {currentPeriod.lockedBy}
                    </p>
                    <p className="text-xs mt-1">
                      Attendance and leave edits are blocked for this period
                    </p>
                  </div>
                  {hasElevatedPermissions && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowConfirmDialog('unlock')}
                      disabled={isProcessing}
                    >
                      <Unlock className="h-4 w-4 mr-2" />
                      Unlock
                    </Button>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Blocking Reasons */}
          {!currentPeriod.canExecute && currentPeriod.blockingReasons && (
            <Alert className="mb-4" variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <p className="font-medium mb-2">Cannot execute payroll:</p>
                <ul className="list-disc list-inside space-y-1">
                  {currentPeriod.blockingReasons.map((reason, index) => (
                    <li key={index} className="text-sm">{reason}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {/* Payroll Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="p-4 rounded-xl bg-muted/50 text-center">
              <p className="text-2xl font-bold text-foreground">
                {formatCurrency(currentPeriod.totals.grossSalary)}
              </p>
              <p className="text-sm text-muted-foreground mt-1">Gross Salary</p>
            </div>
            <div className="p-4 rounded-xl bg-success/10 text-center">
              <p className="text-2xl font-bold text-success">
                {formatCurrency(currentPeriod.totals.bonuses)}
              </p>
              <p className="text-sm text-muted-foreground mt-1">Bonuses</p>
            </div>
            <div className="p-4 rounded-xl bg-destructive/10 text-center">
              <p className="text-2xl font-bold text-destructive">
                {formatCurrency(currentPeriod.totals.deductions)}
              </p>
              <p className="text-sm text-muted-foreground mt-1">Deductions</p>
            </div>
            <div className="p-4 rounded-xl bg-primary/10 text-center">
              <p className="text-2xl font-bold text-primary">
                {formatCurrency(currentPeriod.totals.netPayable)}
              </p>
              <p className="text-sm text-muted-foreground mt-1">Net Payable</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={() => setShowConfirmDialog('run')}
              disabled={!currentPeriod.canExecute || currentPeriod.isLocked || isProcessing}
              className="btn-primary-gradient"
            >
              <Play className="h-4 w-4 mr-2" />
              {currentPeriod.status === 'PENDING' ? 'Run Payroll' : 'Reprocess Payroll'}
            </Button>

            <Button
              onClick={() => setShowConfirmDialog('lock')}
              disabled={currentPeriod.status !== 'COMPLETED' || currentPeriod.isLocked || isProcessing}
              variant="outline"
            >
              <Lock className="h-4 w-4 mr-2" />
              Lock Payroll
            </Button>

            <Button
              onClick={() => onDownloadReport('summary')}
              variant="outline"
            >
              <Download className="h-4 w-4 mr-2" />
              Download Summary
            </Button>

            <Button
              onClick={() => onDownloadReport('detailed')}
              variant="outline"
            >
              <Download className="h-4 w-4 mr-2" />
              Detailed Report
            </Button>

            {hasElevatedPermissions && (
              <Button
                onClick={() => onDownloadReport('audit')}
                variant="outline"
              >
                <History className="h-4 w-4 mr-2" />
                Audit Log
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Audit Log */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <History className="h-5 w-5" />
            Recent Audit Log
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "h-8 w-8 rounded-full flex items-center justify-center",
                    log.action === 'RUN' && "bg-primary/10 text-primary",
                    log.action === 'LOCK' && "bg-destructive/10 text-destructive",
                    log.action === 'UNLOCK' && "bg-success/10 text-success",
                    log.action === 'APPROVE' && "bg-info/10 text-info"
                  )}>
                    {log.action === 'RUN' && <Play className="h-4 w-4" />}
                    {log.action === 'LOCK' && <Lock className="h-4 w-4" />}
                    {log.action === 'UNLOCK' && <Unlock className="h-4 w-4" />}
                    {log.action === 'APPROVE' && <CheckCircle className="h-4 w-4" />}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{log.details}</p>
                    <p className="text-xs text-muted-foreground">
                      by {log.userName} • {log.timestamp.toLocaleString()}
                    </p>
                  </div>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {log.action}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Confirmation Dialogs */}
      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-warning" />
                Confirm Action
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {showConfirmDialog === 'run' && 
                    'Are you sure you want to run payroll? This action will process salaries for all employees.'
                  }
                  {showConfirmDialog === 'lock' && 
                    'Are you sure you want to lock this payroll period? This will prevent any attendance or leave edits.'
                  }
                  {showConfirmDialog === 'unlock' && 
                    'Are you sure you want to unlock this payroll period? This will allow attendance and leave edits again.'
                  }
                </p>
                
                <div className="flex gap-3">
                  <Button
                    onClick={() => handleAction(showConfirmDialog)}
                    disabled={isProcessing}
                    variant={showConfirmDialog === 'unlock' ? 'default' : 'destructive'}
                    className="flex-1"
                  >
                    {isProcessing ? 'Processing...' : 'Confirm'}
                  </Button>
                  <Button
                    onClick={() => setShowConfirmDialog(null)}
                    variant="outline"
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default PayrollManagement;