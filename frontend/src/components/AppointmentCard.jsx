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
        <strong className="appt-no">{appointmentNo}</strong>
        {visitType === 'video' && <span className="tag">VIDEO</span>}
        <span className="pill" style={{ background: STATUS_COLORS[status] }}>
          {status}
        </span>
      </div>

      <div className="card-meta">
        <div className="meta-item">
          <span className="meta-label">Doctor</span>
          <span className="meta-value">{doctorName}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Date</span>
          <span className="meta-value">{formatDate(date)}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Time Slot</span>
          <span className="meta-value">{timeSlot}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Visit Type</span>
          <span className="meta-value">{visitType}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Fee</span>
          <span className="meta-value">₹{fee}</span>
        </div>
      </div>

      {status === 'booked' && (
        <button className="btn-cancel" onClick={() => onCancel(appointmentNo)}>
          Cancel
        </button>
      )}
    </div>
  );
}
