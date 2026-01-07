const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

async function testHRLogin() {
  try {
    console.log('Testing HR login...');
    
    // Login as HR
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'hr@example.com',
      password: 'password123'
    });
    
    console.log('✅ HR Login successful');
    console.log('Access Token:', loginResponse.data.accessToken ? 'Present' : 'Missing');
    
    const token = loginResponse.data.accessToken;
    
    // Test HR dashboard endpoint
    const dashboardResponse = await axios.get(`${BASE_URL}/dashboard/hr`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ HR Dashboard endpoint accessible');
    console.log('Dashboard data:', JSON.stringify(dashboardResponse.data, null, 2));
    
    // Test HR access to employees
    const employeesResponse = await axios.get(`${BASE_URL}/employees`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ HR can access employees list');
    console.log('Employees count:', employeesResponse.data.length);
    
    // Test HR access to leaves
    const leavesResponse = await axios.get(`${BASE_URL}/leaves`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ HR can access leaves');
    console.log('Leaves count:', leavesResponse.data.length);
    
    // Test HR access to attendance
    const attendanceResponse = await axios.get(`${BASE_URL}/attendance/pending-approvals`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ HR can access attendance approvals');
    console.log('Pending attendance count:', attendanceResponse.data.length);
    
    console.log('\n🎉 All HR role tests passed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testHRLogin();