import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const LoginTest: React.FC = () => {
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('password123');
  const [isLoading, setIsLoading] = useState(false);
  const { login, user, isAuthenticated, logout } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    console.log('🧪 Test Login - Starting with:', { email, password });
    
    try {
      const success = await login({ email, password });
      console.log('🧪 Test Login - Result:', success);
    } catch (error) {
      console.error('🧪 Test Login - Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    console.log('🧪 Test Logout');
    logout();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>🧪 Login Test Component</CardTitle>
          <CardDescription>
            Test the authentication functionality with detailed logging
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isAuthenticated ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="password123"
                />
              </div>
              
              <Button 
                type="submit" 
                className="w-full" 
                disabled={isLoading}
              >
                {isLoading ? 'Logging in...' : 'Test Login'}
              </Button>
              
              <div className="text-xs text-gray-500 space-y-1">
                <p><strong>Test Credentials:</strong></p>
                <p>Admin: admin@example.com / password123</p>
                <p>Manager: manager@example.com / password123</p>
                <p>Employee: employee@example.com / password123</p>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <h3 className="font-medium text-green-800">✅ Login Successful!</h3>
                <div className="mt-2 text-sm text-green-700">
                  <p><strong>Email:</strong> {user?.email}</p>
                  <p><strong>Role:</strong> {user?.role}</p>
                  <p><strong>ID:</strong> {user?.id}</p>
                  {user?.organizationId && (
                    <p><strong>Organization:</strong> {user.organizationId}</p>
                  )}
                </div>
              </div>
              
              <Button onClick={handleLogout} variant="outline" className="w-full">
                Test Logout
              </Button>
            </div>
          )}
          
          <div className="text-xs text-gray-400 border-t pt-4">
            <p><strong>Debug Info:</strong></p>
            <p>Check browser console for detailed logs</p>
            <p>API Base URL: {import.meta.env.VITE_API_URL || 'http://localhost:3001'}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};