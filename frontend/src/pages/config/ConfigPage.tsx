import React, { useEffect, useState, useCallback } from 'react';
import { stationsApi, devicesApi, parametersApi, deviceKeysApi } from '../../services/api';
import { Station, DeviceAuthKey, DeviceAuthKeyCreated } from '../../types';
import { Layout } from '../../components/layout/Layout';
import { useAuthStore } from '../../context/authStore';
import toast from 'react-hot-toast';
import {
  Settings, Plus, Trash2, ChevronDown, ChevronRight,
  Server, Cpu, Activity, Key, RefreshCw, Copy,
  AlertTriangle, Eye, EyeOff, X, CheckCircle, Clock
} from 'lucide-react';

// ─── Shared styles ──────────────────────────────────────────
const s: Record<string, React.CSSProperties> = {
  page:       { padding: 28, fontFamily: "'DM Mono', monospace", flex: 1, overflow: 'auto' },
  header:     { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title:      { margin: 0, fontSize: 16, fontWeight: 600, color: '#fff', letterSpacing: '0.04em' },
  card:       { background: '#0d1424', border: '1px solid #1e2d4a', borderRadius: 10, marginBottom: 14, overflow: 'hidden' },
  label:      { display: 'block', fontSize: 10, color: '#4a6fa5', letterSpacing: '0.08em', marginBottom: 5 },
  input:      { background: '#070c18', border: '1px solid #1e2d4a', borderRadius: 6, padding: '8px 12px', color: '#e2e8f0', fontSize: 12, outline: 'none', fontFamily: "'DM Mono', monospace", width: '100%', boxSizing: 'border-box' as const },
  inlineForm: { background: '#070c18', border: '1px dashed #1e2d4a', borderRadius: 7, padding: '14px 16px', margin: '10px 0 0' },
  badge:      { fontSize: 9, padding: '2px 8px', borderRadius: 4, letterSpacing: '0.05em' },
  iconBtn:    { background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex', alignItems: 'center' },
  overlay:    { position: 'fixed' as const, inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 },
  modal:      { background: '#0d1424', border: '1px solid #1e2d4a', borderRadius: 12, padding: '28px 32px', width: '100%', maxWidth: 480 },
};

const PrimaryBtn = ({ onClick, children, disabled }: { onClick: () => void; children: React.ReactNode; disabled?: boolean }) => (
  <button onClick={onClick} disabled={disabled} style={{
    display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
    background: disabled ? '#0a1828' : 'linear-gradient(135deg, #0066ff, #00d4ff)',
    border: 'none', borderRadius: 6, color: '#fff', fontSize: 10,
    letterSpacing: '0.06em', cursor: disabled ? 'not-allowed' : 'pointer',
    fontFamily: 'inherit', fontWeight: 600
  }}>
    {children}
  </button>
);

const DangerBtn = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => (
  <button onClick={onClick} style={{
    display: 'flex', alignItems: 'center', gap: 5, padding: '5px 10px',
    background: 'rgba(255,80,80,0.08)', border: '1px solid #440000',
    borderRadius: 5, color: '#ff6060', cursor: 'pointer', fontSize: 10,
    fontFamily: 'inherit', letterSpacing: '0.04em'
  }}>
    {children}
  </button>
);

// ─── API Key revealed modal (shown once after generation) ────
const KeyRevealModal: React.FC<{
  keyData: DeviceAuthKeyCreated;
  serverBase: string;
  onClose: () => void;
}> = ({ keyData, serverBase, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [showKey, setShowKey] = useState(false);

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const deviceConfig = `# Device Configuration
SERVER_URL=${serverBase}
DEVICE_ID=${keyData.deviceStringId}
API_KEY=${keyData.fullApiKey}

# Ingest endpoint
POST ${serverBase}/api/data/ingest
Header: X-Api-Key: ${keyData.fullApiKey}`;

  return (
    <div style={s.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ ...s.modal, maxWidth: 560 }}>
        {/* Warning banner */}
        <div style={{
          display: 'flex', gap: 10, background: 'rgba(255,180,0,0.08)',
          border: '1px solid rgba(255,180,0,0.3)', borderRadius: 8,
          padding: '12px 14px', marginBottom: 20
        }}>
          <AlertTriangle size={16} color="#ffb400" style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <div style={{ fontSize: 11, color: '#ffb400', fontWeight: 700, letterSpacing: '0.06em' }}>
              COPY THIS KEY NOW
            </div>
            <div style={{ fontSize: 10, color: '#8a6b00', marginTop: 3, lineHeight: 1.5 }}>
              This is the only time the full API key will be shown. It cannot be retrieved again.
              Store it securely before closing this dialog.
            </div>
          </div>
        </div>

        <div style={{ fontSize: 13, color: '#fff', fontWeight: 600, marginBottom: 4 }}>
          {keyData.deviceName}
        </div>
        <div style={{ fontSize: 10, color: '#3a5070', marginBottom: 20 }}>
          {keyData.stationName} · Device ID: {keyData.deviceStringId}
        </div>

        {/* Full API key */}
        <div style={{ marginBottom: 16 }}>
          <label style={s.label}>FULL API KEY</label>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{
              ...s.input, flex: 1, letterSpacing: '0.05em', wordBreak: 'break-all',
              color: showKey ? '#00d4ff' : '#3a5070',
              fontFamily: 'monospace', padding: '10px 12px', minHeight: 42
            }}>
              {showKey ? keyData.fullApiKey : '•'.repeat(Math.min(keyData.fullApiKey.length, 48))}
            </div>
            <button onClick={() => setShowKey(v => !v)} style={{ ...s.iconBtn, color: '#4a6fa5' }}>
              {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
            <button onClick={() => copy(keyData.fullApiKey)} style={{
              ...s.iconBtn, padding: '8px 12px',
              background: copied ? 'rgba(0,255,136,0.1)' : 'rgba(0,212,255,0.1)',
              border: `1px solid ${copied ? '#00ff88' : '#00d4ff33'}`,
              borderRadius: 6, color: copied ? '#00ff88' : '#00d4ff', gap: 5
            }}>
              {copied ? <CheckCircle size={13} /> : <Copy size={13} />}
              <span style={{ fontSize: 10 }}>{copied ? 'COPIED' : 'COPY'}</span>
            </button>
          </div>
        </div>

        {/* Device config snippet */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <label style={s.label}>DEVICE CONFIGURATION SNIPPET</label>
            <button onClick={() => copy(deviceConfig)} style={{
              fontSize: 9, color: '#3a5070', background: 'none', border: 'none',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontFamily: 'inherit'
            }}>
              <Copy size={10} /> COPY ALL
            </button>
          </div>
          <pre style={{
            background: '#070c18', border: '1px solid #1e2d4a', borderRadius: 7,
            padding: '12px 14px', fontSize: 10, color: '#6b8ab0',
            margin: 0, overflowX: 'auto', lineHeight: 1.8, whiteSpace: 'pre-wrap',
            wordBreak: 'break-all'
          }}>
            {deviceConfig}
          </pre>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button onClick={onClose} style={{
            padding: '9px 20px', borderRadius: 7,
            background: '#0066ff', border: 'none',
            color: '#fff', fontSize: 11, cursor: 'pointer',
            fontFamily: 'inherit', fontWeight: 600, letterSpacing: '0.06em'
          }}>
            I HAVE SAVED THE KEY
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Auth Keys section for a device ──────────────────────────
const DeviceAuthKeysSection: React.FC<{
  deviceDbId: string;
  deviceId: string;
  isAdmin: boolean;
}> = ({ deviceDbId, deviceId, isAdmin }) => {
  const [keys, setKeys] = useState<DeviceAuthKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [description, setDescription] = useState('');
  const [showGenForm, setShowGenForm] = useState(false);
  const [newKey, setNewKey] = useState<DeviceAuthKeyCreated | null>(null);

  const serverBase = window.location.origin.replace(':3000', ':5000').replace(':5173', ':5000');

  const load = useCallback(() => {
    deviceKeysApi.getForDevice(deviceDbId)
      .then(setKeys)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [deviceDbId]);

  useEffect(() => { load(); }, [load]);

  const generate = async () => {
    setGenerating(true);
    try {
      const result: DeviceAuthKeyCreated = await deviceKeysApi.generate(deviceDbId, description || undefined);
      setNewKey(result);
      setShowGenForm(false);
      setDescription('');
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to generate key');
    } finally {
      setGenerating(false);
    }
  };

  const revoke = async (keyId: string) => {
    if (!confirm('Revoke this API key? The device will stop sending data immediately.')) return;
    try {
      await deviceKeysApi.revoke(keyId);
      toast.success('Key revoked');
      load();
    } catch {
      toast.error('Failed to revoke key');
    }
  };

  const fmtDate = (d?: string) => d ? new Date(d).toLocaleString() : '—';

  return (
    <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #0f1c34' }}>
      {/* Section header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, color: '#4a6fa5', letterSpacing: '0.08em' }}>
          <Key size={12} />
          API AUTH KEYS
          {keys.some(k => k.isActive) && (
            <span style={{ ...s.badge, background: 'rgba(0,255,136,0.1)', color: '#00ff88', border: '1px solid #004422' }}>
              ACTIVE
            </span>
          )}
          {!keys.some(k => k.isActive) && keys.length > 0 && (
            <span style={{ ...s.badge, background: 'rgba(255,80,80,0.1)', color: '#ff6060', border: '1px solid #440000' }}>
              NO ACTIVE KEY
            </span>
          )}
        </div>
        {isAdmin && (
          <button onClick={() => setShowGenForm(v => !v)} style={{
            display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px',
            background: 'rgba(0,212,255,0.08)', border: '1px solid #00d4ff33',
            borderRadius: 5, color: '#00d4ff', cursor: 'pointer',
            fontSize: 9, letterSpacing: '0.06em', fontFamily: 'inherit'
          }}>
            <RefreshCw size={10} />
            {keys.some(k => k.isActive) ? 'ROTATE KEY' : 'GENERATE KEY'}
          </button>
        )}
      </div>

      {/* Generate form */}
      {showGenForm && isAdmin && (
        <div style={{ ...s.inlineForm, marginBottom: 10 }}>
          <div style={{ fontSize: 10, color: '#ffb400', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
            <AlertTriangle size={11} />
            Generating a new key will automatically revoke any existing active key.
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <label style={s.label}>KEY DESCRIPTION (OPTIONAL)</label>
              <input value={description} onChange={e => setDescription(e.target.value)}
                placeholder="e.g. Field unit #3, replaced 2024-05..."
                style={s.input} />
            </div>
            <PrimaryBtn onClick={generate} disabled={generating}>
              <Key size={11} />
              {generating ? 'GENERATING...' : 'GENERATE'}
            </PrimaryBtn>
            <button onClick={() => setShowGenForm(false)} style={{ ...s.iconBtn, color: '#4a6fa5' }}>
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Keys list */}
      {loading ? (
        <div style={{ fontSize: 10, color: '#3a5070', padding: '4px 0' }}>Loading keys...</div>
      ) : keys.length === 0 ? (
        <div style={{
          fontSize: 10, color: '#3a5070', padding: '10px 12px',
          background: '#070c18', borderRadius: 6, border: '1px dashed #1e2d4a',
          textAlign: 'center'
        }}>
          No API keys generated yet.{isAdmin ? ' Generate one to allow this device to send data.' : ''}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {keys.map(key => (
            <div key={key.id} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 10px', borderRadius: 6,
              background: key.isActive ? 'rgba(0,212,255,0.04)' : 'rgba(0,0,0,0.2)',
              border: `1px solid ${key.isActive ? '#00d4ff22' : '#0f1c34'}`,
            }}>
              {/* Status dot */}
              <div style={{
                width: 7, height: 7, borderRadius: '50%', flexShrink: 0,
                background: key.isActive ? '#00ff88' : '#2a3d5e',
                boxShadow: key.isActive ? '0 0 5px #00ff88' : 'none'
              }} />

              {/* Key prefix */}
              <code style={{ fontSize: 11, color: key.isActive ? '#00d4ff' : '#3a5070', letterSpacing: '0.08em' }}>
                {key.keyPrefix}••••••••
              </code>

              {/* Meta */}
              <div style={{ flex: 1, fontSize: 9, color: '#3a5070' }}>
                {key.description && <span style={{ color: '#4a6fa5', marginRight: 8 }}>{key.description}</span>}
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <Clock size={8} /> {fmtDate(key.createdAt)}
                </span>
                {key.lastUsedAt && (
                  <span style={{ marginLeft: 10, color: '#00ff8866', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    last used {fmtDate(key.lastUsedAt)}
                  </span>
                )}
              </div>

              {/* Status badge */}
              <span style={{
                ...s.badge,
                background: key.isActive ? 'rgba(0,255,136,0.1)' : 'rgba(60,60,60,0.3)',
                color: key.isActive ? '#00ff88' : '#3a5070',
                border: `1px solid ${key.isActive ? '#004422' : '#1e2d4a'}`
              }}>
                {key.isActive ? 'ACTIVE' : 'REVOKED'}
              </span>

              {/* Revoke button */}
              {isAdmin && key.isActive && (
                <DangerBtn onClick={() => revoke(key.id)}>
                  <X size={10} /> REVOKE
                </DangerBtn>
              )}
            </div>
          ))}
        </div>
      )}

      {/* One-time key reveal modal */}
      {newKey && (
        <KeyRevealModal
          keyData={newKey}
          serverBase={serverBase}
          onClose={() => setNewKey(null)}
        />
      )}
    </div>
  );
};

// ─── Main ConfigPage ─────────────────────────────────────────
export const ConfigPage: React.FC = () => {
  const [stations, setStations] = useState<Station[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [expandedDevices, setExpandedDevices] = useState<Record<string, boolean>>({});
  const { isAdmin } = useAuthStore();
  const admin = isAdmin();

  const [addStation, setAddStation] = useState(false);
  const [addDevice, setAddDevice] = useState<string | null>(null);
  const [addParam, setAddParam] = useState<string | null>(null);
  const [stationForm, setStationForm] = useState({ name: '', description: '', location: '' });
  const [deviceForm, setDeviceForm] = useState({ deviceId: '', deviceName: '' });
  const [paramForm, setParamForm] = useState({ parameterId: '', parameterName: '', unit: '' });

  const load = useCallback(() => stationsApi.getAll().then(setStations), []);
  useEffect(() => { load(); }, [load]);

  const handleAddStation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await stationsApi.create(stationForm);
      toast.success('Station created');
      setAddStation(false);
      setStationForm({ name: '', description: '', location: '' });
      load();
    } catch { toast.error('Failed to create station'); }
  };

  const handleDeleteStation = async (id: string) => {
    if (!confirm('Delete this station and ALL its devices, parameters and data?')) return;
    try { await stationsApi.delete(id); toast.success('Station deleted'); load(); }
    catch { toast.error('Failed'); }
  };

  const handleAddDevice = async (e: React.FormEvent, stationId: string) => {
    e.preventDefault();
    try {
      await devicesApi.create({ ...deviceForm, stationId });
      toast.success('Device added');
      setAddDevice(null);
      setDeviceForm({ deviceId: '', deviceName: '' });
      load();
    } catch { toast.error('Failed to add device'); }
  };

  const handleDeleteDevice = async (id: string) => {
    if (!confirm('Delete this device and all its parameters?')) return;
    try { await devicesApi.delete(id); toast.success('Device deleted'); load(); }
    catch { toast.error('Failed'); }
  };

  const handleAddParam = async (e: React.FormEvent, deviceId: string) => {
    e.preventDefault();
    try {
      await parametersApi.create({ ...paramForm, deviceId });
      toast.success('Parameter added');
      setAddParam(null);
      setParamForm({ parameterId: '', parameterName: '', unit: '' });
      load();
    } catch { toast.error('Failed to add parameter'); }
  };

  const handleDeleteParam = async (id: string) => {
    if (!confirm('Delete this parameter and all its recorded data?')) return;
    try { await parametersApi.delete(id); toast.success('Parameter deleted'); load(); }
    catch { toast.error('Failed'); }
  };

  return (
    <Layout>
      <div style={s.page}>
        {/* Header */}
        <div style={s.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Settings size={16} color="#00d4ff" />
            <h1 style={s.title}>CONFIGURATION</h1>
          </div>
          {admin && (
            <PrimaryBtn onClick={() => setAddStation(v => !v)}>
              <Plus size={12} /> ADD STATION
            </PrimaryBtn>
          )}
        </div>

        {/* Add Station form */}
        {addStation && admin && (
          <div style={{ ...s.card, padding: 20, marginBottom: 20 }}>
            <div style={{ fontSize: 11, color: '#6b8ab0', letterSpacing: '0.08em', marginBottom: 14 }}>NEW STATION</div>
            <form onSubmit={handleAddStation}>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                {[
                  { key: 'name', label: 'STATION NAME *', placeholder: 'Main Plant' },
                  { key: 'description', label: 'DESCRIPTION', placeholder: 'Optional' },
                  { key: 'location', label: 'LOCATION', placeholder: 'Building A' },
                ].map(({ key, label, placeholder }) => (
                  <div key={key} style={{ flex: '1 1 160px' }}>
                    <label style={s.label}>{label}</label>
                    <input value={(stationForm as any)[key]} required={key === 'name'}
                      placeholder={placeholder}
                      onChange={e => setStationForm(f => ({ ...f, [key]: e.target.value }))}
                      style={s.input} />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <PrimaryBtn onClick={() => {}}><Plus size={11} /> CREATE STATION</PrimaryBtn>
                <button type="button" onClick={() => setAddStation(false)} style={{ ...s.iconBtn, color: '#4a6fa5', fontSize: 11 }}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Stations list */}
        {stations.length === 0 ? (
          <div style={{ ...s.card, padding: '60px 20px', textAlign: 'center' }}>
            <Server size={40} color="#1e2d4a" style={{ margin: '0 auto 12px' }} />
            <div style={{ color: '#3a5070', fontSize: 12, letterSpacing: '0.06em' }}>NO STATIONS CONFIGURED</div>
            {admin && <div style={{ color: '#3a5070', fontSize: 10, marginTop: 6 }}>Click "ADD STATION" to get started.</div>}
          </div>
        ) : stations.map(station => (
          <div key={station.id} style={s.card}>
            {/* Station header */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '14px 18px', cursor: 'pointer',
              borderBottom: expanded[station.id] ? '1px solid #1e2d4a' : 'none',
              background: expanded[station.id] ? 'rgba(0,212,255,0.03)' : 'transparent'
            }} onClick={() => setExpanded(p => ({ ...p, [station.id]: !p[station.id] }))}>
              {expanded[station.id] ? <ChevronDown size={14} color="#3a5070" /> : <ChevronRight size={14} color="#3a5070" />}
              <Server size={14} color="#00d4ff" />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, color: '#e2e8f0', fontWeight: 600 }}>{station.name}</div>
                {station.description && <div style={{ fontSize: 10, color: '#3a5070', marginTop: 2 }}>{station.description}</div>}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 10, color: '#3a5070' }}>{station.devices.length} device(s)</span>
                {station.location && (
                  <span style={{ ...s.badge, background: 'rgba(0,212,255,0.06)', color: '#3a5070', border: '1px solid #1e2d4a' }}>
                    {station.location}
                  </span>
                )}
                <span style={{
                  ...s.badge,
                  background: station.isActive ? 'rgba(0,255,136,0.08)' : 'rgba(60,60,60,0.2)',
                  color: station.isActive ? '#00ff88' : '#3a5070',
                  border: `1px solid ${station.isActive ? '#004422' : '#1e2d4a'}`
                }}>
                  {station.isActive ? 'ACTIVE' : 'INACTIVE'}
                </span>
                {admin && (
                  <button onClick={e => { e.stopPropagation(); handleDeleteStation(station.id); }}
                    style={{ ...s.iconBtn, color: '#3a5070' }}>
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>

            {/* Station body */}
            {expanded[station.id] && (
              <div style={{ padding: '14px 18px' }}>
                {/* Devices */}
                {station.devices.map(device => (
                  <div key={device.id} style={{
                    background: '#0a1020', borderRadius: 8, marginBottom: 10,
                    border: '1px solid #0f1c34', overflow: 'hidden'
                  }}>
                    {/* Device header */}
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '10px 14px', cursor: 'pointer',
                      background: expandedDevices[device.id] ? 'rgba(0,212,255,0.03)' : 'transparent'
                    }} onClick={() => setExpandedDevices(p => ({ ...p, [device.id]: !p[device.id] }))}>
                      {expandedDevices[device.id] ? <ChevronDown size={12} color="#3a5070" /> : <ChevronRight size={12} color="#3a5070" />}
                      <Cpu size={12} color="#c77dff" />
                      <div style={{ flex: 1 }}>
                        <span style={{ fontSize: 12, color: '#c8d8f0', fontWeight: 500 }}>{device.deviceName}</span>
                        <span style={{ fontSize: 10, color: '#3a5070', marginLeft: 8 }}>ID: {device.deviceId}</span>
                      </div>
                      <span style={{ fontSize: 10, color: '#3a5070' }}>{device.parameters.length} param(s)</span>
                      {admin && (
                        <button onClick={e => { e.stopPropagation(); handleDeleteDevice(device.id); }}
                          style={{ ...s.iconBtn, color: '#3a5070' }}>
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>

                    {/* Device expanded body */}
                    {expandedDevices[device.id] && (
                      <div style={{ padding: '10px 14px 14px' }}>
                        {/* Parameters */}
                        <div style={{ fontSize: 9, color: '#3a5070', letterSpacing: '0.08em', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Activity size={10} /> PARAMETERS
                        </div>
                        {device.parameters.length === 0 && (
                          <div style={{ fontSize: 10, color: '#3a5070', marginBottom: 8 }}>No parameters defined.</div>
                        )}
                        {device.parameters.map(param => (
                          <div key={param.id} style={{
                            display: 'flex', alignItems: 'center', gap: 8,
                            padding: '6px 8px', borderRadius: 5,
                            background: 'rgba(255,255,255,0.02)', marginBottom: 4
                          }}>
                            <div style={{ flex: 1 }}>
                              <span style={{ fontSize: 11, color: '#c8d8f0' }}>{param.parameterName}</span>
                              <span style={{ fontSize: 9, color: '#3a5070', marginLeft: 8 }}>ID: {param.parameterId}</span>
                            </div>
                            <span style={{ ...s.badge, background: 'rgba(0,212,255,0.08)', color: '#00d4ff', border: '1px solid #003344' }}>
                              {param.unit}
                            </span>
                            {admin && (
                              <button onClick={() => handleDeleteParam(param.id)} style={{ ...s.iconBtn, color: '#3a5070' }}>
                                <Trash2 size={11} />
                              </button>
                            )}
                          </div>
                        ))}

                        {/* Add parameter inline form */}
                        {admin && addParam === device.id ? (
                          <form onSubmit={e => handleAddParam(e, device.id)} style={s.inlineForm}>
                            <div style={{ fontSize: 9, color: '#4a6fa5', letterSpacing: '0.08em', marginBottom: 10 }}>ADD PARAMETER</div>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                              {[
                                { key: 'parameterId', label: 'PARAM ID', ph: 'TEMP-001' },
                                { key: 'parameterName', label: 'NAME', ph: 'Temperature' },
                                { key: 'unit', label: 'UNIT', ph: '°C' },
                              ].map(({ key, label, ph }) => (
                                <div key={key} style={{ flex: '1 1 100px' }}>
                                  <label style={s.label}>{label}</label>
                                  <input value={(paramForm as any)[key]} required placeholder={ph}
                                    onChange={e => setParamForm(f => ({ ...f, [key]: e.target.value }))}
                                    style={{ ...s.input, minWidth: 80 }} />
                                </div>
                              ))}
                              <PrimaryBtn onClick={() => {}}><Plus size={10} /> ADD</PrimaryBtn>
                              <button type="button" onClick={() => setAddParam(null)} style={{ ...s.iconBtn, color: '#4a6fa5' }}><X size={13} /></button>
                            </div>
                          </form>
                        ) : admin && (
                          <button onClick={() => setAddParam(device.id)} style={{
                            display: 'flex', alignItems: 'center', gap: 5, marginTop: 6,
                            background: 'none', border: '1px dashed #1e2d4a', borderRadius: 5,
                            color: '#3a5070', cursor: 'pointer', padding: '5px 10px',
                            fontSize: 10, fontFamily: 'inherit'
                          }}>
                            <Plus size={10} /> ADD PARAMETER
                          </button>
                        )}

                        {/* ── Auth Key Management ──────────────── */}
                        <DeviceAuthKeysSection
                          deviceDbId={device.id}
                          deviceId={device.deviceId}
                          isAdmin={admin}
                        />
                      </div>
                    )}
                  </div>
                ))}

                {/* Add device inline form */}
                {admin && addDevice === station.id ? (
                  <form onSubmit={e => handleAddDevice(e, station.id)} style={s.inlineForm}>
                    <div style={{ fontSize: 9, color: '#4a6fa5', letterSpacing: '0.08em', marginBottom: 10 }}>ADD DEVICE</div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                      {[
                        { key: 'deviceId', label: 'DEVICE ID', ph: 'DEVICE-001' },
                        { key: 'deviceName', label: 'DEVICE NAME', ph: 'Temperature Sensor' },
                      ].map(({ key, label, ph }) => (
                        <div key={key} style={{ flex: '1 1 140px' }}>
                          <label style={s.label}>{label}</label>
                          <input value={(deviceForm as any)[key]} required placeholder={ph}
                            onChange={e => setDeviceForm(f => ({ ...f, [key]: e.target.value }))}
                            style={s.input} />
                        </div>
                      ))}
                      <PrimaryBtn onClick={() => {}}><Plus size={10} /> ADD</PrimaryBtn>
                      <button type="button" onClick={() => setAddDevice(null)} style={{ ...s.iconBtn, color: '#4a6fa5' }}><X size={13} /></button>
                    </div>
                  </form>
                ) : admin && (
                  <button onClick={() => setAddDevice(station.id)} style={{
                    display: 'flex', alignItems: 'center', gap: 6, marginTop: 4,
                    background: 'none', border: '1px dashed #1e2d4a', borderRadius: 6,
                    color: '#3a5070', cursor: 'pointer', padding: '7px 14px',
                    fontSize: 10, fontFamily: 'inherit', width: '100%', justifyContent: 'center'
                  }}>
                    <Plus size={11} /> ADD DEVICE TO STATION
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </Layout>
  );
};
