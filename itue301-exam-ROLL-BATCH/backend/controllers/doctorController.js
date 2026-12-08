const Doctor = require('../models/Doctor');
const cache = require('../utils/cache');
const { asyncHandler } = require('../utils/helpers');

const CACHE_KEY = 'doctors:all';

exports.listDoctors = asyncHandler(async (req, res) => {
  const cached = cache.get(CACHE_KEY);
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.json({ success: true, data: cached });
  }
  const doctors = await Doctor.find().lean();
  cache.set(CACHE_KEY, doctors);
  res.set('X-Cache', 'MISS');
  res.json({ success: true, data: doctors });
});

// toggles isAvailable (or sets it if body.isAvailable is a boolean)
exports.toggleAvailability = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
  doctor.isAvailable = req.body && typeof req.body.isAvailable === 'boolean' ? req.body.isAvailable : !doctor.isAvailable;
  await doctor.save();
  cache.del(CACHE_KEY); // next GET /doctors will be a MISS
  res.json({ success: true, data: doctor });
});
