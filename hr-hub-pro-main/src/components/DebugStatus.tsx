import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { api } from '@/shared/api';

interface StatusCheck {
  name: string;
  status: 'checking' | 'success' | 'error';
  message: string;
  details?: any;
}

export const DebugStatus: React.FC = () => {
  const [checks, setChecks] = useState<StatusCheck[]>([
    { name: 'Environment Variables', status: 'checking', message: 'Checking...' },
    { name: 'Backend Connection', status: 'checking', message: 'Checking...' },
    { name: 'Login API', status: 'checking', message: 'Checking...' },
    { name: 'User Profile API', status: 'checking', message: 'Checking...' },
  ]);

  const updateCheck = (name: string, status: StatusCheck['status'], message: string, details?: any) => {
    setChecks(prev => prev.map(check => 
      check.name === name ? { ...check, status, message, details } : check
    ));
  };

  const runChecks = async () => {
    console.log('🔍 Starting system checks...');

    // Check 1: Environment Variables
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      updateCheck('Environment Variables', 'success', `API URL: ${apiUrl}`, { apiUrl });
      console.log('✅ Environment check passed:', { apiUrl });
    } catch (error) {
      updateCheck('Environment Variables', 'error', 'Failed to read environment variables');
      console.error('❌ Environment check failed:', error);
    }

    // Check 2: Backend Connection
    try {
      const response = await fetch('http://localhost:3001/api/docs-json');
      if (response.ok) {
        const data = await response.json();
        updateCheck('Backend Connection', 'success', `Connected (${data.info.title} v${data.info.version})`);
        console.log('✅ Backend connection check passed');
      } else {
        updateCheck('Backend Connection', 'error', `HTTP ${response.status}: ${response.statusText}`);
        console.error('❌ Backend connection check failed:', response.status);
      }
    } catch (error: any) {
      updateCheck('Backend Connection', 'error', error.message);
      console.error('❌ Backend connection check failed:', error);
    }

    // Check 3: Login API
    try {
      const response = await api.post('/auth/login', {
        email: 'admin@example.com',
        password: 'password123'
      });
      
      if (response.data.accessToken) {
        updateCheck('Login API', 'success', 'Login successful, token received', {
          tokenLength: response.data.accessToken.length
        });
        console.log('✅ Login API check passed');

        // Check 4: User Profile API (using the token from login)
        try {
          localStorage.setItem('access_token', response.data.accessToken);
          const userResponse = await api.get('/auth/me');
          
          if (userResponse.data.email) {
            updateCheck('User Profile API', 'success', `Profile loaded: ${userResponse.data.email}`, userResponse.data);
            console.log('✅ User profile API check passed');
          } else {
            updateCheck('User Profile API', 'error', 'Invalid user data received');
            console.error('❌ User profile API check failed: Invalid data');
          }
        } catch (error: any) {
          updateCheck('User Profile API', 'error', error.message);
          console.error('❌ User profile API check failed:', error);
        }
      } else {
        updateCheck('Login API', 'error', 'No access token in response');
        console.error('❌ Login API check failed: No token');
      }
    } catch (error: any) {
      updateCheck('Login API', 'error', error.message);
      console.error('❌ Login API check failed:', error);
      updateCheck('User Profile API', 'error', 'Skipped (login failed)');
    }
  };

  useEffect(() => {
    runChecks();
  }, []);

  const getStatusColor = (status: StatusCheck['status']) => {
    switch (status) {
      case 'success': return 'text-green-600 bg-green-50 border-green-200';
      case 'error': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-blue-600 bg-blue-50 border-blue-200';
    }
  };

  const getStatusIcon = (status: StatusCheck['status']) => {
    switch (status) {
      case 'success': return '✅';
      case 'error': return '❌';
      default: return '🔄';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>🔍 System Debug Status</CardTitle>
            <CardDescription>
              Comprehensive system check to identify authentication issues
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {checks.map((check) => (
                <div
                  key={check.name}
                  className={`p-4 rounded-lg border ${getStatusColor(check.status)}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-lg">{getStatusIcon(check.status)}</span>
                      <div>
                        <h3 className="font-medium">{check.name}</h3>
                        <p className="text-sm opacity-75">{check.message}</p>
                      </div>
                    </div>
                  </div>
                  
                  {check.details && (
                    <div className="mt-3 p-3 bg-white bg-opacity-50 rounded text-xs font-mono">
                      <pre>{JSON.stringify(check.details, null, 2)}</pre>
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            <div className="mt-6 flex space-x-4">
              <Button onClick={runChecks} variant="outline">
                🔄 Run Checks Again
              </Button>
              <Button onClick={() => window.location.href = '/test-login'}>
                🧪 Go to Login Test
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>📋 Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button 
                onClick={() => window.open('http://localhost:3001/api/docs', '_blank')}
                variant="outline"
                className="justify-start"
              >
                📚 Open Swagger API Docs
              </Button>
              
              <Button 
                onClick={() => {
                  localStorage.clear();
                  window.location.reload();
                }}
                variant="outline"
                className="justify-start"
              >
                🧹 Clear Storage & Reload
              </Button>
              
              <Button 
                onClick={() => window.location.href = '/auth/login'}
                variant="outline"
                className="justify-start"
              >
                🔐 Go to Login Page
              </Button>
              
              <Button 
                onClick={() => console.log('Current localStorage:', {
                  access_token: localStorage.getItem('access_token'),
                  user: localStorage.getItem('user')
                })}
                variant="outline"
                className="justify-start"
              >
                🔍 Log Storage Contents
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>ℹ️ System Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h4 className="font-medium mb-2">Frontend</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>URL: {window.location.origin}</li>
                  <li>API URL: {import.meta.env.VITE_API_URL || 'http://localhost:3001'}</li>
                  <li>Environment: {import.meta.env.MODE}</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium mb-2">Expected Backend</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>URL: http://localhost:3001</li>
                  <li>Swagger: http://localhost:3001/api/docs</li>
                  <li>Health: http://localhost:3001/api/docs-json</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};