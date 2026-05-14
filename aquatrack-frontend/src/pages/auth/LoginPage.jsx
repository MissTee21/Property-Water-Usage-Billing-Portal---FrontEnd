import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { login as loginApi } from '../../utils/api';
import toast from 'react-hot-toast';
import { Gauge, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await loginApi(form);
      login({ fullName: data.fullName, email: data.email, role: data.role, userId: data.userId, ownerId: data.ownerId }, data.token);
      toast.success(`Welcome back, ${data.fullName}`);
      navigate(data.role === 'Admin' ? '/admin' : '/owner');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: 'linear-gradient(135deg, var(--green-950) 0%, var(--green-900) 50%, var(--green-800) 100%)'
    }}>
      {/* Left panel */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        justifyContent: 'center', padding: '3rem',
        display: 'none'
      }} className="login-left">
        <div style={{ color: 'white', maxWidth: 400 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '3rem' }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--green-500)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Gauge size={22} color="white" />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700 }}>AquaTrack</span>
          </div>
          <h1 style={{ fontSize: 36, lineHeight: 1.15, marginBottom: '1rem', color: 'white' }}>
            Smart Water Management for Modern Properties
          </h1>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.6)', lineHeight: 1.7 }}>
            Track usage, manage billing, and keep your properties running efficiently.
          </p>
        </div>
      </div>

      {/* Right panel - form */}
      <div style={{
        width: '100%', maxWidth: 480, margin: 'auto',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '2rem'
      }}>
        <div style={{
          background: 'white', borderRadius: 'var(--radius-xl)',
          padding: '2.5rem', width: '100%',
          boxShadow: '0 24px 80px rgba(0,0,0,0.25)'
        }}>
          {/* Logo in form */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '2rem' }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--green-700)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Gauge size={20} color="white" />
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700, color: 'var(--slate-900)' }}>AquaTrack</div>
              <div style={{ fontSize: 11, color: 'var(--slate-500)' }}>Water Management System</div>
            </div>
          </div>

          <h2 style={{ fontSize: 22, marginBottom: '0.25rem', color: 'var(--slate-900)' }}>Sign in</h2>
          <p style={{ fontSize: 14, color: 'var(--slate-500)', marginBottom: '1.75rem' }}>
            Access your account to manage water usage and billing.
          </p>

          <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <input className="form-input" type="email" placeholder="you@example.com"
                value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input className="form-input" type={showPw ? 'text' : 'password'} placeholder="••••••••"
                  value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required
                  style={{ paddingRight: 42 }} />
                <button type="button" onClick={() => setShowPw(p => !p)} style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  color: 'var(--slate-400)'
                }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}
              style={{ width: '100%', justifyContent: 'center', padding: '11px', marginTop: '0.5rem', fontSize: 15 }}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--green-50)', borderRadius: 'var(--radius-md)', border: '1px solid var(--green-100)' }}>
            <p style={{ fontSize: 12, color: 'var(--green-700)', fontWeight: 500, marginBottom: 4 }}>Demo credentials</p>
            <p style={{ fontSize: 12, color: 'var(--slate-600)' }}>Admin: admin@aquatrack.com / Admin@123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
