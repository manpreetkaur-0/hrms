import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  trend?: {
    value: number;
    isPositive: boolean;
    label?: string;
  };
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'info' | 'destructive';
  loading?: boolean;
}

const variantStyles = {
  default: 'bg-card',
  primary: 'bg-primary-light border-primary/20',
  success: 'bg-success-light border-success/20',
  warning: 'bg-warning-light border-warning/20',
  info: 'bg-info-light border-info/20',
  destructive: 'bg-destructive-light border-destructive/20',
};

const iconStyles = {
  default: 'bg-muted text-muted-foreground',
  primary: 'bg-primary text-primary-foreground',
  success: 'bg-success text-success-foreground',
  warning: 'bg-warning text-warning-foreground',
  info: 'bg-info text-info-foreground',
  destructive: 'bg-destructive text-destructive-foreground',
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = 'default',
  loading = false,
}) => {
  if (loading) {
    return (
      <div className={cn('card-stat animate-pulse', variantStyles[variant])}>
        <div className="flex items-start justify-between">
          <div className="space-y-2 flex-1">
            <div className="h-4 bg-muted rounded w-24"></div>
            <div className="h-8 bg-muted rounded w-16"></div>
            <div className="h-3 bg-muted rounded w-32"></div>
          </div>
          <div className="h-12 w-12 bg-muted rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('card-stat transition-all duration-200 hover:shadow-md', variantStyles[variant])}>
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold text-foreground animate-fade-in">{value}</p>
          {(subtitle || trend) && (
            <div className="flex items-center gap-2 flex-wrap">
              {trend && (
                <div className="flex items-center gap-1">
                  {trend.isPositive ? (
                    <TrendingUp className="h-3 w-3 text-success" />
                  ) : (
                    <TrendingDown className="h-3 w-3 text-destructive" />
                  )}
                  <span
                    className={cn(
                      'text-sm font-medium',
                      trend.isPositive ? 'text-success' : 'text-destructive'
                    )}
                  >
                    {trend.isPositive ? '+' : ''}{trend.value}{trend.label ? '' : '%'}
                  </span>
                  {trend.label && (
                    <span className="text-xs text-muted-foreground ml-1">{trend.label}</span>
                  )}
                </div>
              )}
              {subtitle && (
                <span className="text-sm text-muted-foreground">{subtitle}</span>
              )}
            </div>
          )}
        </div>
        <div className={cn('p-3 rounded-xl transition-colors', iconStyles[variant])}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
};

export default StatCard;
