import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  CalendarDays, 
  User,
  AlertCircle,
  MoreHorizontal
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ApprovalQueueItem {
  id: string;
  type: 'LEAVE' | 'ATTENDANCE' | 'EMPLOYEE_UPDATE';
  employeeName: string;
  employeeId: string;
  requestDate: Date;
  details: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  additionalInfo?: {
    leaveType?: string;
    fromDate?: Date;
    toDate?: Date;
    days?: number;
    attendanceDate?: Date;
    attendanceType?: string;
    reason?: string;
  };
  onApprove: () => Promise<void>;
  onReject: () => Promise<void>;
}

interface ApprovalQueueProps {
  items: ApprovalQueueItem[];
  maxItems?: number;
  onItemAction?: (itemId: string, action: 'approve' | 'reject') => void;
}

const getTypeIcon = (type: ApprovalQueueItem['type']) => {
  switch (type) {
    case 'LEAVE':
      return CalendarDays;
    case 'ATTENDANCE':
      return Clock;
    case 'EMPLOYEE_UPDATE':
      return User;
    default:
      return AlertCircle;
  }
};

const getTypeColor = (type: ApprovalQueueItem['type']) => {
  switch (type) {
    case 'LEAVE':
      return 'text-warning';
    case 'ATTENDANCE':
      return 'text-success';
    case 'EMPLOYEE_UPDATE':
      return 'text-info';
    default:
      return 'text-muted-foreground';
  }
};

const getPriorityVariant = (priority: ApprovalQueueItem['priority']) => {
  switch (priority) {
    case 'HIGH':
      return 'destructive';
    case 'MEDIUM':
      return 'warning';
    case 'LOW':
      return 'secondary';
    default:
      return 'secondary';
  }
};

const formatTimeAgo = (date: Date) => {
  const now = new Date();
  const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
  
  if (diffInHours < 1) {
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    return `${diffInMinutes} minutes ago`;
  } else if (diffInHours < 24) {
    return `${diffInHours} hours ago`;
  } else {
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} days ago`;
  }
};

export const ApprovalQueue: React.FC<ApprovalQueueProps> = ({ 
  items, 
  maxItems = 5,
  onItemAction 
}) => {
  const [processingItems, setProcessingItems] = useState<Set<string>>(new Set());

  // Sort by priority (HIGH first) and then by date (oldest first)
  const sortedItems = [...items]
    .sort((a, b) => {
      const priorityOrder = { HIGH: 3, MEDIUM: 2, LOW: 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      return a.requestDate.getTime() - b.requestDate.getTime();
    })
    .slice(0, maxItems);

  const handleAction = async (item: ApprovalQueueItem, action: 'approve' | 'reject') => {
    setProcessingItems(prev => new Set(prev).add(item.id));
    
    try {
      if (action === 'approve') {
        await item.onApprove();
      } else {
        await item.onReject();
      }
      
      onItemAction?.(item.id, action);
    } catch (error) {
      console.error(`Failed to ${action} item:`, error);
    } finally {
      setProcessingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(item.id);
        return newSet;
      });
    }
  };

  if (!items || items.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-success" />
            Approval Queue
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <CheckCircle className="h-12 w-12 mx-auto mb-4 text-success" />
            <p className="text-lg font-medium">All caught up!</p>
            <p className="text-sm">No pending approvals at the moment</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-warning" />
          Approval Queue
          <Badge variant="secondary" className="ml-2">
            {items.length}
          </Badge>
        </CardTitle>
        {items.length > maxItems && (
          <Button variant="ghost" size="sm">
            View All ({items.length})
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {sortedItems.map((item) => {
          const TypeIcon = getTypeIcon(item.type);
          const isProcessing = processingItems.has(item.id);
          
          return (
            <div
              key={item.id}
              className={cn(
                "flex items-start gap-3 p-4 rounded-lg border transition-all",
                item.priority === 'HIGH' && "border-destructive/30 bg-destructive/5",
                item.priority === 'MEDIUM' && "border-warning/30 bg-warning/5",
                item.priority === 'LOW' && "border-border bg-muted/30"
              )}
            >
              {/* Employee Avatar */}
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-primary/10 text-primary text-sm">
                  {item.employeeName.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <TypeIcon className={cn("h-4 w-4", getTypeColor(item.type))} />
                  <p className="font-medium text-sm">{item.employeeName}</p>
                  <Badge variant={getPriorityVariant(item.priority)} className="text-xs">
                    {item.priority}
                  </Badge>
                </div>
                
                <p className="text-sm text-muted-foreground mb-2">{item.details}</p>
                
                {/* Additional Info */}
                {item.additionalInfo && (
                  <div className="text-xs text-muted-foreground mb-2">
                    {item.type === 'LEAVE' && item.additionalInfo.leaveType && (
                      <span>
                        {item.additionalInfo.leaveType} • {item.additionalInfo.days} days
                        {item.additionalInfo.fromDate && item.additionalInfo.toDate && (
                          <span className="ml-1">
                            ({item.additionalInfo.fromDate.toLocaleDateString()} - {item.additionalInfo.toDate.toLocaleDateString()})
                          </span>
                        )}
                      </span>
                    )}
                    {item.type === 'ATTENDANCE' && item.additionalInfo.attendanceType && (
                      <span>
                        {item.additionalInfo.attendanceType}
                        {item.additionalInfo.attendanceDate && (
                          <span className="ml-1">
                            on {item.additionalInfo.attendanceDate.toLocaleDateString()}
                          </span>
                        )}
                      </span>
                    )}
                  </div>
                )}
                
                <p className="text-xs text-muted-foreground">
                  Requested {formatTimeAgo(item.requestDate)}
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 w-8 p-0 text-success hover:text-success hover:bg-success/10"
                  onClick={() => handleAction(item, 'approve')}
                  disabled={isProcessing}
                >
                  <CheckCircle className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => handleAction(item, 'reject')}
                  disabled={isProcessing}
                >
                  <XCircle className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 w-8 p-0"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default ApprovalQueue;