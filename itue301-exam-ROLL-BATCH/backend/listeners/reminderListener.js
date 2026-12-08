const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log(`[REMINDER] start ${appointmentNo} (${doctorName}, ${date} ${timeSlot}) at ${new Date().toISOString()}`);
    await delay(2000); // simulate slow SMS gateway
    console.log(`[REMINDER] done ${appointmentNo} at ${new Date().toISOString()}`);
  } catch (err) {
    // never let a listener crash the server
    console.error('[REMINDER] failed:', err.message);
  }
});
