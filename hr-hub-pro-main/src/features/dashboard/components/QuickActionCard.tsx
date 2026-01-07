import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface QuickActionCardProps {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
  badge?: {
    count: number;
    variant: 'default' | 'warning' | 'destructive' | 'success' | 'secondary';
  };
  disabled?: boolean;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'info' | 'destructive';
}

const variantStyles = {
  default: 'bg-muted/10 text-muted-foreground',
  primary: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  info: 'bg-info/10 text-info',
  destructive: 'bg-destructive/10 text-destructive',
};

export const QuickActionCard: React.FC<QuickActionCardProps> = ({
  title,
  description,
  icon: Icon,
  onClick,
  badge,
  disabled = false,
  variant = 'default',
}) => {
  return (
    <Card 
      className={cn(
        "p-4 hover:shadow-md transition-all duration-200 cursor-pointer relative",
        disabled && "opacity-50 cursor-not-allowed",
        !disabled && "hover:scale-[1.02]"
      )}
      onClick={disabled ? undefined : onClick}
    >
      <div className="flex items-center gap-3">
        <div className={cn(
          "h-10 w-10 rounded-lg flex items-center justify-center transition-colors",
          variantStyles[variant]
        )}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="font-medium">{title}</p>
            {badge && badge.count > 0 && (
              <Badge variant={badge.variant} className="text-xs">
                {badge.count}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      
      {/* Hover effect overlay */}
      <div className="absolute inset-0 bg-primary/5 opacity-0 hover:opacity-100 transition-opacity rounded-lg pointer-events-none" />
    </Card>
  );
};

export default QuickActionCard;