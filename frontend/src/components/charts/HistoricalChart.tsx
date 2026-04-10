import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Brush, Legend
} from 'recharts';
import { format } from 'date-fns';
import { SensorDataPoint } from '../../types';

interface HistoricalChartProps {
  data: SensorDataPoint[];
  parameterName: string;
  unit: string;
  height?: number;
  color?: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#0d1424', border: '1px solid #1e2d4a',
      padding: '8px 12px', borderRadius: 6, fontSize: 11
    }}>
      <div style={{ color: '#6b8ab0' }}>{label}</div>
      <div style={{ color: '#00d4ff', fontWeight: 700, marginTop: 2 }}>
        {Number(payload[0].value).toFixed(3)}
      </div>
    </div>
  );
};

export const HistoricalChart: React.FC<HistoricalChartProps> = ({
  data, parameterName, unit, height = 300, color = '#00d4ff'
}) => {
  const formatted = data.map(d => ({
    ...d,
    formatted: format(new Date(d.timestamp), 'MM/dd HH:mm')
  }));

  return (
    <div>
      <div style={{ marginBottom: 8, fontSize: 12, color: '#6b8ab0' }}>
        {parameterName} <span style={{ color: '#3a5070' }}>({unit})</span>
        <span style={{ marginLeft: 16, color: '#3a5070', fontSize: 10 }}>
          {data.length} data points
        </span>
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={formatted} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" vertical={false} />
          <XAxis dataKey="formatted" tick={{ fill: '#3a5070', fontSize: 9 }}
            tickLine={false} axisLine={false} />
          <YAxis tick={{ fill: '#3a5070', fontSize: 9 }}
            tickLine={false} axisLine={false} width={50}
            tickFormatter={v => Number(v).toFixed(1)} />
          <Tooltip content={<CustomTooltip />} />
          <Line type="monotone" dataKey="value" stroke={color}
            strokeWidth={1.5} dot={false} isAnimationActive={false} />
          <Brush dataKey="formatted" height={20}
            stroke="#1e2d4a" fill="#0a0f1e"
            travellerWidth={6}
            style={{ fontSize: 9, fill: '#3a5070' }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
