import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Mail, 
  Send, 
  Clock, 
  CheckCircle, 
  XCircle, 
  RefreshCw,
  AlertTriangle,
  Copy,
  ExternalLink,
  Trash2,
  UserPlus,
  Shield
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmployeeInvitation {
  id: string;
  email: string;
  employeeName: string;
  department: string;
  designation: string;
  invitedBy: string;
  invitedAt: Date;
  expiresAt: Date;
  status: 'PENDING' | 'ACCEPTED' | 'EXPIRED' | 'REVOKED';
  token: string;
  acceptedAt?: Date;
  revokedAt?: Date;
  revokedBy?: string;
  remindersSent: number;
  lastReminderAt?: Date;
}

interface InvitationFormData {
  email: string;
  employeeName: string;
  department: string;
  designation: string;
  role: 'EMPLOYEE' | 'MANAGER' | 'HR';
  expiryDays: number;
}

interface EmployeeInvitationSystemProps {
  invitations: EmployeeInvitation[];
  departments: Array<{ id: string; name: string }>;
  designations: Array<{ id: string; title: string }>;
  onSendInvitation: (data: InvitationFormData) => Promise<void>;
  onResendInvitation: (invitationId: string) => Promise<void>;
  onRevokeInvitation: (invitationId: string) => Promise<void>;
  onCopyInvitationLink: (token: string) => void;
  baseUrl?: string;
}

const getStatusColor = (status: EmployeeInvitation['status']) => {
  switch (status) {
    case 'PENDING':
      return 'warning';
    case 'ACCEPTED':
      return 'success';
    case 'EXPIRED':
      return 'secondary';
    case 'REVOKED':
      return 'destructive';
    default:
      return 'secondary';
  }
};

const getStatusIcon = (status: EmployeeInvitation['status']) => {
  switch (status) {
    case 'PENDING':
      return Clock;
    case 'ACCEPTED':
      return CheckCircle;
    case 'EXPIRED':
      return AlertTriangle;
    case 'REVOKED':
      return XCircle;
    default:
      return Clock;
  }
};

const isInvitationExpired = (invitation: EmployeeInvitation): boolean => {
  return new Date() > invitation.expiresAt && invitation.status === 'PENDING';
};

const getTimeUntilExpiry = (expiresAt: Date): string => {
  const now = new Date();
  const diffInHours = Math.floor((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60));
  
  if (diffInHours < 0) return 'Expired';
  if (diffInHours < 24) return `${diffInHours}h remaining`;
  
  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays}d remaining`;
};

export const EmployeeInvitationSystem: React.FC<EmployeeInvitationSystemProps> = ({
  invitations,
  departments,
  designations,
  onSendInvitation,
  onResendInvitation,
  onRevokeInvitation,
  onCopyInvitationLink,
  baseUrl = window.location.origin,
}) => {
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [processingInvitations, setProcessingInvitations] = useState<Set<string>>(new Set());
  const [formData, setFormData] = useState<InvitationFormData>({
    email: '',
    employeeName: '',
    department: '',
    designation: '',
    role: 'EMPLOYEE',
    expiryDays: 7,
  });
  const [formErrors, setFormErrors] = useState<Partial<InvitationFormData>>({});

  // Auto-update expired invitations
  useEffect(() => {
    const interval = setInterval(() => {
      // Force re-render to update expiry status
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, []);

  const validateForm = (): boolean => {
    const errors: Partial<InvitationFormData> = {};
    
    if (!formData.email) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Invalid email format';
    } else if (invitations.some(inv => inv.email === formData.email && inv.status === 'PENDING')) {
      errors.email = 'Invitation already pending for this email';
    }
    
    if (!formData.employeeName.trim()) {
      errors.employeeName = 'Employee name is required';
    }
    
    if (!formData.department) {
      errors.department = 'Department is required';
    }
    
    if (!formData.designation) {
      errors.designation = 'Designation is required';
    }
    
    if (formData.expiryDays < 1 || formData.expiryDays > 30) {
      errors.expiryDays = 'Expiry days must be between 1 and 30';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    try {
      await onSendInvitation(formData);
      setFormData({
        email: '',
        employeeName: '',
        department: '',
        designation: '',
        role: 'EMPLOYEE',
        expiryDays: 7,
      });
      setShowInviteForm(false);
    } catch (error) {
      console.error('Failed to send invitation:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInvitationAction = async (invitationId: string, action: 'resend' | 'revoke') => {
    setProcessingInvitations(prev => new Set(prev).add(invitationId));
    
    try {
      if (action === 'resend') {
        await onResendInvitation(invitationId);
      } else {
        await onRevokeInvitation(invitationId);
      }
    } catch (error) {
      console.error(`Failed to ${action} invitation:`, error);
    } finally {
      setProcessingInvitations(prev => {
        const newSet = new Set(prev);
        newSet.delete(invitationId);
        return newSet;
      });
    }
  };

  const generateInvitationLink = (token: string): string => {
    return `${baseUrl}/invite/accept?token=${token}`;
  };

  const pendingInvitations = invitations.filter(inv => inv.status === 'PENDING');
  const expiredInvitations = invitations.filter(inv => isInvitationExpired(inv));

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Employee Invitations</h2>
          <p className="text-muted-foreground">Manage employee onboarding invitations</p>
        </div>
        <Button onClick={() => setShowInviteForm(true)} className="btn-primary-gradient">
          <UserPlus className="h-4 w-4 mr-2" />
          Send Invitation
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-warning">{pendingInvitations.length}</p>
            <p className="text-sm text-muted-foreground">Pending</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-success">
              {invitations.filter(inv => inv.status === 'ACCEPTED').length}
            </p>
            <p className="text-sm text-muted-foreground">Accepted</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-destructive">{expiredInvitations.length}</p>
            <p className="text-sm text-muted-foreground">Expired</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-muted-foreground">
              {invitations.filter(inv => inv.status === 'REVOKED').length}
            </p>
            <p className="text-sm text-muted-foreground">Revoked</p>
          </CardContent>
        </Card>
      </div>

      {/* Expired Invitations Alert */}
      {expiredInvitations.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {expiredInvitations.length} invitation{expiredInvitations.length > 1 ? 's have' : ' has'} expired. 
            Consider resending or revoking them.
          </AlertDescription>
        </Alert>
      )}

      {/* Invitation Form Modal */}
      {showInviteForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Send Employee Invitation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitInvitation} className="space-y-4">
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="employee@company.com"
                    className={formErrors.email ? 'border-destructive' : ''}
                  />
                  {formErrors.email && (
                    <p className="text-sm text-destructive mt-1">{formErrors.email}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="employeeName">Employee Name</Label>
                  <Input
                    id="employeeName"
                    value={formData.employeeName}
                    onChange={(e) => setFormData(prev => ({ ...prev, employeeName: e.target.value }))}
                    placeholder="John Doe"
                    className={formErrors.employeeName ? 'border-destructive' : ''}
                  />
                  {formErrors.employeeName && (
                    <p className="text-sm text-destructive mt-1">{formErrors.employeeName}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="department">Department</Label>
                  <select
                    id="department"
                    value={formData.department}
                    onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                    className={cn(
                      "w-full px-3 py-2 border rounded-md",
                      formErrors.department ? 'border-destructive' : 'border-input'
                    )}
                  >
                    <option value="">Select Department</option>
                    {departments.map(dept => (
                      <option key={dept.id} value={dept.name}>{dept.name}</option>
                    ))}
                  </select>
                  {formErrors.department && (
                    <p className="text-sm text-destructive mt-1">{formErrors.department}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="designation">Designation</Label>
                  <select
                    id="designation"
                    value={formData.designation}
                    onChange={(e) => setFormData(prev => ({ ...prev, designation: e.target.value }))}
                    className={cn(
                      "w-full px-3 py-2 border rounded-md",
                      formErrors.designation ? 'border-destructive' : 'border-input'
                    )}
                  >
                    <option value="">Select Designation</option>
                    {designations.map(desig => (
                      <option key={desig.id} value={desig.title}>{desig.title}</option>
                    ))}
                  </select>
                  {formErrors.designation && (
                    <p className="text-sm text-destructive mt-1">{formErrors.designation}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="role">Role</Label>
                  <select
                    id="role"
                    value={formData.role}
                    onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value as any }))}
                    className="w-full px-3 py-2 border border-input rounded-md"
                  >
                    <option value="EMPLOYEE">Employee</option>
                    <option value="MANAGER">Manager</option>
                    <option value="HR">HR</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="expiryDays">Expiry (Days)</Label>
                  <Input
                    id="expiryDays"
                    type="number"
                    min="1"
                    max="30"
                    value={formData.expiryDays}
                    onChange={(e) => setFormData(prev => ({ ...prev, expiryDays: parseInt(e.target.value) || 7 }))}
                    className={formErrors.expiryDays ? 'border-destructive' : ''}
                  />
                  {formErrors.expiryDays && (
                    <p className="text-sm text-destructive mt-1">{formErrors.expiryDays}</p>
                  )}
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="submit" disabled={isSubmitting} className="flex-1">
                    <Send className="h-4 w-4 mr-2" />
                    {isSubmitting ? 'Sending...' : 'Send Invitation'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowInviteForm(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Invitations List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            All Invitations
            <Badge variant="secondary">{invitations.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {invitations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Mail className="h-12 w-12 mx-auto mb-4" />
              <p className="text-lg font-medium">No invitations sent</p>
              <p className="text-sm">Send your first employee invitation to get started</p>
            </div>
          ) : (
            <div className="space-y-4">
              {invitations.map((invitation) => {
                const StatusIcon = getStatusIcon(invitation.status);
                const isExpired = isInvitationExpired(invitation);
                const isProcessing = processingInvitations.has(invitation.id);
                const actualStatus = isExpired ? 'EXPIRED' : invitation.status;
                
                return (
                  <div
                    key={invitation.id}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-lg border",
                      actualStatus === 'EXPIRED' && "border-destructive/30 bg-destructive/5",
                      actualStatus === 'PENDING' && "border-warning/30 bg-warning/5",
                      actualStatus === 'ACCEPTED' && "border-success/30 bg-success/5",
                      actualStatus === 'REVOKED' && "border-muted bg-muted/50"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback>
                          {invitation.employeeName.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{invitation.employeeName}</p>
                          <Badge variant={getStatusColor(actualStatus as any)} className="flex items-center gap-1">
                            <StatusIcon className="h-3 w-3" />
                            {actualStatus}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{invitation.email}</p>
                        <p className="text-xs text-muted-foreground">
                          {invitation.department} • {invitation.designation}
                        </p>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-xs text-muted-foreground">
                            Sent {invitation.invitedAt.toLocaleDateString()}
                          </span>
                          {invitation.status === 'PENDING' && (
                            <span className="text-xs text-muted-foreground">
                              {getTimeUntilExpiry(invitation.expiresAt)}
                            </span>
                          )}
                          {invitation.remindersSent > 0 && (
                            <span className="text-xs text-muted-foreground">
                              {invitation.remindersSent} reminder{invitation.remindersSent > 1 ? 's' : ''} sent
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {(invitation.status === 'PENDING' || isExpired) && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onCopyInvitationLink(invitation.token)}
                            title="Copy invitation link"
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleInvitationAction(invitation.id, 'resend')}
                            disabled={isProcessing}
                            title="Resend invitation"
                          >
                            <RefreshCw className={cn("h-4 w-4", isProcessing && "animate-spin")} />
                          </Button>
                        </>
                      )}
                      
                      {invitation.status === 'PENDING' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleInvitationAction(invitation.id, 'revoke')}
                          disabled={isProcessing}
                          title="Revoke invitation"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(generateInvitationLink(invitation.token), '_blank')}
                        title="Open invitation link"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default EmployeeInvitationSystem;