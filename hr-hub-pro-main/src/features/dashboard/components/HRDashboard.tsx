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

interface HRDashboardStats {
  totalEmployees: number;
  departments: number;
  pendingLeaves: number;
  pendingAttendance: number;
  newHires: number;
  onLeave: number;
  avgAttendance: number;
  leaveBalance: number;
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

interface LeaveRequest {
  id: string;
  employeeName: string;
  type: string;
  startDate: string;
  endDate: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  reason: string;
}

interface AttendanceRequest {
  id: string;
  employeeName: string;
  date: string;
  type: 'Late Check-in' | 'Early Check-out' | 'Missed Check-out';
  status: 'Pending' | 'Approved' | 'Rejected';
}

export const HRDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  
  // State for dashboard data
  const [stats, setStats] = useState<HRDashboardStats>({
    totalEmployees: 156,
    departments: 8,
    pendingLeaves: 12,
    pendingAttendance: 8,
    newHires: 5,
    onLeave: 8,
    avgAttendance: 94,
    leaveBalance: 85,
  });
  
  const [employees, setEmployees] = useState<Employee[]>([
    { id: '1', name: 'John Doe', email: 'john@company.com', department: 'Engineering', designation: 'Sr. Developer', status: 'Active', joinDate: '2024-01-15' },
    { id: '2', name: 'Jane Smith', email: 'jane@company.com', department: 'Design', designation: 'UI Designer', status: 'Active', joinDate: '2024-02-20' },
    { id: '3', name: 'Mike Wilson', email: 'mike@company.com', department: 'QA', designation: 'QA Lead', status: 'On Leave', joinDate: '2023-11-10' },
    { id: '4', name: 'Sarah Johnson', email: 'sarah@company.com', department: 'Product', designation: 'Product Manager', status: 'Active', joinDate: '2024-03-05' },
    { id: '5', name: 'Alex Chen', email: 'alex@company.com', department: 'Engineering', designation: 'Developer', status: 'Active', joinDate: '2024-12-01' },
  ]);

  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([
    { id: '1', employeeName: 'John Doe', type: 'Annual Leave', startDate: '2025-01-15', endDate: '2025-01-20', status: 'Pending', reason: 'Family vacation' },
    { id: '2', employeeName: 'Jane Smith', type: 'Sick Leave', startDate: '2025-01-10', endDate: '2025-01-12', status: 'Pending', reason: 'Medical appointment' },
    { id: '3', employeeName: 'Mike Wilson', type: 'Personal Leave', startDate: '2025-01-08', endDate: '2025-01-09', status: 'Approved', reason: 'Personal matters' },
  ]);

  const [attendanceRequests, setAttendanceRequests] = useState<AttendanceRequest[]>([
    { id: '1', employeeName: 'John Doe', date: '2025-01-06', type: 'Late Check-in', status: 'Pending' },
    { id: '2', employeeName: 'Jane Smith', date: '2025-01-05', type: 'Early Check-out', status: 'Pending' },
    { id: '3', employeeName: 'Mike Wilson', date: '2025-01-04', type: 'Missed Check-out', status: 'Approved' },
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
        const dashboardResponse = await api.get(API_ENDPOINTS.DASHBOARD.HR);
        if (dashboardResponse.data && typeof dashboardResponse.data === 'object') {
          setStats(prevStats => ({ ...prevStats, ...dashboardResponse.data }));
        }
      } catch (error) {
        console.log('Using fallback HR dashboard data');
      }

      try {
        const employeesResponse = await api.get(API_ENDPOINTS.EMPLOYEES.LIST);
        if (employeesResponse.data && Array.isArray(employeesResponse.data)) {
          const validEmployees = employeesResponse.data.filter(emp => 
            emp && typeof emp === 'object' && emp.id && emp.name && emp.email
          );
          setEmployees(validEmployees);
        }
      } catch (error) {
        console.log('Using fallback employee data');
      }

    } catch (error) {
      console.error('Failed to load HR dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveLeave = async (leaveId: string) => {
    try {
      await api.patch(`${API_ENDPOINTS.LEAVES.APPROVE}/${leaveId}`, { status: 'approved' });
      setLeaveRequests(prev => prev.map(req => 
        req.id === leaveId ? { ...req, status: 'Approved' } : req
      ));
    } catch (error) {
      console.error('Failed to approve leave');
    }
  };

  const handleRejectLeave = async (leaveId: string) => {
    try {
      await api.patch(`${API_ENDPOINTS.LEAVES.APPROVE}/${leaveId}`, { status: 'rejected' });
      setLeaveRequests(prev => prev.map(req => 
        req.id === leaveId ? { ...req, status: 'Rejected' } : req
      ));
    } catch (error) {
      console.error('Failed to reject leave');
    }
  };

  const handleApproveAttendance = async (attendanceId: string) => {
    try {
      await api.patch(`${API_ENDPOINTS.ATTENDANCE.APPROVE}/${attendanceId}`, { status: 'approved' });
      setAttendanceRequests(prev => prev.map(req => 
        req.id === attendanceId ? { ...req, status: 'Approved' } : req
      ));
    } catch (error) {
      console.error('Failed to approve attendance');
    }
  };

  const handleRejectAttendance = async (attendanceId: string) => {
    try {
      await api.patch(`${API_ENDPOINTS.ATTENDANCE.APPROVE}/${attendanceId}`, { status: 'rejected' });
      setAttendanceRequests(prev => prev.map(req => 
        req.id === attendanceId ? { ...req, status: 'Rejected' } : req
      ));
    } catch (error) {
      console.error('Failed to reject attendance');
    }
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
          <p className="text-muted-foreground">Loading HR dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <PageHeader 
        title="HR Dashboard" 
        subtitle="Human Resources management and oversight"
      >
        <div className="flex gap-2">
          <Button onClick={() => navigate('/employees?action=add')} className="btn-primary-gradient">
            <UserPlus className="h-4 w-4 mr-2" />
            Add Employee
          </Button>
          <Button onClick={() => navigate('/reports')} variant="outline">
            <FileText className="h-4 w-4 mr-2" />
            Generate Reports
          </Button>
        </div>
      </PageHeader>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Employees"
          value={stats.totalEmployees.toString()}
          subtitle="Organization-wide"
          icon={Users}
          variant="primary"
          trend={{ value: stats.newHires, isPositive: true }}
        />
        <StatCard
          title="Pending Leaves"
          value={stats.pendingLeaves.toString()}
          subtitle="Awaiting approval"
          icon={CalendarDays}
          variant="warning"
        />
        <StatCard
          title="Pending Attendance"
          value={stats.pendingAttendance.toString()}
          subtitle="Awaiting approval"
          icon={Clock}
          variant="info"
        />
        <StatCard
          title="Avg. Attendance"
          value={`${stats.avgAttendance}%`}
          subtitle="This month"
          icon={TrendingUp}
          variant="success"
        />
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="employees">Employees</TabsTrigger>
          <TabsTrigger value="leaves">Leave Requests</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button onClick={() => navigate('/employees')} className="w-full justify-start" variant="outline">
                  <Users className="h-4 w-4 mr-2" />
                  Manage Employees ({stats.totalEmployees})
                </Button>
                <Button onClick={() => navigate('/leaves')} className="w-full justify-start" variant="outline">
                  <CalendarDays className="h-4 w-4 mr-2" />
                  Review Leave Requests ({stats.pendingLeaves} pending)
                </Button>
                <Button onClick={() => navigate('/attendance')} className="w-full justify-start" variant="outline">
                  <Clock className="h-4 w-4 mr-2" />
                  Review Attendance ({stats.pendingAttendance} pending)
                </Button>
                <Button onClick={() => navigate('/payroll')} className="w-full justify-start" variant="outline">
                  <Wallet className="h-4 w-4 mr-2" />
                  View Payroll Summary
                </Button>
              </CardContent>
            </Card>

            {/* Recent Activities */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Recent HR Activities
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { action: 'Leave approved', name: 'John Doe - Annual Leave', time: '2 hours ago', type: 'success' },
                  { action: 'Employee onboarded', name: 'Alex Chen - Engineering', time: '1 day ago', type: 'info' },
                  { action: 'Attendance approved', name: 'Jane Smith - Late check-in', time: '2 days ago', type: 'success' },
                  { action: 'Leave rejected', name: 'Mike Wilson - Personal Leave', time: '3 days ago', type: 'warning' },
                ].map((activity, index) => (
                  <div key={index} className="flex items-start gap-3">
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
                <Button onClick={() => navigate('/employees?action=add')} className="btn-primary-gradient">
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
                    <SelectItem value="Engineering">Engineering</SelectItem>
                    <SelectItem value="Design">Design</SelectItem>
                    <SelectItem value="QA">QA</SelectItem>
                    <SelectItem value="Product">Product</SelectItem>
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

        {/* Leave Requests Tab */}
        <TabsContent value="leaves" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5" />
                Leave Requests Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {leaveRequests.map((request) => (
                  <div key={request.id} className="p-4 rounded-xl bg-muted/50 border border-border">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary/10 text-primary text-xs">
                              {request.employeeName.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{request.employeeName}</p>
                            <p className="text-sm text-muted-foreground">{request.type}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Duration</p>
                            <p>{new Date(request.startDate).toLocaleDateString()} - {new Date(request.endDate).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Reason</p>
                            <p>{request.reason}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={
                          request.status === 'Approved' ? 'default' : 
                          request.status === 'Rejected' ? 'destructive' : 'secondary'
                        }>
                          {request.status}
                        </Badge>
                        {request.status === 'Pending' && (
                          <div className="flex gap-1">
                            <Button 
                              size="sm" 
                              onClick={() => handleApproveLeave(request.id)}
                              className="h-8 px-3"
                            >
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Approve
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleRejectLeave(request.id)}
                              className="h-8 px-3"
                            >
                              <XCircle className="h-3 w-3 mr-1" />
                              Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Attendance Tab */}
        <TabsContent value="attendance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Attendance Approvals
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {attendanceRequests.map((request) => (
                  <div key={request.id} className="p-4 rounded-xl bg-muted/50 border border-border">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs">
                            {request.employeeName.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{request.employeeName}</p>
                          <p className="text-sm text-muted-foreground">{request.type} • {new Date(request.date).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={
                          request.status === 'Approved' ? 'default' : 
                          request.status === 'Rejected' ? 'destructive' : 'secondary'
                        }>
                          {request.status}
                        </Badge>
                        {request.status === 'Pending' && (
                          <div className="flex gap-1">
                            <Button 
                              size="sm" 
                              onClick={() => handleApproveAttendance(request.id)}
                              className="h-8 px-3"
                            >
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Approve
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleRejectAttendance(request.id)}
                              className="h-8 px-3"
                            >
                              <XCircle className="h-3 w-3 mr-1" />
                              Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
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
                <p className="text-sm text-muted-foreground mb-4">Organization-wide attendance analytics and trends</p>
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
                <p className="text-sm text-muted-foreground mb-4">Leave balances, usage patterns, and trends</p>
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
                  Payroll Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">View payroll summaries and cost analysis</p>
                <Button className="w-full" variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  View Summary
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default HRDashboard;