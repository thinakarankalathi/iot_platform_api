import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { authApi } from '../../services/api';
import toast from 'react-hot-toast';
import { Radio, ArrowLeft } from 'lucide-react';

const sharedStyles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: '#0a0f1e', position: 'relative', fontFamily: "'DM Mono', monospace"
  },
  grid: {
    position: 'absolute', inset: 0,
    backgroundImage: 'linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)',
    backgroundSize: '40px 40px'
  },
  card: {
    position: 'relative', zIndex: 1, background: '#0d1424', border: '1px solid #1e2d4a',
    borderRadius: 16, padding: '36px 40px', width: '100%', maxWidth: 400
  },
  label: { display: 'block', fontSize: 10, color: '#4a6fa5', letterSpacing: '0.08em', marginBottom: 5 },
  input: {
    width: '100%', background: '#111827', border: '1px solid #1e2d4a', borderRadius: 8,
    padding: '10px 14px', color: '#e2e8f0', fontSize: 13, outline: 'none',
    boxSizing: 'border-box', fontFamily: "'DM Mono', monospace"
  },
  btn: {
    background: 'linear-gradient(135deg, #00a8cc, #0055cc)', border: 'none', borderRadius: 8,
    padding: '12px', color: '#fff', fontSize: 12, fontWeight: 700, letterSpacing: '0.08em',
    cursor: 'pointer', fontFamily: "'DM Mono', monospace", width: '100%', marginTop: 4
  },
};

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      setSent(true);
    } catch {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={sharedStyles.page}>
      <div style={sharedStyles.grid} />
      <div style={sharedStyles.card}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg, #00d4ff, #0066ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Radio size={15} color="white" />
          </div>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#fff', letterSpacing: '0.08em' }}>IOT PLATFORM</span>
        </div>

        {sent ? (
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#00d4ff', marginBottom: 8 }}>Check your email</div>
            <p style={{ fontSize: 12, color: '#6b8ab0', lineHeight: 1.6 }}>
              If an account exists for <strong style={{ color: '#e2e8f0' }}>{email}</strong>,
              you'll receive a reset link shortly.
            </p>
            <Link to="/login" style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#00d4ff', textDecoration: 'none', fontSize: 11, marginTop: 20 }}>
              <ArrowLeft size={12} /> Back to sign in
            </Link>
          </div>
        ) : (
          <>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: '#e2e8f0', margin: '0 0 4px' }}>Reset Password</h2>
            <p style={{ fontSize: 12, color: '#4a6fa5', margin: '0 0 24px' }}>Enter your email to receive a reset link</p>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={sharedStyles.label}>EMAIL ADDRESS</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  required placeholder="you@company.com" style={sharedStyles.input} />
              </div>
              <button type="submit" disabled={loading} style={sharedStyles.btn}>
                {loading ? 'SENDING...' : 'SEND RESET LINK'}
              </button>
            </form>
            <Link to="/login" style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#4a6fa5', textDecoration: 'none', fontSize: 11, marginTop: 16 }}>
              <ArrowLeft size={12} /> Back to sign in
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      await authApi.resetPassword(token, password);
      toast.success('Password reset! Please sign in.');
      navigate('/login');
    } catch {
      toast.error('Invalid or expired reset token');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={sharedStyles.page}>
      <div style={sharedStyles.grid} />
      <div style={sharedStyles.card}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: '#e2e8f0', margin: '0 0 4px' }}>New Password</h2>
        <p style={{ fontSize: 12, color: '#4a6fa5', margin: '0 0 24px' }}>Enter your new password below</p>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={sharedStyles.label}>NEW PASSWORD</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              required minLength={6} placeholder="••••••••" style={sharedStyles.input} />
          </div>
          <div>
            <label style={sharedStyles.label}>CONFIRM PASSWORD</label>
            <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)}
              required placeholder="••••••••" style={sharedStyles.input} />
          </div>
          <button type="submit" disabled={loading} style={sharedStyles.btn}>
            {loading ? 'UPDATING...' : 'UPDATE PASSWORD'}
          </button>
        </form>
      </div>
    </div>
  );
};
