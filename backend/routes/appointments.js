const router = require('express').Router();
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const c = require('../controllers/appointmentController');

router.post('/', authGuard, authorize('patient'), validateAppointment, c.create);
router.get('/my', authGuard, authorize('patient'), c.myAppointments);
router.patch('/:id/cancel', authGuard, c.cancel); // owner check inside controller (403)
router.patch('/:id/status', authGuard, authorize('doctor'), c.updateStatus);

module.exports = router;
