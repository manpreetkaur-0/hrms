import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { api } from '@/shared/api/axios';
import { API_ENDPOINTS } from '@/shared/api/endpoints';

interface DashboardStats {
  totalEmployees: number;
  departments: number;
  monthlyPayroll: number;
  avgAttendance: number;
  newHires: number;
  onLeave: number;
  pendingLeaves: number;
  pendingAttendance: number;
}

interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  status: 'Active' | 'Inactive' | 'On Leave';
  joinDate: string;
}

interface Department {
  id: string;
  name: string;
  employees: number;
  attendance: number;
  manager: string;
}

interface PayrollSummary {
  totalSalaries: number;
  bonuses: number;
  deductions: number;
  netPayable: number;
  status: 'Pending' | 'Processing' | 'Completed';
}

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  
  // State for dashboard data
  const [stats, setStats] = useState<DashboardStats>({
    totalEmployees: 156,
    departments: 8,
    monthlyPayroll: 485000,
    avgAttendance: 94,
    newHires: 12,
    onLeave: 8,
    pendingLeaves: 5,
    pendingAttendance: 3,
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
    totalSalaries: 420000,
    bonuses: 35000,
    deductions: 28000,
    netPayable: 427000,
    status: 'Pending',
  });

  const [recentActivities] = useState([
    { id: 1, action: 'New employee onboarded', name: 'Alex Chen', time: '2 hours ago', type: 'success' },
    { id: 2, action: 'Payroll processed', name: 'December 2025', time: '1 day ago', type: 'info' },
    { id: 3, action: 'Department created', name: 'Marketing', time: '2 days ago', type: 'success' },
    { id: 4, action: 'Leave policy updated', name: 'Annual Leave', time: '3 days ago', type: 'warning' },
    { id: 5, action: 'Attendance approved', name: 'John Doe', time: '4 hours ago', type: 'success' },
  ]);

  // Load dashboard data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Try to load real data, but don't fail if it doesn't work
      try {
        const dashboardResponse = await api.get(API_ENDPOINTS.DASHBOARD.ADMIN);
        if (dashboardResponse.data && typeof dashboardResponse.data === 'object') {
          setStats(prevStats => ({ ...prevStats, ...dashboardResponse.data }));
        }
      } catch (error) {
        console.log('Using fallback dashboard data');
      }

      try {
        const employeesResponse = await api.get(API_ENDPOINTS.EMPLOYEES.LIST);
        if (employeesResponse.data && Array.isArray(employeesResponse.data)) {
          // Ensure all employee objects have required properties
          const validEmployees = employeesResponse.data.filter(emp => 
            emp && typeof emp === 'object' && emp.id && emp.name && emp.email
          );
          setEmployees(validEmployees);
        }
      } catch (error) {
        console.log('Using fallback employee data');
      }

      try {
        const departmentsResponse = await api.get(API_ENDPOINTS.DEPARTMENTS.LIST);
        if (departmentsResponse.data && Array.isArray(departmentsResponse.data)) {
          const validDepartments = departmentsResponse.data.filter(dept => 
            dept && typeof dept === 'object' && dept.id && dept.name
          );
          setDepartments(validDepartments);
        }
      } catch (error) {
        console.log('Using fallback department data');
      }

    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmployee = () => {
    navigate('/employees?action=add');
  };

  const handleRunPayroll = async () => {
    try {
      await api.post(API_ENDPOINTS.PAYROLL.RUN);
      console.log('Payroll processing started');
      loadDashboardData(); // Refresh data
    } catch (error) {
      console.error('Failed to start payroll processing');
    }
  };

  const handleDownloadPayrollHistory = async () => {
    try {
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
      
      console.log('Payroll history downloaded');
    } catch (error) {
      console.error('Failed to download payroll history');
    }
  };

  const handleClockIn = async () => {
    try {
      await api.post(API_ENDPOINTS.ATTENDANCE.CREATE, {
        clockIn: new Date().toISOString(),
      });
      console.log('Clocked in successfully');
    } catch (error) {
      console.error('Failed to clock in');
    }
  };

  const handleApplyLeave = () => {
    navigate('/leaves?action=apply');
  };

  const handleGenerateReport = (type: 'attendance' | 'leaves' | 'payroll') => {
    navigate(`/reports?type=${type}&action=generate`);
  };

  // Filter employees based on search and department
  const filteredEmployees = (employees || []).filter(emp => {
    if (!emp) return false;
    const matchesSearch = (emp.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                         (emp.email?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    const matchesDepartment = selectedDepartment === 'all' || emp.department === selectedDepartment;
    return matchesSearch && matchesDepartment;
  });

  if (loading) {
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
    <div className="animate-fade-in">
      <PageHeader 
        title="Admin Dashboard" 
        subtitle="Organization overview and administration"
      >
        <div className="flex gap-2">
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

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Employees"
          value={stats.totalEmployees.toString()}
          subtitle="Active workforce"
          icon={Users}
          variant="primary"
          trend={{ value: stats.newHires, isPositive: true }}
        />
        <StatCard
          title="Departments"
          value={stats.departments.toString()}
          subtitle="Across organization"
          icon={Briefcase}
          variant="info"
        />
        <StatCard
          title="Monthly Payroll"
          value={`$${(stats.monthlyPayroll / 1000).toFixed(0)}K`}
          subtitle="This month"
          icon={Wallet}
          variant="success"
        />
        <StatCard
          title="Avg. Attendance"
          value={`${stats.avgAttendance}%`}
          subtitle="This month"
          icon={TrendingUp}
          variant="warning"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/employees')}>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">Manage Employees</p>
              <p className="text-sm text-muted-foreground">{stats.onLeave} on leave today</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/leaves')}>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-warning/10 flex items-center justify-center">
              <CalendarDays className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="font-medium">Leave Requests</p>
              <p className="text-sm text-muted-foreground">{stats.pendingLeaves} pending approval</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/attendance')}>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="font-medium">Attendance</p>
              <p className="text-sm text-muted-foreground">{stats.pendingAttendance} pending approval</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/reports')}>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-info/10 flex items-center justify-center">
              <FileText className="h-5 w-5 text-info" />
            </div>
            <div>
              <p className="font-medium">Reports</p>
              <p className="text-sm text-muted-foreground">Generate & download</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="employees">Employees</TabsTrigger>
          <TabsTrigger value="payroll">Payroll</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Department Stats */}
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Department Overview
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => navigate('/departments')}>
                  Manage
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {departments.map((dept) => (
                    <div 
                      key={dept.id}
                      className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border border-border hover:border-primary/30 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Briefcase className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{dept.name}</p>
                          <p className="text-sm text-muted-foreground">{dept.employees} employees • {dept.manager}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-success">{dept.attendance}%</p>
                        <p className="text-xs text-muted-foreground">Attendance</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className={`h-2 w-2 rounded-full mt-2 ${
                      activity.type === 'success' ? 'bg-success' :
                      activity.type === 'warning' ? 'bg-warning' :
                      activity.type === 'error' ? 'bg-destructive' : 'bg-info'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{activity.action}</p>
                      <p className="text-sm text-muted-foreground truncate">{activity.name}</p>
                      <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
                    </div>
                  </div>
                ))}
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
  );
};

export default AdminDashboard;
