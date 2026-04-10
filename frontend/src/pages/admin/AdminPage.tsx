import React, { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import { User } from '../../types';
import { Layout } from '../../components/layout/Layout';
import toast from 'react-hot-toast';
import { Shield, UserPlus, UserMinus, RefreshCw } from 'lucide-react';

const ROLES = ['Admin', 'Operator'];

export const AdminPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    adminApi.getUsers().then(setUsers).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const assign = async (userId: string, roleName: string) => {
    try {
      await adminApi.assignRole(userId, roleName);
      toast.success(`${roleName} role assigned`);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const revoke = async (userId: string, roleName: string) => {
    try {
      await adminApi.revokeRole(userId, roleName);
      toast.success(`${roleName} role revoked`);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <Layout>
      <div style={styles.page}>
        <div style={styles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Shield size={18} color="#00d4ff" />
            <div>
              <h1 style={styles.title}>Admin Panel</h1>
              <p style={styles.sub}>Manage user roles and access</p>
            </div>
          </div>
          <button onClick={load} style={styles.refreshBtn}>
            <RefreshCw size={13} />
            REFRESH
          </button>
        </div>

        <div style={styles.card}>
          <div style={styles.tableHeader}>
            <span>USER</span>
            <span>EMAIL</span>
            <span>STATUS</span>
            <span>ROLES</span>
            <span>ACTIONS</span>
          </div>

          {loading ? (
            <div style={styles.empty}>Loading users...</div>
          ) : users.length === 0 ? (
            <div style={styles.empty}>No users found</div>
          ) : users.map(user => (
            <div key={user.id} style={styles.row}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#c8d8f0' }}>{user.username}</div>
              </div>
              <div style={{ fontSize: 11, color: '#6b8ab0' }}>{user.email}</div>
              <div>
                <span style={{
                  fontSize: 9, padding: '2px 8px', borderRadius: 4, letterSpacing: '0.06em',
                  background: user.isActive ? 'rgba(0,212,100,0.1)' : 'rgba(255,60,60,0.1)',
                  color: user.isActive ? '#00d464' : '#ff6060',
                  border: `1px solid ${user.isActive ? '#004422' : '#440000'}`
                }}>
                  {user.isActive ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                {user.roles.map(r => (
                  <span key={r} style={{
                    fontSize: 9, padding: '2px 8px', borderRadius: 4, letterSpacing: '0.05em',
                    background: r === 'Admin' ? 'rgba(0,212,255,0.1)' : 'rgba(100,100,255,0.1)',
                    color: r === 'Admin' ? '#00d4ff' : '#8888ff',
                    border: `1px solid ${r === 'Admin' ? '#003344' : '#222266'}`
                  }}>{r.toUpperCase()}</span>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {ROLES.filter(r => !user.roles.includes(r)).map(r => (
                  <button key={r} onClick={() => assign(user.id, r)} style={styles.assignBtn}
                    title={`Assign ${r}`}>
                    <UserPlus size={11} />
                    {r}
                  </button>
                ))}
                {ROLES.filter(r => user.roles.includes(r)).map(r => (
                  <button key={r} onClick={() => revoke(user.id, r)} style={styles.revokeBtn}
                    title={`Revoke ${r}`}>
                    <UserMinus size={11} />
                    {r}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: { padding: 32, fontFamily: "'DM Mono', monospace", flex: 1 },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  title: { fontSize: 18, fontWeight: 700, color: '#e2e8f0', margin: 0 },
  sub: { fontSize: 11, color: '#4a6fa5', margin: '4px 0 0' },
  refreshBtn: {
    display: 'flex', alignItems: 'center', gap: 6, background: 'transparent',
    border: '1px solid #1e2d4a', color: '#6b8ab0', cursor: 'pointer',
    padding: '7px 14px', borderRadius: 6, fontSize: 10, letterSpacing: '0.06em', fontFamily: "'DM Mono', monospace"
  },
  card: { background: '#0d1424', border: '1px solid #1e2d4a', borderRadius: 12, overflow: 'hidden' },
  tableHeader: {
    display: 'grid', gridTemplateColumns: '1fr 2fr 100px 1fr 2fr',
    padding: '10px 20px', background: '#0a1020', fontSize: 9,
    color: '#4a6fa5', letterSpacing: '0.08em', gap: 16,
    borderBottom: '1px solid #1e2d4a'
  },
  row: {
    display: 'grid', gridTemplateColumns: '1fr 2fr 100px 1fr 2fr',
    padding: '14px 20px', gap: 16, alignItems: 'center',
    borderBottom: '1px solid #0f1c34'
  },
  empty: { padding: '32px 20px', textAlign: 'center', fontSize: 12, color: '#4a6fa5' },
  assignBtn: {
    display: 'flex', alignItems: 'center', gap: 4,
    background: 'rgba(0,212,100,0.08)', border: '1px solid #004422',
    color: '#00d464', cursor: 'pointer', padding: '4px 9px',
    borderRadius: 5, fontSize: 9, letterSpacing: '0.05em', fontFamily: "'DM Mono', monospace"
  },
  revokeBtn: {
    display: 'flex', alignItems: 'center', gap: 4,
    background: 'rgba(255,60,60,0.08)', border: '1px solid #440000',
    color: '#ff6060', cursor: 'pointer', padding: '4px 9px',
    borderRadius: 5, fontSize: 9, letterSpacing: '0.05em', fontFamily: "'DM Mono', monospace"
  },
};
