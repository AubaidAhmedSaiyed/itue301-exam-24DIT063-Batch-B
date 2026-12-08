const mongoose = require('mongoose');
const { SLOTS, VISIT_TYPES, STATUSES } = require('../utils/constants');

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: { type: String, required: true, unique: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    date: { type: Date, required: [true, 'Date is required'] },
    timeSlot: { type: String, enum: { values: SLOTS, message: 'Invalid time slot' }, required: true },
    visitType: { type: String, enum: VISIT_TYPES, default: 'in-person' },
    fee: { type: Number, min: [0, 'Fee cannot be negative'], required: true },
    status: { type: String, enum: STATUSES, default: 'booked' },
  },
  { timestamps: true }
);

// speeds up the clash check
appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 });
// speeds up "my appointments, newest first"
appointmentSchema.index({ patientId: 1, date: -1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
