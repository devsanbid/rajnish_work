class RealtimeService {
  constructor() {
    this.io = null;
  }

  initialize(io) {
    this.io = io;
  }

  emitToUser(userId, event, data) {
    if (this.io) {
      this.io.to(`user-${userId}`).emit(event, data);
    }
  }

  emitToRole(role, event, data) {
    if (this.io) {
      this.io.to(`role-${role}`).emit(event, data);
    }
  }

  emitToAll(event, data) {
    if (this.io) {
      this.io.emit(event, data);
    }
  }

  emitAppointmentUpdate(appointmentData) {
    const { patientId, doctorId, status } = appointmentData;
    
    this.emitToUser(patientId, 'appointment-status-updated', {
      type: 'appointment',
      message: `Your appointment has been ${status}`,
      data: appointmentData,
      timestamp: new Date().toISOString()
    });
    
    this.emitToUser(doctorId, 'appointment-status-updated', {
      type: 'appointment',
      message: `Appointment status updated to ${status}`,
      data: appointmentData,
      timestamp: new Date().toISOString()
    });
    
    this.emitToRole('admin', 'appointment-status-updated', {
      type: 'appointment',
      message: `Appointment ${appointmentData.id} status updated`,
      data: appointmentData,
      timestamp: new Date().toISOString()
    });
  }

  emitPrescriptionUpdate(prescriptionData) {
    const { patientId, doctorId } = prescriptionData;
    
    this.emitToUser(patientId, 'prescription-updated', {
      type: 'prescription',
      message: 'New prescription available',
      data: prescriptionData,
      timestamp: new Date().toISOString()
    });
    
    this.emitToUser(doctorId, 'prescription-updated', {
      type: 'prescription',
      message: 'Prescription created successfully',
      data: prescriptionData,
      timestamp: new Date().toISOString()
    });
    
    this.emitToRole('admin', 'prescription-updated', {
      type: 'prescription',
      message: `New prescription created by Dr. ${prescriptionData.doctorName}`,
      data: prescriptionData,
      timestamp: new Date().toISOString()
    });
  }

  emitPrescriptionPurchase(purchaseData) {
    const { patientId, prescriptionId, amount } = purchaseData;
    
    this.emitToUser(patientId, 'prescription-purchased', {
      type: 'purchase',
      message: `Prescription purchased successfully for $${amount}`,
      data: purchaseData,
      timestamp: new Date().toISOString()
    });
    
    this.emitToRole('admin', 'prescription-purchased', {
      type: 'purchase',
      message: `Prescription ${prescriptionId} purchased`,
      data: purchaseData,
      timestamp: new Date().toISOString()
    });
  }

  emitPaymentUpdate(paymentData) {
    const { patientId, amount, status } = paymentData;
    
    this.emitToUser(patientId, 'payment-updated', {
      type: 'payment',
      message: `Payment of $${amount} ${status}`,
      data: paymentData,
      timestamp: new Date().toISOString()
    });
    
    this.emitToRole('admin', 'payment-updated', {
      type: 'payment',
      message: `Payment of $${amount} ${status}`,
      data: paymentData,
      timestamp: new Date().toISOString()
    });
  }

  emitNewAppointment(appointmentData) {
    const { doctorId } = appointmentData;
    
    this.emitToUser(doctorId, 'new-appointment-request', {
      type: 'appointment',
      message: 'New appointment request received',
      data: appointmentData,
      timestamp: new Date().toISOString()
    });
    
    this.emitToRole('admin', 'new-appointment-request', {
      type: 'appointment',
      message: 'New appointment request',
      data: appointmentData,
      timestamp: new Date().toISOString()
    });
  }

  emitSystemNotification(message, type = 'info') {
    this.emitToAll('system-notification', {
      type,
      message,
      timestamp: new Date().toISOString()
    });
  }
}

module.exports = new RealtimeService();