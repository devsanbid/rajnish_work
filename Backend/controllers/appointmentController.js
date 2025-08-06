const { User, Patient, Doctor, Department, Appointment } = require('../models');
const { Op } = require('sequelize');
const realtimeService = require('../services/realtimeService');

// @desc    Get all appointments
// @route   GET /api/appointments
// @access  Private
const getAllAppointments = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      status = '',
      patientId = '',
      doctorId = '',
      departmentId = '',
      date = '',
      appointmentType = ''
    } = req.query;

    const offset = (page - 1) * limit;
    const whereClause = {};

    // Role-based filtering (only if user is authenticated)
    if (req.user && req.user.role === 'patient') {
      // Patients can only see their own appointments
      // First, find the patient record for this user
      const patient = await Patient.findOne({ where: { userId: req.user.id } });
      if (!patient) {
        return res.status(404).json({
          success: false,
          error: 'Patient profile not found'
        });
      }
      whereClause.patient_id = patient.id;
    } else if (req.user && req.user.role === 'doctor') {
      // Doctors can only see their own appointments
      const doctor = await Doctor.findOne({ where: { userId: req.user.id } });
      if (!doctor) {
        return res.status(404).json({
          success: false,
          error: 'Doctor profile not found'
        });
      }
      whereClause.doctor_id = doctor.id;
    }
    // Admin or unauthenticated users can see all appointments (no additional filtering)

    // Search functionality
    if (search) {
      whereClause[Op.or] = [
        { appointment_id: { [Op.iLike]: `%${search}%` } },
        { symptoms: { [Op.iLike]: `%${search}%` } },
        { diagnosis: { [Op.iLike]: `%${search}%` } }
      ];
    }

    if (status) {
      whereClause.status = status;
    }

    if (patientId && req.user && req.user.role === 'admin') {
      whereClause.patient_id = patientId;
    }

    if (doctorId && req.user && (req.user.role === 'admin' || req.user.role === 'doctor')) {
      whereClause.doctor_id = doctorId;
    }

    if (departmentId) {
      whereClause.department_id = departmentId;
    }

    if (date) {
      whereClause.appointment_date = date;
    }

    if (appointmentType) {
      whereClause.appointment_type = appointmentType;
    }

    const { count, rows: appointments } = await Appointment.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Doctor,
          as: 'doctor',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['first_name', 'last_name', 'email']
            }
          ],
          attributes: ['id', 'specialty', 'experience']
        },
        {
          model: Department,
          as: 'department',
          attributes: ['id', 'name']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['appointment_date', 'DESC'], ['appointment_time', 'ASC']]
    });

    const totalPages = Math.ceil(count / limit);

    res.json({
      success: true,
      data: {
        appointments,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalItems: count,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all appointments error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching appointments'
    });
  }
};

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Private
const getAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findByPk(id, {
      include: [
        {
          model: Patient,
          as: 'patient',
          include: [
            {
              model: User,
              as: 'user',
              attributes: { exclude: ['password'] }
            }
          ]
        },
        {
          model: Doctor,
          as: 'doctor',
          include: [
            {
              model: User,
              as: 'user',
              attributes: { exclude: ['password'] }
            }
          ]
        },
        {
          model: Department,
          as: 'department',
          attributes: ['id', 'name', 'description']
        }
      ]
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: 'Appointment not found'
      });
    }

    res.json({
      success: true,
      data: { appointment }
    });
  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching appointment'
    });
  }
};

// @desc    Create appointment
// @route   POST /api/appointments
// @access  Private
const createAppointment = async (req, res) => {
  try {
    console.log('Received appointment data:', req.body);
    
    const {
      patientId,
      doctorId,
      departmentId,
      appointmentDate,
      appointmentTime,
      appointmentType,
      patientType,
      priority,
      symptoms,
      notes,
      duration,
      consultationFee
    } = req.body;
    
    console.log('Extracted doctorId:', doctorId);
    console.log('Extracted departmentId:', departmentId);
    console.log('Extracted patientId:', patientId);

    // Validate patientId exists or create patient record if user exists
    let patient = await Patient.findByPk(patientId);
    if (!patient) {
      // Check if user exists
      const user = await User.findByPk(patientId);
      if (!user) {
        return res.status(400).json({
          success: false,
          error: 'Invalid patient ID - user not found'
        });
      }
      
      // If user exists but no patient record, create one
      if (user.role === 'patient') {
        console.log(`Creating patient record for user ID ${patientId}`);
        const generatedPatientId = `PAT-${Date.now()}-${user.id}`;
        patient = await Patient.create({
          user_id: user.id,
          patient_id: generatedPatientId,
          full_name: `${user.first_name} ${user.last_name}`,
          date_of_birth: user.date_of_birth,
          gender: user.gender || 'other',
          blood_group: user.blood_group || null,
          phone: user.phone,
          address: user.address
        });
        console.log(`Patient record created with ID ${patient.id} and patientId ${generatedPatientId}`);
      } else {
        return res.status(400).json({
          success: false,
          error: 'Invalid patient ID - user is not a patient'
        });
      }
    }

    // Validate doctorId exists
    const doctor = await Doctor.findByPk(doctorId);
    if (!doctor) {
      return res.status(400).json({
        success: false,
        error: 'Invalid doctor ID - doctor not found'
      });
    }

    // Validate departmentId exists
    const department = await Department.findByPk(departmentId);
    if (!department) {
      return res.status(400).json({
        success: false,
        error: 'Invalid department ID - department not found'
      });
    }

    // Generate appointment ID
    const appointmentId = `APT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Check for conflicts
    const conflictingAppointment = await Appointment.findOne({
      where: {
        doctor_id: doctorId,
      appointment_date: appointmentDate,
      appointment_time: appointmentTime,
        status: {
          [Op.in]: ['scheduled', 'confirmed']
        }
      }
    });

    if (conflictingAppointment) {
      return res.status(400).json({
        success: false,
        error: 'Time slot is already booked'
      });
    }

    // Create appointment
    const appointment = await Appointment.create({
      appointment_id: appointmentId,
      patient_id: patient.id, // Use the patient record ID, not the user ID
      doctor_id: doctorId,
      department_id: departmentId,
      appointment_date: appointmentDate,
      appointment_time: appointmentTime,
      appointment_type: appointmentType,
      patient_type: patientType,
      priority,
      symptoms,
      notes,
      duration,
      consultation_fee: consultationFee
    });

    // Fetch created appointment with associations
    const createdAppointment = await Appointment.findByPk(appointment.id, {
      include: [
        {
          model: Patient,
          as: 'patient',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['first_name', 'last_name', 'email', 'phone']
            }
          ]
        },
        {
          model: Doctor,
          as: 'doctor',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['first_name', 'last_name', 'email', 'phone']
            }
          ]
        },
        {
          model: Department,
          as: 'department',
          attributes: ['name', 'description']
        }
      ]
    });

    // Emit real-time notification for new appointment
    realtimeService.emitNewAppointment({
      id: createdAppointment.id,
      patientId: createdAppointment.patientId,
      doctorId: createdAppointment.doctorId,
      appointmentDate: createdAppointment.appointmentDate,
      appointmentTime: createdAppointment.appointmentTime,
      status: createdAppointment.status
    });

    res.status(201).json({
      success: true,
      message: 'Appointment created successfully',
      data: { appointment: createdAppointment }
    });
  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({
      success: false,
      error: 'Error creating appointment'
    });
  }
};

// @desc    Update appointment
// @route   PUT /api/appointments/:id
// @access  Private
const updateAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const appointment = await Appointment.findByPk(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: 'Appointment not found'
      });
    }

    // Check for conflicts if time/date is being updated
    if (updateData.appointmentDate || updateData.appointmentTime) {
      const conflictingAppointment = await Appointment.findOne({
        where: {
          doctor_id: appointment.doctor_id,
          appointment_date: updateData.appointmentDate || appointment.appointment_date,
          appointment_time: updateData.appointmentTime || appointment.appointment_time,
          status: {
            [Op.in]: ['scheduled', 'confirmed']
          },
          id: {
            [Op.ne]: id
          }
        }
      });

      if (conflictingAppointment) {
        return res.status(400).json({
          success: false,
          error: 'Time slot is already booked'
        });
      }
    }

    // Update appointment
    await appointment.update(updateData);

    // Fetch updated appointment with associations
    const updatedAppointment = await Appointment.findByPk(id, {
      include: [
        {
          model: Patient,
          as: 'patient',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['firstName', 'lastName', 'email', 'phone']
            }
          ]
        },
        {
          model: Doctor,
          as: 'doctor',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['firstName', 'lastName', 'email', 'phone']
            }
          ]
        },
        {
          model: Department,
          as: 'department',
          attributes: ['name', 'description']
        }
      ]
    });

    res.json({
      success: true,
      message: 'Appointment updated successfully',
      data: { appointment: updatedAppointment }
    });
  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({
      success: false,
      error: 'Error updating appointment'
    });
  }
};

// @desc    Delete appointment
// @route   DELETE /api/appointments/:id
// @access  Private
const deleteAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findByPk(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: 'Appointment not found'
      });
    }

    await appointment.destroy();

    res.json({
      success: true,
      message: 'Appointment deleted successfully'
    });
  } catch (error) {
    console.error('Delete appointment error:', error);
    res.status(500).json({
      success: false,
      error: 'Error deleting appointment'
    });
  }
};

// @desc    Get appointment statistics
// @route   GET /api/appointments/stats
// @access  Private (Admin)
const getAppointmentStats = async (req, res) => {
  try {
    const totalAppointments = await Appointment.count();
    const scheduledAppointments = await Appointment.count({ where: { status: 'scheduled' } });
    const confirmedAppointments = await Appointment.count({ where: { status: 'confirmed' } });
    const completedAppointments = await Appointment.count({ where: { status: 'completed' } });
    const cancelledAppointments = await Appointment.count({ where: { status: 'cancelled' } });

    // Get appointments by date (last 7 days)
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const count = await Appointment.count({
        where: { appointment_date: dateStr }
      });
      
      last7Days.push({
        date: dateStr,
        count
      });
    }

    res.json({
      success: true,
      data: {
        totalAppointments,
        scheduledAppointments,
        confirmedAppointments,
        completedAppointments,
        cancelledAppointments,
        last7Days
      }
    });
  } catch (error) {
    console.error('Get appointment stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching appointment statistics'
    });
  }
};

// @desc    Get available time slots
// @route   GET /api/appointments/available-slots
// @access  Public
const getAvailableSlots = async (req, res) => {
  try {
    const { doctorId, date } = req.query;

    if (!doctorId || !date) {
      return res.status(400).json({
        success: false,
        error: 'Doctor ID and date are required'
      });
    }

    // Get doctor's schedule
    const doctor = await Doctor.findByPk(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        error: 'Doctor not found'
      });
    }

    // Get booked appointments for the date
    const bookedAppointments = await Appointment.findAll({
      where: {
        doctor_id: doctorId,
        appointment_date: date,
        status: {
          [Op.in]: ['scheduled', 'confirmed']
        }
      },
      attributes: ['appointment_time']
    });

    const bookedTimes = bookedAppointments.map(apt => apt.appointment_time);

    // Generate available time slots (assuming 30-minute intervals)
    const timeSlots = [];
    const startTime = '09:00';
    const endTime = '17:00';
    
    let currentTime = new Date(`2000-01-01T${startTime}`);
    const endDateTime = new Date(`2000-01-01T${endTime}`);

    while (currentTime < endDateTime) {
      const timeStr = currentTime.toTimeString().slice(0, 5);
      if (!bookedTimes.includes(timeStr)) {
        timeSlots.push(timeStr);
      }
      currentTime.setMinutes(currentTime.getMinutes() + 30);
    }

    res.json({
      success: true,
      data: { timeSlots }
    });
  } catch (error) {
    console.error('Get available slots error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching available time slots'
    });
  }
};

// @desc    Get appointment by ID
// @route   GET /api/appointments/:id
// @access  Private (Admin/Doctor/Patient)
const getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findByPk(id, {
      include: [
        {
          model: Patient,
          as: 'patient',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['firstName', 'lastName', 'email', 'phone']
            }
          ]
        },
        {
          model: Doctor,
          as: 'doctor',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['first_name', 'last_name', 'email']
            }
          ]
        },
        {
          model: Department,
          as: 'department',
          attributes: ['name', 'icon', 'color']
        }
      ]
    });

    if (!appointment) {
      return res.status(404).json({
        status: 'error',
        message: 'Appointment not found'
      });
    }

    // Check access permissions
    if (req.user.role === 'patient') {
      if (req.user.id !== appointment.patient.userId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
    } else if (req.user.role === 'doctor') {
      if (req.user.id !== appointment.doctor.userId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
    }

    res.status(200).json({
      status: 'success',
      data: appointment
    });
  } catch (error) {
    console.error('Get appointment by ID error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// @desc    Cancel appointment
// @route   PUT /api/appointments/:id/cancel
// @access  Private (Admin/Doctor/Patient)
const cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { cancellationReason } = req.body;

    const appointment = await Appointment.findByPk(id, {
      include: [
        { model: Patient, as: 'patient' },
        { model: Doctor, as: 'doctor' }
      ]
    });

    if (!appointment) {
      return res.status(404).json({
        status: 'error',
        message: 'Appointment not found'
      });
    }

    // Check if appointment can be cancelled
    if (!appointment.canBeCancelled()) {
      return res.status(400).json({
        status: 'error',
        message: 'Appointment cannot be cancelled (less than 24 hours notice or already completed)'
      });
    }

    // Check access permissions
    let cancelledBy = 'admin';
    if (req.user.role === 'patient' && req.user.id === appointment.patient.userId) {
      cancelledBy = 'patient';
    } else if (req.user.role === 'doctor' && req.user.id === appointment.doctor.userId) {
      cancelledBy = 'doctor';
    } else if (req.user.role !== 'admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    await appointment.update({
      status: 'cancelled',
      cancellationReason: cancellationReason || 'No reason provided',
      cancelledBy: cancelledBy,
      cancelledAt: new Date()
    });

    // Emit real-time notification for appointment cancellation
    realtimeService.emitAppointmentUpdate({
      id: appointment.id,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      status: 'cancelled',
      cancelledBy: cancelledBy
    });

    res.status(200).json({
      status: 'success',
      message: 'Appointment cancelled successfully',
      data: appointment
    });
  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// @desc    Reschedule appointment
// @route   PUT /api/appointments/:id/reschedule
// @access  Private (Admin/Doctor/Patient)
const rescheduleAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { appointmentDate, appointmentTime } = req.body;

    if (!appointmentDate || !appointmentTime) {
      return res.status(400).json({
        status: 'error',
        message: 'New appointment date and time are required'
      });
    }

    const appointment = await Appointment.findByPk(id, {
      include: [
        { model: Patient, as: 'patient' },
        { model: Doctor, as: 'doctor' }
      ]
    });

    if (!appointment) {
      return res.status(404).json({
        status: 'error',
        message: 'Appointment not found'
      });
    }

    // Check access permissions
    if (req.user.role === 'patient' && req.user.id !== appointment.patient.userId) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    } else if (req.user.role === 'doctor' && req.user.id !== appointment.doctor.userId) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    // Check if the new slot is available
    const conflictingAppointment = await Appointment.findOne({
      where: {
        doctor_id: appointment.doctor_id,
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
        status: ['scheduled', 'confirmed', 'in-progress'],
        id: { [Op.ne]: id }
      }
    });

    if (conflictingAppointment) {
      return res.status(400).json({
        status: 'error',
        message: 'The selected time slot is not available'
      });
    }

    await appointment.update({
      appointment_date: appointmentDate,
      appointment_time: appointmentTime,
      status: 'scheduled' // Reset to scheduled status
    });

    res.status(200).json({
      status: 'success',
      message: 'Appointment rescheduled successfully',
      data: appointment
    });
  } catch (error) {
    console.error('Reschedule appointment error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// @desc    Confirm appointment
// @route   PUT /api/appointments/:id/confirm
// @access  Private (Admin/Doctor)
const confirmAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findByPk(id);

    if (!appointment) {
      return res.status(404).json({
        status: 'error',
        message: 'Appointment not found'
      });
    }

    if (appointment.status !== 'scheduled') {
      return res.status(400).json({
        status: 'error',
        message: 'Only scheduled appointments can be confirmed'
      });
    }

    await appointment.update({ status: 'confirmed' });

    // Emit real-time notification for appointment confirmation
    realtimeService.emitAppointmentUpdate({
      id: appointment.id,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      status: 'confirmed'
    });

    res.status(200).json({
      status: 'success',
      message: 'Appointment confirmed successfully',
      data: appointment
    });
  } catch (error) {
    console.error('Confirm appointment error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// @desc    Complete appointment
// @route   PUT /api/appointments/:id/complete
// @access  Private (Admin/Doctor)
const completeAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { diagnosis, treatment, notes } = req.body;

    const appointment = await Appointment.findByPk(id);

    if (!appointment) {
      return res.status(404).json({
        status: 'error',
        message: 'Appointment not found'
      });
    }

    if (!['confirmed', 'in-progress'].includes(appointment.status)) {
      return res.status(400).json({
        status: 'error',
        message: 'Only confirmed or in-progress appointments can be completed'
      });
    }

    await appointment.update({
      status: 'completed',
      diagnosis: diagnosis,
      treatment: treatment,
      notes: notes,
      completedAt: new Date()
    });

    // Emit real-time notification for appointment completion
    realtimeService.emitAppointmentUpdate({
      id: appointment.id,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      status: 'completed'
    });

    res.status(200).json({
      status: 'success',
      message: 'Appointment completed successfully',
      data: appointment
    });
  } catch (error) {
    console.error('Complete appointment error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// @desc    Get appointments by date
// @route   GET /api/appointments/date/:date
// @access  Private (Admin/Doctor)
const getAppointmentsByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const { doctorId = '', status = '' } = req.query;

    const whereClause = { appointment_date: date };

  if (doctorId) {
    whereClause.doctor_id = doctorId;
    }

    if (status) {
      whereClause.status = status;
    }

    const appointments = await Appointment.findAll({
      where: whereClause,
      include: [
        {
          model: Patient,
          as: 'patient',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['first_name', 'last_name', 'phone']
            }
          ]
        },
        {
          model: Doctor,
          as: 'doctor',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['firstName', 'lastName']
            }
          ]
        },
        {
          model: Department,
          as: 'department',
          attributes: ['name']
        }
      ],
      order: [['appointment_time', 'ASC']]
    });

    res.status(200).json({
      status: 'success',
      data: appointments
    });
  } catch (error) {
    console.error('Get appointments by date error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// @desc    Get appointments by doctor
// @route   GET /api/appointments/doctor/:doctorId
// @access  Private (Admin/Doctor)
const getAppointmentsByDoctor = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { page = 1, limit = 10, status = '', date = '' } = req.query;

    const offset = (page - 1) * limit;
    const whereClause = { doctor_id: doctorId };

    if (status) {
      whereClause.status = status;
    }

    if (date) {
      whereClause.appointment_date = date;
    }

    const { count, rows: appointments } = await Appointment.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Patient,
          as: 'patient',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['firstName', 'lastName', 'phone']
            }
          ]
        }
      ],
      order: [['appointment_date', 'DESC'], ['appointment_time', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.status(200).json({
      status: 'success',
      data: {
        appointments,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit),
          totalItems: count,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get appointments by doctor error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// @desc    Get appointments by patient
// @route   GET /api/appointments/patient/:patientId
// @access  Private (Admin/Doctor/Patient)
const getAppointmentsByPatient = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { page = 1, limit = 10, status = '', upcoming = '' } = req.query;

    const offset = (page - 1) * limit;
    const whereClause = { patient_id: patientId };

    if (status) {
      whereClause.status = status;
    }

    if (upcoming === 'true') {
      whereClause.appointment_date = {
        [Op.gte]: new Date().toISOString().split('T')[0]
      };
    }

    const { count, rows: appointments } = await Appointment.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Doctor,
          as: 'doctor',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['firstName', 'lastName']
            },
            {
              model: Department,
              as: 'department',
              attributes: ['name']
            }
          ]
        }
      ],
      order: [['appointment_date', 'DESC'], ['appointment_time', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.status(200).json({
      status: 'success',
      data: {
        appointments,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit),
          totalItems: count,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get appointments by patient error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

// @desc    Search appointments
// @route   GET /api/appointments/search
// @access  Private (Admin/Doctor)
const searchAppointments = async (req, res) => {
  try {
    const { q = '', page = 1, limit = 10 } = req.query;

    if (!q.trim()) {
      return res.status(400).json({
        status: 'error',
        message: 'Search query is required'
      });
    }

    const offset = (page - 1) * limit;

    const { count, rows: appointments } = await Appointment.findAndCountAll({
      where: {
        [Op.or]: [
          { appointmentId: { [Op.iLike]: `%${q}%` } },
          { symptoms: { [Op.iLike]: `%${q}%` } },
          { diagnosis: { [Op.iLike]: `%${q}%` } }
        ]
      },
      include: [
        {
          model: Patient,
          as: 'patient',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['firstName', 'lastName', 'email'],
              where: {
                [Op.or]: [
                  { firstName: { [Op.iLike]: `%${q}%` } },
                  { lastName: { [Op.iLike]: `%${q}%` } },
                  { email: { [Op.iLike]: `%${q}%` } }
                ]
              },
              required: false
            }
          ]
        },
        {
          model: Doctor,
          as: 'doctor',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['firstName', 'lastName'],
              where: {
                [Op.or]: [
                  { firstName: { [Op.iLike]: `%${q}%` } },
                  { lastName: { [Op.iLike]: `%${q}%` } }
                ]
              },
              required: false
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.status(200).json({
      status: 'success',
      data: {
        appointments,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit),
          totalItems: count,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Search appointments error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getAllAppointments,
  getAppointment,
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
  searchAppointments,
  getAppointmentStats,
  getAvailableSlots
};
