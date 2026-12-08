const EventEmitter = require('events');

class AppointmentEvents extends EventEmitter {}

// single shared instance
module.exports = new AppointmentEvents();
