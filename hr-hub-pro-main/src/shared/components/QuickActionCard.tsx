import React from 'react';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface QuickActionCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  onClick?: () => void;
  variant?: 'default' | 'primary';
}

export const QuickActionCard: React.FC<QuickActionCardProps> = ({
  title,
  description,
  icon: Icon,
  onClick,
  variant = 'default',
}) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full text-left p-4 rounded-xl border transition-all duration-200',
        'hover:shadow-lg hover:-translate-y-1',
        variant === 'primary' 
          ? 'bg-primary text-primary-foreground border-primary hover:bg-primary-hover' 
          : 'bg-card border-border hover:border-primary/50'
      )}
    >
      <div className="flex items-start gap-4">
        <div className={cn(
          'p-2.5 rounded-lg',
          variant === 'primary' ? 'bg-primary-foreground/20' : 'bg-primary-light'
        )}>
          <Icon className={cn('h-5 w-5', variant === 'primary' ? 'text-primary-foreground' : 'text-primary')} />
        </div>
        <div>
          <h3 className={cn('font-semibold', variant === 'default' && 'text-foreground')}>
            {title}
          </h3>
          <p className={cn('text-sm mt-1', variant === 'primary' ? 'text-primary-foreground/80' : 'text-muted-foreground')}>
            {description}
          </p>
        </div>
      </div>
    </button>
  );
};

export default QuickActionCard;
