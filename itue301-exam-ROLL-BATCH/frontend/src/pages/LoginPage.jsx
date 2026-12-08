import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // login | register
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [message, setMessage] = useState({ ok: false, text: '' });
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ ok: false, text: '' });
    try {
      if (mode === 'register') {
        await api('/auth/register', { method: 'POST', body: form });
        setMode('login');
        setMessage({ ok: true, text: 'Registered successfully. Please login.' });
      } else {
        const data = await api('/auth/login', {
          method: 'POST',
          body: { email: form.email, password: form.password },
        });
        login(data);
        navigate(data.user.role === 'doctor' ? '/doctor' : '/my-appointments');
      }
    } catch (err) {
      setMessage({ ok: false, text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel auth-panel">
      <div className="page-header">
        <div>
          <h2>{mode === 'login' ? 'Welcome back' : 'Create patient account'}</h2>
          <p className="page-subtitle">
            {mode === 'login'
              ? 'Sign in to manage your MediSlot appointments'
              : 'Register to book in-person or video consultations'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="form">
        {mode === 'register' && (
          <>
            <div className="field">
              <label htmlFor="name">Full Name</label>
              <input id="name" name="name" placeholder="Aarav Patel" value={form.name} onChange={onChange} required />
            </div>
            <div className="field">
              <label htmlFor="phone">Phone (10 digits)</label>
              <input id="phone" name="phone" placeholder="9876543210" value={form.phone} onChange={onChange} required />
            </div>
          </>
        )}
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={onChange} required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" placeholder="••••••••" value={form.password} onChange={onChange} required />
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Please wait…' : mode === 'login' ? 'Login' : 'Register'}
        </button>

        {message.text && (
          <p className={message.ok ? 'msg ok' : 'msg err'}>{message.text}</p>
        )}

        <button
          type="button"
          className="link"
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login');
            setMessage({ ok: false, text: '' });
          }}
        >
          {mode === 'login' ? 'New patient? Register here' : 'Already have an account? Login'}
        </button>
      </form>
    </div>
  );
}
