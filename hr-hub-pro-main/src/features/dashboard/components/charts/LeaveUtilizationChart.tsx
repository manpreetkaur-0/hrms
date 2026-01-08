import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

interface LeaveData {
  type: string;
  used: number;
  total: number;
  pending: number;
  department?: string;
}

interface LeaveUtilizationChartProps {
  data: LeaveData[];
  chartType?: 'pie' | 'bar';
  groupBy?: 'type' | 'department';
}

const LEAVE_COLORS = {
  'Annual Leave': 'hsl(var(--primary))',
  'Sick Leave': 'hsl(var(--destructive))',
  'Personal Leave': 'hsl(var(--warning))',
  'Maternity Leave': 'hsl(var(--success))',
  'Paternity Leave': 'hsl(var(--info))',
  'Emergency Leave': 'hsl(var(--secondary))',
};

export const LeaveUtilizationChart: React.FC<LeaveUtilizationChartProps> = ({ 
  data, 
  chartType = 'pie',
  groupBy = 'type'
}) => {
  const getColor = (type: string, index: number) => {
    return LEAVE_COLORS[type as keyof typeof LEAVE_COLORS] || `hsl(${(index * 60) % 360}, 70%, 50%)`;
  };

  const chartData = data.map((item, index) => ({
    name: groupBy === 'type' ? item.type : item.department || 'Unknown',
    value: item.used,
    total: item.total,
    pending: item.pending,
    utilization: Math.round((item.used / item.total) * 100),
    color: getColor(item.type, index),
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium text-foreground">{data.name}</p>
          <p className="text-sm text-primary">
            Used: {data.value}/{data.total} days
          </p>
          <p className="text-sm text-success">
            Utilization: {data.utilization}%
          </p>
          {data.pending > 0 && (
            <p className="text-sm text-warning">
              Pending: {data.pending} days
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        <div className="text-center">
          <p className="text-lg font-medium">No leave data available</p>
          <p className="text-sm">Leave utilization data will appear here once records are available</p>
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
              label={({ name, utilization }) => `${name}: ${utilization}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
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

export default LeaveUtilizationChart;