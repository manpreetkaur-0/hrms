import React, { useState, useEffect } from 'react';
import { PageHeader, StatCard } from '@/shared/components';
import { Building2, Users, Plus, Search, Filter, Edit, Trash2, MoreHorizontal } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RoleGuard } from '@/app/guards';
import { UserRole } from '@/shared/constants/roles';
import { useToast } from '@/hooks/use-toast';
import { api } from '@/shared/api/axios';
import { API_ENDPOINTS } from '@/shared/api/endpoints';

interface Department {
  id: string;
  name: string;
  description: string;
  managerId: string;
  managerName: string;
  employeeCount: number;
  isActive: boolean;
  createdAt: string;
}

interface Employee {
  id: string;
  name: string;
  email: string;
}

export const DepartmentsPage: React.FC = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    managerId: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load departments
      const deptResponse = await api.get(API_ENDPOINTS.DEPARTMENTS.LIST);
      if (deptResponse.data) {
        setDepartments(deptResponse.data);
      }

      // Load employees for manager selection
      const empResponse = await api.get(API_ENDPOINTS.EMPLOYEES.LIST);
      if (empResponse.data) {
        setEmployees(empResponse.data);
      }

    } catch (error) {
      console.error('Failed to load data:', error);
      toast({
        title: "Error",
        description: "Failed to load departments. Using sample data.",
        variant: "destructive",
      });
      
      // Fallback sample data
      setDepartments([
        {
          id: '1',
          name: 'Engineering',
          description: 'Software development and technical operations',
          managerId: '1',
          managerName: 'John Doe',
          employeeCount: 45,
          isActive: true,
          createdAt: '2024-01-15T00:00:00Z',
        },
        {
          id: '2',
          name: 'Sales',
          description: 'Sales and business development',
          managerId: '2',
          managerName: 'Jane Smith',
          employeeCount: 32,
          isActive: true,
          createdAt: '2024-02-01T00:00:00Z',
        },
        {
          id: '3',
          name: 'Marketing',
          description: 'Marketing and brand management',
          managerId: '3',
          managerName: 'Mike Wilson',
          employeeCount: 18,
          isActive: true,
          createdAt: '2024-02-15T00:00:00Z',
        },
        {
          id: '4',
          name: 'HR',
          description: 'Human resources and administration',
          managerId: '4',
          managerName: 'Sarah Johnson',
          employeeCount: 8,
          isActive: true,
          createdAt: '2024-03-01T00:00:00Z',
        },
      ]);
      
      setEmployees([
        { id: '1', name: 'John Doe', email: 'john@company.com' },
        { id: '2', name: 'Jane Smith', email: 'jane@company.com' },
        { id: '3', name: 'Mike Wilson', email: 'mike@company.com' },
        { id: '4', name: 'Sarah Johnson', email: 'sarah@company.com' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingDepartment) {
        // Update department
        await api.put(API_ENDPOINTS.DEPARTMENTS.UPDATE(editingDepartment.id), formData);
        toast({
          title: "Success",
          description: "Department updated successfully.",
        });
      } else {
        // Create department
        await api.post(API_ENDPOINTS.DEPARTMENTS.CREATE, formData);
        toast({
          title: "Success",
          description: "Department created successfully.",
        });
      }
      
      setIsAddDialogOpen(false);
      setEditingDepartment(null);
      setFormData({ name: '', description: '', managerId: '' });
      loadData();
      
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save department.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (department: Department) => {
    setEditingDepartment(department);
    setFormData({
      name: department.name,
      description: department.description,
      managerId: department.managerId,
    });
    setIsAddDialogOpen(true);
  };

  const handleDelete = async (departmentId: string) => {
    if (!confirm('Are you sure you want to delete this department?')) return;
    
    try {
      await api.delete(API_ENDPOINTS.DEPARTMENTS.DELETE(departmentId));
      toast({
        title: "Success",
        description: "Department deleted successfully.",
      });
      loadData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete department.",
        variant: "destructive",
      });
    }
  };

  const filteredDepartments = departments.filter(dept =>
    dept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    dept.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    dept.managerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalEmployees = departments.reduce((sum, dept) => sum + dept.employeeCount, 0);
  const activeDepartments = departments.filter(dept => dept.isActive).length;

  if (loading) {
    return (
      <div className="animate-fade-in flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading departments...</p>
        </div>
      </div>
    );
  }

  return (
    <RoleGuard allowedRoles={[UserRole.ADMIN, UserRole.SUPER_ADMIN]}>
      <div className="animate-fade-in">
        <PageHeader 
          title="Departments" 
          subtitle="Manage organizational departments and structure"
        >
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="btn-primary-gradient">
                <Plus className="h-4 w-4 mr-2" />
                Add Department
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingDepartment ? 'Edit Department' : 'Add New Department'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Department Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter department name"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter department description"
                  />
                </div>
                <div>
                  <Label htmlFor="manager">Department Manager</Label>
                  <Select value={formData.managerId} onValueChange={(value) => setFormData({ ...formData, managerId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a manager" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((emp) => (
                        <SelectItem key={emp.id} value={emp.id}>
                          {emp.name} ({emp.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => {
                    setIsAddDialogOpen(false);
                    setEditingDepartment(null);
                    setFormData({ name: '', description: '', managerId: '' });
                  }}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingDepartment ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </PageHeader>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Total Departments" 
            value={departments.length.toString()} 
            subtitle="Active departments" 
            icon={Building2} 
            variant="primary" 
          />
          <StatCard 
            title="Active Departments" 
            value={activeDepartments.toString()} 
            subtitle="Currently active" 
            icon={Building2} 
            variant="success" 
          />
          <StatCard 
            title="Total Employees" 
            value={totalEmployees.toString()} 
            subtitle="Across all departments" 
            icon={Users} 
            variant="info" 
          />
          <StatCard 
            title="Avg. Team Size" 
            value={Math.round(totalEmployees / departments.length).toString()} 
            subtitle="Employees per department" 
            icon={Users} 
            variant="warning" 
          />
        </div>

        {/* Departments Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Department Management
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Search */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search departments..." 
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </Button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Department</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Manager</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Employees</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Created</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDepartments.map((dept) => (
                    <tr key={dept.id} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium">{dept.name}</p>
                          <p className="text-sm text-muted-foreground">{dept.description}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary/10 text-primary text-xs">
                              {dept.managerName.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm">{dept.managerName}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="secondary">{dept.employeeCount}</Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={dept.isActive ? 'default' : 'destructive'}>
                          {dept.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {new Date(dept.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(dept)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(dept.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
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

export default DepartmentsPage;