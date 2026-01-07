import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Search, 
  Filter, 
  Users, 
  Calendar,
  Star,
  Gift,
  UserCheck,
  UserX,
  Clock,
  MapPin,
  Phone,
  Mail,
  Briefcase,
  MoreHorizontal,
  Download,
  UserPlus,
  SortAsc,
  SortDesc
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Employee {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone?: string;
  profilePicture?: string;
  department: {
    id: string;
    name: string;
  };
  designation: {
    id: string;
    title: string;
  };
  role: 'EMPLOYEE' | 'MANAGER' | 'HR' | 'ADMIN' | 'SUPER_ADMIN';
  isActive: boolean;
  joinDate: Date;
  lastLogin?: Date;
  location?: string;
  workAnniversary?: Date;
  isNewHire: boolean;
  hasUpcomingAnniversary: boolean;
  attendanceRate?: number;
  leaveBalance?: {
    annual: number;
    sick: number;
    personal: number;
  };
  manager?: {
    id: string;
    name: string;
  };
  directReports?: number;
}

interface FilterOptions {
  search: string;
  department: string;
  designation: string;
  status: 'all' | 'active' | 'inactive' | 'on-leave';
  role: string;
  joinDateRange: 'all' | 'last-30-days' | 'last-90-days' | 'last-year';
  sortBy: 'name' | 'joinDate' | 'department' | 'attendance';
  sortOrder: 'asc' | 'desc';
}

interface AdvancedEmployeeManagementProps {
  employees: Employee[];
  departments: Array<{ id: string; name: string }>;
  designations: Array<{ id: string; title: string }>;
  onEmployeeClick?: (employee: Employee) => void;
  onAddEmployee?: () => void;
  onExportData?: (filters: FilterOptions) => void;
  onBulkAction?: (employeeIds: string[], action: string) => void;
}

const getStatusColor = (employee: Employee) => {
  if (!employee.isActive) return 'destructive';
  if (employee.attendanceRate && employee.attendanceRate < 80) return 'warning';
  return 'success';
};

const getStatusText = (employee: Employee) => {
  if (!employee.isActive) return 'Inactive';
  if (employee.attendanceRate && employee.attendanceRate < 80) return 'Low Attendance';
  return 'Active';
};

const isNewHire = (joinDate: Date): boolean => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  return joinDate > thirtyDaysAgo;
};

const hasUpcomingAnniversary = (joinDate: Date): boolean => {
  const today = new Date();
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  
  const anniversaryThisYear = new Date(today.getFullYear(), joinDate.getMonth(), joinDate.getDate());
  const anniversaryNextYear = new Date(today.getFullYear() + 1, joinDate.getMonth(), joinDate.getDate());
  
  return (anniversaryThisYear >= today && anniversaryThisYear <= nextMonth) ||
         (anniversaryNextYear >= today && anniversaryNextYear <= nextMonth);
};

const calculateYearsOfService = (joinDate: Date): number => {
  const today = new Date();
  return today.getFullYear() - joinDate.getFullYear();
};

export const AdvancedEmployeeManagement: React.FC<AdvancedEmployeeManagementProps> = ({
  employees,
  departments,
  designations,
  onEmployeeClick,
  onAddEmployee,
  onExportData,
  onBulkAction,
}) => {
  const [filters, setFilters] = useState<FilterOptions>({
    search: '',
    department: 'all',
    designation: 'all',
    status: 'all',
    role: 'all',
    joinDateRange: 'all',
    sortBy: 'name',
    sortOrder: 'asc',
  });
  
  const [selectedEmployees, setSelectedEmployees] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);

  // Enhanced filtering and sorting
  const filteredAndSortedEmployees = useMemo(() => {
    let filtered = employees.filter(employee => {
      // Search filter
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        const matchesSearch = 
          employee.fullName.toLowerCase().includes(searchTerm) ||
          employee.email.toLowerCase().includes(searchTerm) ||
          employee.employeeCode.toLowerCase().includes(searchTerm) ||
          employee.department.name.toLowerCase().includes(searchTerm) ||
          employee.designation.title.toLowerCase().includes(searchTerm);
        
        if (!matchesSearch) return false;
      }

      // Department filter
      if (filters.department !== 'all' && employee.department.id !== filters.department) {
        return false;
      }

      // Designation filter
      if (filters.designation !== 'all' && employee.designation.id !== filters.designation) {
        return false;
      }

      // Status filter
      if (filters.status !== 'all') {
        switch (filters.status) {
          case 'active':
            if (!employee.isActive) return false;
            break;
          case 'inactive':
            if (employee.isActive) return false;
            break;
          case 'on-leave':
            // This would need to be determined by leave status
            break;
        }
      }

      // Role filter
      if (filters.role !== 'all' && employee.role !== filters.role) {
        return false;
      }

      // Join date range filter
      if (filters.joinDateRange !== 'all') {
        const today = new Date();
        const joinDate = employee.joinDate;
        
        switch (filters.joinDateRange) {
          case 'last-30-days':
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            if (joinDate < thirtyDaysAgo) return false;
            break;
          case 'last-90-days':
            const ninetyDaysAgo = new Date();
            ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
            if (joinDate < ninetyDaysAgo) return false;
            break;
          case 'last-year':
            const oneYearAgo = new Date();
            oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
            if (joinDate < oneYearAgo) return false;
            break;
        }
      }

      return true;
    });

    // Sorting
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (filters.sortBy) {
        case 'name':
          comparison = a.fullName.localeCompare(b.fullName);
          break;
        case 'joinDate':
          comparison = a.joinDate.getTime() - b.joinDate.getTime();
          break;
        case 'department':
          comparison = a.department.name.localeCompare(b.department.name);
          break;
        case 'attendance':
          const aAttendance = a.attendanceRate || 0;
          const bAttendance = b.attendanceRate || 0;
          comparison = aAttendance - bAttendance;
          break;
      }
      
      return filters.sortOrder === 'desc' ? -comparison : comparison;
    });

    return filtered;
  }, [employees, filters]);

  // Enhanced employee data with computed properties
  const enhancedEmployees = useMemo(() => {
    return filteredAndSortedEmployees.map(employee => ({
      ...employee,
      isNewHire: isNewHire(employee.joinDate),
      hasUpcomingAnniversary: hasUpcomingAnniversary(employee.joinDate),
      yearsOfService: calculateYearsOfService(employee.joinDate),
    }));
  }, [filteredAndSortedEmployees]);

  const handleSelectEmployee = (employeeId: string) => {
    setSelectedEmployees(prev => {
      const newSet = new Set(prev);
      if (newSet.has(employeeId)) {
        newSet.delete(employeeId);
      } else {
        newSet.add(employeeId);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    if (selectedEmployees.size === enhancedEmployees.length) {
      setSelectedEmployees(new Set());
    } else {
      setSelectedEmployees(new Set(enhancedEmployees.map(emp => emp.id)));
    }
  };

  const handleBulkAction = (action: string) => {
    if (selectedEmployees.size > 0 && onBulkAction) {
      onBulkAction(Array.from(selectedEmployees), action);
      setSelectedEmployees(new Set());
    }
  };

  const newHires = enhancedEmployees.filter(emp => emp.isNewHire);
  const upcomingAnniversaries = enhancedEmployees.filter(emp => emp.hasUpcomingAnniversary);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Employee Management</h2>
          <p className="text-muted-foreground">
            {enhancedEmployees.length} of {employees.length} employees
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => onExportData?.(filters)}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={onAddEmployee} className="btn-primary-gradient">
            <UserPlus className="h-4 w-4 mr-2" />
            Add Employee
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Star className="h-5 w-5 text-warning" />
              <p className="text-2xl font-bold text-warning">{newHires.length}</p>
            </div>
            <p className="text-sm text-muted-foreground">New Hires (30 days)</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Gift className="h-5 w-5 text-success" />
              <p className="text-2xl font-bold text-success">{upcomingAnniversaries.length}</p>
            </div>
            <p className="text-sm text-muted-foreground">Upcoming Anniversaries</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <UserCheck className="h-5 w-5 text-info" />
              <p className="text-2xl font-bold text-info">
                {employees.filter(emp => emp.isActive).length}
              </p>
            </div>
            <p className="text-sm text-muted-foreground">Active Employees</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <UserX className="h-5 w-5 text-destructive" />
              <p className="text-2xl font-bold text-destructive">
                {employees.filter(emp => !emp.isActive).length}
              </p>
            </div>
            <p className="text-sm text-muted-foreground">Inactive Employees</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search employees by name, email, or employee code..."
                className="pl-10"
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              />
            </div>

            {/* Quick Filters */}
            <div className="flex gap-2">
              <Select value={filters.department} onValueChange={(value) => setFilters(prev => ({ ...prev, department: value }))}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map(dept => (
                    <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value as any }))}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="on-leave">On Leave</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2"
              >
                <Filter className="h-4 w-4" />
                More Filters
              </Button>
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mt-4 pt-4 border-t">
              <Select value={filters.designation} onValueChange={(value) => setFilters(prev => ({ ...prev, designation: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Designation" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Designations</SelectItem>
                  {designations.map(desig => (
                    <SelectItem key={desig.id} value={desig.id}>{desig.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filters.role} onValueChange={(value) => setFilters(prev => ({ ...prev, role: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="EMPLOYEE">Employee</SelectItem>
                  <SelectItem value="MANAGER">Manager</SelectItem>
                  <SelectItem value="HR">HR</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filters.joinDateRange} onValueChange={(value) => setFilters(prev => ({ ...prev, joinDateRange: value as any }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Join Date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="last-30-days">Last 30 Days</SelectItem>
                  <SelectItem value="last-90-days">Last 90 Days</SelectItem>
                  <SelectItem value="last-year">Last Year</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filters.sortBy} onValueChange={(value) => setFilters(prev => ({ ...prev, sortBy: value as any }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Sort By" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="joinDate">Join Date</SelectItem>
                  <SelectItem value="department">Department</SelectItem>
                  <SelectItem value="attendance">Attendance</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                onClick={() => setFilters(prev => ({ ...prev, sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc' }))}
                className="flex items-center gap-2"
              >
                {filters.sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />}
                {filters.sortOrder === 'asc' ? 'Ascending' : 'Descending'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedEmployees.size > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {selectedEmployees.size} employee{selectedEmployees.size > 1 ? 's' : ''} selected
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleBulkAction('export')}>
                  Export Selected
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleBulkAction('deactivate')}>
                  Deactivate
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleBulkAction('send-notification')}>
                  Send Notification
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Employee List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Employees
              <Badge variant="secondary">{enhancedEmployees.length}</Badge>
            </CardTitle>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selectedEmployees.size === enhancedEmployees.length && enhancedEmployees.length > 0}
                onChange={handleSelectAll}
                className="rounded"
              />
              <span className="text-sm text-muted-foreground">Select All</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {enhancedEmployees.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4" />
              <p className="text-lg font-medium">No employees found</p>
              <p className="text-sm">Try adjusting your filters or search criteria</p>
            </div>
          ) : (
            <div className="space-y-3">
              {enhancedEmployees.map((employee) => (
                <div
                  key={employee.id}
                  className={cn(
                    "flex items-center gap-4 p-4 rounded-lg border transition-all cursor-pointer",
                    "hover:border-primary/30 hover:shadow-sm",
                    selectedEmployees.has(employee.id) && "border-primary bg-primary/5"
                  )}
                  onClick={() => onEmployeeClick?.(employee)}
                >
                  <input
                    type="checkbox"
                    checked={selectedEmployees.has(employee.id)}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleSelectEmployee(employee.id);
                    }}
                    className="rounded"
                  />

                  <Avatar className="h-12 w-12">
                    <AvatarImage src={employee.profilePicture} />
                    <AvatarFallback>
                      {employee.fullName.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium truncate">{employee.fullName}</p>
                      <Badge variant={getStatusColor(employee)}>
                        {getStatusText(employee)}
                      </Badge>
                      {employee.isNewHire && (
                        <Badge variant="secondary" className="flex items-center gap-1">
                          <Star className="h-3 w-3" />
                          New
                        </Badge>
                      )}
                      {employee.hasUpcomingAnniversary && (
                        <Badge variant="outline" className="flex items-center gap-1">
                          <Gift className="h-3 w-3" />
                          Anniversary
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {employee.email}
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="h-3 w-3" />
                        {employee.department.name}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {employee.yearsOfService} year{employee.yearsOfService !== 1 ? 's' : ''}
                      </span>
                      {employee.attendanceRate && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {employee.attendanceRate}% attendance
                        </span>
                      )}
                    </div>
                    
                    <p className="text-xs text-muted-foreground mt-1">
                      {employee.designation.title} • Joined {employee.joinDate.toLocaleDateString()}
                      {employee.lastLogin && ` • Last login ${employee.lastLogin.toLocaleDateString()}`}
                    </p>
                  </div>

                  <Button variant="ghost" size="icon" onClick={(e) => e.stopPropagation()}>
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdvancedEmployeeManagement;