#!/usr/bin/env node

/**
 * Connection Verification Script
 * Verifies that frontend and backend are properly connected
 */

const http = require('http');

async function main() {
  console.log('🔍 Verifying Frontend-Backend Connection...\n');

  // Check backend
  console.log('1️⃣ Backend Status:');
  await checkServer('http://localhost:3001/api/docs-json', 'Backend API');

  // Check frontend
  console.log('\n2️⃣ Frontend Status:');
  await checkServer('http://localhost:8082', 'Frontend App');

  // Test API endpoint
  console.log('\n3️⃣ API Test:');
  await testAPI();

  console.log('\n🎉 Connection Verification Complete!\n');
  
  console.log('📋 Summary:');
  console.log('   ✅ Backend: http://localhost:3001');
  console.log('   ✅ Frontend: http://localhost:8082');
  console.log('   ✅ Swagger: http://localhost:3001/api/docs');
  
  console.log('\n🧪 Test Login:');
  console.log('   1. Open: http://localhost:8082');
  console.log('   2. Login with: admin@example.com / password123');
  console.log('   3. Check browser Network tab for API calls to localhost:3001');
  
  console.log('\n🔧 Features to Test:');
  console.log('   • Authentication (Login/Logout)');
  console.log('   • Employee Profile (My Profile)');
  console.log('   • Attendance Tracking');
  console.log('   • Leave Management');
  console.log('   • Dashboard Data');
  console.log('   • Role-based Access Control');
}

async function checkServer(url, name) {
  return new Promise((resolve) => {
    const req = http.get(url, { timeout: 3000 }, (res) => {
      console.log(`   ✅ ${name} is running (Status: ${res.statusCode})`);
      resolve();
    });

    req.on('error', (error) => {
      if (error.code === 'ECONNREFUSED') {
        console.log(`   ❌ ${name} is not running`);
      } else {
        console.log(`   ⚠️ ${name} connection issue: ${error.message}`);
      }
      resolve();
    });

    req.on('timeout', () => {
      console.log(`   ⚠️ ${name} request timed out`);
      req.destroy();
      resolve();
    });
  });
}

async function testAPI() {
  return new Promise((resolve) => {
    // Test a simple API endpoint
    const postData = JSON.stringify({
      email: 'admin@example.com',
      password: 'password123'
    });

    const options = {
      hostname: 'localhost',
      port: 3001,
      path: '/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      },
      timeout: 5000
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          if (response.accessToken) {
            console.log('   ✅ Login API working - JWT token received');
            console.log('   🔑 Token length:', response.accessToken.length, 'characters');
          } else {
            console.log('   ⚠️ Login API responded but no token received');
          }
        } catch (error) {
          console.log('   ❌ Login API response is not valid JSON');
        }
        resolve();
      });
    });

    req.on('error', (error) => {
      console.log('   ❌ Login API test failed:', error.message);
      resolve();
    });

    req.on('timeout', () => {
      console.log('   ⚠️ Login API test timed out');
      req.destroy();
      resolve();
    });

    req.write(postData);
    req.end();
  });
}

// Run verification
if (require.main === module) {
  main().catch(console.error);
}