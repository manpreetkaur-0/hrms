import React, { useState, useEffect } from 'react';
import { PageHeader, StatCard } from '@/shared/components';
import { UserCog, Users, Plus, Search, Filter, Edit, Trash2, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RoleGuard } from '@/app/guards';
import { UserRole } from '@/shared/constants/roles';
import { useToast } from '@/hooks/use-toast';
import { api } from '@/shared/api/axios';
import { API_ENDPOINTS } from '@/shared/api/endpoints';

interface Designation {
  id: string;
  title: string;
  description: string;
  departmentId: string;
  departmentName: string;
  level: 'Junior' | 'Mid' | 'Senior' | 'Lead' | 'Manager' | 'Director';
  employeeCount: number;
  minSalary: number;
  maxSalary: number;
  isActive: boolean;
  createdAt: string;
}

interface Department {
  id: string;
  name: string;
}

export const DesignationsPage: React.FC = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingDesignation, setEditingDesignation] = useState<Designation | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    departmentId: '',
    level: 'Mid' as Designation['level'],
    minSalary: 0,
    maxSalary: 0,
  });

  const levels: Designation['level'][] = ['Junior', 'Mid', 'Senior', 'Lead', 'Manager', 'Director'];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load designations
      const designationsResponse = await api.get(API_ENDPOINTS.DESIGNATIONS.LIST);
      if (designationsResponse.data) {
        setDesignations(designationsResponse.data);
      }

      // Load departments
      const departmentsResponse = await api.get(API_ENDPOINTS.DEPARTMENTS.LIST);
      if (departmentsResponse.data) {
        setDepartments(departmentsResponse.data);
      }

    } catch (error) {
      console.error('Failed to load data:', error);
      toast({
        title: "Error",
        description: "Failed to load designations. Using sample data.",
        variant: "destructive",
      });
      
      // Fallback sample data
      setDesignations([
        {
          id: '1',
          title: 'Senior Software Engineer',
          description: 'Experienced software developer with leadership responsibilities',
          departmentId: '1',
          departmentName: 'Engineering',
          level: 'Senior',
          employeeCount: 12,
          minSalary: 80000,
          maxSalary: 120000,
          isActive: true,
          createdAt: '2024-01-15T00:00:00Z',
        },
        {
          id: '2',
          title: 'Product Manager',
          description: 'Responsible for product strategy and roadmap',
          departmentId: '2',
          departmentName: 'Product',
          level: 'Manager',
          employeeCount: 5,
          minSalary: 90000,
          maxSalary: 140000,
          isActive: true,
          createdAt: '2024-02-01T00:00:00Z',
        },
        {
          id: '3',
          title: 'UI/UX Designer',
          description: 'Design user interfaces and experiences',
          departmentId: '3',
          departmentName: 'Design',
          level: 'Mid',
          employeeCount: 8,
          minSalary: 60000,
          maxSalary: 90000,
          isActive: true,
          createdAt: '2024-02-15T00:00:00Z',
        },
        {
          id: '4',
          title: 'Sales Representative',
          description: 'Drive sales and customer acquisition',
          departmentId: '4',
          departmentName: 'Sales',
          level: 'Junior',
          employeeCount: 15,
          minSalary: 40000,
          maxSalary: 70000,
          isActive: true,
          createdAt: '2024-03-01T00:00:00Z',
        },
        {
          id: '5',
          title: 'Engineering Director',
          description: 'Lead engineering teams and technical strategy',
          departmentId: '1',
          departmentName: 'Engineering',
          level: 'Director',
          employeeCount: 2,
          minSalary: 150000,
          maxSalary: 200000,
          isActive: true,
          createdAt: '2024-01-10T00:00:00Z',
        },
      ]);
      
      setDepartments([
        { id: '1', name: 'Engineering' },
        { id: '2', name: 'Product' },
        { id: '3', name: 'Design' },
        { id: '4', name: 'Sales' },
        { id: '5', name: 'Marketing' },
        { id: '6', name: 'HR' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingDesignation) {
        // Update designation
        await api.put(API_ENDPOINTS.DESIGNATIONS.UPDATE(editingDesignation.id), formData);
        toast({
          title: "Success",
          description: "Designation updated successfully.",
        });
      } else {
        // Create designation
        await api.post(API_ENDPOINTS.DESIGNATIONS.CREATE, formData);
        toast({
          title: "Success",
          description: "Designation created successfully.",
        });
      }
      
      setIsAddDialogOpen(false);
      setEditingDesignation(null);
      setFormData({ title: '', description: '', departmentId: '', level: 'Mid', minSalary: 0, maxSalary: 0 });
      loadData();
      
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save designation.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (designation: Designation) => {
    setEditingDesignation(designation);
    setFormData({
      title: designation.title,
      description: designation.description,
      departmentId: designation.departmentId,
      level: designation.level,
      minSalary: designation.minSalary,
      maxSalary: designation.maxSalary,
    });
    setIsAddDialogOpen(true);
  };

  const handleDelete = async (designationId: string) => {
    if (!confirm('Are you sure you want to delete this designation?')) return;
    
    try {
      await api.delete(API_ENDPOINTS.DESIGNATIONS.DELETE(designationId));
      toast({
        title: "Success",
        description: "Designation deleted successfully.",
      });
      loadData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete designation.",
        variant: "destructive",
      });
    }
  };

  const filteredDesignations = designations.filter(designation => {
    const matchesSearch = designation.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         designation.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         designation.departmentName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLevel = selectedLevel === 'all' || designation.level === selectedLevel;
    return matchesSearch && matchesLevel;
  });

  const totalEmployees = designations.reduce((sum, designation) => sum + designation.employeeCount, 0);
  const activeDesignations = designations.filter(designation => designation.isActive).length;
  const avgSalary = designations.reduce((sum, designation) => sum + (designation.minSalary + designation.maxSalary) / 2, 0) / designations.length;

  if (loading) {
    return (
      <div className="animate-fade-in flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading designations...</p>
        </div>
      </div>
    );
  }

  return (
    <RoleGuard allowedRoles={[UserRole.ADMIN, UserRole.SUPER_ADMIN]}>
      <div className="animate-fade-in">
        <PageHeader 
          title="Designations" 
          subtitle="Manage job roles and position hierarchy"
        >
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="btn-primary-gradient">
                <Plus className="h-4 w-4 mr-2" />
                Add Designation
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {editingDesignation ? 'Edit Designation' : 'Add New Designation'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Job Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Enter job title"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter job description"
                  />
                </div>
                <div>
                  <Label htmlFor="department">Department</Label>
                  <Select value={formData.departmentId} onValueChange={(value) => setFormData({ ...formData, departmentId: value })}>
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
                  <Label htmlFor="level">Level</Label>
                  <Select value={formData.level} onValueChange={(value: Designation['level']) => setFormData({ ...formData, level: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      {levels.map((level) => (
                        <SelectItem key={level} value={level}>
                          {level}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="minSalary">Min Salary</Label>
                    <Input
                      id="minSalary"
                      type="number"
                      value={formData.minSalary}
                      onChange={(e) => setFormData({ ...formData, minSalary: parseInt(e.target.value) || 0 })}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="maxSalary">Max Salary</Label>
                    <Input
                      id="maxSalary"
                      type="number"
                      value={formData.maxSalary}
                      onChange={(e) => setFormData({ ...formData, maxSalary: parseInt(e.target.value) || 0 })}
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => {
                    setIsAddDialogOpen(false);
                    setEditingDesignation(null);
                    setFormData({ title: '', description: '', departmentId: '', level: 'Mid', minSalary: 0, maxSalary: 0 });
                  }}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingDesignation ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </PageHeader>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Total Designations" 
            value={designations.length.toString()} 
            subtitle="Active positions" 
            icon={UserCog} 
            variant="primary" 
          />
          <StatCard 
            title="Active Positions" 
            value={activeDesignations.toString()} 
            subtitle="Currently active" 
            icon={UserCog} 
            variant="success" 
          />
          <StatCard 
            title="Total Employees" 
            value={totalEmployees.toString()} 
            subtitle="Across all positions" 
            icon={Users} 
            variant="info" 
          />
          <StatCard 
            title="Avg. Salary Range" 
            value={`$${Math.round(avgSalary / 1000)}K`} 
            subtitle="Average mid-point" 
            icon={TrendingUp} 
            variant="warning" 
          />
        </div>

        {/* Designations Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <UserCog className="h-5 w-5" />
                Designation Management
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search designations..." 
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  {levels.map((level) => (
                    <SelectItem key={level} value={level}>{level}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Position</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Department</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Level</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Employees</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Salary Range</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDesignations.map((designation) => (
                    <tr key={designation.id} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium">{designation.title}</p>
                          <p className="text-sm text-muted-foreground">{designation.description}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm">{designation.departmentName}</td>
                      <td className="py-3 px-4">
                        <Badge variant={
                          designation.level === 'Director' ? 'default' :
                          designation.level === 'Manager' ? 'secondary' :
                          designation.level === 'Lead' ? 'outline' : 'secondary'
                        }>
                          {designation.level}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="secondary">{designation.employeeCount}</Badge>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        ${(designation.minSalary / 1000).toFixed(0)}K - ${(designation.maxSalary / 1000).toFixed(0)}K
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={designation.isActive ? 'default' : 'destructive'}>
                          {designation.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(designation)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(designation.id)}>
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

export default DesignationsPage;