const axios = require('axios');

const BASE_URL = 'http://localhost:3001';
let adminToken = '';

async function testAdminAPIs() {
  try {
    console.log('🚀 Testing Admin APIs...\n');
    
    // 1. Login as Admin
    console.log('1. Testing Admin Login...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@example.com',
      password: 'password123'
    });
    
    if (loginResponse.data.accessToken) {
      adminToken = loginResponse.data.accessToken;
      console.log('✅ Admin login successful');
      console.log('Token:', adminToken.substring(0, 50) + '...');
    } else {
      console.log('❌ Admin login failed - no token');
      return;
    }

    const headers = { 'Authorization': `Bearer ${adminToken}` };

    // 2. Test Dashboard API
    console.log('\n2. Testing Dashboard API...');
    try {
      const dashboardResponse = await axios.get(`${BASE_URL}/dashboard/admin`, { headers });
      console.log('✅ Admin dashboard API working');
      console.log('Dashboard data:', JSON.stringify(dashboardResponse.data, null, 2));
    } catch (error) {
      console.log('❌ Admin dashboard API failed:', error.response?.data || error.message);
    }

    // 3. Test Employees API
    console.log('\n3. Testing Employees API...');
    try {
      const employeesResponse = await axios.get(`${BASE_URL}/employees`, { headers });
      console.log('✅ Employees list API working');
      console.log('Employees count:', employeesResponse.data.length);
      console.log('Sample employee:', JSON.stringify(employeesResponse.data[0], null, 2));
    } catch (error) {
      console.log('❌ Employees list API failed:', error.response?.data || error.message);
    }

    // 4. Test Departments API
    console.log('\n4. Testing Departments API...');
    try {
      const departmentsResponse = await axios.get(`${BASE_URL}/departments`, { headers });
      console.log('✅ Departments list API working');
      console.log('Departments count:', departmentsResponse.data.length);
      console.log('Sample department:', JSON.stringify(departmentsResponse.data[0], null, 2));
    } catch (error) {
      console.log('❌ Departments list API failed:', error.response?.data || error.message);
    }

    // 5. Test Designations API
    console.log('\n5. Testing Designations API...');
    try {
      const designationsResponse = await axios.get(`${BASE_URL}/designations`, { headers });
      console.log('✅ Designations list API working');
      console.log('Designations count:', designationsResponse.data.length);
      console.log('Sample designation:', JSON.stringify(designationsResponse.data[0], null, 2));
    } catch (error) {
      console.log('❌ Designations list API failed:', error.response?.data || error.message);
    }

    // 6. Test Invitations API
    console.log('\n6. Testing Invitations API...');
    try {
      const invitationsResponse = await axios.get(`${BASE_URL}/invitations`, { headers });
      console.log('✅ Invitations list API working');
      console.log('Invitations count:', invitationsResponse.data.length);
    } catch (error) {
      console.log('❌ Invitations list API failed:', error.response?.data || error.message);
    }

    // 7. Test Create Employee API
    console.log('\n7. Testing Create Employee API...');
    try {
      const newEmployee = {
        name: 'Test Employee',
        email: 'test.employee@company.com',
        phone: '+1-555-9999',
        departmentId: '1',
        designationId: '1',
        role: 'EMPLOYEE',
        salary: 50000
      };
      
      const createResponse = await axios.post(`${BASE_URL}/employees`, newEmployee, { headers });
      console.log('✅ Create employee API working');
      console.log('Created employee:', JSON.stringify(createResponse.data, null, 2));
    } catch (error) {
      console.log('❌ Create employee API failed:', error.response?.data || error.message);
    }

    // 8. Test Send Invitation API
    console.log('\n8. Testing Send Invitation API...');
    try {
      const invitation = {
        email: 'test.invite@mailinator.com',
        role: 'EMPLOYEE',
        departmentId: '1',
        designationId: '1',
        message: 'Welcome to our team!'
      };
      
      const inviteResponse = await axios.post(`${BASE_URL}/invitations/send`, invitation, { headers });
      console.log('✅ Send invitation API working');
      console.log('Invitation sent:', JSON.stringify(inviteResponse.data, null, 2));
    } catch (error) {
      console.log('❌ Send invitation API failed:', error.response?.data || error.message);
    }

    // 9. Test Leaves API
    console.log('\n9. Testing Leaves API...');
    try {
      const leavesResponse = await axios.get(`${BASE_URL}/leaves`, { headers });
      console.log('✅ Leaves list API working');
      console.log('Leaves count:', leavesResponse.data.length);
    } catch (error) {
      console.log('❌ Leaves list API failed:', error.response?.data || error.message);
    }

    // 10. Test Attendance API
    console.log('\n10. Testing Attendance API...');
    try {
      const attendanceResponse = await axios.get(`${BASE_URL}/attendance/pending-approvals`, { headers });
      console.log('✅ Attendance API working');
      console.log('Pending attendance count:', attendanceResponse.data.length);
    } catch (error) {
      console.log('❌ Attendance API failed:', error.response?.data || error.message);
    }

    // 11. Test Payroll API
    console.log('\n11. Testing Payroll API...');
    try {
      const payrollResponse = await axios.get(`${BASE_URL}/payroll/summary`, { headers });
      console.log('✅ Payroll API working');
      console.log('Payroll summary:', JSON.stringify(payrollResponse.data, null, 2));
    } catch (error) {
      console.log('❌ Payroll API failed:', error.response?.data || error.message);
    }

    // 12. Test Reports API
    console.log('\n12. Testing Reports API...');
    try {
      const reportsResponse = await axios.get(`${BASE_URL}/reports/attendance`, { headers });
      console.log('✅ Reports API working');
    } catch (error) {
      console.log('❌ Reports API failed:', error.response?.data || error.message);
    }

    console.log('\n🎉 API Testing Complete!');
    console.log('\n📧 Check email invitation at: https://www.mailinator.com/v4/public/inboxes.jsp?to=test.invite');

  } catch (error) {
    console.error('💥 Critical error during API testing:', error.message);
  }
}

// Run the tests
testAdminAPIs();