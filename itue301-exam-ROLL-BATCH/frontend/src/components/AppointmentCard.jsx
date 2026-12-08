const STATUS_COLORS = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280',
};

// ISO string -> DD/MM/YYYY (UTC, because dates are stored at midnight UTC)
const formatDate = (iso) => {
  const d = new Date(iso);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
};

// presentational only: never calls the API
export default function AppointmentCard({
  appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel,
}) {
  return (
    <div className="card">
      <div className="card-head">
        <strong>{appointmentNo}</strong>
        <span className="pill" style={{ background: STATUS_COLORS[status] }}>{status}</span>
        {visitType === 'video' && <span className="tag">VIDEO</span>}
      </div>
      <p>Doctor: {doctorName}</p>
      <p>Date: {formatDate(date)}</p>
      <p>Time: {timeSlot}</p>
      <p>Visit type: {visitType}</p>
      <p>Fee: ₹{fee}</p>
      {status === 'booked' && <button onClick={() => onCancel(appointmentNo)}>Cancel</button>}
    </div>
  );
}
