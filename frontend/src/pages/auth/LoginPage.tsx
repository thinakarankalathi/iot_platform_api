import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../../services/api';
import { useAuthStore } from '../../context/authStore';
import toast from 'react-hot-toast';
import { Radio, Eye, EyeOff } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.login(email, password);
      setAuth(res.user, res.token);
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.grid} />
      <div style={styles.card}>
        <div style={styles.logoRow}>
          <div style={styles.logoIcon}><Radio size={20} color="white" /></div>
          <div>
            <div style={styles.logoTitle}>IOT PLATFORM</div>
            <div style={styles.logoSub}>MONITOR & CONTROL</div>
          </div>
        </div>

        <h2 style={styles.heading}>Sign In</h2>
        <p style={styles.sub}>Access your monitoring dashboard</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>EMAIL</label>
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              required style={styles.input} placeholder="operator@company.com"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>PASSWORD</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'} value={password}
                onChange={e => setPassword(e.target.value)}
                required style={{ ...styles.input, paddingRight: 40 }}
                placeholder="••••••••"
              />
              <button type="button" onClick={() => setShowPw(v => !v)}
                style={styles.eyeBtn}>
                {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          <div style={{ textAlign: 'right', marginBottom: 16 }}>
            <Link to="/forgot-password" style={styles.link}>Forgot password?</Link>
          </div>

          <button type="submit" disabled={loading} style={styles.btn}>
            {loading ? 'SIGNING IN...' : 'SIGN IN'}
          </button>
        </form>

        <p style={styles.footer}>
          No account?{' '}
          <Link to="/register" style={styles.link}>Register here</Link>
        </p>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: '#0a0f1e', position: 'relative', overflow: 'hidden',
    fontFamily: "'DM Mono', monospace"
  },
  grid: {
    position: 'absolute', inset: 0,
    backgroundImage: 'linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)',
    backgroundSize: '40px 40px'
  },
  card: {
    position: 'relative', zIndex: 1,
    background: '#0d1424', border: '1px solid #1e2d4a',
    borderRadius: 16, padding: '40px 40px',
    width: '100%', maxWidth: 420, boxShadow: '0 24px 80px rgba(0,0,0,0.6)'
  },
  logoRow: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 },
  logoIcon: {
    width: 40, height: 40, borderRadius: 10,
    background: 'linear-gradient(135deg, #00d4ff, #0066ff)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
  },
  logoTitle: { fontSize: 14, fontWeight: 700, letterSpacing: '0.08em', color: '#fff' },
  logoSub: { fontSize: 9, color: '#4a6fa5', letterSpacing: '0.1em', marginTop: 2 },
  heading: { fontSize: 22, fontWeight: 700, color: '#e2e8f0', margin: '0 0 4px' },
  sub: { fontSize: 12, color: '#4a6fa5', margin: '0 0 28px' },
  form: { display: 'flex', flexDirection: 'column' },
  field: { marginBottom: 16 },
  label: { display: 'block', fontSize: 10, color: '#4a6fa5', letterSpacing: '0.08em', marginBottom: 6 },
  input: {
    width: '100%', background: '#111827', border: '1px solid #1e2d4a',
    borderRadius: 8, padding: '10px 14px', color: '#e2e8f0',
    fontSize: 13, outline: 'none', boxSizing: 'border-box',
    fontFamily: "'DM Mono', monospace"
  },
  eyeBtn: {
    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
    background: 'none', border: 'none', color: '#4a6fa5', cursor: 'pointer',
    padding: 0, display: 'flex', alignItems: 'center'
  },
  btn: {
    background: 'linear-gradient(135deg, #00a8cc, #0055cc)',
    border: 'none', borderRadius: 8, padding: '12px',
    color: '#fff', fontSize: 12, fontWeight: 700, letterSpacing: '0.08em',
    cursor: 'pointer', fontFamily: "'DM Mono', monospace", marginTop: 4
  },
  link: { color: '#00d4ff', textDecoration: 'none', fontSize: 11 },
  footer: { textAlign: 'center', marginTop: 24, fontSize: 12, color: '#4a6fa5' }
};
