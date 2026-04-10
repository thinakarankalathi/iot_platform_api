import React, { useState, useEffect, useCallback } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { format } from 'date-fns';
import { dataApi } from '../../services/api';
import { useLiveParameter } from '../../hooks/useSignalR';
import { SensorDataPoint } from '../../types';

interface LiveChartProps {
  parameterId: string;
  parameterName: string;
  unit: string;
  height?: number;
  color?: string;
  maxPoints?: number;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#0d1424', border: '1px solid #1e2d4a',
      padding: '8px 12px', borderRadius: 6, fontSize: 11
    }}>
      <div style={{ color: '#4a6fa5', marginBottom: 4 }}>
        {label ? format(new Date(label), 'HH:mm:ss') : ''}
      </div>
      <div style={{ color: payload[0]?.color, fontWeight: 600 }}>
        {payload[0]?.value?.toFixed(3)} {payload[0]?.payload?.unit}
      </div>
    </div>
  );
};

export const LiveChart: React.FC<LiveChartProps> = ({
  parameterId, parameterName, unit,
  height = 200, color = '#00d4ff', maxPoints = 60
}) => {
  const [data, setData] = useState<(SensorDataPoint & { unit?: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [latest, setLatest] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    dataApi.getLive(parameterId, maxPoints)
      .then(res => {
        setData(res.data.map((d: SensorDataPoint) => ({ ...d, unit })));
        if (res.data.length) setLatest(res.data[res.data.length - 1].value);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [parameterId, unit, maxPoints]);

  const handleNewPoint = useCallback((incoming: any) => {
    setLatest(incoming.value);
    setData(prev => {
      const newPoint = { timestamp: incoming.timestamp, value: incoming.value, unit };
      const next = [...prev, newPoint];
      return next.length > maxPoints ? next.slice(-maxPoints) : next;
    });
  }, [unit, maxPoints]);

  useLiveParameter(parameterId, handleNewPoint);

  const avg = data.length ? data.reduce((s, d) => s + d.value, 0) / data.length : null;

  if (loading) return (
    <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4a6fa5', fontSize: 12 }}>
      Loading...
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
        <span style={{ fontSize: 11, color: '#4a6fa5', letterSpacing: '0.06em' }}>{parameterName.toUpperCase()}</span>
        <span style={{ fontSize: 22, fontWeight: 700, color, fontFamily: 'monospace' }}>
          {latest !== null ? latest.toFixed(2) : '--'}
          <span style={{ fontSize: 11, color: '#4a6fa5', marginLeft: 4 }}>{unit}</span>
        </span>
      </div>

      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" />
          <XAxis
            dataKey="timestamp"
            tickFormatter={v => format(new Date(v), 'HH:mm:ss')}
            tick={{ fill: '#4a6fa5', fontSize: 9 }}
            tickLine={false}
            axisLine={{ stroke: '#1a2540' }}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fill: '#4a6fa5', fontSize: 9 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={v => v.toFixed(1)}
          />
          <Tooltip content={<CustomTooltip />} />
          {avg !== null && (
            <ReferenceLine y={avg} stroke="#1e2d4a" strokeDasharray="4 4" />
          )}
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
            activeDot={{ r: 3, fill: color, stroke: '#0a0f1e', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>

      {avg !== null && (
        <div style={{ marginTop: 4, fontSize: 10, color: '#4a6fa5', textAlign: 'right' }}>
          avg: {avg.toFixed(2)} {unit}
        </div>
      )}
    </div>
  );
};
