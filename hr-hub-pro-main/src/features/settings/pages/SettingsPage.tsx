import React, { useState, useEffect } from 'react';
import { PageHeader } from '@/shared/components';
import { Settings, Building2, Users, Clock, Calendar, Wallet, Shield, Bell, Palette, Globe } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { RoleGuard } from '@/app/guards';
import { UserRole } from '@/shared/constants/roles';
import { useToast } from '@/hooks/use-toast';

interface OrganizationSettings {
  name: string;
  email: string;
  phone: string;
  address: string;
  website: string;
  timezone: string;
  currency: string;
  dateFormat: string;
  workingDays: string[];
  workingHours: {
    start: string;
    end: string;
  };
}

interface AttendanceSettings {
  allowLateCheckIn: boolean;
  lateCheckInGracePeriod: number;
  requireCheckOut: boolean;
  autoCheckOut: boolean;
  autoCheckOutTime: string;
  trackBreaks: boolean;
  maxBreakDuration: number;
}

interface LeaveSettings {
  annualLeaveEntitlement: number;
  sickLeaveEntitlement: number;
  personalLeaveEntitlement: number;
  carryForwardLimit: number;
  requireApproval: boolean;
  advanceBookingDays: number;
  blockoutDates: string[];
}

interface PayrollSettings {
  payFrequency: 'weekly' | 'biweekly' | 'monthly';
  payDay: number;
  overtimeRate: number;
  taxSettings: {
    enableTax: boolean;
    taxRate: number;
  };
  benefits: {
    healthInsurance: boolean;
    retirement: boolean;
    paidTimeOff: boolean;
  };
}

interface NotificationSettings {
  emailNotifications: boolean;
  smsNotifications: boolean;
  pushNotifications: boolean;
  leaveRequests: boolean;
  attendanceAlerts: boolean;
  payrollReminders: boolean;
  systemUpdates: boolean;
}

export const SettingsPage: React.FC = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  const [orgSettings, setOrgSettings] = useState<OrganizationSettings>({
    name: 'HRMS Pro Company',
    email: 'admin@hrms-pro.com',
    phone: '+1 (555) 123-4567',
    address: '123 Business St, City, State 12345',
    website: 'https://hrms-pro.com',
    timezone: 'America/New_York',
    currency: 'USD',
    dateFormat: 'MM/DD/YYYY',
    workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    workingHours: {
      start: '09:00',
      end: '17:00',
    },
  });

  const [attendanceSettings, setAttendanceSettings] = useState<AttendanceSettings>({
    allowLateCheckIn: true,
    lateCheckInGracePeriod: 15,
    requireCheckOut: true,
    autoCheckOut: false,
    autoCheckOutTime: '18:00',
    trackBreaks: true,
    maxBreakDuration: 60,
  });

  const [leaveSettings, setLeaveSettings] = useState<LeaveSettings>({
    annualLeaveEntitlement: 25,
    sickLeaveEntitlement: 10,
    personalLeaveEntitlement: 5,
    carryForwardLimit: 5,
    requireApproval: true,
    advanceBookingDays: 7,
    blockoutDates: [],
  });

  const [payrollSettings, setPayrollSettings] = useState<PayrollSettings>({
    payFrequency: 'monthly',
    payDay: 1,
    overtimeRate: 1.5,
    taxSettings: {
      enableTax: true,
      taxRate: 20,
    },
    benefits: {
      healthInsurance: true,
      retirement: true,
      paidTimeOff: true,
    },
  });

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    leaveRequests: true,
    attendanceAlerts: true,
    payrollReminders: true,
    systemUpdates: true,
  });

  const timezones = [
    'America/New_York',
    'America/Chicago',
    'America/Denver',
    'America/Los_Angeles',
    'Europe/London',
    'Europe/Paris',
    'Asia/Tokyo',
    'Asia/Shanghai',
    'Australia/Sydney',
  ];

  const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'INR'];
  const dateFormats = ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'];
  const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const handleSaveSettings = async (section: string) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Success",
        description: `${section} settings saved successfully.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to save ${section} settings.`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <RoleGuard allowedRoles={[UserRole.ADMIN, UserRole.SUPER_ADMIN]}>
      <div className="animate-fade-in">
        <PageHeader 
          title="Settings" 
          subtitle="Configure system preferences and policies"
        />

        <Tabs defaultValue="organization" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="organization">Organization</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="leaves">Leaves</TabsTrigger>
            <TabsTrigger value="payroll">Payroll</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
          </TabsList>

          {/* Organization Settings */}
          <TabsContent value="organization">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Organization Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="orgName">Organization Name</Label>
                    <Input
                      id="orgName"
                      value={orgSettings.name}
                      onChange={(e) => setOrgSettings({ ...orgSettings, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="orgEmail">Email</Label>
                    <Input
                      id="orgEmail"
                      type="email"
                      value={orgSettings.email}
                      onChange={(e) => setOrgSettings({ ...orgSettings, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="orgPhone">Phone</Label>
                    <Input
                      id="orgPhone"
                      value={orgSettings.phone}
                      onChange={(e) => setOrgSettings({ ...orgSettings, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="orgWebsite">Website</Label>
                    <Input
                      id="orgWebsite"
                      value={orgSettings.website}
                      onChange={(e) => setOrgSettings({ ...orgSettings, website: e.target.value })}
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="orgAddress">Address</Label>
                  <Input
                    id="orgAddress"
                    value={orgSettings.address}
                    onChange={(e) => setOrgSettings({ ...orgSettings, address: e.target.value })}
                  />
                </div>

                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="timezone">Timezone</Label>
                    <Select value={orgSettings.timezone} onValueChange={(value) => setOrgSettings({ ...orgSettings, timezone: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {timezones.map((tz) => (
                          <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="currency">Currency</Label>
                    <Select value={orgSettings.currency} onValueChange={(value) => setOrgSettings({ ...orgSettings, currency: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {currencies.map((currency) => (
                          <SelectItem key={currency} value={currency}>{currency}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="dateFormat">Date Format</Label>
                    <Select value={orgSettings.dateFormat} onValueChange={(value) => setOrgSettings({ ...orgSettings, dateFormat: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {dateFormats.map((format) => (
                          <SelectItem key={format} value={format}>{format}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator />

                <div>
                  <Label>Working Hours</Label>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <Label htmlFor="workStart">Start Time</Label>
                      <Input
                        id="workStart"
                        type="time"
                        value={orgSettings.workingHours.start}
                        onChange={(e) => setOrgSettings({ 
                          ...orgSettings, 
                          workingHours: { ...orgSettings.workingHours, start: e.target.value }
                        })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="workEnd">End Time</Label>
                      <Input
                        id="workEnd"
                        type="time"
                        value={orgSettings.workingHours.end}
                        onChange={(e) => setOrgSettings({ 
                          ...orgSettings, 
                          workingHours: { ...orgSettings.workingHours, end: e.target.value }
                        })}
                      />
                    </div>
                  </div>
                </div>

                <Button onClick={() => handleSaveSettings('Organization')} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Organization Settings'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Attendance Settings */}
          <TabsContent value="attendance">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Attendance Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Allow Late Check-in</Label>
                      <p className="text-sm text-muted-foreground">Allow employees to check in after scheduled time</p>
                    </div>
                    <Switch
                      checked={attendanceSettings.allowLateCheckIn}
                      onCheckedChange={(checked) => setAttendanceSettings({ ...attendanceSettings, allowLateCheckIn: checked })}
                    />
                  </div>

                  {attendanceSettings.allowLateCheckIn && (
                    <div>
                      <Label htmlFor="gracePeriod">Grace Period (minutes)</Label>
                      <Input
                        id="gracePeriod"
                        type="number"
                        value={attendanceSettings.lateCheckInGracePeriod}
                        onChange={(e) => setAttendanceSettings({ ...attendanceSettings, lateCheckInGracePeriod: parseInt(e.target.value) || 0 })}
                        className="w-32"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Require Check-out</Label>
                      <p className="text-sm text-muted-foreground">Employees must check out at end of day</p>
                    </div>
                    <Switch
                      checked={attendanceSettings.requireCheckOut}
                      onCheckedChange={(checked) => setAttendanceSettings({ ...attendanceSettings, requireCheckOut: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Auto Check-out</Label>
                      <p className="text-sm text-muted-foreground">Automatically check out employees at specified time</p>
                    </div>
                    <Switch
                      checked={attendanceSettings.autoCheckOut}
                      onCheckedChange={(checked) => setAttendanceSettings({ ...attendanceSettings, autoCheckOut: checked })}
                    />
                  </div>

                  {attendanceSettings.autoCheckOut && (
                    <div>
                      <Label htmlFor="autoCheckOutTime">Auto Check-out Time</Label>
                      <Input
                        id="autoCheckOutTime"
                        type="time"
                        value={attendanceSettings.autoCheckOutTime}
                        onChange={(e) => setAttendanceSettings({ ...attendanceSettings, autoCheckOutTime: e.target.value })}
                        className="w-32"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Track Breaks</Label>
                      <p className="text-sm text-muted-foreground">Monitor employee break times</p>
                    </div>
                    <Switch
                      checked={attendanceSettings.trackBreaks}
                      onCheckedChange={(checked) => setAttendanceSettings({ ...attendanceSettings, trackBreaks: checked })}
                    />
                  </div>

                  {attendanceSettings.trackBreaks && (
                    <div>
                      <Label htmlFor="maxBreakDuration">Max Break Duration (minutes)</Label>
                      <Input
                        id="maxBreakDuration"
                        type="number"
                        value={attendanceSettings.maxBreakDuration}
                        onChange={(e) => setAttendanceSettings({ ...attendanceSettings, maxBreakDuration: parseInt(e.target.value) || 0 })}
                        className="w-32"
                      />
                    </div>
                  )}
                </div>

                <Button onClick={() => handleSaveSettings('Attendance')} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Attendance Settings'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Leave Settings */}
          <TabsContent value="leaves">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Leave Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="annualLeave">Annual Leave Entitlement (days)</Label>
                    <Input
                      id="annualLeave"
                      type="number"
                      value={leaveSettings.annualLeaveEntitlement}
                      onChange={(e) => setLeaveSettings({ ...leaveSettings, annualLeaveEntitlement: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="sickLeave">Sick Leave Entitlement (days)</Label>
                    <Input
                      id="sickLeave"
                      type="number"
                      value={leaveSettings.sickLeaveEntitlement}
                      onChange={(e) => setLeaveSettings({ ...leaveSettings, sickLeaveEntitlement: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="personalLeave">Personal Leave Entitlement (days)</Label>
                    <Input
                      id="personalLeave"
                      type="number"
                      value={leaveSettings.personalLeaveEntitlement}
                      onChange={(e) => setLeaveSettings({ ...leaveSettings, personalLeaveEntitlement: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="carryForward">Carry Forward Limit (days)</Label>
                    <Input
                      id="carryForward"
                      type="number"
                      value={leaveSettings.carryForwardLimit}
                      onChange={(e) => setLeaveSettings({ ...leaveSettings, carryForwardLimit: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="advanceBooking">Advance Booking Required (days)</Label>
                    <Input
                      id="advanceBooking"
                      type="number"
                      value={leaveSettings.advanceBookingDays}
                      onChange={(e) => setLeaveSettings({ ...leaveSettings, advanceBookingDays: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Require Manager Approval</Label>
                    <p className="text-sm text-muted-foreground">All leave requests need manager approval</p>
                  </div>
                  <Switch
                    checked={leaveSettings.requireApproval}
                    onCheckedChange={(checked) => setLeaveSettings({ ...leaveSettings, requireApproval: checked })}
                  />
                </div>

                <Button onClick={() => handleSaveSettings('Leave')} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Leave Settings'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payroll Settings */}
          <TabsContent value="payroll">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5" />
                  Payroll Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="payFrequency">Pay Frequency</Label>
                    <Select value={payrollSettings.payFrequency} onValueChange={(value: PayrollSettings['payFrequency']) => setPayrollSettings({ ...payrollSettings, payFrequency: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="biweekly">Bi-weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="payDay">Pay Day</Label>
                    <Input
                      id="payDay"
                      type="number"
                      min="1"
                      max="31"
                      value={payrollSettings.payDay}
                      onChange={(e) => setPayrollSettings({ ...payrollSettings, payDay: parseInt(e.target.value) || 1 })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="overtimeRate">Overtime Rate (multiplier)</Label>
                    <Input
                      id="overtimeRate"
                      type="number"
                      step="0.1"
                      value={payrollSettings.overtimeRate}
                      onChange={(e) => setPayrollSettings({ ...payrollSettings, overtimeRate: parseFloat(e.target.value) || 1.5 })}
                    />
                  </div>
                </div>

                <Separator />

                <div>
                  <Label className="text-base font-medium">Tax Settings</Label>
                  <div className="space-y-4 mt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Enable Tax Calculation</Label>
                        <p className="text-sm text-muted-foreground">Automatically calculate taxes on payroll</p>
                      </div>
                      <Switch
                        checked={payrollSettings.taxSettings.enableTax}
                        onCheckedChange={(checked) => setPayrollSettings({ 
                          ...payrollSettings, 
                          taxSettings: { ...payrollSettings.taxSettings, enableTax: checked }
                        })}
                      />
                    </div>
                    
                    {payrollSettings.taxSettings.enableTax && (
                      <div>
                        <Label htmlFor="taxRate">Tax Rate (%)</Label>
                        <Input
                          id="taxRate"
                          type="number"
                          value={payrollSettings.taxSettings.taxRate}
                          onChange={(e) => setPayrollSettings({ 
                            ...payrollSettings, 
                            taxSettings: { ...payrollSettings.taxSettings, taxRate: parseInt(e.target.value) || 0 }
                          })}
                          className="w-32"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                <div>
                  <Label className="text-base font-medium">Benefits</Label>
                  <div className="space-y-4 mt-4">
                    <div className="flex items-center justify-between">
                      <Label>Health Insurance</Label>
                      <Switch
                        checked={payrollSettings.benefits.healthInsurance}
                        onCheckedChange={(checked) => setPayrollSettings({ 
                          ...payrollSettings, 
                          benefits: { ...payrollSettings.benefits, healthInsurance: checked }
                        })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Retirement Plan</Label>
                      <Switch
                        checked={payrollSettings.benefits.retirement}
                        onCheckedChange={(checked) => setPayrollSettings({ 
                          ...payrollSettings, 
                          benefits: { ...payrollSettings.benefits, retirement: checked }
                        })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Paid Time Off</Label>
                      <Switch
                        checked={payrollSettings.benefits.paidTimeOff}
                        onCheckedChange={(checked) => setPayrollSettings({ 
                          ...payrollSettings, 
                          benefits: { ...payrollSettings.benefits, paidTimeOff: checked }
                        })}
                      />
                    </div>
                  </div>
                </div>

                <Button onClick={() => handleSaveSettings('Payroll')} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Payroll Settings'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notification Settings */}
          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Notification Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label className="text-base font-medium">Notification Channels</Label>
                  <div className="space-y-4 mt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Email Notifications</Label>
                        <p className="text-sm text-muted-foreground">Send notifications via email</p>
                      </div>
                      <Switch
                        checked={notificationSettings.emailNotifications}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, emailNotifications: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>SMS Notifications</Label>
                        <p className="text-sm text-muted-foreground">Send notifications via SMS</p>
                      </div>
                      <Switch
                        checked={notificationSettings.smsNotifications}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, smsNotifications: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Push Notifications</Label>
                        <p className="text-sm text-muted-foreground">Send browser push notifications</p>
                      </div>
                      <Switch
                        checked={notificationSettings.pushNotifications}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, pushNotifications: checked })}
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <Label className="text-base font-medium">Notification Types</Label>
                  <div className="space-y-4 mt-4">
                    <div className="flex items-center justify-between">
                      <Label>Leave Requests</Label>
                      <Switch
                        checked={notificationSettings.leaveRequests}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, leaveRequests: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Attendance Alerts</Label>
                      <Switch
                        checked={notificationSettings.attendanceAlerts}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, attendanceAlerts: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Payroll Reminders</Label>
                      <Switch
                        checked={notificationSettings.payrollReminders}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, payrollReminders: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>System Updates</Label>
                      <Switch
                        checked={notificationSettings.systemUpdates}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, systemUpdates: checked })}
                      />
                    </div>
                  </div>
                </div>

                <Button onClick={() => handleSaveSettings('Notification')} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Notification Settings'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </RoleGuard>
  );
};

export default SettingsPage;