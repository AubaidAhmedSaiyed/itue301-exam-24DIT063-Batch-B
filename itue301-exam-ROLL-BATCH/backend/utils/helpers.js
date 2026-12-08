// wraps async controllers so errors go to the global error handler
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// fee rule: video = 80% of consultationFee, rounded to nearest rupee
const calcFee = (consultationFee, visitType) =>
  visitType === 'video' ? Math.round(consultationFee * 0.8) : consultationFee;

// 'YYYY-MM-DD' -> Date at midnight UTC
const toUTCMidnight = (str) => new Date(`${str}T00:00:00.000Z`);

const genAppointmentNo = () =>
  'MS' + Date.now() + String(Math.floor(Math.random() * 1000)).padStart(3, '0');

module.exports = { asyncHandler, calcFee, toUTCMidnight, genAppointmentNo };
