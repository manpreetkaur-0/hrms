import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader, StatCard } from '@/shared/components';
import { Users, Search, Filter, Plus, MoreHorizontal, Edit, Trash2, UserPlus, Download, Eye, CheckCircle, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { RoleGuard } from '@/app/guards';
import { UserRole } from '@/shared/constants/roles';
import { useToast } from '@/hooks/use-toast';
import { api } from '@/shared/api/axios';
import { API_ENDPOINTS } from '@/shared/api/endpoints';

interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  departmentId: string;
  designation: string;
  designationId: string;
  status: 'Active' | 'Inactive';
  joinDate: string;
  salary: number;
  role: UserRole;
  managerId?: string;
  managerName?: string;
  isActive: boolean;
}

interface Department {
  id: string;
  name: string;
}

interface Designation {
  id: string;
  title: string;
  departmentId: string;
}

export const EmployeesPage: React.FC = () => {
  console.log('EmployeesPage component loaded');
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isRoleChangeDialogOpen, setIsRoleChangeDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [changingRoleEmployee, setChangingRoleEmployee] = useState<Employee | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    departmentId: '',
    designationId: '',
    salary: 0,
    role: UserRole.EMPLOYEE,
    managerId: '',
  });

  const [roleChangeData, setRoleChangeData] = useState({
    newRole: UserRole.EMPLOYEE,
  });

  const statuses: Employee['status'][] = ['Active', 'Inactive'];
  const roles = [
    { value: UserRole.EMPLOYEE, label: 'Employee' },
    { value: UserRole.MANAGER, label: 'Manager' },
    { value: UserRole.HR, label: 'HR' },
    { value: UserRole.ADMIN, label: 'Admin' },
    // Note: SUPER_ADMIN role cannot be assigned by regular admins
  ];

  useEffect(() => {
    loadData();
    
    // Check if we should open add dialog from URL params
    if (searchParams.get('action') === 'add') {
      setIsAddDialogOpen(true);
    }
  }, [searchParams]);

  const loadData = async () => {
    console.log('Loading employee data...');
    try {
      setLoading(true);
      
      // Load real data from APIs
      try {
        const employeesResponse = await api.get(API_ENDPOINTS.EMPLOYEES.LIST);
        if (employeesResponse.data && Array.isArray(employeesResponse.data)) {
          const mappedEmployees = employeesResponse.data.map(emp => ({
            id: emp.id,
            name: emp.fullName,
            email: emp.userId, // This might need to be fetched from user table
            phone: emp.phone || 'N/A',
            department: emp.department?.name || 'N/A',
            departmentId: emp.departmentId,
            designation: emp.designation?.title || 'N/A',
            designationId: emp.designationId,
            status: emp.isActive !== false ? 'Active' : 'Inactive',
            joinDate: emp.createdAt,
            salary: emp.salary || 0,
            role: emp.role || UserRole.EMPLOYEE,
            managerId: emp.managerId,
            managerName: emp.manager?.fullName || '',
            isActive: emp.isActive !== false
          }));
          setEmployees(mappedEmployees);
          console.log('Loaded employees:', mappedEmployees.length);
        }
      } catch (error) {
        console.error('Failed to load employees:', error);
        toast({
          title: "Error",
          description: "Failed to load employees from server.",
          variant: "destructive",
        });
      }

      try {
        const departmentsResponse = await api.get(API_ENDPOINTS.DEPARTMENTS.LIST);
        if (departmentsResponse.data && Array.isArray(departmentsResponse.data)) {
          const mappedDepartments = departmentsResponse.data.map(dept => ({
            id: dept.id,
            name: dept.name
          }));
          setDepartments(mappedDepartments);
          console.log('Loaded departments:', mappedDepartments.length);
        }
      } catch (error) {
        console.error('Failed to load departments:', error);
      }

      try {
        const designationsResponse = await api.get(API_ENDPOINTS.DESIGNATIONS.LIST);
        if (designationsResponse.data && Array.isArray(designationsResponse.data)) {
          const mappedDesignations = designationsResponse.data.map(designation => ({
            id: designation.id,
            title: designation.title,
            departmentId: designation.departmentId || '' // This might need to be handled differently
          }));
          setDesignations(mappedDesignations);
          console.log('Loaded designations:', mappedDesignations.length);
        }
      } catch (error) {
        console.error('Failed to load designations:', error);
      }

    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      console.log('Employee data loaded, setting loading to false');
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingEmployee) {
        // Update employee
        await api.put(API_ENDPOINTS.EMPLOYEES.UPDATE(editingEmployee.id), formData);
        toast({
          title: "Success",
          description: "Employee updated successfully.",
        });
      } else {
        // Create employee
        await api.post(API_ENDPOINTS.EMPLOYEES.CREATE, formData);
        toast({
          title: "Success",
          description: "Employee added successfully.",
        });
      }
      
      setIsAddDialogOpen(false);
      setEditingEmployee(null);
      setFormData({ name: '', email: '', phone: '', departmentId: '', designationId: '', salary: 0, role: UserRole.EMPLOYEE, managerId: '' });
      loadData();
      
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to save employee.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setFormData({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      departmentId: employee.departmentId,
      designationId: employee.designationId,
      salary: employee.salary,
      role: employee.role,
      managerId: employee.managerId || '',
    });
    setIsAddDialogOpen(true);
  };

  const handleActivateDeactivate = async (employeeId: string, newStatus: boolean) => {
    try {
      // Call the real API
      await api.patch(API_ENDPOINTS.EMPLOYEES.UPDATE_STATUS(employeeId), { isActive: newStatus });
      
      setEmployees(prev => prev.map(emp => 
        emp.id === employeeId 
          ? { ...emp, isActive: newStatus, status: newStatus ? 'Active' : 'Inactive' }
          : emp
      ));
      
      toast({
        title: "Success",
        description: `Employee ${newStatus ? 'activated' : 'deactivated'} successfully.`,
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || `Failed to ${newStatus ? 'activate' : 'deactivate'} employee.`,
        variant: "destructive",
      });
    }
  };

  const handleRoleChange = async (employeeId: string, newRole: UserRole) => {
    try {
      // Call the real API
      await api.patch(API_ENDPOINTS.EMPLOYEES.UPDATE_ROLE(employeeId), { role: newRole });
      
      setEmployees(prev => prev.map(emp => 
        emp.id === employeeId ? { ...emp, role: newRole } : emp
      ));
      
      toast({
        title: "Success",
        description: "Employee role updated successfully.",
      });
      
      setIsRoleChangeDialogOpen(false);
      setChangingRoleEmployee(null);
      setRoleChangeData({ newRole: UserRole.EMPLOYEE });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to update employee role.",
        variant: "destructive",
      });
    }
  };

  const handleOpenRoleChange = (employee: Employee) => {
    setChangingRoleEmployee(employee);
    setRoleChangeData({ newRole: employee.role });
    setIsRoleChangeDialogOpen(true);
  };

  const handleExportEmployees = async () => {
    try {
      const response = await api.get('/reports/employees', {
        responseType: 'blob',
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `employees-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast({
        title: "Success",
        description: "Employee data exported successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to export employee data.",
        variant: "destructive",
      });
    }
  };

  // Filter employees based on search and filters
  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         emp.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         emp.designation.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = selectedDepartment === 'all' || emp.department === selectedDepartment;
    const matchesStatus = selectedStatus === 'all' || emp.status === selectedStatus;
    return matchesSearch && matchesDepartment && matchesStatus;
  });

  const availableDesignations = designations.filter(d => d.departmentId === formData.departmentId);
  const availableManagers = employees.filter(emp => emp.role === UserRole.MANAGER || emp.role === UserRole.ADMIN);

  const totalEmployees = employees.length;
  const activeEmployees = employees.filter(emp => emp.isActive).length;
  const inactiveEmployees = employees.filter(emp => !emp.isActive).length;
  const newHires = employees.filter(emp => {
    const joinDate = new Date(emp.joinDate);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return joinDate >= thirtyDaysAgo;
  }).length;
  const activeDepartments = new Set(employees.map(emp => emp.department)).size;

  if (loading) {
    console.log('Showing loading state');
    return (
      <div className="animate-fade-in flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading employees...</p>
        </div>
      </div>
    );
  }

  console.log('Rendering main employees page, employees count:', employees.length);

  return (
    <RoleGuard allowedRoles={[UserRole.HR, UserRole.MANAGER, UserRole.ADMIN, UserRole.SUPER_ADMIN]}>
      <div className="animate-fade-in">
        <PageHeader 
          title="Employees" 
          subtitle="Manage your organization's employees"
        >
          <div className="flex gap-2">
            <Button onClick={handleExportEmployees} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="btn-primary-gradient">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Employee
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    {editingEmployee ? 'Edit Employee' : 'Add New Employee'}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter full name"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Enter email address"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div>
                    <Label htmlFor="department">Department</Label>
                    <Select value={formData.departmentId} onValueChange={(value) => setFormData({ ...formData, departmentId: value, designationId: '' })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map((dept) => (
                          <SelectItem key={dept.id} value={dept.id}>
                            {dept.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="designation">Designation</Label>
                    <Select 
                      value={formData.designationId} 
                      onValueChange={(value) => setFormData({ ...formData, designationId: value })}
                      disabled={!formData.departmentId}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select designation" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableDesignations.map((designation) => (
                          <SelectItem key={designation.id} value={designation.id}>
                            {designation.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="role">Role</Label>
                    <Select value={formData.role} onValueChange={(value: UserRole) => setFormData({ ...formData, role: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        {roles.map((role) => (
                          <SelectItem key={role.value} value={role.value}>
                            {role.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="manager">Manager (Optional)</Label>
                    <Select value={formData.managerId} onValueChange={(value) => setFormData({ ...formData, managerId: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select manager" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">No Manager</SelectItem>
                        {availableManagers.map((manager) => (
                          <SelectItem key={manager.id} value={manager.id}>
                            {manager.name} ({manager.designation})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="salary">Salary</Label>
                    <Input
                      id="salary"
                      type="number"
                      value={formData.salary}
                      onChange={(e) => setFormData({ ...formData, salary: parseInt(e.target.value) || 0 })}
                      placeholder="Enter salary"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => {
                      setIsAddDialogOpen(false);
                      setEditingEmployee(null);
                      setFormData({ name: '', email: '', phone: '', departmentId: '', designationId: '', salary: 0, role: UserRole.EMPLOYEE, managerId: '' });
                    }}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingEmployee ? 'Update' : 'Add'} Employee
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </PageHeader>

        {/* Role Change Dialog */}
        <Dialog open={isRoleChangeDialogOpen} onOpenChange={setIsRoleChangeDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Change Employee Role</DialogTitle>
            </DialogHeader>
            {changingRoleEmployee && (
              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {changingRoleEmployee.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{changingRoleEmployee.name}</p>
                      <p className="text-sm text-muted-foreground">{changingRoleEmployee.email}</p>
                      <p className="text-xs text-muted-foreground">Current Role: {changingRoleEmployee.role}</p>
                    </div>
                  </div>
                </div>
                <div>
                  <Label htmlFor="newRole">New Role</Label>
                  <Select 
                    value={roleChangeData.newRole} 
                    onValueChange={(value: UserRole) => setRoleChangeData({ newRole: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select new role" />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((role) => (
                        <SelectItem key={role.value} value={role.value}>
                          {role.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">
                    Note: SUPER_ADMIN role can only be assigned by Super Admins
                  </p>
                </div>
                <div className="flex justify-end gap-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => {
                      setIsRoleChangeDialogOpen(false);
                      setChangingRoleEmployee(null);
                      setRoleChangeData({ newRole: UserRole.EMPLOYEE });
                    }}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={() => handleRoleChange(changingRoleEmployee.id, roleChangeData.newRole)}
                    disabled={roleChangeData.newRole === changingRoleEmployee.role}
                  >
                    Update Role
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Employees" value={totalEmployees.toString()} subtitle="All employees" icon={Users} variant="primary" />
          <StatCard title="Active" value={activeEmployees.toString()} subtitle="Currently active" icon={UserPlus} variant="success" />
          <StatCard title="Inactive" value={inactiveEmployees.toString()} subtitle="Deactivated" icon={Users} variant="warning" />
          <StatCard title="New Hires" value={newHires.toString()} subtitle="Last 30 days" icon={Users} variant="info" />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Employee Management ({filteredEmployees.length})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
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
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {statuses.map((status) => (
                    <SelectItem key={status} value={status}>{status}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Employee</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Department</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Designation</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Role</th>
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
                            {emp.managerName && (
                              <p className="text-xs text-muted-foreground">Reports to: {emp.managerName}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm">{emp.department}</td>
                      <td className="py-3 px-4 text-sm">{emp.designation}</td>
                      <td className="py-3 px-4">
                        <Badge variant="outline">{emp.role}</Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={
                          emp.status === 'Active' ? 'default' : 'destructive'
                        }>
                          {emp.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-sm">{new Date(emp.joinDate).toLocaleDateString()}</td>
                      <td className="py-3 px-4">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(emp)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit Employee
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => console.log('View profile:', emp.id)}>
                              <Eye className="h-4 w-4 mr-2" />
                              View Profile
                            </DropdownMenuItem>
                            {emp.isActive ? (
                              <DropdownMenuItem 
                                onClick={() => handleActivateDeactivate(emp.id, false)}
                                className="text-warning"
                              >
                                <XCircle className="h-4 w-4 mr-2" />
                                Deactivate
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem 
                                onClick={() => handleActivateDeactivate(emp.id, true)}
                                className="text-success"
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Activate
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem onClick={() => handleOpenRoleChange(emp)}>
                              <UserPlus className="h-4 w-4 mr-2" />
                              Change Role
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </RoleGuard>
  );
};

export default EmployeesPage;
