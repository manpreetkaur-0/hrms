// API Endpoints matching the NestJS backend
export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: '/auth/login',
    ME: '/auth/me',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
  },

  // Users
  USERS: {
    LIST: '/users',
    PROFILE: '/users/profile',
    ME: '/users/me',
  },

  // Employees
  EMPLOYEES: {
    CREATE: '/employees',
    LIST: '/employees',
    ME: '/employees/me',
    BY_ID: (id: string) => `/employees/${id}`,
    UPDATE: (id: string) => `/employees/${id}`,
    SUBORDINATES: (id: string) => `/employees/${id}/subordinates`,
    UPDATE_STATUS: (id: string) => `/employees/${id}/status`,
    UPDATE_ROLE: (id: string) => `/employees/${id}/role`,
  },

  // Organizations
  ORGANIZATIONS: {
    CREATE: '/organizations',
    LIST: '/organizations',
    ADMINS: (id: string) => `/organizations/${id}/admins`,
    ADD_ADMIN: (orgId: string) => `/organizations/${orgId}/admins`,
    REMOVE_ADMIN: (orgId: string, adminId: string) => `/organizations/${orgId}/admins/${adminId}`,
  },

  // Departments
  DEPARTMENTS: {
    CREATE: '/departments',
    LIST: '/departments',
    UPDATE: (id: string) => `/departments/${id}`,
    DELETE: (id: string) => `/departments/${id}`,
  },

  // Designations
  DESIGNATIONS: {
    CREATE: '/designations',
    LIST: '/designations',
    UPDATE: (id: string) => `/designations/${id}`,
    DELETE: (id: string) => `/designations/${id}`,
  },

  // Attendance
  ATTENDANCE: {
    CREATE: '/attendance',
    UPDATE: (id: string) => `/attendance/${id}`,
    ME: '/attendance/me',
    TEAM: '/attendance/team',
    PENDING_APPROVALS: '/attendance/pending-approvals',
    APPROVE: (id: string) => `/attendance/${id}/approve`,
    REJECT: (id: string) => `/attendance/${id}/reject`,
    MY_MONTHLY: '/attendance/me/monthly',
    MONTHLY: '/attendance/monthly',
    SUMMARY_ME: '/attendance/summary/me',
    SUMMARY: '/attendance/summary',
    DELETE: (id: string) => `/attendance/${id}`,
  },

  // Leaves
  LEAVES: {
    CREATE: '/leaves',
    UPDATE: (id: string) => `/leaves/${id}`,
    ME: '/leaves/me',
    PENDING_APPROVALS: '/leaves/pending-approvals',
    APPROVE: (id: string) => `/leaves/${id}/approve`,
    REJECT: (id: string) => `/leaves/${id}/reject`,
    LIST: '/leaves',
    DELETE: (id: string) => `/leaves/${id}`,
    BALANCE: '/leaves/balance',
    SUMMARY: '/leaves/summary',
    TEAM: '/leaves/team',
  },

  // Payroll
  PAYROLL: {
    RUN: '/payroll/run',
    STATUS: '/payroll/status',
    SUMMARY: '/payroll/summary',
    ME: '/payroll/me',
    LIST: '/payroll',
    TEAM: '/payroll/team',
  },

  // Dashboard
  DASHBOARD: {
    EMPLOYEE: '/dashboard/employee',
    MANAGER: '/dashboard/manager',
    HR: '/dashboard/hr',
    ADMIN: '/dashboard/admin',
    SUPER_ADMIN: '/dashboard/super-admin',
  },

  // Reports
  REPORTS: {
    ATTENDANCE: '/reports/attendance',
    LEAVES: '/reports/leaves',
    PAYROLL: '/reports/payroll',
    ATTENDANCE_ME: '/reports/attendance/me',
    LEAVES_ME: '/reports/leaves/me',
    PAYSLIP_ME: '/reports/payslip/me',
    ATTENDANCE_TEAM: '/reports/attendance/team',
    LEAVES_TEAM: '/reports/leaves/team',
    PAYROLL_TEAM: '/reports/payroll/team',
    ATTENDANCE_ALL: '/reports/attendance/all',
    PAYSLIP: (employeeId: string) => `/reports/payslip/${employeeId}`,
  },

  // Invitations
  INVITATIONS: {
    SEND: '/invitations/send',
    ACCEPT: '/invitations/accept',
    LIST: '/invitations',
  },

  // Health
  HEALTH: '/health',
} as const;
