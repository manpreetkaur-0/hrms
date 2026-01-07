import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { PageHeader, StatCard } from '@/shared/components';
import { CalendarDays, Clock, CheckCircle, XCircle, Plus, Search, Filter, Edit, Trash2, Eye, MoreHorizontal } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserRole } from '@/shared/constants/roles';
import { useToast } from '@/hooks/use-toast';
import { api } from '@/shared/api/axios';
import { API_ENDPOINTS } from '@/shared/api/endpoints';

interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeEmail: string;
  type: 'Annual' | 'Sick' | 'Personal' | 'Maternity' | 'Paternity' | 'Emergency';
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  appliedAt: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
}

interface LeaveBalance {
  type: string;
  used: number;
  total: number;
  pending: number;
}

export const LeavesPage: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false);
  const [editingLeave, setEditingLeave] = useState<LeaveRequest | null>(null);
  
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [leaveBalance, setLeaveBalance] = useState<LeaveBalance[]>([]);
  
  const [formData, setFormData] = useState({
    type: 'Annual' as LeaveRequest['type'],
    startDate: '',
    endDate: '',
    reason: '',
  });

  const leaveTypes: LeaveRequest['type'][] = ['Annual', 'Sick', 'Personal', 'Maternity', 'Paternity', 'Emergency'];
  const statuses: LeaveRequest['status'][] = ['Pending', 'Approved', 'Rejected'];

  const isAdminOrHR = user?.role === UserRole.ADMIN || user?.role === UserRole.HR || user?.role === UserRole.SUPER_ADMIN;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Use sample data for now
      if (isAdminOrHR) {
        // Admin/HR sees all leave requests
        setLeaveRequests([
          {
            id: '1',
            employeeId: '1',
            employeeName: 'John Doe',
            employeeEmail: 'john@company.com',
            type: 'Annual',
            startDate: '2025-01-15',
            endDate: '2025-01-17',
            days: 3,
            reason: 'Family vacation',
            status: 'Pending',
            appliedAt: '2025-01-10T10:00:00Z',
          },
          {
            id: '2',
            employeeId: '2',
            employeeName: 'Jane Smith',
            employeeEmail: 'jane@company.com',
            type: 'Sick',
            startDate: '2025-01-08',
            endDate: '2025-01-09',
            days: 2,
            reason: 'Medical appointment',
            status: 'Approved',
            appliedAt: '2025-01-05T14:30:00Z',
            approvedBy: 'Admin User',
            approvedAt: '2025-01-06T09:15:00Z',
          },
          {
            id: '3',
            employeeId: '3',
            employeeName: 'Mike Wilson',
            employeeEmail: 'mike@company.com',
            type: 'Personal',
            startDate: '2025-01-20',
            endDate: '2025-01-22',
            days: 3,
            reason: 'Personal matters',
            status: 'Rejected',
            appliedAt: '2025-01-12T16:45:00Z',
            approvedBy: 'HR Manager',
            approvedAt: '2025-01-13T11:30:00Z',
            rejectionReason: 'Insufficient leave balance',
          },
        ]);
      } else {
        // Employee sees only their requests
        setLeaveRequests([
          {
            id: '1',
            employeeId: user?.id || '1',
            employeeName: user?.email?.split('@')[0] || 'Current User',
            employeeEmail: user?.email || 'user@company.com',
            type: 'Annual',
            startDate: '2025-01-15',
            endDate: '2025-01-17',
            days: 3,
            reason: 'Family vacation',
            status: 'Pending',
            appliedAt: '2025-01-10T10:00:00Z',
          },
          {
            id: '2',
            employeeId: user?.id || '1',
            employeeName: user?.email?.split('@')[0] || 'Current User',
            employeeEmail: user?.email || 'user@company.com',
            type: 'Sick',
            startDate: '2025-01-03',
            endDate: '2025-01-03',
            days: 1,
            reason: 'Not feeling well',
            status: 'Approved',
            appliedAt: '2025-01-02T14:30:00Z',
            approvedBy: 'Manager',
            approvedAt: '2025-01-02T16:15:00Z',
          },
        ]);
      }

      setLeaveBalance([
        { type: 'Annual Leave', used: 4, total: 21, pending: 3 },
        { type: 'Sick Leave', used: 2, total: 10, pending: 0 },
        { type: 'Personal Leave', used: 1, total: 5, pending: 0 },
        { type: 'Emergency Leave', used: 0, total: 3, pending: 0 },
      ]);

    } catch (error) {
      console.error('Failed to load leave data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateDays = (startDate: string, endDate: string): number => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.startDate || !formData.endDate || !formData.reason.trim()) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      toast({
        title: "Error",
        description: "End date must be after start date.",
        variant: "destructive",
      });
      return;
    }

    try {
      const days = calculateDays(formData.startDate, formData.endDate);
      
      const newLeave: LeaveRequest = {
        id: Date.now().toString(),
        employeeId: user?.id || '1',
        employeeName: user?.email?.split('@')[0] || 'Current User',
        employeeEmail: user?.email || 'user@company.com',
        type: formData.type,
        startDate: formData.startDate,
        endDate: formData.endDate,
        days,
        reason: formData.reason,
        status: 'Pending',
        appliedAt: new Date().toISOString(),
      };

      setLeaveRequests(prev => [newLeave, ...prev]);
      
      toast({
        title: "Success",
        description: "Leave application submitted successfully.",
      });
      
      setIsApplyDialogOpen(false);
      setFormData({ type: 'Annual', startDate: '', endDate: '', reason: '' });
      
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit leave application.",
        variant: "destructive",
      });
    }
  };

  const handleApprove = async (leaveId: string) => {
    try {
      setLeaveRequests(prev => prev.map(leave => 
        leave.id === leaveId 
          ? { 
              ...leave, 
              status: 'Approved', 
              approvedBy: user?.email || 'Admin',
              approvedAt: new Date().toISOString()
            }
          : leave
      ));
      
      toast({
        title: "Success",
        description: "Leave request approved successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to approve leave request.",
        variant: "destructive",
      });
    }
  };

  const handleReject = async (leaveId: string, reason?: string) => {
    try {
      setLeaveRequests(prev => prev.map(leave => 
        leave.id === leaveId 
          ? { 
              ...leave, 
              status: 'Rejected', 
              approvedBy: user?.email || 'Admin',
              approvedAt: new Date().toISOString(),
              rejectionReason: reason || 'No reason provided'
            }
          : leave
      ));
      
      toast({
        title: "Success",
        description: "Leave request rejected.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reject leave request.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (leaveId: string) => {
    if (!confirm('Are you sure you want to delete this leave request?')) return;
    
    try {
      setLeaveRequests(prev => prev.filter(leave => leave.id !== leaveId));
      toast({
        title: "Success",
        description: "Leave request deleted successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete leave request.",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: LeaveRequest['status']) => {
    switch (status) {
      case 'Approved': return 'default';
      case 'Pending': return 'secondary';
      case 'Rejected': return 'destructive';
      default: return 'outline';
    }
  };

  const filteredRequests = leaveRequests.filter(leave => {
    const matchesSearch = leave.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         leave.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         leave.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || leave.status === selectedStatus;
    const matchesType = selectedType === 'all' || leave.type === selectedType;
    return matchesSearch && matchesStatus && matchesType;
  });

  const totalUsed = leaveBalance.reduce((sum, balance) => sum + balance.used, 0);
  const totalAvailable = leaveBalance.reduce((sum, balance) => sum + (balance.total - balance.used), 0);
  const totalPending = leaveRequests.filter(req => req.status === 'Pending').length;
  const totalRejected = leaveRequests.filter(req => req.status === 'Rejected').length;

  if (loading) {
    return (
      <div className="animate-fade-in flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading leaves...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <PageHeader 
        title="Leave Management" 
        subtitle={isAdminOrHR ? "Manage employee leave requests" : "Manage your leave requests"}
      >
        <Dialog open={isApplyDialogOpen} onOpenChange={setIsApplyDialogOpen}>
          <DialogTrigger asChild>
            <Button className="btn-primary-gradient">
              <Plus className="h-4 w-4 mr-2" />
              Apply Leave
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Apply for Leave</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="type">Leave Type</Label>
                <Select value={formData.type} onValueChange={(value: LeaveRequest['type']) => setFormData({ ...formData, type: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select leave type" />
                  </SelectTrigger>
                  <SelectContent>
                    {leaveTypes.map((type) => (
                      <SelectItem key={type} value={type}>{type} Leave</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              <div>
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  min={formData.startDate || new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              {formData.startDate && formData.endDate && (
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium">Duration: {calculateDays(formData.startDate, formData.endDate)} day(s)</p>
                </div>
              )}
              <div>
                <Label htmlFor="reason">Reason</Label>
                <Textarea
                  id="reason"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="Please provide a reason for your leave..."
                  rows={3}
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => {
                  setIsApplyDialogOpen(false);
                  setFormData({ type: 'Annual', startDate: '', endDate: '', reason: '' });
                }}>
                  Cancel
                </Button>
                <Button type="submit">
                  Submit Application
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard title="Available" value={totalAvailable.toString()} subtitle="Days remaining" icon={CalendarDays} variant="success" />
        <StatCard title="Used" value={totalUsed.toString()} subtitle="This year" icon={Clock} variant="info" />
        <StatCard title="Pending" value={totalPending.toString()} subtitle="Requests" icon={CheckCircle} variant="warning" />
        <StatCard title="Rejected" value={totalRejected.toString()} subtitle="This year" icon={XCircle} variant="destructive" />
      </div>

      <Tabs defaultValue="requests" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="requests">Leave Requests</TabsTrigger>
          <TabsTrigger value="balance">Leave Balance</TabsTrigger>
        </TabsList>

        <TabsContent value="requests" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Leave Requests ({filteredRequests.length})</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Search and Filters */}
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search requests..." 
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
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {leaveTypes.map((type) => (
                      <SelectItem key={type} value={type}>{type} Leave</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Requests Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      {isAdminOrHR && <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Employee</th>}
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Type</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Duration</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Days</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Applied</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRequests.map((leave) => (
                      <tr key={leave.id} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
                        {isAdminOrHR && (
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                  {leave.employeeName.split(' ').map(n => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-sm">{leave.employeeName}</p>
                                <p className="text-xs text-muted-foreground">{leave.employeeEmail}</p>
                              </div>
                            </div>
                          </td>
                        )}
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium text-sm">{leave.type} Leave</p>
                            <p className="text-xs text-muted-foreground truncate max-w-32">{leave.reason}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm">
                          {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant="outline">{leave.days}</Badge>
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant={getStatusColor(leave.status)}>{leave.status}</Badge>
                        </td>
                        <td className="py-3 px-4 text-sm">
                          {new Date(leave.appliedAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => console.log('View details:', leave.id)}>
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              {isAdminOrHR && leave.status === 'Pending' && (
                                <>
                                  <DropdownMenuItem onClick={() => handleApprove(leave.id)}>
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    Approve
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleReject(leave.id)}>
                                    <XCircle className="h-4 w-4 mr-2" />
                                    Reject
                                  </DropdownMenuItem>
                                </>
                              )}
                              {(!isAdminOrHR && leave.status === 'Pending') && (
                                <DropdownMenuItem onClick={() => handleDelete(leave.id)} className="text-destructive">
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              )}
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
        </TabsContent>

        <TabsContent value="balance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {leaveBalance.map((balance) => (
              <Card key={balance.type}>
                <CardHeader>
                  <CardTitle className="text-lg">{balance.type}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span>Used: {balance.used}</span>
                    <span>Available: {balance.total - balance.used}</span>
                    <span>Total: {balance.total}</span>
                  </div>
                  <Progress value={(balance.used / balance.total) * 100} className="h-3" />
                  {balance.pending > 0 && (
                    <p className="text-sm text-warning">
                      {balance.pending} day(s) pending approval
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default LeavesPage;
