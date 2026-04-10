import React, { useState, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { HistoricalChart } from '../../components/charts/HistoricalChart';
import { stationsApi, dataApi } from '../../services/api';
import { Station, SensorDataResponse, Parameter } from '../../types';
import { History, Search, AlertCircle } from 'lucide-react';
import { subDays, formatISO } from 'date-fns';

const inputStyle: React.CSSProperties = {
  background: '#070c18', border: '1px solid #1e2d4a', borderRadius: 7,
  padding: '8px 12px', color: '#e2e8f0', fontSize: 12, outline: 'none',
  fontFamily: "'DM Mono', monospace"
};

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 10, color: '#4a6fa5',
  letterSpacing: '0.08em', marginBottom: 5
};

export const HistoricalPage: React.FC = () => {
  const [stations, setStations] = useState<Station[]>([]);
  const [selectedParam, setSelectedParam] = useState('');
  const [fromDate, setFromDate] = useState(formatISO(subDays(new Date(), 1), { representation: 'date' }));
  const [toDate, setToDate] = useState(formatISO(new Date(), { representation: 'date' }));
  const [result, setResult] = useState<SensorDataResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    stationsApi.getAll().then(setStations);
  }, []);

  const allParams: Array<Parameter & { stationName: string; deviceName: string }> = [];
  stations.forEach(s => s.devices.forEach(d =>
    d.parameters.forEach(p => allParams.push({ ...p, stationName: s.name, deviceName: d.deviceName }))
  ));

  const handleSearch = async () => {
    if (!selectedParam) { setError('Please select a parameter'); return; }
    setError(''); setLoading(true);
    try {
      const data = await dataApi.getHistorical(
        selectedParam,
        new Date(fromDate).toISOString(),
        new Date(toDate + 'T23:59:59').toISOString()
      );
      setResult(data);
    } catch {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const PRESETS = [
    { label: '1H', hours: 1 / 24 },
    { label: '6H', hours: 6 / 24 },
    { label: '1D', hours: 1 },
    { label: '7D', hours: 7 },
    { label: '30D', hours: 30 },
  ];

  const applyPreset = (days: number) => {
    setFromDate(formatISO(subDays(new Date(), days), { representation: 'date' }));
    setToDate(formatISO(new Date(), { representation: 'date' }));
  };

  return (
    <Layout>
      <div style={{ padding: 28, maxWidth: 1200, fontFamily: "'DM Mono', monospace" }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
          <History size={16} color="#00d4ff" />
          <h1 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#fff', letterSpacing: '0.04em' }}>
            HISTORICAL DATA
          </h1>
        </div>

        {/* Query panel */}
        <div style={{ background: '#0d1424', border: '1px solid #1e2d4a', borderRadius: 10, padding: 24, marginBottom: 24 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-end' }}>
            {/* Parameter selector */}
            <div style={{ flex: '1 1 200px' }}>
              <label style={labelStyle}>PARAMETER</label>
              <select value={selectedParam} onChange={e => setSelectedParam(e.target.value)}
                style={{ ...inputStyle, width: '100%' }}>
                <option value="">-- Select Parameter --</option>
                {stations.map(s => (
                  <optgroup key={s.id} label={s.name}>
                    {s.devices.map(d => d.parameters.map(p => (
                      <option key={p.id} value={p.id}>
                        {d.deviceName} › {p.parameterName} ({p.unit})
                      </option>
                    )))}
                  </optgroup>
                ))}
              </select>
            </div>

            {/* Date range */}
            <div>
              <label style={labelStyle}>FROM</label>
              <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)}
                style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>TO</label>
              <input type="date" value={toDate} onChange={e => setToDate(e.target.value)}
                style={inputStyle} />
            </div>

            {/* Quick presets */}
            <div>
              <label style={labelStyle}>QUICK SELECT</label>
              <div style={{ display: 'flex', gap: 6 }}>
                {PRESETS.map(({ label, hours }) => (
                  <button key={label} onClick={() => applyPreset(hours)} style={{
                    padding: '7px 10px', background: 'transparent',
                    border: '1px solid #1e2d4a', borderRadius: 5,
                    color: '#6b8ab0', cursor: 'pointer', fontSize: 10,
                    letterSpacing: '0.04em', fontFamily: 'inherit'
                  }}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Search button */}
            <button onClick={handleSearch} disabled={loading} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '9px 20px', borderRadius: 7,
              background: 'linear-gradient(135deg, #0066ff, #00d4ff)',
              border: 'none', color: '#fff', fontSize: 11,
              letterSpacing: '0.08em', cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit', fontWeight: 600
            }}>
              <Search size={13} />
              {loading ? 'LOADING...' : 'QUERY'}
            </button>
          </div>

          {error && (
            <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8, color: '#ff6b6b', fontSize: 11 }}>
              <AlertCircle size={13} /> {error}
            </div>
          )}
        </div>

        {/* Results */}
        {result && (
          <div style={{ background: '#0d1424', border: '1px solid #1e2d4a', borderRadius: 10, padding: 24 }}>
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 14, color: '#fff', fontWeight: 600 }}>{result.parameterName}</div>
                <div style={{ fontSize: 10, color: '#3a5070', marginTop: 2, letterSpacing: '0.06em' }}>
                  {result.data.length} RECORDS · {fromDate} → {toDate}
                </div>
              </div>
              {result.data.length > 0 && (
                <div style={{ display: 'flex', gap: 20 }}>
                  {[
                    { label: 'MIN', val: Math.min(...result.data.map(d => d.value)).toFixed(3) },
                    { label: 'MAX', val: Math.max(...result.data.map(d => d.value)).toFixed(3) },
                    { label: 'AVG', val: (result.data.reduce((s, d) => s + d.value, 0) / result.data.length).toFixed(3) },
                  ].map(({ label, val }) => (
                    <div key={label} style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 9, color: '#3a5070', letterSpacing: '0.1em' }}>{label}</div>
                      <div style={{ fontSize: 16, color: '#00d4ff', fontWeight: 700 }}>{val}</div>
                      <div style={{ fontSize: 9, color: '#3a5070' }}>{result.unit}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {result.data.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 40, color: '#3a5070', fontSize: 12 }}>
                No data found for the selected period.
              </div>
            ) : (
              <HistoricalChart
                data={result.data}
                parameterName={result.parameterName}
                unit={result.unit}
                height={360}
              />
            )}
          </div>
        )}

        {!result && !loading && (
          <div style={{
            textAlign: 'center', padding: '60px 0', color: '#3a5070',
            fontSize: 12, letterSpacing: '0.06em'
          }}>
            <History size={40} color="#1e2d4a" style={{ marginBottom: 12, display: 'block', margin: '0 auto 12px' }} />
            SELECT A PARAMETER AND DATE RANGE TO VIEW HISTORICAL DATA
          </div>
        )}
      </div>
    </Layout>
  );
};
