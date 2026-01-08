import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  FileText, 
  UserPlus, 
  CheckCircle, 
  XCircle, 
  Clock, 
  CalendarDays, 
  Briefcase,
  Settings,
  AlertTriangle,
  TrendingUp,
  Wallet,
  Users,
  MoreHorizontal,
  ExternalLink
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ActivityItem {
  id: string;
  type: 'NEW_HIRE' | 'LEAVE_APPROVED' | 'LEAVE_REJECTED' | 'ATTENDANCE_APPROVED' | 'PAYROLL_RUN' | 
        'DEPARTMENT_CREATED' | 'POLICY_UPDATED' | 'EMPLOYEE_UPDATED' | 'PROMOTION' | 'TERMINATION';
  title: string;
  description: string;
  timestamp: Date;
  userId?: string;
  userName?: string;
  targetId?: string;
  targetName?: string;
  metadata?: {
    department?: string;
    amount?: number;
    fromDate?: Date;
    toDate?: Date;
    oldValue?: string;
    newValue?: string;
  };
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  isRead?: boolean;
}

interface RecentActivityFeedProps {
  activities: ActivityItem[];
  maxItems?: number;
  showUnreadOnly?: boolean;
  onActivityClick?: (activity: ActivityItem) => void;
  onMarkAsRead?: (activityId: string) => void;
  onMarkAllAsRead?: () => void;
  className?: string;
}

const getActivityIcon = (type: ActivityItem['type']) => {
  switch (type) {
    case 'NEW_HIRE':
      return UserPlus;
    case 'LEAVE_APPROVED':
      return CheckCircle;
    case 'LEAVE_REJECTED':
      return XCircle;
    case 'ATTENDANCE_APPROVED':
      return Clock;
    case 'PAYROLL_RUN':
      return Wallet;
    case 'DEPARTMENT_CREATED':
      return Briefcase;
    case 'POLICY_UPDATED':
      return Settings;
    case 'EMPLOYEE_UPDATED':
      return Users;
    case 'PROMOTION':
      return TrendingUp;
    case 'TERMINATION':
      return AlertTriangle;
    default:
      return FileText;
  }
};

const getActivityColor = (type: ActivityItem['type']) => {
  switch (type) {
    case 'NEW_HIRE':
    case 'LEAVE_APPROVED':
    case 'ATTENDANCE_APPROVED':
    case 'PROMOTION':
      return 'text-success';
    case 'LEAVE_REJECTED':
    case 'TERMINATION':
      return 'text-destructive';
    case 'PAYROLL_RUN':
      return 'text-primary';
    case 'DEPARTMENT_CREATED':
    case 'EMPLOYEE_UPDATED':
      return 'text-info';
    case 'POLICY_UPDATED':
      return 'text-warning';
    default:
      return 'text-muted-foreground';
  }
};

const getActivityBgColor = (type: ActivityItem['type']) => {
  switch (type) {
    case 'NEW_HIRE':
    case 'LEAVE_APPROVED':
    case 'ATTENDANCE_APPROVED':
    case 'PROMOTION':
      return 'bg-success/10';
    case 'LEAVE_REJECTED':
    case 'TERMINATION':
      return 'bg-destructive/10';
    case 'PAYROLL_RUN':
      return 'bg-primary/10';
    case 'DEPARTMENT_CREATED':
    case 'EMPLOYEE_UPDATED':
      return 'bg-info/10';
    case 'POLICY_UPDATED':
      return 'bg-warning/10';
    default:
      return 'bg-muted/50';
  }
};

const getPriorityColor = (priority: ActivityItem['priority']) => {
  switch (priority) {
    case 'HIGH':
      return 'border-l-destructive';
    case 'MEDIUM':
      return 'border-l-warning';
    case 'LOW':
      return 'border-l-muted';
    default:
      return 'border-l-muted';
  }
};

const formatRelativeTime = (date: Date): string => {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) {
    return 'Just now';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  } else {
    return date.toLocaleDateString();
  }
};

const formatActivityMetadata = (activity: ActivityItem): string | null => {
  if (!activity.metadata) return null;
  
  const { metadata } = activity;
  
  switch (activity.type) {
    case 'PAYROLL_RUN':
      return metadata.amount ? `Amount: $${metadata.amount.toLocaleString()}` : null;
    case 'LEAVE_APPROVED':
    case 'LEAVE_REJECTED':
      if (metadata.fromDate && metadata.toDate) {
        return `${metadata.fromDate.toLocaleDateString()} - ${metadata.toDate.toLocaleDateString()}`;
      }
      return null;
    case 'EMPLOYEE_UPDATED':
      if (metadata.oldValue && metadata.newValue) {
        return `Changed from "${metadata.oldValue}" to "${metadata.newValue}"`;
      }
      return null;
    case 'NEW_HIRE':
    case 'PROMOTION':
      return metadata.department ? `Department: ${metadata.department}` : null;
    default:
      return null;
  }
};

export const RecentActivityFeed: React.FC<RecentActivityFeedProps> = ({
  activities,
  maxItems = 10,
  showUnreadOnly = false,
  onActivityClick,
  onMarkAsRead,
  onMarkAllAsRead,
  className,
}) => {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  // Filter and sort activities
  const filteredActivities = activities
    .filter(activity => !showUnreadOnly || !activity.isRead)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(0, maxItems);

  const unreadCount = activities.filter(activity => !activity.isRead).length;

  const toggleExpanded = (activityId: string) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(activityId)) {
        newSet.delete(activityId);
      } else {
        newSet.add(activityId);
      }
      return newSet;
    });
  };

  const handleActivityClick = (activity: ActivityItem) => {
    if (!activity.isRead && onMarkAsRead) {
      onMarkAsRead(activity.id);
    }
    onActivityClick?.(activity);
  };

  if (!activities || activities.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-4" />
            <p className="text-lg font-medium">No recent activity</p>
            <p className="text-sm">Activity will appear here as it happens</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Recent Activity
          {unreadCount > 0 && (
            <Badge variant="destructive" className="ml-2">
              {unreadCount}
            </Badge>
          )}
        </CardTitle>
        <div className="flex gap-2">
          {unreadCount > 0 && onMarkAllAsRead && (
            <Button variant="ghost" size="sm" onClick={onMarkAllAsRead}>
              Mark all read
            </Button>
          )}
          <Button variant="ghost" size="sm">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {filteredActivities.map((activity) => {
            const ActivityIcon = getActivityIcon(activity.type);
            const isExpanded = expandedItems.has(activity.id);
            const metadata = formatActivityMetadata(activity);
            
            return (
              <div
                key={activity.id}
                className={cn(
                  "flex items-start gap-3 p-4 rounded-lg border-l-4 transition-all cursor-pointer",
                  getPriorityColor(activity.priority),
                  getActivityBgColor(activity.type),
                  !activity.isRead && "ring-2 ring-primary/20",
                  "hover:shadow-sm"
                )}
                onClick={() => handleActivityClick(activity)}
              >
                {/* Activity Icon */}
                <div className={cn(
                  "h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0",
                  getActivityBgColor(activity.type)
                )}>
                  <ActivityIcon className={cn("h-5 w-5", getActivityColor(activity.type))} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className={cn(
                        "font-medium text-sm",
                        !activity.isRead && "font-semibold"
                      )}>
                        {activity.title}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {activity.description}
                      </p>
                      
                      {/* Metadata */}
                      {metadata && (
                        <p className="text-xs text-muted-foreground mt-2 font-mono">
                          {metadata}
                        </p>
                      )}
                      
                      {/* User and Target Info */}
                      <div className="flex items-center gap-4 mt-2">
                        {activity.userName && (
                          <div className="flex items-center gap-2">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="text-xs">
                                {activity.userName.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-xs text-muted-foreground">
                              {activity.userName}
                            </span>
                          </div>
                        )}
                        
                        {activity.targetName && (
                          <span className="text-xs text-muted-foreground">
                            → {activity.targetName}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {/* Timestamp and Actions */}
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs text-muted-foreground">
                        {formatRelativeTime(activity.timestamp)}
                      </p>
                      {activity.priority === 'HIGH' && (
                        <Badge variant="destructive" className="text-xs mt-1">
                          High Priority
                        </Badge>
                      )}
                      {!activity.isRead && (
                        <div className="h-2 w-2 bg-primary rounded-full mt-2 ml-auto" />
                      )}
                    </div>
                  </div>
                  
                  {/* Expandable Details */}
                  {(activity.metadata || activity.targetId) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-2 h-6 px-2 text-xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleExpanded(activity.id);
                      }}
                    >
                      {isExpanded ? 'Show less' : 'Show details'}
                    </Button>
                  )}
                  
                  {isExpanded && (
                    <div className="mt-3 p-3 rounded-lg bg-muted/50 border">
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Activity ID:</span>
                          <span className="font-mono">{activity.id}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Timestamp:</span>
                          <span>{activity.timestamp.toLocaleString()}</span>
                        </div>
                        {activity.targetId && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Target ID:</span>
                            <span className="font-mono">{activity.targetId}</span>
                          </div>
                        )}
                        {activity.metadata?.department && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Department:</span>
                            <span>{activity.metadata.department}</span>
                          </div>
                        )}
                      </div>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-3 h-7 px-3 text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          // Navigate to detailed view
                        }}
                      >
                        <ExternalLink className="h-3 w-3 mr-1" />
                        View Details
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        
        {/* Load More */}
        {activities.length > maxItems && (
          <div className="text-center mt-4">
            <Button variant="ghost" size="sm">
              Load more activities
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentActivityFeed;