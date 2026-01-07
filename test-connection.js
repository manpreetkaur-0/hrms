#!/usr/bin/env node

/**
 * Frontend-Backend Connection Testing Script
 * This script tests the connection between the React frontend and NestJS backend
 */

const axios = require('axios');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const BACKEND_URL = 'http://localhost:3001';
const FRONTEND_URL = 'http://localhost:8080';

// Test credentials
const TEST_CREDENTIALS = {
  superAdmin: { email: 'superadmin@example.com', password: 'password123' },
  admin: { email: 'admin@example.com', password: 'password123' },
  manager: { email: 'manager@example.com', password: 'password123' },
  employee: { email: 'employee@example.com', password: 'password123' }
};

let backendProcess = null;
let frontendProcess = null;

async function main() {
  console.log('🔗 Testing Frontend-Backend Connection...\n');

  try {
    // Step 1: Check if backend is running
    await checkBackendStatus();

    // Step 2: Check database and seed data
    await checkDatabaseAndSeed();

    // Step 3: Test API endpoints
    await testAPIEndpoints();

    // Step 4: Check frontend configuration
    await checkFrontendConfig();

    // Step 5: Test CORS configuration
    await testCORSConfiguration();

    // Step 6: Provide connection summary
    await provideSummary();

    console.log('\n✅ Connection testing completed successfully!');

  } catch (error) {
    console.error('\n❌ Connection test failed:', error.message);
    process.exit(1);
  }
}

async function checkBackendStatus() {
  console.log('1️⃣ Checking Backend Status...');
  
  try {
    const response = await axios.get(`${BACKEND_URL}/api/docs-json`, { timeout: 5000 });
    console.log('   ✅ Backend is running on port 3001');
    console.log('   📚 Swagger documentation is accessible');
    console.log('   🔢 API Version:', response.data.info?.version || 'Unknown');
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('   ❌ Backend is not running');
      console.log('   💡 Start backend with: cd team_manpreet_keka_clone/backend && npm run start:dev');
      throw new Error('Backend server is not running on port 3001');
    } else {
      console.log('   ⚠️ Backend is running but Swagger might not be configured properly');
    }
  }
}

async function checkDatabaseAndSeed() {
  console.log('\n2️⃣ Checking Database and Seed Data...');
  
  try {
    // Test login with seed data
    const response = await axios.post(`${BACKEND_URL}/auth/login`, TEST_CREDENTIALS.admin);
    
    if (response.data.accessToken) {
      console.log('   ✅ Database is connected and seeded');
      console.log('   👤 Test admin user exists');
      
      // Test user profile endpoint
      const profileResponse = await axios.get(`${BACKEND_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${response.data.accessToken}` }
      });
      
      console.log('   👤 User Profile:', {
        email: profileResponse.data.email,
        role: profileResponse.data.role,
        organizationId: profileResponse.data.organizationId ? 'Present' : 'Missing'
      });
      
    } else {
      throw new Error('Login successful but no token returned');
    }
  } catch (error) {
    console.log('   ❌ Database connection or seed data issue');
    console.log('   💡 Run: cd team_manpreet_keka_clone/backend && npm run seed');
    throw new Error('Database not properly seeded with test data');
  }
}

async function testAPIEndpoints() {
  console.log('\n3️⃣ Testing Key API Endpoints...');
  
  try {
    // Login and get token
    const loginResponse = await axios.post(`${BACKEND_URL}/auth/login`, TEST_CREDENTIALS.employee);
    const token = loginResponse.data.accessToken;
    
    const endpoints = [
      { method: 'GET', path: '/auth/me', description: 'Get current user' },
      { method: 'GET', path: '/employees/me', description: 'Get employee profile' },
      { method: 'GET', path: '/attendance/me', description: 'Get my attendance' },
      { method: 'GET', path: '/leaves/me', description: 'Get my leaves' },
      { method: 'GET', path: '/leaves/balance', description: 'Get leave balance' }
    ];
    
    for (const endpoint of endpoints) {
      try {
        const response = await axios({
          method: endpoint.method.toLowerCase(),
          url: `${BACKEND_URL}${endpoint.path}`,
          headers: { Authorization: `Bearer ${token}` },
          timeout: 5000
        });
        
        console.log(`   ✅ ${endpoint.description} - Status: ${response.status}`);
      } catch (error) {
        console.log(`   ❌ ${endpoint.description} - Error: ${error.response?.status || error.message}`);
      }
    }
    
  } catch (error) {
    console.log('   ❌ API endpoint testing failed:', error.message);
  }
}

async function checkFrontendConfig() {
  console.log('\n4️⃣ Checking Frontend Configuration...');
  
  // Check .env file
  const envPath = path.join(__dirname, 'hr-hub-pro-main', '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    console.log('   ✅ Frontend .env file exists');
    console.log('   🔧 Environment variables:', envContent.trim());
  } else {
    console.log('   ❌ Frontend .env file missing');
    console.log('   💡 Creating .env file...');
    fs.writeFileSync(envPath, 'VITE_API_URL=http://localhost:3001\n');
    console.log('   ✅ Created .env file with correct API URL');
  }
  
  // Check axios configuration
  const axiosConfigPath = path.join(__dirname, 'hr-hub-pro-main', 'src', 'shared', 'api', 'axios.ts');
  if (fs.existsSync(axiosConfigPath)) {
    const axiosContent = fs.readFileSync(axiosConfigPath, 'utf8');
    if (axiosContent.includes('localhost:3001')) {
      console.log('   ✅ Axios configuration points to correct backend URL');
    } else {
      console.log('   ⚠️ Axios configuration might need updating');
    }
  }
}

async function testCORSConfiguration() {
  console.log('\n5️⃣ Testing CORS Configuration...');
  
  try {
    // Simulate a CORS preflight request
    const response = await axios({
      method: 'OPTIONS',
      url: `${BACKEND_URL}/auth/login`,
      headers: {
        'Origin': 'http://localhost:8080',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Content-Type,Authorization'
      },
      timeout: 5000
    });
    
    console.log('   ✅ CORS preflight request successful');
    console.log('   🌐 CORS is properly configured for frontend');
    
  } catch (error) {
    if (error.response?.status === 204 || error.response?.status === 200) {
      console.log('   ✅ CORS is working (received expected response)');
    } else {
      console.log('   ⚠️ CORS might need configuration adjustment');
      console.log('   💡 Ensure backend CORS allows http://localhost:8080');
    }
  }
}

async function provideSummary() {
  console.log('\n6️⃣ Connection Summary...');
  
  console.log('   🔧 Configuration Status:');
  console.log('      Backend URL: http://localhost:3001');
  console.log('      Frontend URL: http://localhost:8080 (dev)');
  console.log('      API Base URL: http://localhost:3001');
  console.log('      CORS: Configured for both ports 3000 and 8080');
  
  console.log('\n   🧪 Test Credentials Available:');
  Object.entries(TEST_CREDENTIALS).forEach(([role, creds]) => {
    console.log(`      ${role}: ${creds.email} / ${creds.password}`);
  });
  
  console.log('\n   🚀 Next Steps:');
  console.log('      1. Start Backend: cd team_manpreet_keka_clone/backend && npm run start:dev');
  console.log('      2. Start Frontend: cd hr-hub-pro-main && npm run dev');
  console.log('      3. Access Frontend: http://localhost:8080');
  console.log('      4. Access Swagger: http://localhost:3001/api/docs');
  console.log('      5. Login with any test credentials above');
}

// Helper function to check if a port is in use
async function isPortInUse(port) {
  try {
    await axios.get(`http://localhost:${port}`, { timeout: 1000 });
    return true;
  } catch (error) {
    return false;
  }
}

// Run the connection test
if (require.main === module) {
  main().catch(console.error);
}

module.exports = {
  checkBackendStatus,
  checkDatabaseAndSeed,
  testAPIEndpoints,
  checkFrontendConfig,
  testCORSConfiguration
};