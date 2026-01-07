# Frontend-Backend Connection Guide

## 🔗 Connection Overview

This guide explains how the React frontend connects to the NestJS backend and provides step-by-step instructions for testing the connection.

## 📋 Prerequisites

### 1. Database Setup
Ensure PostgreSQL is running and configured:
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Start PostgreSQL if not running
sudo systemctl start postgresql
```

### 2. Environment Variables
Backend `.env` file should contain:
```env
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://postgres:password@localhost:5432/keka_hrms
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=10d
```

Frontend `.env` file should contain:
```env
VITE_API_URL=http://localhost:3001
```

## 🚀 Quick Start (Automated)

### Option 1: Use the Startup Script
```bash
node start-dev.js
```

This script will:
- Install dependencies for both projects
- Setup the database and run migrations
- Seed test data
- Start both backend and frontend servers
- Show connection status

### Option 2: Manual Setup

#### Step 1: Start Backend
```bash
cd team_manpreet_keka_clone/backend

# Install dependencies
npm install

# Setup database
npx prisma generate
npx prisma migrate dev
npm run seed

# Start server
npm run start:dev
```

#### Step 2: Start Frontend
```bash
cd hr-hub-pro-main

# Install dependencies
npm install

# Start development server
npm run dev
```

## 🧪 Testing the Connection

### Option 1: Use the Test Script
```bash
node test-connection.js
```

This will test:
- Backend server status
- Database connectivity
- API endpoints
- CORS configuration
- Frontend configuration

### Option 2: Manual Testing

#### 1. Test Backend APIs
Visit: `http://localhost:3001/api/docs`

Login with test credentials:
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

#### 2. Test Frontend
Visit: `http://localhost:8080`

Use the same credentials to login.

## 🔧 Connection Configuration

### Backend Configuration

#### CORS Setup (main.ts)
```typescript
app.enableCors({
  origin: ['http://localhost:3000', 'http://localhost:8080'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
```

#### JWT Configuration
```typescript
// JWT token includes:
{
  "sub": "user-uuid",
  "role": "EMPLOYEE|MANAGER|ADMIN|SUPER_ADMIN",
  "email": "user@example.com",
  "organizationId": "org-uuid",
  "iat": 1640995200,
  "exp": 1641858000
}
```

### Frontend Configuration

#### API Client (axios.ts)
```typescript
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor adds JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor handles 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);
```

#### Authentication Context
```typescript
// AuthProvider manages authentication state
const AuthProvider = ({ children }) => {
  const [state, setState] = useState({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });

  const login = async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    const { accessToken } = response.data;
    
    // Store token and user data
    localStorage.setItem('access_token', accessToken);
    
    // Get user profile
    const userResponse = await api.get('/auth/me');
    const user = userResponse.data;
    
    setState({
      user,
      token: accessToken,
      isAuthenticated: true,
      isLoading: false,
    });
    
    return true;
  };
};
```

## 🔐 Authentication Flow

### 1. Login Process
```
Frontend                    Backend
   |                          |
   |-- POST /auth/login ------>|
   |   {email, password}       |
   |                          |
   |<-- {accessToken} ---------|
   |                          |
   |-- GET /auth/me ---------->|
   |   Authorization: Bearer   |
   |                          |
   |<-- {user profile} --------|
```

### 2. Protected Requests
```
Frontend                    Backend
   |                          |
   |-- GET /employees/me ----->|
   |   Authorization: Bearer   |
   |                          |
   |<-- {employee data} ------|
```

### 3. Token Expiry Handling
```
Frontend                    Backend
   |                          |
   |-- GET /some/endpoint ---->|
   |   Authorization: Bearer   |
   |                          |
   |<-- 401 Unauthorized ------|
   |                          |
   |-- Clear localStorage      |
   |-- Redirect to login       |
```

## 📊 API Endpoints Integration

### Authentication Endpoints
- `POST /auth/login` - User login
- `GET /auth/me` - Get current user profile
- `POST /auth/forgot-password` - Password recovery
- `POST /auth/reset-password` - Reset password

### Employee Management
- `GET /employees/me` - Get my profile
- `GET /employees` - List employees (Admin/Manager)
- `POST /employees` - Create employee (Admin)
- `PATCH /employees/:id` - Update employee (Admin)

### Attendance Management
- `POST /attendance` - Mark attendance
- `GET /attendance/me` - Get my attendance
- `GET /attendance/me/monthly` - Monthly attendance
- `POST /attendance/:id/approve` - Approve attendance

### Leave Management
- `POST /leaves` - Apply for leave
- `GET /leaves/me` - Get my leaves
- `GET /leaves/balance` - Get leave balance
- `POST /leaves/:id/approve` - Approve leave

### Dashboard Data
- `GET /dashboard/employee` - Employee dashboard
- `GET /dashboard/manager` - Manager dashboard
- `GET /dashboard/admin` - Admin dashboard

## 🧪 Test Credentials

| Role | Email | Password | Access Level |
|------|-------|----------|--------------|
| Super Admin | superadmin@example.com | password123 | Full system access |
| Admin | admin@example.com | password123 | Organization management |
| Manager | manager@example.com | password123 | Team management |
| Employee | employee@example.com | password123 | Personal data only |

## 🚨 Troubleshooting

### Common Issues

#### 1. CORS Errors
**Symptoms**: Browser console shows CORS policy errors
**Solution**: 
- Ensure backend CORS includes frontend URL
- Check if both servers are running
- Verify frontend is accessing correct backend URL

#### 2. 401 Unauthorized
**Symptoms**: All API calls return 401
**Solution**:
- Check if JWT token is valid
- Verify token is being sent in Authorization header
- Login again to get fresh token

#### 3. Connection Refused
**Symptoms**: Network errors, connection refused
**Solution**:
- Verify backend server is running on port 3001
- Check if PostgreSQL database is running
- Verify DATABASE_URL in backend .env

#### 4. Frontend Not Loading
**Symptoms**: Frontend shows blank page or errors
**Solution**:
- Check if VITE_API_URL is set correctly
- Verify frontend dependencies are installed
- Check browser console for errors

#### 5. Database Errors
**Symptoms**: Backend shows Prisma/database errors
**Solution**:
- Ensure PostgreSQL is running
- Run database migrations: `npx prisma migrate dev`
- Seed test data: `npm run seed`

### Debug Steps

#### 1. Check Server Status
```bash
# Backend
curl http://localhost:3001/api/docs-json

# Frontend
curl http://localhost:8080
```

#### 2. Test API Directly
```bash
# Login
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}'

# Use token
curl -X GET http://localhost:3001/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### 3. Check Browser Network Tab
- Open browser DevTools
- Go to Network tab
- Login and check API calls
- Verify request headers include Authorization
- Check response status codes

#### 4. Check Console Logs
- Backend: Check terminal running `npm run start:dev`
- Frontend: Check browser console for errors
- Look for CORS, authentication, or network errors

## 📈 Performance Optimization

### Backend Optimizations
- Enable request logging for debugging
- Use connection pooling for database
- Implement caching for frequently accessed data
- Add request rate limiting

### Frontend Optimizations
- Use React Query for API state management
- Implement proper error boundaries
- Add loading states for better UX
- Cache user data in localStorage

## 🔒 Security Considerations

### Backend Security
- JWT tokens expire after 10 days
- Passwords are hashed with bcrypt
- Role-based access control enforced
- CORS properly configured
- Request validation with DTOs

### Frontend Security
- Tokens stored in localStorage (consider httpOnly cookies for production)
- Automatic logout on token expiry
- No sensitive data in client-side code
- HTTPS in production

## 📞 Support

If you encounter issues:

1. **Check the logs**: Both backend terminal and browser console
2. **Verify configuration**: Environment variables and CORS settings
3. **Test connection**: Use the provided test scripts
4. **Check database**: Ensure PostgreSQL is running and seeded
5. **Review documentation**: API docs at `/api/docs`

## 🎯 Next Steps

1. **Development**: Use the provided test credentials to explore features
2. **Testing**: Run the connection test script regularly
3. **Deployment**: Configure production URLs and security settings
4. **Monitoring**: Add logging and error tracking
5. **Scaling**: Consider load balancing and database optimization

---

**Happy Development! 🚀**

Your frontend and backend are now properly connected with authentication, role-based access control, and comprehensive API integration.