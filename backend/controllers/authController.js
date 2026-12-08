const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { asyncHandler } = require('../utils/helpers');

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }
  const hash = await bcrypt.hash(password, 10);
  // role is ALWAYS patient: any role sent by the client is ignored
  const user = await User.create({ name, email, password: hash, phone, role: 'patient' });
  res.status(201).json({
    success: true,
    data: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role },
  });
});

exports.login = asyncHandler(async (req, res) => {
  const email = String(req.body?.email || '').toLowerCase();
  const password = String(req.body?.password || '');
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, token, user: { id: user._id, name: user.name, role: user.role } });
});
