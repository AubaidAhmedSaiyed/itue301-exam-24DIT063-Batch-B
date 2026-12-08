const mongoose = require('mongoose');
const { SLOTS, VISIT_TYPES } = require('../utils/constants');
const { toUTCMidnight } = require('../utils/helpers');

// runs before any DB call
module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body || {};
  const bad = (message) => res.status(400).json({ success: false, message });

  if (typeof doctorId !== 'string' || !mongoose.isValidObjectId(doctorId)) return bad('doctorId is invalid');

  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return bad('date must be YYYY-MM-DD');
  const day = toUTCMidnight(date);
  if (isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== date) return bad('date is not a valid date');
  const today = toUTCMidnight(new Date().toISOString().slice(0, 10));
  if (day < today) return bad('date cannot be in the past');

  if (!SLOTS.includes(timeSlot)) return bad(`timeSlot must be one of: ${SLOTS.join(', ')}`);
  if (visitType !== undefined && !VISIT_TYPES.includes(visitType)) return bad('visitType must be in-person or video');

  next();
};
