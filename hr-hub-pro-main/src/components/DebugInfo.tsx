import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const DebugInfo: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle>Debug Information</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <p><strong>Authenticated:</strong> {isAuthenticated ? 'Yes' : 'No'}</p>
          <p><strong>User:</strong> {user ? JSON.stringify(user, null, 2) : 'None'}</p>
          <p><strong>Role:</strong> {user?.role || 'None'}</p>
          <p><strong>Email:</strong> {user?.email || 'None'}</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default DebugInfo;