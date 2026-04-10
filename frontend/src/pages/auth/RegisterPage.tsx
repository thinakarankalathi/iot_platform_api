import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../../services/api';
import { useAuthStore } from '../../context/authStore';
import toast from 'react-hot-toast';
import { Radio } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const [form, setForm] = useState({ email: '', username: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const res = await authApi.register(form.email, form.username, form.password);
      setAuth(res.user, res.token);
      toast.success('Account created!');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={pageStyle}>
      <div style={gridStyle} />
      <div style={cardStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <div style={logoIconStyle}><Radio size={18} color="white" /></div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', letterSpacing: '0.08em' }}>IOT PLATFORM</div>
        </div>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: '#e2e8f0', margin: '0 0 4px' }}>Create Account</h2>
        <p style={{ fontSize: 12, color: '#4a6fa5', margin: '0 0 24px' }}>You'll be assigned Operator role by default</p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            { key: 'email', label: 'EMAIL', type: 'email', placeholder: 'you@company.com' },
            { key: 'username', label: 'USERNAME', type: 'text', placeholder: 'johndoe' },
            { key: 'password', label: 'PASSWORD', type: 'password', placeholder: '••••••••' },
            { key: 'confirm', label: 'CONFIRM PASSWORD', type: 'password', placeholder: '••••••••' },
          ].map(({ key, label, type, placeholder }) => (
            <div key={key}>
              <label style={labelStyle}>{label}</label>
              <input type={type} value={(form as any)[key]} onChange={set(key)}
                required placeholder={placeholder} style={inputStyle} />
            </div>
          ))}
          <button type="submit" disabled={loading} style={btnStyle}>
            {loading ? 'CREATING...' : 'CREATE ACCOUNT'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 12, color: '#4a6fa5' }}>
          Already have an account? <Link to="/login" style={{ color: '#00d4ff', textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
};

const pageStyle: React.CSSProperties = {
  minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
  background: '#0a0f1e', position: 'relative', fontFamily: "'DM Mono', monospace"
};
const gridStyle: React.CSSProperties = {
  position: 'absolute', inset: 0,
  backgroundImage: 'linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)',
  backgroundSize: '40px 40px'
};
const cardStyle: React.CSSProperties = {
  position: 'relative', zIndex: 1, background: '#0d1424', border: '1px solid #1e2d4a',
  borderRadius: 16, padding: '36px 40px', width: '100%', maxWidth: 400
};
const logoIconStyle: React.CSSProperties = {
  width: 36, height: 36, borderRadius: 8, flexShrink: 0,
  background: 'linear-gradient(135deg, #00d4ff, #0066ff)',
  display: 'flex', alignItems: 'center', justifyContent: 'center'
};
const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 10, color: '#4a6fa5', letterSpacing: '0.08em', marginBottom: 5
};
const inputStyle: React.CSSProperties = {
  width: '100%', background: '#111827', border: '1px solid #1e2d4a', borderRadius: 8,
  padding: '10px 14px', color: '#e2e8f0', fontSize: 13, outline: 'none',
  boxSizing: 'border-box', fontFamily: "'DM Mono', monospace"
};
const btnStyle: React.CSSProperties = {
  background: 'linear-gradient(135deg, #00a8cc, #0055cc)', border: 'none', borderRadius: 8,
  padding: '12px', color: '#fff', fontSize: 12, fontWeight: 700, letterSpacing: '0.08em',
  cursor: 'pointer', fontFamily: "'DM Mono', monospace", marginTop: 4
};
