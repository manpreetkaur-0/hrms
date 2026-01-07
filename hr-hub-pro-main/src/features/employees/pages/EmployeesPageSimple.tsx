import React from 'react';
import { useAuth } from '@/hooks/useAuth';

export const EmployeesPageSimple: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Employees Page</h1>
      <p>This is a simple test page to verify routing works.</p>
      <div className="mt-4 p-4 bg-gray-100 rounded">
        <h2 className="font-semibold">Debug Info:</h2>
        <p>User: {user?.email}</p>
        <p>Role: {user?.role}</p>
        <p>Authenticated: {user ? 'Yes' : 'No'}</p>
      </div>
      <div className="mt-4">
        <button className="bg-blue-500 text-white px-4 py-2 rounded">
          Test Button
        </button>
      </div>
    </div>
  );
};

export default EmployeesPageSimple;