import React, { useState, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { stationsApi, dataApi } from '../../services/api';
import { Station } from '../../types';
import { FileDown, CheckSquare, Square, Calendar, AlertCircle } from 'lucide-react';
import { subDays, formatISO } from 'date-fns';
import toast from 'react-hot-toast';

const inputStyle: React.CSSProperties = {
  background: '#070c18', border: '1px solid #1e2d4a', borderRadius: 7,
  padding: '8px 12px', color: '#e2e8f0', fontSize: 12, outline: 'none',
  fontFamily: "'DM Mono', monospace", width: '100%', boxSizing: 'border-box'
};

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 10, color: '#4a6fa5',
  letterSpacing: '0.08em', marginBottom: 5
};

const CheckBox: React.FC<{ checked: boolean; label: string; sublabel?: string; onChange: () => void }> = ({
  checked, label, sublabel, onChange
}) => (
  <button onClick={onChange} style={{
    display: 'flex', alignItems: 'center', gap: 8,
    background: checked ? 'rgba(0, 212, 255, 0.06)' : 'transparent',
    border: `1px solid ${checked ? '#00d4ff33' : '#1e2d4a'}`,
    borderRadius: 6, padding: '8px 12px', cursor: 'pointer',
    textAlign: 'left', color: checked ? '#e2e8f0' : '#4a6fa5',
    fontSize: 11, width: '100%', fontFamily: 'inherit'
  }}>
    {checked ? <CheckSquare size={14} color="#00d4ff" /> : <Square size={14} />}
    <div>
      <div>{label}</div>
      {sublabel && <div style={{ fontSize: 9, color: '#3a5070', marginTop: 1 }}>{sublabel}</div>}
    </div>
  </button>
);

export const ReportsPage: React.FC = () => {
  const [stations, setStations] = useState<Station[]>([]);
  const [fromDate, setFromDate] = useState(formatISO(subDays(new Date(), 7), { representation: 'date' }));
  const [toDate, setToDate] = useState(formatISO(new Date(), { representation: 'date' }));
  const [selectedStations, setSelectedStations] = useState<Set<string>>(new Set());
  const [selectedDevices, setSelectedDevices] = useState<Set<string>>(new Set());
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    stationsApi.getAll().then((data: Station[]) => {
      setStations(data);
      // Select all by default
      setSelectedStations(new Set(data.map(s => s.id)));
      setSelectedDevices(new Set(data.flatMap(s => s.devices.map(d => d.id))));
    });
  }, []);

  const toggleStation = (id: string) => {
    const station = stations.find(s => s.id === id)!;
    setSelectedStations(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        // Deselect all devices in this station
        setSelectedDevices(prev2 => {
          const d2 = new Set(prev2);
          station.devices.forEach(d => d2.delete(d.id));
          return d2;
        });
      } else {
        next.add(id);
        setSelectedDevices(prev2 => {
          const d2 = new Set(prev2);
          station.devices.forEach(d => d2.add(d.id));
          return d2;
        });
      }
      return next;
    });
  };

  const toggleDevice = (id: string) => {
    setSelectedDevices(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleDownload = async () => {
    if (selectedStations.size === 0) { toast.error('Select at least one station'); return; }
    setDownloading(true);
    try {
      await dataApi.downloadCsv({
        startDate: new Date(fromDate).toISOString(),
        endDate: new Date(toDate + 'T23:59:59').toISOString(),
        stationIds: Array.from(selectedStations),
        deviceIds: Array.from(selectedDevices),
      });
      toast.success('Report downloaded!');
    } catch {
      toast.error('Failed to generate report');
    } finally {
      setDownloading(false);
    }
  };

  const totalDevices = stations
    .filter(s => selectedStations.has(s.id))
    .flatMap(s => s.devices).length;

  const paramCount = stations
    .filter(s => selectedStations.has(s.id))
    .flatMap(s => s.devices)
    .filter(d => selectedDevices.has(d.id))
    .flatMap(d => d.parameters).length;

  return (
    <Layout>
      <div style={{ padding: 28, maxWidth: 1100, fontFamily: "'DM Mono', monospace" }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
          <FileDown size={16} color="#00d4ff" />
          <h1 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#fff', letterSpacing: '0.04em' }}>
            REPORTS
          </h1>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Left: Filters */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Date range */}
            <div style={{ background: '#0d1424', border: '1px solid #1e2d4a', borderRadius: 10, padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Calendar size={13} color="#00d4ff" />
                <span style={{ fontSize: 11, color: '#6b8ab0', letterSpacing: '0.08em' }}>DATE RANGE</span>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>FROM</label>
                  <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} style={inputStyle} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>TO</label>
                  <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} style={inputStyle} />
                </div>
              </div>
              {/* Presets */}
              <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                {[['1D', 1], ['7D', 7], ['30D', 30], ['90D', 90]].map(([label, days]) => (
                  <button key={label} onClick={() => {
                    setFromDate(formatISO(subDays(new Date(), Number(days)), { representation: 'date' }));
                    setToDate(formatISO(new Date(), { representation: 'date' }));
                  }} style={{
                    padding: '5px 10px', background: 'transparent',
                    border: '1px solid #1e2d4a', borderRadius: 5,
                    color: '#4a6fa5', cursor: 'pointer', fontSize: 10,
                    fontFamily: 'inherit'
                  }}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Station filter */}
            <div style={{ background: '#0d1424', border: '1px solid #1e2d4a', borderRadius: 10, padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontSize: 11, color: '#6b8ab0', letterSpacing: '0.08em' }}>STATIONS</span>
                <button onClick={() => {
                  if (selectedStations.size === stations.length) {
                    setSelectedStations(new Set());
                    setSelectedDevices(new Set());
                  } else {
                    setSelectedStations(new Set(stations.map(s => s.id)));
                    setSelectedDevices(new Set(stations.flatMap(s => s.devices.map(d => d.id))));
                  }
                }} style={{ fontSize: 10, color: '#00d4ff', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
                  {selectedStations.size === stations.length ? 'DESELECT ALL' : 'SELECT ALL'}
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {stations.map(s => (
                  <CheckBox key={s.id} checked={selectedStations.has(s.id)}
                    label={s.name} sublabel={`${s.devices.length} device(s)`}
                    onChange={() => toggleStation(s.id)} />
                ))}
              </div>
            </div>
          </div>

          {/* Right: Devices + Summary */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Device filter */}
            <div style={{ background: '#0d1424', border: '1px solid #1e2d4a', borderRadius: 10, padding: 20, flex: 1 }}>
              <div style={{ fontSize: 11, color: '#6b8ab0', letterSpacing: '0.08em', marginBottom: 12 }}>DEVICES</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 280, overflow: 'auto' }}>
                {stations.filter(s => selectedStations.has(s.id)).flatMap(s =>
                  s.devices.map(d => (
                    <CheckBox key={d.id} checked={selectedDevices.has(d.id)}
                      label={d.deviceName}
                      sublabel={`${s.name} · ${d.parameters.length} param(s)`}
                      onChange={() => toggleDevice(d.id)} />
                  ))
                )}
                {selectedStations.size === 0 && (
                  <div style={{ color: '#3a5070', fontSize: 11, padding: '10px 0', textAlign: 'center' }}>
                    Select a station first
                  </div>
                )}
              </div>
            </div>

            {/* Summary & Download */}
            <div style={{ background: '#0d1424', border: '1px solid #1e2d4a', borderRadius: 10, padding: 20 }}>
              <div style={{ fontSize: 11, color: '#6b8ab0', letterSpacing: '0.08em', marginBottom: 16 }}>
                REPORT SUMMARY
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 20 }}>
                {[
                  { label: 'STATIONS', val: selectedStations.size },
                  { label: 'DEVICES', val: totalDevices },
                  { label: 'PARAMETERS', val: paramCount },
                ].map(({ label, val }) => (
                  <div key={label} style={{ textAlign: 'center', background: '#070c18', borderRadius: 7, padding: '12px 0' }}>
                    <div style={{ fontSize: 20, color: '#00d4ff', fontWeight: 700 }}>{val}</div>
                    <div style={{ fontSize: 9, color: '#3a5070', letterSpacing: '0.08em', marginTop: 2 }}>{label}</div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 10, color: '#3a5070', marginBottom: 16, letterSpacing: '0.04em' }}>
                Format: CSV · Period: {fromDate} → {toDate}
              </div>
              <button onClick={handleDownload} disabled={downloading} style={{
                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '12px', borderRadius: 8,
                background: downloading ? '#0a1828' : 'linear-gradient(135deg, #0066ff, #00d4ff)',
                border: 'none', color: '#fff', fontSize: 12,
                letterSpacing: '0.08em', cursor: downloading ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit', fontWeight: 600
              }}>
                <FileDown size={14} />
                {downloading ? 'GENERATING...' : 'DOWNLOAD CSV'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
