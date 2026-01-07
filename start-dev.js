#!/usr/bin/env node

/**
 * Development Startup Script
 * Starts both backend and frontend servers for development
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const BACKEND_DIR = path.join(__dirname, 'team_manpreet_keka_clone', 'backend');
const FRONTEND_DIR = path.join(__dirname, 'hr-hub-pro-main');

let backendProcess = null;
let frontendProcess = null;

async function main() {
  console.log('🚀 Starting HRMS Development Environment...\n');

  // Check if directories exist
  if (!fs.existsSync(BACKEND_DIR)) {
    console.error('❌ Backend directory not found:', BACKEND_DIR);
    process.exit(1);
  }

  if (!fs.existsSync(FRONTEND_DIR)) {
    console.error('❌ Frontend directory not found:', FRONTEND_DIR);
    process.exit(1);
  }

  // Setup graceful shutdown
  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);

  try {
    // Step 1: Check and install dependencies
    await checkDependencies();

    // Step 2: Setup database
    await setupDatabase();

    // Step 3: Start backend
    await startBackend();

    // Step 4: Wait a bit for backend to start
    await sleep(3000);

    // Step 5: Start frontend
    await startFrontend();

    // Step 6: Show status
    showStatus();

    // Keep the process running
    process.stdin.resume();

  } catch (error) {
    console.error('❌ Startup failed:', error.message);
    cleanup();
    process.exit(1);
  }
}

async function checkDependencies() {
  console.log('1️⃣ Checking Dependencies...');

  // Check backend dependencies
  const backendPackageJson = path.join(BACKEND_DIR, 'package.json');
  const backendNodeModules = path.join(BACKEND_DIR, 'node_modules');
  
  if (!fs.existsSync(backendNodeModules)) {
    console.log('   📦 Installing backend dependencies...');
    await runCommand('npm', ['install'], BACKEND_DIR);
  } else {
    console.log('   ✅ Backend dependencies are installed');
  }

  // Check frontend dependencies
  const frontendPackageJson = path.join(FRONTEND_DIR, 'package.json');
  const frontendNodeModules = path.join(FRONTEND_DIR, 'node_modules');
  
  if (!fs.existsSync(frontendNodeModules)) {
    console.log('   📦 Installing frontend dependencies...');
    await runCommand('npm', ['install'], FRONTEND_DIR);
  } else {
    console.log('   ✅ Frontend dependencies are installed');
  }
}

async function setupDatabase() {
  console.log('\n2️⃣ Setting up Database...');

  try {
    // Generate Prisma client
    console.log('   🔧 Generating Prisma client...');
    await runCommand('npx', ['prisma', 'generate'], BACKEND_DIR);

    // Run migrations
    console.log('   🗄️ Running database migrations...');
    await runCommand('npx', ['prisma', 'migrate', 'dev'], BACKEND_DIR);

    // Seed database
    console.log('   🌱 Seeding database with test data...');
    await runCommand('npm', ['run', 'seed'], BACKEND_DIR);

    console.log('   ✅ Database setup completed');
  } catch (error) {
    console.log('   ⚠️ Database setup had issues, but continuing...');
    console.log('   💡 You may need to setup PostgreSQL and update DATABASE_URL in .env');
  }
}

async function startBackend() {
  console.log('\n3️⃣ Starting Backend Server...');

  return new Promise((resolve, reject) => {
    backendProcess = spawn('npm', ['run', 'start:dev'], {
      cwd: BACKEND_DIR,
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: true
    });

    let backendReady = false;

    backendProcess.stdout.on('data', (data) => {
      const output = data.toString();
      console.log(`   [BACKEND] ${output.trim()}`);
      
      if (output.includes('Application is running on') || output.includes('Nest application successfully started')) {
        if (!backendReady) {
          backendReady = true;
          console.log('   ✅ Backend server started successfully');
          resolve();
        }
      }
    });

    backendProcess.stderr.on('data', (data) => {
      const output = data.toString();
      if (!output.includes('ExperimentalWarning')) {
        console.log(`   [BACKEND ERROR] ${output.trim()}`);
      }
    });

    backendProcess.on('error', (error) => {
      console.error('   ❌ Backend process error:', error.message);
      reject(error);
    });

    backendProcess.on('exit', (code) => {
      if (code !== 0 && code !== null) {
        console.log(`   ⚠️ Backend process exited with code ${code}`);
      }
    });

    // Timeout after 30 seconds
    setTimeout(() => {
      if (!backendReady) {
        console.log('   ⚠️ Backend taking longer than expected to start');
        resolve(); // Continue anyway
      }
    }, 30000);
  });
}

async function startFrontend() {
  console.log('\n4️⃣ Starting Frontend Server...');

  return new Promise((resolve, reject) => {
    frontendProcess = spawn('npm', ['run', 'dev'], {
      cwd: FRONTEND_DIR,
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: true
    });

    let frontendReady = false;

    frontendProcess.stdout.on('data', (data) => {
      const output = data.toString();
      console.log(`   [FRONTEND] ${output.trim()}`);
      
      if (output.includes('Local:') || output.includes('ready in')) {
        if (!frontendReady) {
          frontendReady = true;
          console.log('   ✅ Frontend server started successfully');
          resolve();
        }
      }
    });

    frontendProcess.stderr.on('data', (data) => {
      const output = data.toString();
      console.log(`   [FRONTEND] ${output.trim()}`);
    });

    frontendProcess.on('error', (error) => {
      console.error('   ❌ Frontend process error:', error.message);
      reject(error);
    });

    frontendProcess.on('exit', (code) => {
      if (code !== 0 && code !== null) {
        console.log(`   ⚠️ Frontend process exited with code ${code}`);
      }
    });

    // Timeout after 30 seconds
    setTimeout(() => {
      if (!frontendReady) {
        console.log('   ⚠️ Frontend taking longer than expected to start');
        resolve(); // Continue anyway
      }
    }, 30000);
  });
}

function showStatus() {
  console.log('\n🎉 Development Environment Ready!\n');
  
  console.log('📊 Server Status:');
  console.log('   Backend:  http://localhost:3001');
  console.log('   Frontend: http://localhost:8080');
  console.log('   Swagger:  http://localhost:3001/api/docs');
  
  console.log('\n🧪 Test Credentials:');
  console.log('   Super Admin: superadmin@example.com / password123');
  console.log('   Admin:       admin@example.com / password123');
  console.log('   Manager:     manager@example.com / password123');
  console.log('   Employee:    employee@example.com / password123');
  
  console.log('\n🔧 Quick Actions:');
  console.log('   • Open Frontend: http://localhost:8080');
  console.log('   • Test APIs: http://localhost:3001/api/docs');
  console.log('   • Stop servers: Ctrl+C');
  
  console.log('\n📝 Logs will appear below...\n');
}

function cleanup() {
  console.log('\n🛑 Shutting down servers...');
  
  if (backendProcess) {
    backendProcess.kill('SIGTERM');
    console.log('   ✅ Backend server stopped');
  }
  
  if (frontendProcess) {
    frontendProcess.kill('SIGTERM');
    console.log('   ✅ Frontend server stopped');
  }
  
  console.log('   👋 Goodbye!');
  process.exit(0);
}

function runCommand(command, args, cwd) {
  return new Promise((resolve, reject) => {
    const process = spawn(command, args, {
      cwd,
      stdio: 'inherit',
      shell: true
    });

    process.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Command failed with exit code ${code}`));
      }
    });

    process.on('error', reject);
  });
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Run the startup script
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { main, cleanup };