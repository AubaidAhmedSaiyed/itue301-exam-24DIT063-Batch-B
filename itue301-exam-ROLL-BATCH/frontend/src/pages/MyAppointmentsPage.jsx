import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');

  useEffect(() => {
    api('/appointments/my', { token })
      .then((res) => setAppointments(res.data))
      .catch((err) => {
        if (err.status === 401) {
          logout();
          navigate('/');
        } else {
          setError('Unable to load your appointments. Please try again.');
        }
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // callback receives appointmentNo, API needs _id
  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    try {
      const res = await api(`/appointments/${target._id}/cancel`, { method: 'PATCH', token });
      // update only that appointment from the response (no re-fetch)
      setAppointments((prev) => prev.map((a) => (a._id === res.data._id ? res.data : a)));
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
      } else {
        alert(err.message);
      }
    }
  };

  // both filters combine on the already-fetched array
  const visible = appointments.filter(
    (a) => (status === 'All' || a.status === status) && (type === 'All' || a.visitType === type)
  );

  if (loading) return <p>Loading your appointments…</p>;
  if (error) return <p className="msg err">{error}</p>;

  return (
    <div>
      <h2>My Appointments</h2>
      <div className="filters">
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {['All', 'in-person', 'video'].map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>

      {visible.length === 0 && <p>No appointments found.</p>}
      {visible.map((a) => (
        <AppointmentCard
          key={a._id}
          appointmentNo={a.appointmentNo}
          doctorName={a.doctorId?.name}
          date={a.date}
          timeSlot={a.timeSlot}
          visitType={a.visitType}
          status={a.status}
          fee={a.fee}
          onCancel={handleCancel}
        />
      ))}
    </div>
  );
}
