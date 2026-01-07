#!/bin/bash

BASE_URL="http://localhost:3001"

echo "🚀 Testing Enhanced Dashboard APIs..."
echo ""

# 1. Login as Admin
echo "1. Testing Admin Login..."
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}')

echo "Login Response: $LOGIN_RESPONSE"

# Extract token (basic extraction)
TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "❌ Failed to get admin token"
  exit 1
fi

echo "✅ Admin login successful"
echo "Token: ${TOKEN:0:50}..."
echo ""

# 2. Test Main Dashboard API
echo "2. Testing Main Dashboard API..."
DASHBOARD_RESPONSE=$(curl -s -X GET "$BASE_URL/dashboard/admin" \
  -H "Authorization: Bearer $TOKEN")
echo "Dashboard Response: $DASHBOARD_RESPONSE"
echo ""

# 3. Test Departments with Metrics API
echo "3. Testing Departments with Metrics API..."
DEPARTMENTS_RESPONSE=$(curl -s -X GET "$BASE_URL/dashboard/departments" \
  -H "Authorization: Bearer $TOKEN")
echo "Departments Response: $DEPARTMENTS_RESPONSE"
echo ""

# 4. Test Recent Activities API
echo "4. Testing Recent Activities API..."
ACTIVITIES_RESPONSE=$(curl -s -X GET "$BASE_URL/dashboard/activities?limit=10" \
  -H "Authorization: Bearer $TOKEN")
echo "Activities Response: $ACTIVITIES_RESPONSE"
echo ""

# 5. Test Approval Queue API
echo "5. Testing Approval Queue API..."
APPROVAL_RESPONSE=$(curl -s -X GET "$BASE_URL/dashboard/approval-queue?limit=5" \
  -H "Authorization: Bearer $TOKEN")
echo "Approval Queue Response: $APPROVAL_RESPONSE"
echo ""

# 6. Test Attendance Trend API
echo "6. Testing Attendance Trend API..."
TREND_RESPONSE=$(curl -s -X GET "$BASE_URL/dashboard/attendance-trend?days=7" \
  -H "Authorization: Bearer $TOKEN")
echo "Attendance Trend Response: $TREND_RESPONSE"
echo ""

# 7. Test Leave Utilization API
echo "7. Testing Leave Utilization API..."
LEAVE_RESPONSE=$(curl -s -X GET "$BASE_URL/dashboard/leave-utilization" \
  -H "Authorization: Bearer $TOKEN")
echo "Leave Utilization Response: $LEAVE_RESPONSE"
echo ""

# 8. Test Payroll Period Details API
echo "8. Testing Payroll Period Details API..."
PAYROLL_RESPONSE=$(curl -s -X GET "$BASE_URL/payroll/period-details" \
  -H "Authorization: Bearer $TOKEN")
echo "Payroll Period Details Response: $PAYROLL_RESPONSE"
echo ""

# 9. Test Invitations Stats API
echo "9. Testing Invitations Stats API..."
INVITE_STATS_RESPONSE=$(curl -s -X GET "$BASE_URL/invitations/stats" \
  -H "Authorization: Bearer $TOKEN")
echo "Invitations Stats Response: $INVITE_STATS_RESPONSE"
echo ""

# 10. Test Send Invitation API (with correct format)
echo "10. Testing Send Invitation API..."
SEND_INVITATION_RESPONSE=$(curl -s -X POST "$BASE_URL/invitations/send" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "email": "test.dashboard@mailinator.com",
    "role": "EMPLOYEE"
  }')
echo "Send Invitation Response: $SEND_INVITATION_RESPONSE"
echo ""

# 11. Test Payroll Run API
echo "11. Testing Payroll Run API..."
PAYROLL_RUN_RESPONSE=$(curl -s -X POST "$BASE_URL/payroll/run" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "month": 1,
    "year": 2025,
    "force": "true"
  }')
echo "Payroll Run Response: $PAYROLL_RUN_RESPONSE"
echo ""

# 12. Test Payroll Lock API
echo "12. Testing Payroll Lock API..."
PAYROLL_LOCK_RESPONSE=$(curl -s -X POST "$BASE_URL/payroll/lock" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "month": 1,
    "year": 2025
  }')
echo "Payroll Lock Response: $PAYROLL_LOCK_RESPONSE"
echo ""

echo "🎉 Enhanced Dashboard API Testing Complete!"
echo ""
echo "📧 Check email invitation at: https://www.mailinator.com/v4/public/inboxes.jsp?to=test.dashboard"