import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface DepartmentMetrics {
  id: string;
  name: string;
  employeeCount: number;
  attendanceRate: number;
  leaveUtilization: number;
  manager: string;
}

interface DepartmentChartProps {
  departments: DepartmentMetrics[];
  metric: 'HEADCOUNT' | 'ATTENDANCE' | 'LEAVE_UTILIZATION';
  chartType?: 'bar' | 'pie';
}

const COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--secondary))',
  'hsl(var(--success))',
  'hsl(var(--warning))',
  'hsl(var(--info))',
  'hsl(var(--destructive))',
];

export const DepartmentChart: React.FC<DepartmentChartProps> = ({ 
  departments, 
  metric, 
  chartType = 'bar' 
}) => {
  const getMetricValue = (dept: DepartmentMetrics) => {
    switch (metric) {
      case 'HEADCOUNT':
        return dept.employeeCount;
      case 'ATTENDANCE':
        return dept.attendanceRate;
      case 'LEAVE_UTILIZATION':
        return dept.leaveUtilization || 0;
      default:
        return 0;
    }
  };

  const getMetricLabel = () => {
    switch (metric) {
      case 'HEADCOUNT':
        return 'Employee Count';
      case 'ATTENDANCE':
        return 'Attendance Rate (%)';
      case 'LEAVE_UTILIZATION':
        return 'Leave Utilization (%)';
      default:
        return 'Value';
    }
  };

  const formatValue = (value: number) => {
    switch (metric) {
      case 'HEADCOUNT':
        return value.toString();
      case 'ATTENDANCE':
      case 'LEAVE_UTILIZATION':
        return `${value}%`;
      default:
        return value.toString();
    }
  };

  const chartData = departments.map(dept => ({
    name: dept.name,
    value: getMetricValue(dept),
    fullName: dept.name,
    manager: dept.manager,
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium text-foreground">{data.fullName}</p>
          <p className="text-sm text-primary">
            {getMetricLabel()}: {formatValue(data.value)}
          </p>
          <p className="text-sm text-muted-foreground">
            Manager: {data.manager}
          </p>
        </div>
      );
    }
    return null;
  };

  if (!departments || departments.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        <div className="text-center">
          <p className="text-lg font-medium">No department data available</p>
          <p className="text-sm">Department metrics will appear here once data is available</p>
        </div>
      </div>
    );
  }

  if (chartType === 'pie') {
    return (
      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, value }) => `${name}: ${formatValue(value)}`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
          <XAxis 
            dataKey="name" 
            className="text-xs text-muted-foreground"
            angle={-45}
            textAnchor="end"
            height={60}
          />
          <YAxis 
            tickFormatter={formatValue}
            className="text-xs text-muted-foreground"
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar 
            dataKey="value" 
            fill="hsl(var(--primary))"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DepartmentChart;