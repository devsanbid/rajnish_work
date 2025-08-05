const express = require('express');
const router = express.Router();

// Import controllers
const {
  getAllAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  cancelAppointment,
  rescheduleAppointment,
  confirmAppointment,
  completeAppointment,
  getAppointmentsByDate,
  getAppointmentsByDoctor,
  getAppointmentsByPatient,
  getAvailableSlots,
  getAppointmentStats,
  searchAppointments
} = require('../controllers/appointmentController');

// Import middleware
const { protect } = require('../middlewares/authMiddleware');

// Appointment management routes
router.get('/', getAllAppointments);
router.get('/search', searchAppointments);
router.get('/stats', getAppointmentStats);
router.get('/date/:date', getAppointmentsByDate);
router.get('/doctor/:doctorId', getAppointmentsByDoctor);
router.get('/patient/:patientId', getAppointmentsByPatient);
router.get('/available-slots/:doctorId/:date', getAvailableSlots);

// Individual appointment routes
router.get('/:id', getAppointmentById);
router.post('/', createAppointment);
router.put('/:id', updateAppointment);
router.delete('/:id', deleteAppointment);

// Appointment status management
router.put('/:id/cancel', cancelAppointment);
router.put('/:id/reschedule', rescheduleAppointment);
router.put('/:id/confirm', confirmAppointment);
router.put('/:id/complete', completeAppointment);

module.exports = router;
