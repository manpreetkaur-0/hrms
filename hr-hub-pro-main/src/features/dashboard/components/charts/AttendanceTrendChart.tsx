import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AttendanceTrendData {
  date: string;
  attendanceRate: number;
  totalEmployees: number;
  presentCount: number;
}

interface AttendanceTrendChartProps {
  data: AttendanceTrendData[];
  period: 'WEEK' | 'MONTH' | 'QUARTER';
}

export const AttendanceTrendChart: React.FC<AttendanceTrendChartProps> = ({ data, period }) => {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    switch (period) {
      case 'WEEK':
        return date.toLocaleDateString('en-US', { weekday: 'short' });
      case 'MONTH':
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      case 'QUARTER':
        return date.toLocaleDateString('en-US', { month: 'short' });
      default:
        return date.toLocaleDateString();
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium text-foreground">{formatDate(label)}</p>
          <p className="text-sm text-success">
            Attendance: {data.attendanceRate}%
          </p>
          <p className="text-sm text-muted-foreground">
            Present: {data.presentCount}/{data.totalEmployees}
          </p>
        </div>
      );
    }
    return null;
  };

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        <div className="text-center">
          <p className="text-lg font-medium">No attendance data available</p>
          <p className="text-sm">Data will appear here once attendance records are available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
          <XAxis 
            dataKey="date" 
            tickFormatter={formatDate}
            className="text-xs text-muted-foreground"
          />
          <YAxis 
            domain={[0, 100]}
            tickFormatter={(value) => `${value}%`}
            className="text-xs text-muted-foreground"
          />
          <Tooltip content={<CustomTooltip />} />
          <Line 
            type="monotone" 
            dataKey="attendanceRate" 
            stroke="hsl(var(--primary))" 
            strokeWidth={2}
            dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, stroke: 'hsl(var(--primary))', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AttendanceTrendChart;