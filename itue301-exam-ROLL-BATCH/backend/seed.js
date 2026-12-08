require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  await Doctor.deleteMany({});
  await Doctor.insertMany([
    { name: 'Dr. Asha Mehta', specialization: 'Cardiology', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Rohan Shah', specialization: 'Dermatology', consultationFee: 700, isAvailable: true },
    { name: 'Dr. Neha Patel', specialization: 'Paediatrics', consultationFee: 400, isAvailable: true },
    { name: 'Dr. Imran Khan', specialization: 'Orthopaedics', consultationFee: 900, isAvailable: false },
  ]);

  // doctor login account (role set directly, register endpoint cannot do this)
  const exists = await User.findOne({ email: 'doctor@medislot.com' });
  if (!exists) {
    await User.create({
      name: 'Dr. Login',
      email: 'doctor@medislot.com',
      password: await bcrypt.hash('Doctor@123', 10),
      phone: '9999999999',
      role: 'doctor',
    });
  }
  console.log('Seeded. Doctor login: doctor@medislot.com / Doctor@123');
  await mongoose.disconnect();
})();
