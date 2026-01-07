import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { RoleBased } from '@/app/guards';
import { UserRole, ROLE_LABELS } from '@/shared/constants/roles';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  Clock,
  CalendarDays,
  Wallet,
  FileText,
  Building2,
  Settings,
  ChevronLeft,
  ChevronRight,
  Briefcase,
  UserCog,
  Send,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface NavItem {
  label: string;
  icon: React.ElementType;
  path: string;
  roles?: UserRole[];
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    ],
  },
  {
    label: 'Time & Attendance',
    items: [
      { label: 'Attendance', icon: Clock, path: '/attendance' },
      { label: 'Leaves', icon: CalendarDays, path: '/leaves' },
    ],
  },
  {
    label: 'People',
    items: [
      { 
        label: 'Employees', 
        icon: Users, 
        path: '/employees',
        roles: [UserRole.HR, UserRole.MANAGER, UserRole.ADMIN, UserRole.SUPER_ADMIN],
      },
    ],
  },
  {
    label: 'Finance',
    items: [
      { label: 'Payroll', icon: Wallet, path: '/payroll' },
      { label: 'Reports', icon: FileText, path: '/reports' },
    ],
  },
  {
    label: 'Administration',
    items: [
      { 
        label: 'Organizations', 
        icon: Building2, 
        path: '/organizations',
        roles: [UserRole.SUPER_ADMIN],
      },
      { 
        label: 'Departments', 
        icon: Briefcase, 
        path: '/departments',
        roles: [UserRole.ADMIN, UserRole.SUPER_ADMIN],
      },
      { 
        label: 'Designations', 
        icon: UserCog, 
        path: '/designations',
        roles: [UserRole.ADMIN, UserRole.SUPER_ADMIN],
      },
      { 
        label: 'Invitations', 
        icon: Send, 
        path: '/invitations',
        roles: [UserRole.ADMIN, UserRole.SUPER_ADMIN],
      },
      { 
        label: 'Settings', 
        icon: Settings, 
        path: '/settings',
        roles: [UserRole.ADMIN, UserRole.SUPER_ADMIN],
      },
    ],
  },
];

export const Sidebar: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname.startsWith(path);

  const renderNavItem = (item: NavItem) => {
    const Icon = item.icon;
    const active = isActive(item.path);

    const content = (
      <Link
        to={item.path}
        className={cn(
          'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
          'hover:bg-sidebar-accent',
          active && 'bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary',
          !active && 'text-sidebar-foreground'
        )}
      >
        <Icon className={cn('h-5 w-5 flex-shrink-0', active && 'text-sidebar-primary-foreground')} />
        {!isCollapsed && (
          <span className="text-sm font-medium truncate">{item.label}</span>
        )}
      </Link>
    );

    if (item.roles) {
      return (
        <RoleBased key={item.path} allowedRoles={item.roles}>
          {isCollapsed ? (
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>{content}</TooltipTrigger>
              <TooltipContent side="right" className="font-medium">
                {item.label}
              </TooltipContent>
            </Tooltip>
          ) : (
            content
          )}
        </RoleBased>
      );
    }

    if (isCollapsed) {
      return (
        <Tooltip key={item.path} delayDuration={0}>
          <TooltipTrigger asChild>{content}</TooltipTrigger>
          <TooltipContent side="right" className="font-medium">
            {item.label}
          </TooltipContent>
        </Tooltip>
      );
    }

    return <React.Fragment key={item.path}>{content}</React.Fragment>;
  };

  const renderNavGroup = (group: NavGroup, index: number) => {
    // Filter items based on user role
    const visibleItems = group.items.filter(item => {
      if (!item.roles) return true;
      return user && item.roles.includes(user.role);
    });

    if (visibleItems.length === 0) return null;

    return (
      <div key={group.label} className={cn(index > 0 && 'mt-6')}>
        {!isCollapsed && (
          <h3 className="px-3 mb-2 text-xs font-semibold text-sidebar-muted uppercase tracking-wider">
            {group.label}
          </h3>
        )}
        <nav className="space-y-1">
          {visibleItems.map(renderNavItem)}
        </nav>
      </div>
    );
  };

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen flex flex-col sidebar-gradient border-r border-sidebar-border transition-all duration-300',
        isCollapsed ? 'w-[68px]' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-sidebar-border">
        <div className="h-9 w-9 rounded-lg bg-sidebar-primary flex items-center justify-center flex-shrink-0">
          <Building2 className="h-5 w-5 text-sidebar-primary-foreground" />
        </div>
        {!isCollapsed && (
          <span className="text-lg font-bold text-sidebar-foreground">HRMS Pro</span>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-4 px-3">
        {navGroups.map(renderNavGroup)}
      </div>

      {/* User Info & Collapse Toggle */}
      <div className="border-t border-sidebar-border p-3">
        {!isCollapsed && user && (
          <div className="mb-3 px-2">
            <p className="text-sm font-medium text-sidebar-foreground truncate">
              {user.email}
            </p>
            <p className="text-xs text-sidebar-muted">
              {ROLE_LABELS[user.role]}
            </p>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={cn(
            'w-full justify-center text-sidebar-muted hover:text-sidebar-foreground hover:bg-sidebar-accent',
            !isCollapsed && 'justify-start'
          )}
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4 mr-2" />
              <span>Collapse</span>
            </>
          )}
        </Button>
      </div>
    </aside>
  );
};

export default Sidebar;
