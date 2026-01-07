# HRMS Project - Complete System Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [System Architecture](#system-architecture)
3. [Backend Analysis](#backend-analysis)
4. [Frontend Analysis](#frontend-analysis)
5. [API Integration & Data Flow](#api-integration--data-flow)
6. [Authentication & Authorization](#authentication--authorization)
7. [Database Schema & Models](#database-schema--models)
8. [Error Handling & Security](#error-handling--security)
9. [Deployment & Configuration](#deployment--configuration)
10. [API Reference](#api-reference)

---

## Project Overview

**HRMS (Human Resource Management System)** is a comprehensive web application built to manage HR operations including employee management, attendance tracking, leave management, payroll processing, and reporting.

### Technology Stack

**Backend:**
- **Framework**: NestJS (Node.js with TypeScript)
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with Passport.js
- **Port**: 3001

**Frontend:**
- **Framework**: React 18.3.1 with TypeScript
- **Build Tool**: Vite 5.4.19
- **UI Library**: Radix UI + Tailwind CSS
- **State Management**: React Context + React Query
- **Port**: 8080 (dev), 3000 (production)

---

## System Architecture

```
┌─────────────────┐    HTTP/REST API    ┌─────────────────┐
│   Frontend      │◄──────────────────►│   Backend       │
│   (React)       │    JWT Auth         │   (NestJS)      │
│   Port: 8080    │                     │   Port: 3001    │
└─────────────────┘                     └─────────────────┘
                                                │
                                                │ Prisma ORM
                                                ▼
                                        ┌─────────────────┐
                                        │   PostgreSQL    │
                                        │   Database      │
                                        └─────────────────┘
```

### Multi-Tenant Architecture
- **Organization-based isolation**: Each organization has separate data
- **Role-based access control**: 4 roles with hierarchical permissions
- **Scalable design**: Supports multiple organizations on single instance

---

## Backend Analysis

### Project Structure
```
backend/
├── src/
│   ├── app.module.ts              # Main application module
│   ├── main.ts                    # Application entry point
│   ├── presentation/              # Controllers & DTOs
│   │   ├── auth/                  # Authentication endpoints
│   │   └── health/                # Health check endpoints
│   ├── modules/                   # Feature modules
│   │   ├── attendance/            # Attendance management
│   │   ├── dashboard/             # Dashboard data
│   │   ├── departments/           # Department management
│   │   ├── designations/          # Job designations
│   │   ├── employees/             # Employee management
│   │   ├── invitations/           # Employee invitations
│   │   ├── leaves/                # Leave management
│   │   ├── organizations/         # Organization management
│   │   ├── payroll/               # Payroll processing
│   │   ├── reports/               # Report generation
│   │   └── users/                 # User management
│   ├── shared/                    # Shared utilities
│   │   └── auth/                  # Guards, decorators
│   └── infrastructure/            # External services
│       └── prisma/                # Database service
├── prisma/
│   ├── schema.prisma              # Database schema
│   └── migrations/                # Database migrations
└── package.json
```

### Core Features

#### 1. Authentication System
- **JWT-based authentication** with refresh token support
- **Password recovery** with OTP (6-digit, 10-minute expiry)
- **Role-based authorization** with guards
- **Multi-tenant support** with organization isolation

#### 2. Employee Management
- **Complete employee lifecycle** (create, update, deactivate)
- **Manager hierarchy** with subordinate relationships
- **Department and designation** assignment
- **Role management** (Employee → Manager → Admin → Super Admin)

#### 3. Attendance System
- **Daily attendance marking** with status tracking
- **Editable window** (7 days by default)
- **Approval workflow** for attendance modifications
- **Monthly attendance reports** and summaries

#### 4. Leave Management
- **Multiple leave types** (Casual, Sick, Paid, Unpaid)
- **Leave balance tracking** and calculations
- **Approval workflow** with manager/admin approval
- **Leave calendar** and team leave visibility

#### 5. Payroll System
- **Monthly payroll processing** with salary calculations
- **PDF payslip generation** with detailed breakdown
- **Payroll reports** for managers and admins
- **Locked payroll** to prevent modifications

#### 6. Reporting System
- **CSV exports** for attendance, leaves, payroll
- **PDF reports** for payslips and summaries
- **Role-based report access** (employee, team, organization)
- **Date range filtering** and custom reports

---

## Frontend Analysis

### Project Structure
```
frontend/
├── src/
│   ├── app/                       # Core app logic
│   │   ├── guards/                # Route guards
│   │   └── providers/             # Context providers
│   ├── components/                # Reusable UI components
│   │   └── ui/                    # shadcn/ui components
│   ├── features/                  # Feature modules
│   │   ├── auth/                  # Authentication pages
│   │   ├── attendance/            # Attendance management
│   │   ├── dashboard/             # Dashboard pages
│   │   ├── employees/             # Employee directory
│   │   ├── leaves/                # Leave management
│   │   ├── payroll/               # Payroll pages
│   │   └── reports/               # Reports pages
│   ├── hooks/                     # Custom React hooks
│   ├── layouts/                   # Layout components
│   ├── pages/                     # Page components
│   ├── shared/                    # Shared utilities
│   │   ├── api/                   # API client & endpoints
│   │   ├── constants/             # App constants
│   │   ├── types/                 # TypeScript types
│   │   └── utils/                 # Utility functions
│   ├── App.tsx                    # Main app component
│   └── main.tsx                   # App entry point
├── public/                        # Static assets
├── package.json
└── vite.config.ts                 # Vite configuration
```

### Key Components

#### 1. Authentication Flow
- **LoginPage**: Email/password authentication with demo credentials
- **ForgotPasswordPage**: Password recovery with OTP
- **AuthProvider**: Context for authentication state management
- **ProtectedRoute**: Route guard for authenticated access

#### 2. Navigation System
- **Sidebar**: Collapsible navigation with role-based menu items
- **TopNav**: Search, notifications, user profile dropdown
- **MainLayout**: Combined layout with sidebar and top navigation

#### 3. Role-Based UI
- **RoleGuard**: Component-level access control
- **Dynamic menus**: Show/hide features based on user role
- **Conditional rendering**: Role-specific content and actions

#### 4. Data Management
- **React Query**: Server state management and caching
- **Axios interceptors**: Automatic token injection and error handling
- **Form validation**: React Hook Form with Zod schemas

---

## API Integration & Data Flow

### Authentication Flow
```
1. User Login (Frontend)
   ├── POST /auth/login { email, password }
   └── Response: { accessToken }

2. Token Storage
   ├── localStorage.setItem('access_token', token)
   └── localStorage.setItem('user', JSON.stringify(user))

3. API Requests
   ├── Axios interceptor adds: Authorization: Bearer <token>
   └── Backend validates JWT and extracts user info

4. Token Validation
   ├── GET /auth/me (on app load)
   └── Verify token is still valid

5. Logout/Expiry
   ├── Clear localStorage
   └── Redirect to /auth/login
```

### Data Synchronization
```
Frontend State ←→ Backend API ←→ Database
     │                │              │
     │                │              │
React Context    NestJS Services  Prisma ORM
React Query      Controllers      PostgreSQL
localStorage     Guards/Middleware
```

### Error Handling Chain
```
Database Error → Prisma → NestJS Service → Controller → HTTP Response
                                                            │
Frontend Axios ← HTTP Error ← Network ← Response ←────────┘
     │
Toast Notification
Loading States
Error Boundaries
```

---

## Authentication & Authorization

### JWT Token Structure
```json
{
  "sub": "user-uuid",
  "role": "EMPLOYEE|MANAGER|ADMIN|SUPER_ADMIN",
  "email": "user@example.com",
  "organizationId": "org-uuid",
  "iat": 1640995200,
  "exp": 1641858000
}
```

### Role Hierarchy & Permissions

| Role | Level | Permissions |
|------|-------|-------------|
| **EMPLOYEE** | 1 | - View own attendance, leaves, payroll<br>- Mark attendance<br>- Apply for leaves<br>- View own reports |
| **MANAGER** | 2 | - All Employee permissions<br>- View team attendance/leaves<br>- Approve/reject team requests<br>- View team reports |
| **ADMIN** | 3 | - All Manager permissions<br>- Manage employees, departments, designations<br>- Run payroll<br>- Generate organization reports<br>- Send invitations |
| **SUPER_ADMIN** | 4 | - All Admin permissions<br>- Manage organizations<br>- Manage organization admins<br>- System-wide access |

### Route Protection

**Backend Guards:**
```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'SUPER_ADMIN')
@Controller('employees')
```

**Frontend Guards:**
```typescript
<ProtectedRoute>
  <RoleGuard allowedRoles={[UserRole.ADMIN, UserRole.SUPER_ADMIN]}>
    <EmployeesPage />
  </RoleGuard>
</ProtectedRoute>
```

---

## Database Schema & Models

### Core Entities Relationship
```
Organization (1) ──── (N) User
     │                    │
     │                    │ (1)
     │                    │
     └── (N) Department   Employee (1) ──── (N) Attendance
     └── (N) Designation      │                    │
                              │ (1)                │ (1)
                              │                    │
                         (N) LeaveRequest     Approval
                              │                    │
                              │ (1)                │ (1)
                              │                    │
                         (N) Payroll          Report
```

### Key Relationships

1. **Organization → Users**: One-to-many (multi-tenant)
2. **User → Employee**: One-to-one (user auth + employee profile)
3. **Employee → Manager**: Self-referencing (hierarchy)
4. **Employee → Attendance**: One-to-many (daily records)
5. **Employee → LeaveRequest**: One-to-many (leave history)
6. **Approval**: Generic approval system for attendance/leaves/reports

### Database Constraints

- **Unique Constraints**: 
  - User email (global)
  - Employee code (global)
  - Department name per organization
  - Designation title per organization
  - Attendance per employee per date
  - Payroll per employee per month/year

- **Foreign Key Constraints**: All relationships enforced
- **Enum Constraints**: Role, AttendanceStatus, LeaveType, LeaveStatus
- **Date Constraints**: Leave fromDate ≤ toDate, attendance date validation

---

## Error Handling & Security

### Backend Error Handling
```typescript
// Custom exceptions
throw new UnauthorizedException('Invalid credentials');
throw new BadRequestException('User not found');
throw new ForbiddenException('Insufficient permissions');

// Global exception filter
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    // Log error and return standardized response
  }
}
```

### Frontend Error Handling
```typescript
// Axios interceptor
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Clear auth and redirect to login
      localStorage.removeItem('access_token');
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);

// Component error boundaries
<ErrorBoundary fallback={<ErrorPage />}>
  <App />
</ErrorBoundary>
```

### Security Measures

1. **Authentication Security**:
   - Bcrypt password hashing (salt rounds: 10)
   - JWT token expiration (10 days)
   - OTP for password recovery (6 digits, 10 minutes)

2. **Authorization Security**:
   - Role-based access control
   - Organization-level data isolation
   - Route-level permission checks

3. **Data Security**:
   - SQL injection prevention (Prisma ORM)
   - XSS protection (React built-in)
   - CORS configuration
   - Request timeout (30 seconds)

4. **API Security**:
   - Rate limiting (configurable)
   - Request validation (DTOs)
   - Error message sanitization

---

## Deployment & Configuration

### Environment Variables

**Backend (.env)**:
```env
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://postgres:password@localhost:5432/keka_hrms
JWT_SECRET=super-secret-key
JWT_EXPIRES_IN=10d
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=your-email@gmail.com
MAIL_PASS=your-app-password
```

**Frontend (.env)**:
```env
VITE_API_URL=http://localhost:3001
```

### CORS Configuration
```typescript
app.enableCors({
  origin: 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
```

### Database Setup
```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database (optional)
npx prisma db seed
```

### Build & Deployment
```bash
# Backend
npm run build
npm run start:prod

# Frontend
npm run build
npm run preview
```

---

## API Reference

### Authentication Endpoints

#### POST /auth/login
**Description**: Authenticate user with email and password
**Access**: Public
**Request**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```
**Response**:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### GET /auth/me
**Description**: Get current user profile
**Access**: Protected
**Headers**: `Authorization: Bearer <token>`
**Response**:
```json
{
  "id": "user-uuid",
  "email": "user@example.com",
  "role": "EMPLOYEE",
  "organizationId": "org-uuid",
  "employee": {
    "id": "emp-uuid",
    "employeeCode": "EMP001",
    "fullName": "John Doe",
    "department": { "name": "Engineering" },
    "designation": { "title": "Software Developer" }
  }
}
```

#### POST /auth/forgot-password
**Description**: Send OTP for password recovery
**Access**: Public
**Request**:
```json
{
  "email": "user@example.com"
}
```
**Response**:
```json
{
  "message": "OTP sent to registered email"
}
```

#### POST /auth/reset-password
**Description**: Reset password using OTP
**Access**: Public
**Request**:
```json
{
  "email": "user@example.com",
  "otp": "123456",
  "newPassword": "newpassword123"
}
```
**Response**:
```json
{
  "message": "Password reset successfully"
}
```

### Employee Management Endpoints

#### POST /employees
**Description**: Create new employee
**Access**: ADMIN, SUPER_ADMIN
**Request**:
```json
{
  "email": "employee@example.com",
  "fullName": "Jane Smith",
  "employeeCode": "EMP002",
  "departmentId": "dept-uuid",
  "designationId": "desig-uuid",
  "managerId": "manager-emp-uuid",
  "role": "EMPLOYEE"
}
```

#### GET /employees
**Description**: List all employees in organization
**Access**: ADMIN, MANAGER
**Query Parameters**: 
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `search`: Search by name or employee code
- `departmentId`: Filter by department
- `status`: Filter by active/inactive status

#### GET /employees/me
**Description**: Get logged-in employee profile
**Access**: All authenticated users
**Response**:
```json
{
  "id": "emp-uuid",
  "employeeCode": "EMP001",
  "fullName": "John Doe",
  "user": {
    "email": "john@example.com",
    "role": "EMPLOYEE",
    "isActive": true
  },
  "department": {
    "id": "dept-uuid",
    "name": "Engineering"
  },
  "designation": {
    "id": "desig-uuid",
    "title": "Software Developer"
  },
  "manager": {
    "id": "manager-uuid",
    "fullName": "Manager Name"
  }
}
```

### Attendance Management Endpoints

#### POST /attendance
**Description**: Mark daily attendance
**Access**: EMPLOYEE
**Request**:
```json
{
  "date": "2024-01-15",
  "status": "PRESENT"
}
```

#### GET /attendance/me
**Description**: Get my attendance history
**Access**: EMPLOYEE
**Query Parameters**:
- `month`: Month (1-12)
- `year`: Year (YYYY)
- `page`: Page number
- `limit`: Items per page

#### GET /attendance/me/monthly
**Description**: Get monthly attendance summary
**Access**: EMPLOYEE
**Query Parameters**: `month`, `year`
**Response**:
```json
{
  "month": 1,
  "year": 2024,
  "totalDays": 31,
  "workingDays": 22,
  "presentDays": 20,
  "absentDays": 2,
  "halfDays": 0,
  "leaveDays": 0,
  "attendancePercentage": 90.91,
  "records": [
    {
      "date": "2024-01-15",
      "status": "PRESENT",
      "isEditable": false
    }
  ]
}
```

### Leave Management Endpoints

#### POST /leaves
**Description**: Apply for leave
**Access**: EMPLOYEE
**Request**:
```json
{
  "fromDate": "2024-01-20",
  "toDate": "2024-01-22",
  "type": "CASUAL",
  "reason": "Personal work"
}
```

#### GET /leaves/me
**Description**: Get my leave history
**Access**: EMPLOYEE
**Response**:
```json
{
  "leaves": [
    {
      "id": "leave-uuid",
      "fromDate": "2024-01-20",
      "toDate": "2024-01-22",
      "type": "CASUAL",
      "status": "PENDING",
      "reason": "Personal work",
      "isEditable": true,
      "createdAt": "2024-01-15T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 5,
    "totalPages": 1
  }
}
```

#### GET /leaves/balance
**Description**: Get leave balance
**Access**: EMPLOYEE
**Response**:
```json
{
  "casual": {
    "total": 12,
    "used": 3,
    "remaining": 9
  },
  "sick": {
    "total": 6,
    "used": 1,
    "remaining": 5
  },
  "paid": {
    "total": 15,
    "used": 0,
    "remaining": 15
  }
}
```

#### POST /leaves/:id/approve
**Description**: Approve leave request
**Access**: MANAGER, ADMIN, SUPER_ADMIN
**Response**:
```json
{
  "message": "Leave approved successfully",
  "leave": {
    "id": "leave-uuid",
    "status": "APPROVED",
    "approvedBy": "manager-uuid",
    "approvedAt": "2024-01-16T09:00:00Z"
  }
}
```

### Payroll Management Endpoints

#### GET /payroll/me
**Description**: Get my payslips
**Access**: EMPLOYEE
**Query Parameters**: `month`, `year`
**Response**:
```json
{
  "payslips": [
    {
      "id": "payroll-uuid",
      "month": 1,
      "year": 2024,
      "baseSalary": 50000,
      "deductions": 5000,
      "netSalary": 45000,
      "isLocked": true,
      "generatedAt": "2024-02-01T00:00:00Z"
    }
  ]
}
```

#### POST /payroll/run
**Description**: Run monthly payroll
**Access**: ADMIN
**Request**:
```json
{
  "month": 1,
  "year": 2024,
  "employeeIds": ["emp1-uuid", "emp2-uuid"] // optional, all if not provided
}
```

### Dashboard Endpoints

#### GET /dashboard/employee
**Description**: Get employee dashboard data
**Access**: EMPLOYEE
**Response**:
```json
{
  "todayAttendance": {
    "status": "PRESENT",
    "markedAt": "2024-01-15T09:00:00Z"
  },
  "monthlyStats": {
    "presentDays": 10,
    "absentDays": 1,
    "leaveDays": 2,
    "attendancePercentage": 85.7
  },
  "leaveBalance": {
    "casual": 9,
    "sick": 5,
    "paid": 15
  },
  "pendingLeaves": 1,
  "upcomingLeaves": [
    {
      "fromDate": "2024-01-25",
      "toDate": "2024-01-26",
      "type": "CASUAL"
    }
  ]
}
```

#### GET /dashboard/manager
**Description**: Get manager dashboard data
**Access**: MANAGER
**Response**:
```json
{
  "teamStats": {
    "totalEmployees": 8,
    "presentToday": 7,
    "onLeaveToday": 1,
    "absentToday": 0
  },
  "pendingApprovals": {
    "leaves": 3,
    "attendance": 1
  },
  "teamAttendance": [
    {
      "employeeName": "John Doe",
      "status": "PRESENT",
      "markedAt": "2024-01-15T09:15:00Z"
    }
  ]
}
```

### Reports Endpoints

#### GET /reports/attendance
**Description**: Generate attendance CSV report
**Access**: ADMIN
**Query Parameters**: `startDate`, `endDate`, `departmentId`, `employeeId`
**Response**: CSV file download

#### GET /reports/payslip/:employeeId
**Description**: Generate payslip PDF
**Access**: MANAGER, ADMIN, SUPER_ADMIN (for others), EMPLOYEE (for self)
**Query Parameters**: `month`, `year`
**Response**: PDF file download

---

This documentation provides a comprehensive overview of the HRMS system, covering both backend and frontend architectures, their integration, and detailed API specifications. The system is designed to be scalable, secure, and maintainable with clear separation of concerns and role-based access control.