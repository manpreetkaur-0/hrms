import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader, StatCard } from '@/shared/components';
import { 
  Users, 
  Building2, 
  Briefcase, 
  Wallet,
  TrendingUp,
  UserPlus,
  FileText,
  Search,
  Filter,
  Download,
  Clock,
  CalendarDays,
  Play,
  History,
  AlertCircle,
  CheckCircle,
  XCircle,
  MoreHorizontal,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { api } from '@/shared/api/axios';
import { API_ENDPOINTS } from '@/shared/api/endpoints';
import { AttendanceTrendChart, DepartmentChart, LeaveUtilizationChart } from './charts';
import { QuickActionCard } from './QuickActionCard';
import { ApprovalQueue } from './ApprovalQueue';
import { DepartmentOverview } from './DepartmentOverview';
import { RecentActivityFeed } from './RecentActivityFeed';
import { usePerformanceMonitoring } from '@/shared/hooks/usePerformanceMonitoring';
import { useErrorRecovery } from '@/shared/hooks/useErrorRecovery';
import ErrorBoundary from '@/shared/components/ErrorBoundary';

interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  departments: number;
  monthlyPayroll: number;
  avgAttendance: number;
  newHires: number;
  onLeave: number;
  presentToday: number;
  pendingLeaves: number;
  pendingAttendance: number;
  departmentCount: number;
  newHiresThisMonth: number;
  payrollStatus: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'LOCKED';
}

interface Employee {
  id: string;
  employeeCode?: string;
  name: string;
  fullName?: string;
  email: string;
  department: string | { id: string; name: string };
  designation: string | { id: string; title: string };
  role?: 'EMPLOYEE' | 'MANAGER' | 'HR' | 'ADMIN' | 'SUPER_ADMIN';
  status: 'Active' | 'Inactive' | 'On Leave';
  isActive?: boolean;
  joinDate: string;
  profilePicture?: string;
  lastLogin?: Date;
}

interface Department {
  id: string;
  name: string;
  employees: number;
  employeeCount?: number;
  attendance: number;
  attendanceRate?: number;
  manager: string;
  leaveUtilization?: number;
}

interface PayrollSummary {
  period?: {
    month: number;
    year: number;
  };
  totalSalaries: number;
  bonuses: number;
  deductions: number;
  netPayable: number;
  status: 'Pending' | 'Processing' | 'Completed' | 'Locked';
  employeeCount?: number;
  processedDate?: Date;
  lockDate?: Date;
}

interface DashboardError {
  type: 'network' | 'server' | 'auth' | 'validation';
  message: string;
  timestamp: Date;
  endpoint?: string;
  retryable?: boolean;
}

interface CacheEntry<T> {
  data: T;
  timestamp: Date;
  expiryTime: number;
}

interface DashboardCache {
  stats?: CacheEntry<DashboardStats>;
  employees?: CacheEntry<Employee[]>;
  departments?: CacheEntry<Department[]>;
  payroll?: CacheEntry<PayrollSummary>;
}

interface LoadingState {
  dashboard: boolean;
  employees: boolean;
  departments: boolean;
  payroll: boolean;
  refreshing: boolean;
}

interface AdminDashboardProps {
  refreshInterval?: number;
  enableAutoRefresh?: boolean;
  cacheExpiryTime?: number;
  maxRetryAttempts?: number;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  refreshInterval = 300000, // 5 minutes default
  enableAutoRefresh = true,
  cacheExpiryTime = 600000, // 10 minutes default
  maxRetryAttempts = 3
}) => {
  const navigate = useNavigate();
  
  // Enhanced performance monitoring and error recovery
  const { trackApiCall, getCachedData: getPerformanceCache, setCachedData: setPerformanceCache, getPerformanceStats } = usePerformanceMonitoring({
    slowApiThreshold: 2000,
    cacheExpiryTime,
    enableLogging: true,
    enableMetrics: true,
  });
  
  const { executeWithRecovery, handleError, isRecovering, error: recoveryError } = useErrorRecovery({
    maxRetries: maxRetryAttempts,
    enableAutoRecovery: true,
    onError: (error) => console.error('Dashboard error:', error),
    onRecovery: (strategy) => console.log('Dashboard recovered using:', strategy),
  });
  
  // Enhanced state management
  const [loading, setLoading] = useState<LoadingState>({
    dashboard: true,
    employees: false,
    departments: false,
    payroll: false,
    refreshing: false,
  });
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  
  // Enhanced error and cache management
  const [error, setError] = useState<DashboardError | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [dataStale, setDataStale] = useState(false);
  const [retryAttempts, setRetryAttempts] = useState(0);
  const [cache, setCache] = useState<DashboardCache>({});
  
  // Auto-refresh management
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastActivityRef = useRef<Date>(new Date());
  const activityTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const performanceMetrics = useRef<{ [endpoint: string]: number[] }>({});
  
  // Enhanced state for dashboard data with comprehensive fallback
  const [stats, setStats] = useState<DashboardStats>({
    totalEmployees: 156,
    activeEmployees: 148,
    inactiveEmployees: 8,
    departments: 8,
    monthlyPayroll: 485000,
    avgAttendance: 94,
    newHires: 12,
    onLeave: 8,
    presentToday: 140,
    pendingLeaves: 5,
    pendingAttendance: 3,
    departmentCount: 8,
    newHiresThisMonth: 12,
    payrollStatus: 'PENDING',
  });
  
  const [employees, setEmployees] = useState<Employee[]>([
    { id: '1', name: 'John Doe', email: 'john@company.com', department: 'Engineering', designation: 'Sr. Developer', status: 'Active', joinDate: '2024-01-15' },
    { id: '2', name: 'Jane Smith', email: 'jane@company.com', department: 'Design', designation: 'UI Designer', status: 'Active', joinDate: '2024-02-20' },
    { id: '3', name: 'Mike Wilson', email: 'mike@company.com', department: 'QA', designation: 'QA Lead', status: 'On Leave', joinDate: '2023-11-10' },
    { id: '4', name: 'Sarah Johnson', email: 'sarah@company.com', department: 'Product', designation: 'Product Manager', status: 'Active', joinDate: '2024-03-05' },
    { id: '5', name: 'Alex Chen', email: 'alex@company.com', department: 'Engineering', designation: 'Developer', status: 'Active', joinDate: '2024-12-01' },
  ]);
  
  const [departments, setDepartments] = useState<Department[]>([
    { id: '1', name: 'Engineering', employees: 45, attendance: 94, manager: 'John Doe' },
    { id: '2', name: 'Sales', employees: 32, attendance: 88, manager: 'Jane Smith' },
    { id: '3', name: 'Marketing', employees: 18, attendance: 92, manager: 'Mike Wilson' },
    { id: '4', name: 'HR', employees: 8, attendance: 100, manager: 'Sarah Johnson' },
  ]);
  
  const [payrollSummary, setPayrollSummary] = useState<PayrollSummary>({
    period: {
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
    },
    totalSalaries: 420000,
    bonuses: 35000,
    deductions: 28000,
    netPayable: 427000,
    status: 'Pending',
    employeeCount: 156,
  });

  const [recentActivities] = useState([
    { 
      id: '1', 
      type: 'NEW_HIRE' as const,
      title: 'New employee onboarded',
      description: 'Alex Chen has joined the Engineering department',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      userName: 'HR Admin',
      targetName: 'Alex Chen',
      metadata: { department: 'Engineering' },
      priority: 'MEDIUM' as const,
      isRead: false,
    },
    { 
      id: '2', 
      type: 'PAYROLL_RUN' as const,
      title: 'Payroll processed',
      description: 'Monthly payroll for December 2025 has been completed',
      timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      userName: 'System',
      metadata: { amount: 485000 },
      priority: 'HIGH' as const,
      isRead: true,
    },
    { 
      id: '3', 
      type: 'DEPARTMENT_CREATED' as const,
      title: 'Department created',
      description: 'Marketing department has been established',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      userName: 'Admin',
      targetName: 'Marketing',
      priority: 'LOW' as const,
      isRead: true,
    },
    { 
      id: '4', 
      type: 'POLICY_UPDATED' as const,
      title: 'Leave policy updated',
      description: 'Annual leave policy has been revised with new guidelines',
      timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      userName: 'HR Manager',
      targetName: 'Annual Leave Policy',
      priority: 'MEDIUM' as const,
      isRead: false,
    },
    { 
      id: '5', 
      type: 'ATTENDANCE_APPROVED' as const,
      title: 'Attendance approved',
      description: 'Late check-in request has been approved',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
      userName: 'Manager',
      targetName: 'John Doe',
      priority: 'LOW' as const,
      isRead: true,
    },
  ]);

  // Sample chart data
  const [attendanceTrendData] = useState([
    { date: '2025-01-01', attendanceRate: 92, totalEmployees: 156, presentCount: 143 },
    { date: '2025-01-02', attendanceRate: 89, totalEmployees: 156, presentCount: 139 },
    { date: '2025-01-03', attendanceRate: 94, totalEmployees: 156, presentCount: 147 },
    { date: '2025-01-04', attendanceRate: 91, totalEmployees: 156, presentCount: 142 },
    { date: '2025-01-05', attendanceRate: 96, totalEmployees: 156, presentCount: 150 },
    { date: '2025-01-06', attendanceRate: 88, totalEmployees: 156, presentCount: 137 },
    { date: '2025-01-07', attendanceRate: 93, totalEmployees: 156, presentCount: 145 },
  ]);

  const [leaveUtilizationData] = useState([
    { type: 'Annual Leave', used: 12, total: 25, pending: 2 },
    { type: 'Sick Leave', used: 3, total: 10, pending: 0 },
    { type: 'Personal Leave', used: 5, total: 15, pending: 1 },
    { type: 'Maternity Leave', used: 2, total: 5, pending: 0 },
  ]);

  // Sample approval queue data
  const [approvalItems, setApprovalItems] = useState([
    {
      id: '1',
      type: 'LEAVE' as const,
      employeeName: 'John Doe',
      employeeId: '1',
      requestDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      details: 'Annual leave request for family vacation',
      priority: 'HIGH' as const,
      additionalInfo: {
        leaveType: 'Annual Leave',
        fromDate: new Date('2025-01-15'),
        toDate: new Date('2025-01-20'),
        days: 5,
      },
      onApprove: async () => {
        console.log('Approved leave for John Doe');
        // API call would go here
      },
      onReject: async () => {
        console.log('Rejected leave for John Doe');
        // API call would go here
      },
    },
    {
      id: '2',
      type: 'ATTENDANCE' as const,
      employeeName: 'Jane Smith',
      employeeId: '2',
      requestDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      details: 'Late check-in due to traffic',
      priority: 'MEDIUM' as const,
      additionalInfo: {
        attendanceType: 'Late Check-in',
        attendanceDate: new Date('2025-01-06'),
        reason: 'Heavy traffic due to road construction',
      },
      onApprove: async () => {
        console.log('Approved attendance for Jane Smith');
      },
      onReject: async () => {
        console.log('Rejected attendance for Jane Smith');
      },
    },
    {
      id: '3',
      type: 'LEAVE' as const,
      employeeName: 'Mike Wilson',
      employeeId: '3',
      requestDate: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
      details: 'Sick leave for medical appointment',
      priority: 'HIGH' as const,
      additionalInfo: {
        leaveType: 'Sick Leave',
        fromDate: new Date('2025-01-08'),
        toDate: new Date('2025-01-08'),
        days: 1,
      },
      onApprove: async () => {
        console.log('Approved leave for Mike Wilson');
      },
      onReject: async () => {
        console.log('Rejected leave for Mike Wilson');
      },
    },
    {
      id: '4',
      type: 'EMPLOYEE_UPDATE' as const,
      employeeName: 'Sarah Johnson',
      employeeId: '4',
      requestDate: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
      details: 'Request to update emergency contact information',
      priority: 'LOW' as const,
      onApprove: async () => {
        console.log('Approved employee update for Sarah Johnson');
      },
      onReject: async () => {
        console.log('Rejected employee update for Sarah Johnson');
      },
    },
  ]);

  // Enhanced caching utilities
  const getCachedData = useCallback(<T,>(key: keyof DashboardCache): T | null => {
    const cacheEntry = cache[key] as CacheEntry<T> | undefined;
    if (!cacheEntry) return null;
    
    const now = new Date().getTime();
    const isExpired = now - cacheEntry.timestamp.getTime() > cacheEntry.expiryTime;
    
    if (isExpired) {
      // Remove expired cache entry
      setCache(prev => {
        const newCache = { ...prev };
        delete newCache[key];
        return newCache;
      });
      return null;
    }
    
    return cacheEntry.data;
  }, [cache]);

  const setCachedData = useCallback(<T,>(key: keyof DashboardCache, data: T): void => {
    setCache(prev => ({
      ...prev,
      [key]: {
        data,
        timestamp: new Date(),
        expiryTime: cacheExpiryTime,
      }
    }));
  }, [cacheExpiryTime]);

  // Performance tracking utility
  const trackApiPerformance = useCallback((endpoint: string, responseTime: number): void => {
    if (!performanceMetrics.current[endpoint]) {
      performanceMetrics.current[endpoint] = [];
    }
    
    performanceMetrics.current[endpoint].push(responseTime);
    
    // Keep only last 10 measurements
    if (performanceMetrics.current[endpoint].length > 10) {
      performanceMetrics.current[endpoint] = performanceMetrics.current[endpoint].slice(-10);
    }
    
    // Log slow API calls (>2 seconds)
    if (responseTime > 2000) {
      console.warn(`Slow API call detected: ${endpoint} took ${responseTime}ms`);
    }
  }, []);

  // Enhanced error handling utility
  const handleApiError = useCallback((error: any, endpoint: string): DashboardError => {
    let errorType: DashboardError['type'] = 'server';
    let message = 'An unexpected error occurred';
    let retryable = true;

    if (error.code === 'NETWORK_ERROR' || error.message?.includes('Network Error')) {
      errorType = 'network';
      message = 'Network connection failed. Using cached data.';
      retryable = true;
    } else if (error.response?.status === 401) {
      errorType = 'auth';
      message = 'Authentication failed. Please log in again.';
      retryable = false;
    } else if (error.response?.status >= 400 && error.response?.status < 500) {
      errorType = 'validation';
      message = error.response?.data?.message || 'Invalid request';
      retryable = error.response?.status !== 404; // Don't retry 404s
    } else if (error.response?.status >= 500) {
      errorType = 'server';
      message = 'Server error. Using fallback data.';
      retryable = true;
    }

    return {
      type: errorType,
      message,
      timestamp: new Date(),
      endpoint,
      retryable
    };
  }, []);

  // Enhanced data loading with comprehensive error handling, caching, and performance tracking
  const loadDashboardData = useCallback(async (isRefresh = false) => {
    try {
      if (!isRefresh) {
        setLoading(prev => ({ ...prev, dashboard: true, employees: true, departments: true, payroll: true }));
      } else {
        setLoading(prev => ({ ...prev, refreshing: true }));
      }
      
      setError(null);
      let hasAnySuccess = false;
      
      // Load dashboard stats with caching and performance tracking
      try {
        const dashboardResponse = await trackApiCall(
          API_ENDPOINTS.DASHBOARD.ADMIN,
          () => api.get(API_ENDPOINTS.DASHBOARD.ADMIN),
          { useCache: !isRefresh, cacheKey: 'dashboard-admin' }
        );
        
        if (dashboardResponse.data && typeof dashboardResponse.data === 'object') {
          const enhancedStats: DashboardStats = {
            ...stats, // Keep existing fallback values
            ...dashboardResponse.data,
            // Ensure all required fields are present with proper mapping
            activeEmployees: dashboardResponse.data.activeEmployees || dashboardResponse.data.totalEmployees || stats.totalEmployees,
            inactiveEmployees: dashboardResponse.data.inactiveEmployees || 0,
            presentToday: dashboardResponse.data.presentToday || dashboardResponse.data.totalEmployees || stats.totalEmployees,
            departmentCount: dashboardResponse.data.departmentCount || dashboardResponse.data.departments || stats.departments,
            newHiresThisMonth: dashboardResponse.data.newHiresThisMonth || dashboardResponse.data.newHires || stats.newHires,
            payrollStatus: dashboardResponse.data.payrollStatus || 'PENDING',
            onLeave: dashboardResponse.data.onLeave || dashboardResponse.data.onLeaveToday || 0,
            pendingLeaves: dashboardResponse.data.pendingLeaves || dashboardResponse.data.pendingLeaveApprovals || 0,
            pendingAttendance: dashboardResponse.data.pendingAttendance || dashboardResponse.data.pendingAttendanceApprovals || 0,
            monthlyPayroll: dashboardResponse.data.monthlyPayroll || dashboardResponse.data.payrollSummary?.monthlyPayroll || stats.monthlyPayroll,
            avgAttendance: dashboardResponse.data.avgAttendance || dashboardResponse.data.attendanceSummary?.avgAttendance || stats.avgAttendance,
          };
          
          setStats(enhancedStats);
          setDataStale(false);
          hasAnySuccess = true;
        }
      } catch (error) {
        console.warn('Dashboard API failed, using fallback/cached data:', error);
        const dashboardError = handleApiError(error, API_ENDPOINTS.DASHBOARD.ADMIN);
        setError(dashboardError);
        setDataStale(true);
      }

      // Load departments with enhanced error handling and caching
      try {
        const departmentsResponse = await trackApiCall(
          API_ENDPOINTS.DASHBOARD.DEPARTMENTS,
          () => api.get(API_ENDPOINTS.DASHBOARD.DEPARTMENTS),
          { useCache: !isRefresh, cacheKey: 'dashboard-departments' }
        );
        
        if (departmentsResponse.data && Array.isArray(departmentsResponse.data)) {
          const validDepartments = departmentsResponse.data
            .filter(dept => dept && typeof dept === 'object' && dept.id && dept.name)
            .map(dept => ({
              ...dept,
              employees: dept.employees || dept.employeeCount || 0,
              attendance: dept.attendance || dept.attendanceRate || 0,
            }));
            
          if (validDepartments.length > 0) {
            setDepartments(validDepartments);
            hasAnySuccess = true;
          }
        }
      } catch (error) {
        console.warn('Departments API failed, using fallback data:', error);
        setDataStale(true);
      }

      // Load recent activities
      try {
        const activitiesResponse = await trackApiCall(
          API_ENDPOINTS.DASHBOARD.ACTIVITIES,
          () => api.get(`${API_ENDPOINTS.DASHBOARD.ACTIVITIES}?limit=10`),
          { useCache: !isRefresh, cacheKey: 'dashboard-activities' }
        );
        
        if (activitiesResponse.data && Array.isArray(activitiesResponse.data)) {
          setRecentActivities(activitiesResponse.data);
          hasAnySuccess = true;
        }
      } catch (error) {
        console.warn('Activities API failed, using fallback data:', error);
        setDataStale(true);
      }

      // Load approval queue
      try {
        const approvalResponse = await trackApiCall(
          API_ENDPOINTS.DASHBOARD.APPROVAL_QUEUE,
          () => api.get(`${API_ENDPOINTS.DASHBOARD.APPROVAL_QUEUE}?limit=5`),
          { useCache: !isRefresh, cacheKey: 'dashboard-approvals' }
        );
        
        if (approvalResponse.data && Array.isArray(approvalResponse.data)) {
          // Transform API response to match component interface
          const transformedApprovals = approvalResponse.data.map(item => ({
            ...item,
            onApprove: async () => {
              if (item.type === 'LEAVE') {
                await api.post(API_ENDPOINTS.LEAVES.APPROVE(item.id));
              } else if (item.type === 'ATTENDANCE') {
                await api.post(API_ENDPOINTS.ATTENDANCE.APPROVE(item.id));
              }
            },
            onReject: async () => {
              if (item.type === 'LEAVE') {
                await api.post(API_ENDPOINTS.LEAVES.REJECT(item.id));
              } else if (item.type === 'ATTENDANCE') {
                await api.post(API_ENDPOINTS.ATTENDANCE.REJECT(item.id));
              }
            },
          }));
          setApprovalItems(transformedApprovals);
          hasAnySuccess = true;
        }
      } catch (error) {
        console.warn('Approval queue API failed, using fallback data:', error);
        setDataStale(true);
      }

      // Load attendance trend data
      try {
        const trendResponse = await trackApiCall(
          API_ENDPOINTS.DASHBOARD.ATTENDANCE_TREND,
          () => api.get(`${API_ENDPOINTS.DASHBOARD.ATTENDANCE_TREND}?days=7`),
          { useCache: !isRefresh, cacheKey: 'dashboard-attendance-trend' }
        );
        
        if (trendResponse.data && Array.isArray(trendResponse.data)) {
          setAttendanceTrendData(trendResponse.data);
          hasAnySuccess = true;
        }
      } catch (error) {
        console.warn('Attendance trend API failed, using fallback data:', error);
        setDataStale(true);
      }

      // Load leave utilization data
      try {
        const leaveResponse = await trackApiCall(
          API_ENDPOINTS.DASHBOARD.LEAVE_UTILIZATION,
          () => api.get(API_ENDPOINTS.DASHBOARD.LEAVE_UTILIZATION),
          { useCache: !isRefresh, cacheKey: 'dashboard-leave-utilization' }
        );
        
        if (leaveResponse.data && Array.isArray(leaveResponse.data)) {
          setLeaveUtilizationData(leaveResponse.data);
          hasAnySuccess = true;
        }
      } catch (error) {
        console.warn('Leave utilization API failed, using fallback data:', error);
        setDataStale(true);
      }

      if (hasAnySuccess) {
        setLastUpdated(new Date());
        setRetryAttempts(0); // Reset retry attempts on success
      }

    } catch (error) {
      console.error('Critical dashboard loading error:', error);
      const criticalError = handleApiError(error, 'dashboard');
      setError(criticalError);
      setDataStale(true);
      
      // Increment retry attempts
      setRetryAttempts(prev => prev + 1);
    } finally {
      setLoading({
        dashboard: false,
        employees: false,
        departments: false,
        payroll: false,
        refreshing: false,
      });
    }
  }, [handleApiError, trackApiCall, stats]);

  // Enhanced manual refresh function with retry logic
  const handleManualRefresh = useCallback(async () => {
    lastActivityRef.current = new Date();
    setRetryAttempts(0); // Reset retry attempts on manual refresh
    await loadDashboardData(true);
  }, [loadDashboardData]);

  // Retry function for failed operations
  const handleRetry = useCallback(async () => {
    if (retryAttempts < maxRetryAttempts) {
      setRetryAttempts(prev => prev + 1);
      await loadDashboardData(true);
    }
  }, [loadDashboardData, retryAttempts, maxRetryAttempts]);

  // Activity tracking for auto-refresh
  const trackActivity = useCallback(() => {
    lastActivityRef.current = new Date();
  }, []);

  // Auto-refresh setup
  useEffect(() => {
    if (!enableAutoRefresh) return;

    const checkAndRefresh = () => {
      const now = new Date();
      const timeSinceLastActivity = now.getTime() - lastActivityRef.current.getTime();
      
      // Auto-refresh if idle for more than 5 minutes (300000ms)
      if (timeSinceLastActivity >= 300000) {
        console.log('Auto-refreshing dashboard due to inactivity');
        loadDashboardData(true);
      }
    };

    // Set up periodic refresh
    refreshIntervalRef.current = setInterval(() => {
      checkAndRefresh();
    }, refreshInterval);

    // Set up activity timeout check
    activityTimeoutRef.current = setInterval(checkAndRefresh, 60000); // Check every minute

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
      if (activityTimeoutRef.current) {
        clearInterval(activityTimeoutRef.current);
      }
    };
  }, [enableAutoRefresh, refreshInterval, loadDashboardData]);

  // Activity listeners
  useEffect(() => {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    
    events.forEach(event => {
      document.addEventListener(event, trackActivity, { passive: true });
    });

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, trackActivity);
      });
    };
  }, [trackActivity]);

  // Initial load
  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleAddEmployee = () => {
    trackActivity();
    navigate('/employees?action=add');
  };

  const handleRunPayroll = async () => {
    try {
      trackActivity();
      setLoading(prev => ({ ...prev, payroll: true }));
      
      const currentDate = new Date();
      const month = currentDate.getMonth() + 1;
      const year = currentDate.getFullYear();
      
      await api.post(API_ENDPOINTS.PAYROLL.RUN, { month, year });
      console.log('Payroll processing started');
      
      // Refresh payroll data specifically
      setTimeout(() => loadDashboardData(true), 1000); // Small delay for backend processing
    } catch (error) {
      console.error('Failed to start payroll processing:', error);
      const payrollError = handleApiError(error, API_ENDPOINTS.PAYROLL.RUN);
      setError(payrollError);
    } finally {
      setLoading(prev => ({ ...prev, payroll: false }));
    }
  };

  const handleDownloadPayrollHistory = async () => {
    try {
      trackActivity();
      const response = await api.get(API_ENDPOINTS.REPORTS.PAYROLL, {
        responseType: 'blob',
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `payroll-history-${new Date().toISOString().split('T')[0]}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      console.log('Payroll history downloaded');
    } catch (error) {
      console.error('Failed to download payroll history:', error);
      const downloadError = handleApiError(error, API_ENDPOINTS.REPORTS.PAYROLL);
      setError(downloadError);
    }
  };

  const handleClockIn = async () => {
    try {
      trackActivity();
      await api.post(API_ENDPOINTS.ATTENDANCE.CREATE, {
        clockIn: new Date().toISOString(),
      });
      console.log('Clocked in successfully');
      
      // Refresh attendance-related data
      setTimeout(() => loadDashboardData(true), 500);
    } catch (error) {
      console.error('Failed to clock in:', error);
      const clockInError = handleApiError(error, API_ENDPOINTS.ATTENDANCE.CREATE);
      setError(clockInError);
    }
  };

  const handleApplyLeave = () => {
    trackActivity();
    navigate('/leaves?action=apply');
  };

  const handleGenerateReport = (type: 'attendance' | 'leaves' | 'payroll') => {
    trackActivity();
    navigate(`/reports?type=${type}&action=generate`);
  };

  // Enhanced filter employees based on search and department
  const filteredEmployees = (employees || []).filter(emp => {
    if (!emp) return false;
    
    const employeeName = emp.name || emp.fullName || '';
    const employeeEmail = emp.email || '';
    const employeeDepartment = typeof emp.department === 'object' 
      ? emp.department.name 
      : emp.department || '';
    
    const matchesSearch = employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employeeEmail.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = selectedDepartment === 'all' || employeeDepartment === selectedDepartment;
    
    return matchesSearch && matchesDepartment;
  });

  if (loading.dashboard) {
    return (
      <div className="animate-fade-in flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary
      level="page"
      onError={(error, errorInfo, errorId) => {
        handleError(error);
        console.error('Dashboard Error Boundary:', { error, errorInfo, errorId });
      }}
      maxRetries={maxRetryAttempts}
    >
      <div className="animate-fade-in">
      <PageHeader 
        title="Admin Dashboard" 
        subtitle="Organization overview and administration"
      >
        <div className="flex gap-2">
          <Button 
            onClick={handleManualRefresh} 
            variant="outline" 
            size="sm"
            disabled={loading.refreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading.refreshing ? 'animate-spin' : ''}`} />
            {loading.refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Button onClick={handleAddEmployee} className="btn-primary-gradient">
            <UserPlus className="h-4 w-4 mr-2" />
            Add Employee
          </Button>
          <Button onClick={handleClockIn} variant="outline">
            <Clock className="h-4 w-4 mr-2" />
            Clock In
          </Button>
        </div>
      </PageHeader>

      {/* Enhanced Error Alert with Retry Logic */}
      {error && (
        <Alert className="mb-6" variant={error.type === 'network' ? 'destructive' : 'default'}>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <div className="flex-1">
              <span>{error.message}</span>
              {error.endpoint && (
                <p className="text-xs text-muted-foreground mt-1">
                  Endpoint: {error.endpoint} • {error.timestamp.toLocaleTimeString()}
                </p>
              )}
              {retryAttempts > 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  Retry attempt: {retryAttempts}/{maxRetryAttempts}
                </p>
              )}
            </div>
            <div className="flex gap-2 ml-4">
              {error.retryable && retryAttempts < maxRetryAttempts && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleRetry}
                  disabled={loading.refreshing}
                >
                  Retry
                </Button>
              )}
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleManualRefresh}
                disabled={loading.refreshing}
              >
                Refresh
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Enhanced Data Staleness Warning */}
      {dataStale && !error && (
        <Alert className="mb-6">
          <WifiOff className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <div>
              <span>Showing cached data. Some information may be outdated.</span>
              <p className="text-xs text-muted-foreground mt-1">
                Last updated: {lastUpdated ? lastUpdated.toLocaleString() : 'Unknown'}
              </p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleManualRefresh}
              disabled={loading.refreshing}
              className="ml-4"
            >
              {loading.refreshing ? 'Refreshing...' : 'Refresh'}
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Enhanced Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
        <StatCard
          title="Total Employees"
          value={stats.totalEmployees.toString()}
          subtitle={`${stats.activeEmployees} active, ${stats.inactiveEmployees} inactive`}
          icon={Users}
          variant="primary"
          trend={{ value: stats.newHiresThisMonth, isPositive: true, label: "new this month" }}
          loading={loading.dashboard}
        />
        <StatCard
          title="Departments"
          value={stats.departmentCount.toString()}
          subtitle="Across organization"
          icon={Briefcase}
          variant="info"
          loading={loading.dashboard}
        />
        <StatCard
          title="Monthly Payroll"
          value={`$${(stats.monthlyPayroll / 1000).toFixed(0)}K`}
          subtitle="This month"
          icon={Wallet}
          variant="success"
          loading={loading.payroll}
        />
        <StatCard
          title="Avg. Attendance"
          value={`${stats.avgAttendance}%`}
          subtitle="This month"
          icon={TrendingUp}
          variant={stats.avgAttendance >= 90 ? "success" : stats.avgAttendance >= 80 ? "warning" : "destructive"}
          trend={{ 
            value: Math.round((stats.avgAttendance - 85) * 0.1), 
            isPositive: stats.avgAttendance >= 85,
            label: "vs target"
          }}
          loading={loading.dashboard}
        />
      </div>

      {/* Enhanced Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
        <QuickActionCard
          title="Manage Employees"
          description={`${stats.activeEmployees} active • ${stats.onLeave} on leave`}
          icon={Users}
          variant="primary"
          badge={stats.newHiresThisMonth > 0 ? {
            count: stats.newHiresThisMonth,
            variant: 'success'
          } : undefined}
          onClick={() => navigate('/employees')}
        />
        
        <QuickActionCard
          title="Leave Requests"
          description={stats.pendingLeaves > 0 ? `${stats.pendingLeaves} pending approval` : 'All caught up!'}
          icon={CalendarDays}
          variant="warning"
          badge={stats.pendingLeaves > 0 ? {
            count: stats.pendingLeaves,
            variant: 'warning'
          } : undefined}
          onClick={() => navigate('/leaves')}
        />
        
        <QuickActionCard
          title="Attendance"
          description={stats.pendingAttendance > 0 ? `${stats.pendingAttendance} pending approval` : `${stats.avgAttendance}% avg rate`}
          icon={Clock}
          variant="success"
          badge={stats.pendingAttendance > 0 ? {
            count: stats.pendingAttendance,
            variant: 'destructive'
          } : undefined}
          onClick={() => navigate('/attendance')}
        />
        
        <QuickActionCard
          title="Payroll"
          description={`Status: ${payrollSummary.status} • ${payrollSummary.employeeCount || stats.totalEmployees} employees`}
          icon={Wallet}
          variant={payrollSummary.status === 'Completed' ? 'success' : payrollSummary.status === 'Processing' ? 'warning' : 'info'}
          badge={payrollSummary.status === 'Pending' ? {
            count: 1,
            variant: 'warning'
          } : undefined}
          onClick={handleRunPayroll}
          disabled={loading.payroll || payrollSummary.status === 'Processing'}
        />
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="employees">Employees</TabsTrigger>
          <TabsTrigger value="payroll">Payroll</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Enhanced Department Overview */}
            <DepartmentOverview
              departments={departments.map(dept => ({
                ...dept,
                leaveUtilization: Math.floor(Math.random() * 30) + 10, // Sample data
              }))}
              onDepartmentClick={(deptId) => {
                trackActivity();
                navigate(`/departments/${deptId}`);
              }}
              onManageClick={() => navigate('/departments')}
              highlightLowPerformance={true}
              attendanceThreshold={85}
            />

            {/* Enhanced Recent Activity Feed */}
            <RecentActivityFeed
              activities={recentActivities}
              maxItems={10}
              onActivityClick={(activity) => {
                trackActivity();
                console.log('Activity clicked:', activity);
                // Navigate to relevant detail page based on activity type
              }}
              onMarkAsRead={(activityId) => {
                console.log('Mark as read:', activityId);
                // Update activity read status
              }}
              onMarkAllAsRead={() => {
                console.log('Mark all as read');
                // Update all activities read status
              }}
            />

            {/* Approval Queue */}
            <ApprovalQueue 
              items={approvalItems}
              maxItems={5}
              onItemAction={async (itemId, action) => {
                try {
                  const item = approvalItems.find(i => i.id === itemId);
                  if (!item) return;

                  if (item.type === 'LEAVE') {
                    if (action === 'approve') {
                      await api.post(API_ENDPOINTS.LEAVES.APPROVE(itemId));
                    } else {
                      await api.post(API_ENDPOINTS.LEAVES.REJECT(itemId));
                    }
                  } else if (item.type === 'ATTENDANCE') {
                    if (action === 'approve') {
                      await api.post(API_ENDPOINTS.ATTENDANCE.APPROVE(itemId));
                    } else {
                      await api.post(API_ENDPOINTS.ATTENDANCE.REJECT(itemId));
                    }
                  }

                  // Remove the item from the queue and update stats
                  setApprovalItems(prev => prev.filter(i => i.id !== itemId));
                  
                  // Update the stats to reflect the change
                  setStats(prev => ({
                    ...prev,
                    pendingLeaves: item.type === 'LEAVE' ? Math.max(0, prev.pendingLeaves - 1) : prev.pendingLeaves,
                    pendingAttendance: item.type === 'ATTENDANCE' ? Math.max(0, prev.pendingAttendance - 1) : prev.pendingAttendance,
                  }));

                  console.log(`${action} action completed for item ${itemId}`);
                } catch (error) {
                  console.error(`Failed to ${action} item ${itemId}:`, error);
                  // You could show a toast notification here
                }
              }}
            />
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Attendance Trend Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Attendance Trend (Last 7 Days)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <AttendanceTrendChart 
                  data={attendanceTrendData} 
                  period="WEEK" 
                />
              </CardContent>
            </Card>

            {/* Department Performance Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Department Attendance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <DepartmentChart 
                  departments={departments.map(dept => ({
                    id: dept.id,
                    name: dept.name,
                    employeeCount: dept.employees,
                    attendanceRate: dept.attendance,
                    leaveUtilization: Math.floor(Math.random() * 30) + 10, // Sample data
                    manager: dept.manager,
                  }))}
                  metric="ATTENDANCE"
                  chartType="bar"
                />
              </CardContent>
            </Card>
          </div>

          {/* Leave Utilization Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <CalendarDays className="h-5 w-5" />
                  Leave Utilization by Type
                </CardTitle>
              </CardHeader>
              <CardContent>
                <LeaveUtilizationChart 
                  data={leaveUtilizationData}
                  chartType="pie"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Department Headcount
                </CardTitle>
              </CardHeader>
              <CardContent>
                <DepartmentChart 
                  departments={departments.map(dept => ({
                    id: dept.id,
                    name: dept.name,
                    employeeCount: dept.employees,
                    attendanceRate: dept.attendance,
                    leaveUtilization: Math.floor(Math.random() * 30) + 10,
                    manager: dept.manager,
                  }))}
                  metric="HEADCOUNT"
                  chartType="pie"
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Employees Tab */}
        <TabsContent value="employees" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Employee Management
                </span>
                <Button onClick={handleAddEmployee} className="btn-primary-gradient">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Employee
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Search and Filter */}
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search employees..." 
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    {departments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.name}>{dept.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Employee Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Employee</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Department</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Designation</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Join Date</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEmployees.map((emp) => (
                      <tr key={emp.id} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarFallback className="bg-primary/10 text-primary">
                                {emp.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{emp.name}</p>
                              <p className="text-sm text-muted-foreground">{emp.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm">{emp.department}</td>
                        <td className="py-3 px-4 text-sm">{emp.designation}</td>
                        <td className="py-3 px-4">
                          <Badge variant={emp.status === 'Active' ? 'default' : emp.status === 'On Leave' ? 'secondary' : 'destructive'}>
                            {emp.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-sm">{new Date(emp.joinDate).toLocaleDateString()}</td>
                        <td className="py-3 px-4">
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payroll Tab */}
        <TabsContent value="payroll" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Wallet className="h-5 w-5" />
                  Payroll Summary
                </CardTitle>
                <div className="flex gap-2">
                  <Button onClick={handleRunPayroll} className="btn-primary-gradient">
                    <Play className="h-4 w-4 mr-2" />
                    Run Payroll
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-muted/50 text-center">
                    <p className="text-2xl font-bold text-foreground">${(payrollSummary.totalSalaries / 1000).toFixed(0)}K</p>
                    <p className="text-sm text-muted-foreground mt-1">Total Salaries</p>
                  </div>
                  <div className="p-4 rounded-xl bg-muted/50 text-center">
                    <p className="text-2xl font-bold text-foreground">${(payrollSummary.bonuses / 1000).toFixed(0)}K</p>
                    <p className="text-sm text-muted-foreground mt-1">Bonuses</p>
                  </div>
                  <div className="p-4 rounded-xl bg-muted/50 text-center">
                    <p className="text-2xl font-bold text-foreground">${(payrollSummary.deductions / 1000).toFixed(0)}K</p>
                    <p className="text-sm text-muted-foreground mt-1">Deductions</p>
                  </div>
                  <div className="p-4 rounded-xl bg-success/10 text-center">
                    <p className="text-2xl font-bold text-success">${(payrollSummary.netPayable / 1000).toFixed(0)}K</p>
                    <p className="text-sm text-muted-foreground mt-1">Net Payable</p>
                  </div>
                </div>
                <div className="mt-4 p-4 rounded-xl bg-muted/50 flex items-center justify-between">
                  <div>
                    <p className="font-medium">Payroll Status</p>
                    <Badge variant={payrollSummary.status === 'Completed' ? 'default' : 'secondary'}>
                      {payrollSummary.status}
                    </Badge>
                  </div>
                  <Button onClick={handleDownloadPayrollHistory} variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Download History
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <History className="h-5 w-5" />
                  Leave Balance Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { type: 'Annual Leave', used: 12, total: 25, pending: 2 },
                    { type: 'Sick Leave', used: 3, total: 10, pending: 0 },
                    { type: 'Personal Leave', used: 5, total: 15, pending: 1 },
                  ].map((leave) => (
                    <div key={leave.type} className="p-4 rounded-xl bg-muted/50">
                      <div className="flex justify-between items-center mb-2">
                        <p className="font-medium">{leave.type}</p>
                        <p className="text-sm text-muted-foreground">{leave.used}/{leave.total} used</p>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full" 
                          style={{ width: `${(leave.used / leave.total) * 100}%` }}
                        />
                      </div>
                      {leave.pending > 0 && (
                        <p className="text-xs text-warning mt-1">{leave.pending} pending approval</p>
                      )}
                    </div>
                  ))}
                  <Button onClick={handleApplyLeave} className="w-full" variant="outline">
                    <CalendarDays className="h-4 w-4 mr-2" />
                    Apply for Leave
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Attendance Tab */}
        <TabsContent value="attendance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Attendance Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button onClick={handleClockIn} className="w-full btn-primary-gradient">
                  <Clock className="h-4 w-4 mr-2" />
                  Clock In
                </Button>
                <Button onClick={() => navigate('/attendance')} className="w-full" variant="outline">
                  <History className="h-4 w-4 mr-2" />
                  View Attendance History
                </Button>
                <div className="p-4 rounded-xl bg-muted/50">
                  <p className="font-medium mb-2">Today's Status</p>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-success" />
                    <span className="text-sm">Clocked in at 9:00 AM</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertCircle className="h-5 w-5" />
                  Pending Approvals
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { name: 'John Doe', type: 'Late Check-in', date: '2025-01-06', status: 'pending' },
                    { name: 'Jane Smith', type: 'Early Check-out', date: '2025-01-05', status: 'pending' },
                    { name: 'Mike Wilson', type: 'Missed Check-out', date: '2025-01-04', status: 'pending' },
                  ].map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div>
                        <p className="font-medium text-sm">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.type} • {item.date}</p>
                      </div>
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" className="h-7 px-2">
                          <CheckCircle className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline" className="h-7 px-2">
                          <XCircle className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => handleGenerateReport('attendance')}>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Attendance Report
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">Generate comprehensive attendance reports with filters</p>
                <Button className="w-full" variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => handleGenerateReport('leaves')}>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <CalendarDays className="h-5 w-5" />
                  Leave Report
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">Track leave balances and usage patterns</p>
                <Button className="w-full" variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => handleGenerateReport('payroll')}>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Wallet className="h-5 w-5" />
                  Payroll Report
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">Detailed payroll summaries and breakdowns</p>
                <Button className="w-full" variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
    </ErrorBoundary>
  );
};

export default AdminDashboard;
