const express = require('express');
const router = express.Router();
const { User, Appointment } = require('../models');
const { authenticateToken } = require('../middleware/auth');
const { getAllDoctors, getDoctorById } = require('../controllers/doctorController');

router.get('/', getAllDoctors);
router.get('/:id', getDoctorById);

router.get('/patients', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'doctor') {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied. Doctor role required.'
      });
    }

    const doctorAppointments = await Appointment.findAll({
      where: { doctor_id: req.user.id },
      include: [{
        model: User,
        as: 'patient',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phone']
      }],
      attributes: ['id', 'appointment_date', 'appointment_time', 'status', 'symptoms'],
      order: [['appointment_date', 'DESC']]
    });

    const uniquePatients = [];
    const patientIds = new Set();
    
    doctorAppointments.forEach(appointment => {
      if (appointment.patient && !patientIds.has(appointment.patient.id)) {
        patientIds.add(appointment.patient.id);
        uniquePatients.push({
          id: appointment.patient.id,
          firstName: appointment.patient.firstName,
          lastName: appointment.patient.lastName,
          email: appointment.patient.email,
          phone: appointment.patient.phone,
          lastAppointment: appointment.appointment_date,
          totalAppointments: doctorAppointments.filter(a => a.patient && a.patient.id === appointment.patient.id).length
        });
      }
    });

    res.json({
      status: 'success',
      data: {
        patients: uniquePatients,
        total: uniquePatients.length
      }
    });
  } catch (error) {
    console.error('Error fetching doctor patients:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

module.exports = router;