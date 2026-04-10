import React, { useEffect, useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { LiveChart } from '../../components/charts/LiveChart';
import { stationsApi } from '../../services/api';
import { Station, Parameter } from '../../types';
import { Activity, ChevronDown, ChevronRight } from 'lucide-react';

const CHART_COLORS = ['#00d4ff', '#00ff88', '#ff6b6b', '#ffd93d', '#c77dff', '#ff9f43'];

export const LiveDataPage: React.FC = () => {
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [selectedParams, setSelectedParams] = useState<Set<string>>(new Set());

  useEffect(() => {
    stationsApi.getAll().then((data: Station[]) => {
      setStations(data);
      // Auto-expand first station and select first few parameters
      const firstStation = data[0];
      if (firstStation) {
        setExpanded({ [firstStation.id]: true });
        const allParams = data.flatMap(s => s.devices.flatMap(d => d.parameters));
        setSelectedParams(new Set(allParams.slice(0, 4).map(p => p.id)));
      }
    }).finally(() => setLoading(false));
  }, []);

  const allParams: Array<Parameter & { stationName: string; deviceName: string; colorIdx: number }> = [];
  let colorIdx = 0;
  stations.forEach(s => s.devices.forEach(d =>
    d.parameters.forEach(p => allParams.push({
      ...p, stationName: s.name, deviceName: d.deviceName, colorIdx: colorIdx++
    }))
  ));

  const toggle = (id: string) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  const toggleParam = (id: string) =>
    setSelectedParams(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const visibleParams = allParams.filter(p => selectedParams.has(p.id));

  if (loading) return (
    <Layout>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, color: '#3a5070', fontSize: 12, letterSpacing: '0.1em' }}>
        LOADING PARAMETERS...
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div style={{ display: 'flex', height: '100%' }}>
        {/* Parameter selector sidebar */}
        <div style={{
          width: 220, background: '#0d1424', borderRight: '1px solid #1e2d4a',
          overflow: 'auto', flexShrink: 0
        }}>
          <div style={{ padding: '16px 16px 8px', fontSize: 10, color: '#3a5070', letterSpacing: '0.1em', borderBottom: '1px solid #1e2d4a' }}>
            PARAMETERS
          </div>
          {stations.map(station => (
            <div key={station.id}>
              <button onClick={() => toggle(station.id)} style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 6,
                padding: '8px 12px', background: 'none', border: 'none',
                color: '#6b8ab0', cursor: 'pointer', fontSize: 11, textAlign: 'left',
                letterSpacing: '0.04em'
              }}>
                {expanded[station.id] ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                {station.name}
              </button>
              {expanded[station.id] && station.devices.map(device => (
                <div key={device.id}>
                  <div style={{ padding: '4px 28px', fontSize: 10, color: '#3a5070', letterSpacing: '0.04em' }}>
                    {device.deviceName}
                  </div>
                  {device.parameters.map(param => {
                    const pp = allParams.find(p => p.id === param.id);
                    const color = CHART_COLORS[pp?.colorIdx ?? 0 % CHART_COLORS.length];
                    return (
                      <button key={param.id} onClick={() => toggleParam(param.id)} style={{
                        width: '100%', display: 'flex', alignItems: 'center', gap: 8,
                        padding: '5px 28px', background: 'none', border: 'none',
                        color: selectedParams.has(param.id) ? '#e2e8f0' : '#3a5070',
                        cursor: 'pointer', fontSize: 11, textAlign: 'left'
                      }}>
                        <div style={{
                          width: 8, height: 8, borderRadius: 2,
                          background: selectedParams.has(param.id) ? color : '#1e2d4a',
                          flexShrink: 0
                        }} />
                        <div>
                          <div>{param.parameterName}</div>
                          <div style={{ fontSize: 9, color: '#3a5070' }}>{param.unit}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Charts area */}
        <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
          <div style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Activity size={16} color="#00d4ff" />
            <h1 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#fff', letterSpacing: '0.04em' }}>
              LIVE MONITORING
            </h1>
            <div style={{
              marginLeft: 'auto', fontSize: 10, color: '#3a5070',
              letterSpacing: '0.08em'
            }}>
              {visibleParams.length} PARAMETER{visibleParams.length !== 1 ? 'S' : ''} ACTIVE
            </div>
          </div>

          {visibleParams.length === 0 ? (
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', height: 300, gap: 12
            }}>
              <Activity size={32} color="#1e2d4a" />
              <div style={{ color: '#3a5070', fontSize: 12, letterSpacing: '0.06em' }}>
                SELECT PARAMETERS FROM THE LEFT PANEL
              </div>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: visibleParams.length === 1 ? '1fr' : 'repeat(auto-fill, minmax(480px, 1fr))',
              gap: 20
            }}>
              {visibleParams.map(p => (
                <div key={p.id} style={{
                  background: '#0d1424', border: '1px solid #1e2d4a',
                  borderRadius: 10, padding: 20,
                  borderTop: `2px solid ${CHART_COLORS[p.colorIdx % CHART_COLORS.length]}`
                }}>
                  <div style={{ fontSize: 9, color: '#3a5070', letterSpacing: '0.08em', marginBottom: 2 }}>
                    {p.stationName} › {p.deviceName}
                  </div>
                  <LiveChart
                    parameterId={p.id}
                    parameterName={p.parameterName}
                    unit={p.unit}
                    color={CHART_COLORS[p.colorIdx % CHART_COLORS.length]}
                    height={200}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};
