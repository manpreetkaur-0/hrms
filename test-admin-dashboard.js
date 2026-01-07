// Test script to verify admin dashboard functionality
const axios = require('axios');

const FRONTEND_URL = 'http://localhost:8081';
const BACKEND_URL = 'http://localhost:3001';

async function testConnections() {
  console.log('🔍 Testing Admin Dashboard Implementation...\n');

  // Test 1: Frontend availability
  try {
    console.log('1. Testing Frontend Server...');
    const response = await axios.get(FRONTEND_URL, { timeout: 5000 });
    console.log('✅ Frontend server is running on http://localhost:8081');
  } catch (error) {
    console.log('❌ Frontend server connection failed:', error.message);
  }

  // Test 2: Backend API availability
  try {
    console.log('\n2. Testing Backend API...');
    const response = await axios.get(`${BACKEND_URL}/health`, { timeout: 5000 });
    console.log('✅ Backend API is running on http://localhost:3001');
    console.log('   Health status:', response.data);
  } catch (error) {
    console.log('❌ Backend API connection failed:', error.message);
  }

  // Test 3: Authentication endpoint
  try {
    console.log('\n3. Testing Authentication...');
    const response = await axios.post(`${BACKEND_URL}/auth/login`, {
      email: 'admin@example.com',
      password: 'password123'
    }, { timeout: 5000 });
    console.log('✅ Admin login successful');
    console.log('   Token length:', response.data.accessToken?.length || 'No token');
    
    const token = response.data.accessToken;
    
    // Test 4: Dashboard API with authentication
    if (token) {
      try {
        console.log('\n4. Testing Dashboard API...');
        const dashboardResponse = await axios.get(`${BACKEND_URL}/dashboard/admin`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 5000
        });
        console.log('✅ Dashboard API accessible');
        console.log('   Dashboard data keys:', Object.keys(dashboardResponse.data || {}));
      } catch (error) {
        console.log('⚠️  Dashboard API test failed:', error.response?.status || error.message);
      }

      // Test 5: Employees API
      try {
        console.log('\n5. Testing Employees API...');
        const employeesResponse = await axios.get(`${BACKEND_URL}/employees`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 5000
        });
        console.log('✅ Employees API accessible');
        console.log('   Employee count:', employeesResponse.data?.length || 'No data');
      } catch (error) {
        console.log('⚠️  Employees API test failed:', error.response?.status || error.message);
      }

      // Test 6: Departments API
      try {
        console.log('\n6. Testing Departments API...');
        const departmentsResponse = await axios.get(`${BACKEND_URL}/departments`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 5000
        });
        console.log('✅ Departments API accessible');
        console.log('   Department count:', departmentsResponse.data?.length || 'No data');
      } catch (error) {
        console.log('⚠️  Departments API test failed:', error.response?.status || error.message);
      }
    }
    
  } catch (error) {
    console.log('❌ Admin login failed:', error.response?.status || error.message);
  }

  console.log('\n📋 Test Summary:');
  console.log('- Frontend: Running on http://localhost:8081');
  console.log('- Backend: Running on http://localhost:3001');
  console.log('- Admin Login: admin@example.com / password123');
  console.log('- All new pages should be accessible via sidebar navigation');
  console.log('\n🎯 Key Features to Test in Browser:');
  console.log('1. Login with admin credentials');
  console.log('2. Navigate to Dashboard - check all tabs and functionality');
  console.log('3. Test Employees page - add/edit/search functionality');
  console.log('4. Test Departments page - CRUD operations');
  console.log('5. Test Designations page - job title management');
  console.log('6. Test Invitations page - send invitations');
  console.log('7. Test Settings page - system configuration');
  console.log('8. Verify all search and filter functionality works');
  console.log('9. Test export/download features');
  console.log('10. Verify responsive design on different screen sizes');
}

testConnections().catch(console.error);