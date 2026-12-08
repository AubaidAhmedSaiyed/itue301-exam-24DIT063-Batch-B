import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // login | register
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      if (mode === 'register') {
        await api('/auth/register', { method: 'POST', body: form });
        setMode('login');
        setMessage('Registered. Please login.');
      } else {
        const data = await api('/auth/login', {
          method: 'POST',
          body: { email: form.email, password: form.password },
        });
        login(data);
        navigate(data.user.role === 'doctor' ? '/doctor' : '/my-appointments');
      }
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <h2>{mode === 'login' ? 'Login' : 'Register'}</h2>
      {mode === 'register' && (
        <>
          <input name="name" placeholder="Name" value={form.name} onChange={onChange} required />
          <input name="phone" placeholder="Phone (10 digits)" value={form.phone} onChange={onChange} required />
        </>
      )}
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={onChange} required />
      <input name="password" type="password" placeholder="Password" value={form.password} onChange={onChange} required />
      <button type="submit" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Login' : 'Register'}</button>
      {message && <p className="msg">{message}</p>}
      <button type="button" className="link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'New patient? Register' : 'Have an account? Login'}
      </button>
    </form>
  );
}
