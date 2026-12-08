const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');
const { STATUS_FLOW } = require('../utils/constants');
const { asyncHandler, calcFee, toUTCMidnight, genAppointmentNo } = require('../utils/helpers');

exports.create = asyncHandler(async (req, res) => {
  const { doctorId, date, timeSlot } = req.body;
  const visitType = req.body.visitType || 'in-person';

  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isAvailable) {
    return res.status(400).json({ success: false, message: 'Doctor does not exist or is not available' });
  }

  const day = toUTCMidnight(date);
  const clash = await Appointment.findOne({ doctorId, date: day, timeSlot, status: { $ne: 'cancelled' } });
  if (clash) {
    return res.status(409).json({ success: false, message: 'This slot is already booked for the doctor' });
  }

  // fee is computed on the server; any fee sent by the client is ignored
  const fee = calcFee(doctor.consultationFee, visitType);

  const appointment = await Appointment.create({
    appointmentNo: genAppointmentNo(),
    patientId: req.user.id,
    doctorId,
    date: day,
    timeSlot,
    visitType,
    fee,
  });

  // fire-and-forget: the response does not wait for the reminder
  try {
    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date,
      timeSlot,
    });
  } catch (err) {
    console.error('Event emit failed:', err.message);
  }

  res.status(201).json({ success: true, data: appointment });
});

exports.myAppointments = asyncHandler(async (req, res) => {
  const list = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 })
    .populate('doctorId', 'name specialization');
  res.json({ success: true, data: list });
});

exports.cancel = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
  if (appointment.patientId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You can only cancel your own appointment' });
  }
  if (appointment.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
  }
  appointment.status = 'cancelled';
  await appointment.save();
  await appointment.populate('doctorId', 'name specialization');
  res.json({ success: true, data: appointment });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

  const idx = STATUS_FLOW.indexOf(appointment.status);
  if (idx === -1) {
    return res.status(400).json({ success: false, message: 'A cancelled appointment cannot be moved' });
  }
  if (idx === STATUS_FLOW.length - 1) {
    return res.status(400).json({ success: false, message: 'Appointment is already completed' });
  }
  const next = STATUS_FLOW[idx + 1];
  // if client names a target status it must be exactly the next one (no skipping, no going back)
  if (req.body && req.body.status !== undefined && req.body.status !== next) {
    return res.status(400).json({
      success: false,
      message: `Invalid move. ${appointment.status} can only move to ${next}`,
    });
  }
  appointment.status = next;
  await appointment.save();
  res.json({ success: true, data: appointment });
});
