const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

async function testEmailInvitation() {
  try {
    console.log('Testing email invitation system...');
    
    // Login as admin
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@example.com',
      password: 'password123'
    });
    
    console.log('✅ Admin login successful');
    const token = loginResponse.data.accessToken;
    
    // Send invitation
    const invitationData = {
      email: 'test@mailinator.com', // Use mailinator for testing
      role: 'EMPLOYEE',
      departmentId: '1',
      designationId: '1',
      message: 'Welcome to our team!'
    };
    
    const inviteResponse = await axios.post(`${BASE_URL}/invitations/send`, invitationData, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ Invitation sent successfully');
    console.log('Response:', inviteResponse.data);
    console.log('📧 Check email at: https://www.mailinator.com/v4/public/inboxes.jsp?to=test');
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testEmailInvitation();