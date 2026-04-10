import React, { useState, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { LiveChart } from '../../components/charts/LiveChart';
import { dashboardsApi, stationsApi } from '../../services/api';
import { Dashboard, DashboardWidget, Station } from '../../types';
import { LayoutDashboard, Plus, X, Settings, Save } from 'lucide-react';
import toast from 'react-hot-toast';

const CHART_COLORS = ['#00d4ff', '#00ff88', '#ff6b6b', '#ffd93d', '#c77dff', '#ff9f43', '#74b9ff'];

const inputStyle: React.CSSProperties = {
  background: '#070c18', border: '1px solid #1e2d4a', borderRadius: 7,
  padding: '8px 12px', color: '#e2e8f0', fontSize: 12, outline: 'none',
  fontFamily: "'DM Mono', monospace", width: '100%', boxSizing: 'border-box'
};

export const DashboardPage: React.FC = () => {
  const [dashboards, setDashboards] = useState<Dashboard[]>([]);
  const [activeDash, setActiveDash] = useState<Dashboard | null>(null);
  const [stations, setStations] = useState<Station[]>([]);
  const [showAddWidget, setShowAddWidget] = useState(false);
  const [showCreateDash, setShowCreateDash] = useState(false);
  const [newDashName, setNewDashName] = useState('');
  const [newWidgetParam, setNewWidgetParam] = useState('');
  const [newWidgetTitle, setNewWidgetTitle] = useState('');
  const [loading, setLoading] = useState(true);

  const loadDashboards = () =>
    dashboardsApi.getAll().then((data: Dashboard[]) => {
      setDashboards(data);
      if (data.length && !activeDash) setActiveDash(data[0]);
      else if (activeDash) setActiveDash(data.find(d => d.id === activeDash.id) || data[0] || null);
    });

  useEffect(() => {
    Promise.all([loadDashboards(), stationsApi.getAll().then(setStations)])
      .finally(() => setLoading(false));
  }, []);

  const createDashboard = async () => {
    if (!newDashName.trim()) return;
    try {
      const dash = await dashboardsApi.create(newDashName);
      await loadDashboards();
      setActiveDash(dash);
      setNewDashName('');
      setShowCreateDash(false);
      toast.success('Dashboard created');
    } catch { toast.error('Failed to create dashboard'); }
  };

  const addWidget = async () => {
    if (!activeDash || !newWidgetParam) { toast.error('Select a parameter'); return; }
    try {
      await dashboardsApi.addWidget(activeDash.id, {
        dashboardId: activeDash.id,
        parameterId: newWidgetParam,
        title: newWidgetTitle || undefined,
        positionX: 0, positionY: 0, width: 4, height: 3
      });
      await loadDashboards();
      setNewWidgetParam('');
      setNewWidgetTitle('');
      setShowAddWidget(false);
      toast.success('Widget added');
    } catch { toast.error('Failed to add widget'); }
  };

  const removeWidget = async (widgetId: string) => {
    if (!activeDash) return;
    try {
      await dashboardsApi.deleteWidget(activeDash.id, widgetId);
      await loadDashboards();
      toast.success('Widget removed');
    } catch { toast.error('Failed to remove widget'); }
  };

  if (loading) return (
    <Layout>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, color: '#3a5070', fontSize: 12, letterSpacing: '0.1em' }}>
        LOADING DASHBOARDS...
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', fontFamily: "'DM Mono', monospace" }}>
        {/* Top bar */}
        <div style={{
          borderBottom: '1px solid #1e2d4a', padding: '10px 24px',
          display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0,
          background: '#0d1424'
        }}>
          <LayoutDashboard size={14} color="#00d4ff" />
          <span style={{ fontSize: 12, color: '#6b8ab0', letterSpacing: '0.06em' }}>DASHBOARDS</span>

          {/* Dashboard tabs */}
          <div style={{ display: 'flex', gap: 6, flex: 1, overflowX: 'auto' }}>
            {dashboards.map(d => (
              <button key={d.id} onClick={() => setActiveDash(d)} style={{
                padding: '5px 14px', borderRadius: 6, fontSize: 11, cursor: 'pointer',
                background: activeDash?.id === d.id ? 'rgba(0,212,255,0.12)' : 'transparent',
                border: `1px solid ${activeDash?.id === d.id ? '#00d4ff44' : '#1e2d4a'}`,
                color: activeDash?.id === d.id ? '#00d4ff' : '#4a6fa5',
                fontFamily: 'inherit', whiteSpace: 'nowrap'
              }}>
                {d.name}
              </button>
            ))}
            <button onClick={() => setShowCreateDash(v => !v)} style={{
              padding: '5px 10px', borderRadius: 6, fontSize: 11, cursor: 'pointer',
              background: 'transparent', border: '1px solid #1e2d4a',
              color: '#4a6fa5', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 4
            }}>
              <Plus size={11} /> NEW
            </button>
          </div>

          {activeDash && (
            <button onClick={() => setShowAddWidget(v => !v)} style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px',
              borderRadius: 6, background: 'linear-gradient(135deg, #0066ff, #00d4ff)',
              border: 'none', color: '#fff', fontSize: 10,
              letterSpacing: '0.06em', cursor: 'pointer', fontFamily: 'inherit'
            }}>
              <Plus size={12} /> ADD WIDGET
            </button>
          )}
        </div>

        {/* Create dashboard panel */}
        {showCreateDash && (
          <div style={{ padding: '12px 24px', background: '#0a1222', borderBottom: '1px solid #1e2d4a', display: 'flex', gap: 10, alignItems: 'center' }}>
            <input placeholder="Dashboard name..." value={newDashName}
              onChange={e => setNewDashName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && createDashboard()}
              style={{ ...inputStyle, width: 240 }} />
            <button onClick={createDashboard} style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px',
              borderRadius: 6, background: '#0066ff', border: 'none',
              color: '#fff', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit'
            }}>
              <Save size={12} /> CREATE
            </button>
            <button onClick={() => setShowCreateDash(false)} style={{
              background: 'none', border: 'none', color: '#4a6fa5', cursor: 'pointer', padding: 4
            }}>
              <X size={14} />
            </button>
          </div>
        )}

        {/* Add widget panel */}
        {showAddWidget && activeDash && (
          <div style={{ padding: '14px 24px', background: '#0a1222', borderBottom: '1px solid #1e2d4a', display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            <div>
              <div style={{ fontSize: 10, color: '#4a6fa5', letterSpacing: '0.08em', marginBottom: 5 }}>PARAMETER</div>
              <select value={newWidgetParam} onChange={e => setNewWidgetParam(e.target.value)}
                style={{ ...inputStyle, width: 260 }}>
                <option value="">-- Select Parameter --</option>
                {stations.map(s => (
                  <optgroup key={s.id} label={s.name}>
                    {s.devices.flatMap(d => d.parameters.map(p => (
                      <option key={p.id} value={p.id}>{d.deviceName} › {p.parameterName} ({p.unit})</option>
                    )))}
                  </optgroup>
                ))}
              </select>
            </div>
            <div>
              <div style={{ fontSize: 10, color: '#4a6fa5', letterSpacing: '0.08em', marginBottom: 5 }}>TITLE (OPTIONAL)</div>
              <input value={newWidgetTitle} onChange={e => setNewWidgetTitle(e.target.value)}
                placeholder="Widget title..." style={{ ...inputStyle, width: 180 }} />
            </div>
            <button onClick={addWidget} style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px',
              borderRadius: 6, background: 'linear-gradient(135deg, #0066ff, #00d4ff)',
              border: 'none', color: '#fff', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit'
            }}>
              <Plus size={12} /> ADD
            </button>
            <button onClick={() => setShowAddWidget(false)} style={{
              background: 'none', border: 'none', color: '#4a6fa5', cursor: 'pointer', padding: 4
            }}>
              <X size={14} />
            </button>
          </div>
        )}

        {/* Dashboard widgets grid */}
        <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
          {!activeDash ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 16 }}>
              <LayoutDashboard size={48} color="#1e2d4a" />
              <div style={{ color: '#3a5070', fontSize: 12, letterSpacing: '0.06em' }}>NO DASHBOARDS YET</div>
              <button onClick={() => setShowCreateDash(true)} style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px',
                borderRadius: 8, background: 'linear-gradient(135deg, #0066ff, #00d4ff)',
                border: 'none', color: '#fff', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit'
              }}>
                <Plus size={14} /> CREATE YOUR FIRST DASHBOARD
              </button>
            </div>
          ) : activeDash.widgets.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 16 }}>
              <Settings size={40} color="#1e2d4a" />
              <div style={{ color: '#3a5070', fontSize: 12, letterSpacing: '0.06em' }}>
                EMPTY DASHBOARD — ADD A WIDGET TO GET STARTED
              </div>
              <button onClick={() => setShowAddWidget(true)} style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px',
                borderRadius: 8, background: 'linear-gradient(135deg, #0066ff, #00d4ff)',
                border: 'none', color: '#fff', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit'
              }}>
                <Plus size={14} /> ADD WIDGET
              </button>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(440px, 1fr))',
              gap: 20
            }}>
              {activeDash.widgets.map((widget: DashboardWidget, idx: number) => {
                const color = CHART_COLORS[idx % CHART_COLORS.length];
                return (
                  <div key={widget.id} style={{
                    background: '#0d1424', border: '1px solid #1e2d4a',
                    borderRadius: 10, padding: 20, position: 'relative',
                    borderTop: `2px solid ${color}`
                  }}>
                    {/* Widget header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                      <span style={{ fontSize: 11, color: '#6b8ab0', letterSpacing: '0.04em' }}>
                        {widget.title || widget.parameterName}
                      </span>
                      <button onClick={() => removeWidget(widget.id)} style={{
                        background: 'none', border: 'none', color: '#3a5070',
                        cursor: 'pointer', padding: 2
                      }}>
                        <X size={13} />
                      </button>
                    </div>
                    <LiveChart
                      parameterId={widget.parameterId}
                      parameterName={widget.parameterName}
                      unit={widget.unit}
                      color={color}
                      height={190}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};
