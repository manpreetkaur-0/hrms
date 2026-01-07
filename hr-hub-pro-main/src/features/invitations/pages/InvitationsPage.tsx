import React, { useState, useEffect } from 'react';
import { PageHeader, StatCard } from '@/shared/components';
import { Send, Users, Plus, Search, Filter, Mail, Clock, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { RoleGuard } from '@/app/guards';
import { UserRole } from '@/shared/constants/roles';
import { useToast } from '@/hooks/use-toast';
import { api } from '@/shared/api/axios';
import { API_ENDPOINTS } from '@/shared/api/endpoints';

interface Invitation {
  id: string;
  email: string;
  role: UserRole;
  departmentId: string;
  departmentName: string;
  designationId: string;
  designationTitle: string;
  status: 'Pending' | 'Accepted' | 'Expired' | 'Cancelled';
  invitedBy: string;
  invitedAt: string;
  expiresAt: string;
  acceptedAt?: string;
  message?: string;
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

export const InvitationsPage: React.FC = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    email: '',
    role: UserRole.EMPLOYEE,
    departmentId: '',
    designationId: '',
    message: '',
  });

  const roles = [
    { value: UserRole.EMPLOYEE, label: 'Employee' },
    { value: UserRole.MANAGER, label: 'Manager' },
    { value: UserRole.ADMIN, label: 'Admin' },
  ];

  const statuses: Invitation['status'][] = ['Pending', 'Accepted', 'Expired', 'Cancelled'];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load invitations
      const invitationsResponse = await api.get(API_ENDPOINTS.INVITATIONS.LIST);
      if (invitationsResponse.data) {
        setInvitations(invitationsResponse.data);
      }

      // Load departments
      const departmentsResponse = await api.get(API_ENDPOINTS.DEPARTMENTS.LIST);
      if (departmentsResponse.data) {
        setDepartments(departmentsResponse.data);
      }

      // Load designations
      const designationsResponse = await api.get(API_ENDPOINTS.DESIGNATIONS.LIST);
      if (designationsResponse.data) {
        setDesignations(designationsResponse.data);
      }

    } catch (error) {
      console.error('Failed to load data:', error);
      toast({
        title: "Error",
        description: "Failed to load invitations. Using sample data.",
        variant: "destructive",
      });
      
      // Fallback sample data
      setInvitations([
        {
          id: '1',
          email: 'john.new@company.com',
          role: UserRole.EMPLOYEE,
          departmentId: '1',
          departmentName: 'Engineering',
          designationId: '1',
          designationTitle: 'Software Engineer',
          status: 'Pending',
          invitedBy: 'Admin User',
          invitedAt: '2025-01-05T10:00:00Z',
          expiresAt: '2025-01-12T10:00:00Z',
          message: 'Welcome to our engineering team!',
        },
        {
          id: '2',
          email: 'sarah.designer@company.com',
          role: UserRole.EMPLOYEE,
          departmentId: '2',
          departmentName: 'Design',
          designationId: '2',
          designationTitle: 'UI/UX Designer',
          status: 'Accepted',
          invitedBy: 'Admin User',
          invitedAt: '2025-01-03T14:30:00Z',
          expiresAt: '2025-01-10T14:30:00Z',
          acceptedAt: '2025-01-04T09:15:00Z',
          message: 'Excited to have you join our design team!',
        },
        {
          id: '3',
          email: 'mike.manager@company.com',
          role: UserRole.MANAGER,
          departmentId: '3',
          departmentName: 'Sales',
          designationId: '3',
          designationTitle: 'Sales Manager',
          status: 'Pending',
          invitedBy: 'Admin User',
          invitedAt: '2025-01-04T16:45:00Z',
          expiresAt: '2025-01-11T16:45:00Z',
          message: 'Looking forward to having you lead our sales team.',
        },
        {
          id: '4',
          email: 'expired.user@company.com',
          role: UserRole.EMPLOYEE,
          departmentId: '1',
          departmentName: 'Engineering',
          designationId: '1',
          designationTitle: 'Software Engineer',
          status: 'Expired',
          invitedBy: 'Admin User',
          invitedAt: '2024-12-20T12:00:00Z',
          expiresAt: '2024-12-27T12:00:00Z',
        },
      ]);
      
      setDepartments([
        { id: '1', name: 'Engineering' },
        { id: '2', name: 'Design' },
        { id: '3', name: 'Sales' },
        { id: '4', name: 'Marketing' },
        { id: '5', name: 'HR' },
      ]);
      
      setDesignations([
        { id: '1', title: 'Software Engineer', departmentId: '1' },
        { id: '2', title: 'UI/UX Designer', departmentId: '2' },
        { id: '3', title: 'Sales Manager', departmentId: '3' },
        { id: '4', title: 'Marketing Specialist', departmentId: '4' },
        { id: '5', title: 'HR Coordinator', departmentId: '5' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSendInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await api.post(API_ENDPOINTS.INVITATIONS.SEND, formData);
      toast({
        title: "Success",
        description: "Invitation sent successfully.",
      });
      
      setIsInviteDialogOpen(false);
      setFormData({ email: '', role: UserRole.EMPLOYEE, departmentId: '', designationId: '', message: '' });
      loadData();
      
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send invitation.",
        variant: "destructive",
      });
    }
  };

  const handleResendInvitation = async (invitationId: string) => {
    try {
      await api.post(`${API_ENDPOINTS.INVITATIONS.SEND}/${invitationId}/resend`);
      toast({
        title: "Success",
        description: "Invitation resent successfully.",
      });
      loadData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to resend invitation.",
        variant: "destructive",
      });
    }
  };

  const handleCancelInvitation = async (invitationId: string) => {
    if (!confirm('Are you sure you want to cancel this invitation?')) return;
    
    try {
      await api.delete(`${API_ENDPOINTS.INVITATIONS.LIST}/${invitationId}`);
      toast({
        title: "Success",
        description: "Invitation cancelled successfully.",
      });
      loadData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to cancel invitation.",
        variant: "destructive",
      });
    }
  };

  const filteredInvitations = invitations.filter(invitation => {
    const matchesSearch = invitation.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invitation.departmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invitation.designationTitle.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || invitation.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const availableDesignations = designations.filter(d => d.departmentId === formData.departmentId);

  const pendingCount = invitations.filter(inv => inv.status === 'Pending').length;
  const acceptedCount = invitations.filter(inv => inv.status === 'Accepted').length;
  const expiredCount = invitations.filter(inv => inv.status === 'Expired').length;

  if (loading) {
    return (
      <div className="animate-fade-in flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading invitations...</p>
        </div>
      </div>
    );
  }

  return (
    <RoleGuard allowedRoles={[UserRole.ADMIN, UserRole.SUPER_ADMIN]}>
      <div className="animate-fade-in">
        <PageHeader 
          title="Invitations" 
          subtitle="Manage employee invitations and onboarding"
        >
          <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
            <DialogTrigger asChild>
              <Button className="btn-primary-gradient">
                <Send className="h-4 w-4 mr-2" />
                Send Invitation
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Send Employee Invitation</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSendInvitation} className="space-y-4">
                <div>
                  <Label htmlFor="email">Email Address</Label>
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
                  <Label htmlFor="message">Welcome Message (Optional)</Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Add a personal welcome message..."
                    rows={3}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => {
                    setIsInviteDialogOpen(false);
                    setFormData({ email: '', role: UserRole.EMPLOYEE, departmentId: '', designationId: '', message: '' });
                  }}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    Send Invitation
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </PageHeader>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Total Invitations" 
            value={invitations.length.toString()} 
            subtitle="All time" 
            icon={Send} 
            variant="primary" 
          />
          <StatCard 
            title="Pending" 
            value={pendingCount.toString()} 
            subtitle="Awaiting response" 
            icon={Clock} 
            variant="warning" 
          />
          <StatCard 
            title="Accepted" 
            value={acceptedCount.toString()} 
            subtitle="Successfully joined" 
            icon={CheckCircle} 
            variant="success" 
          />
          <StatCard 
            title="Expired" 
            value={expiredCount.toString()} 
            subtitle="Need to resend" 
            icon={XCircle} 
            variant="destructive" 
          />
        </div>

        {/* Invitations Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Invitation Management
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search invitations..." 
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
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

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Email</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Position</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Role</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Invited</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Expires</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvitations.map((invitation) => (
                    <tr key={invitation.id} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium">{invitation.email}</p>
                          <p className="text-sm text-muted-foreground">by {invitation.invitedBy}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <p className="text-sm font-medium">{invitation.designationTitle}</p>
                          <p className="text-sm text-muted-foreground">{invitation.departmentName}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="outline">{invitation.role}</Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={
                          invitation.status === 'Accepted' ? 'default' :
                          invitation.status === 'Pending' ? 'secondary' :
                          invitation.status === 'Expired' ? 'destructive' : 'outline'
                        }>
                          {invitation.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {new Date(invitation.invitedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {new Date(invitation.expiresAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          {invitation.status === 'Pending' && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleResendInvitation(invitation.id)}
                              title="Resend invitation"
                            >
                              <RefreshCw className="h-4 w-4" />
                            </Button>
                          )}
                          {invitation.status === 'Expired' && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleResendInvitation(invitation.id)}
                              title="Resend invitation"
                            >
                              <Send className="h-4 w-4" />
                            </Button>
                          )}
                          {(invitation.status === 'Pending' || invitation.status === 'Expired') && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleCancelInvitation(invitation.id)}
                              title="Cancel invitation"
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          )}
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

export default InvitationsPage;