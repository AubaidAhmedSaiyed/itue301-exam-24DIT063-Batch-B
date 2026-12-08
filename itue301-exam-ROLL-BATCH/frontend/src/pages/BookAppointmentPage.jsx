import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const today = new Date().toISOString().slice(0, 10);

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');
  const [result, setResult] = useState(null); // { ok, text }
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api('/doctors')
      .then((res) => setDoctors(res.data))
      .catch(() => setResult({ ok: false, text: 'Could not load doctors' }))
      .finally(() => setLoadingDoctors(false));
  }, []);

  // derived during render (no separate state)
  const selected = doctors.find((d) => d._id === doctorId);
  const payableFee = selected
    ? visitType === 'video' ? Math.round(selected.consultationFee * 0.8) : selected.consultationFee
    : 0;

  if (loadingDoctors) {
    return (
      <div className="loading-box">
        <span className="spinner" />
        <span>Loading doctors…</span>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    try {
      const res = await api('/appointments', {
        method: 'POST',
        token,
        body: { doctorId, date, timeSlot, visitType },
      });
      setResult({ ok: true, text: `Booked! Your appointment number is ${res.data.appointmentNo}` });
    } catch (err) {
      setResult({ ok: false, text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="panel form-panel">
      <div className="page-header">
        <div>
          <h2>Book Appointment</h2>
          <p className="page-subtitle">Video consultations automatically receive a 20% discount.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="form">
        <div className="field">
          <label htmlFor="doctor">Doctor</label>
          <select id="doctor" value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
            <option value="">Select doctor</option>
            {doctors.map((d) => (
              <option key={d._id} value={d._id} disabled={!d.isAvailable}>
                {d.name} — {d.specialization} (₹{d.consultationFee}){!d.isAvailable ? ' — unavailable' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="date">Date</label>
          <input id="date" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>

        <div className="field">
          <label htmlFor="timeSlot">Time Slot</label>
          <select id="timeSlot" value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} required>
            <option value="">Select time slot</option>
            {SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="field">
          <label htmlFor="visitType">Visit Type</label>
          <select id="visitType" value={visitType} onChange={(e) => setVisitType(e.target.value)}>
            <option value="in-person">in-person</option>
            <option value="video">video (20% off)</option>
          </select>
        </div>

        <div className="fee-box">
          <span>Payable fee: ₹{payableFee}</span>
        </div>

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Booking…' : 'Confirm Booking'}
        </button>

        {result && <p className={result.ok ? 'msg ok' : 'msg err'}>{result.text}</p>}
      </form>
    </div>
  );
}
