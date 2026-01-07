#!/bin/bash

BASE_URL="http://localhost:3001"

echo "🚀 Testing Admin APIs..."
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

# 2. Test Dashboard API
echo "2. Testing Dashboard API..."
DASHBOARD_RESPONSE=$(curl -s -X GET "$BASE_URL/dashboard/admin" \
  -H "Authorization: Bearer $TOKEN")
echo "Dashboard Response: $DASHBOARD_RESPONSE"
echo ""

# 3. Test Employees API
echo "3. Testing Employees API..."
EMPLOYEES_RESPONSE=$(curl -s -X GET "$BASE_URL/employees" \
  -H "Authorization: Bearer $TOKEN")
echo "Employees Response: $EMPLOYEES_RESPONSE"
echo ""

# 4. Test Departments API
echo "4. Testing Departments API..."
DEPARTMENTS_RESPONSE=$(curl -s -X GET "$BASE_URL/departments" \
  -H "Authorization: Bearer $TOKEN")
echo "Departments Response: $DEPARTMENTS_RESPONSE"
echo ""

# 5. Test Designations API
echo "5. Testing Designations API..."
DESIGNATIONS_RESPONSE=$(curl -s -X GET "$BASE_URL/designations" \
  -H "Authorization: Bearer $TOKEN")
echo "Designations Response: $DESIGNATIONS_RESPONSE"
echo ""

# 6. Test Invitations API
echo "6. Testing Invitations API..."
INVITATIONS_RESPONSE=$(curl -s -X GET "$BASE_URL/invitations" \
  -H "Authorization: Bearer $TOKEN")
echo "Invitations Response: $INVITATIONS_RESPONSE"
echo ""

# 7. Test Create Employee API
echo "7. Testing Create Employee API..."
CREATE_EMPLOYEE_RESPONSE=$(curl -s -X POST "$BASE_URL/employees" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Test Employee API",
    "email": "test.api@company.com",
    "phone": "+1-555-8888",
    "departmentId": "1",
    "designationId": "1",
    "role": "EMPLOYEE",
    "salary": 45000
  }')
echo "Create Employee Response: $CREATE_EMPLOYEE_RESPONSE"
echo ""

# 8. Test Send Invitation API
echo "8. Testing Send Invitation API..."
SEND_INVITATION_RESPONSE=$(curl -s -X POST "$BASE_URL/invitations/send" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "email": "test.api.invite@mailinator.com",
    "role": "EMPLOYEE",
    "departmentId": "1",
    "designationId": "1",
    "message": "API Test Invitation"
  }')
echo "Send Invitation Response: $SEND_INVITATION_RESPONSE"
echo ""

# 9. Test Leaves API
echo "9. Testing Leaves API..."
LEAVES_RESPONSE=$(curl -s -X GET "$BASE_URL/leaves" \
  -H "Authorization: Bearer $TOKEN")
echo "Leaves Response: $LEAVES_RESPONSE"
echo ""

# 10. Test Health Check
echo "10. Testing Health Check..."
HEALTH_RESPONSE=$(curl -s -X GET "$BASE_URL/health")
echo "Health Response: $HEALTH_RESPONSE"
echo ""

echo "🎉 API Testing Complete!"
echo ""
echo "📧 Check email invitation at: https://www.mailinator.com/v4/public/inboxes.jsp?to=test.api.invite"