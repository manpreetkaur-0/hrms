import React from 'react';

export const EmployeesPageTest: React.FC = () => {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Employees Page Test</h1>
      <p>This is a test page to verify the route is working.</p>
      <div className="mt-4 p-4 bg-gray-100 rounded">
        <p>If you can see this, the routing is working.</p>
        <p>Port should be: 8080</p>
        <p>URL should be: http://localhost:8080/employees</p>
      </div>
    </div>
  );
};

export default EmployeesPageTest;