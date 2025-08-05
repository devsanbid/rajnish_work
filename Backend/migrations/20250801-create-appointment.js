'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('appointments', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      patientId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'patients', key: 'id' },
        onDelete: 'CASCADE',
      },
      doctorId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'doctors', key: 'id' },
        onDelete: 'CASCADE',
      },
      appointmentId: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      departmentId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'departments', key: 'id' },
        onDelete: 'CASCADE',
      },
      appointmentDate: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      appointmentTime: {
        type: Sequelize.TIME,
        allowNull: false,
      },
      appointmentType: {
        type: Sequelize.ENUM('consultation', 'follow-up', 'emergency', 'routine', 'surgery', 'procedure'),
        allowNull: false,
        defaultValue: 'consultation',
      },
      patientType: {
        type: Sequelize.ENUM('new', 'existing', 'emergency'),
        allowNull: false,
        defaultValue: 'existing',
      },
      priority: {
        type: Sequelize.ENUM('low', 'normal', 'high', 'urgent'),
        allowNull: false,
        defaultValue: 'normal',
      },
      status: {
        type: Sequelize.ENUM('scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'),
        allowNull: false,
        defaultValue: 'scheduled',
      },
      symptoms: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      diagnosis: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      treatment: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      duration: {
        type: Sequelize.INTEGER,
        allowNull: true,
        defaultValue: 30,
      },
      consultationFee: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
        defaultValue: 0.00,
      },
      paymentStatus: {
        type: Sequelize.ENUM('pending', 'paid', 'partially-paid', 'refunded'),
        allowNull: false,
        defaultValue: 'pending',
      },
      paymentMethod: {
        type: Sequelize.ENUM('cash', 'card', 'insurance', 'online'),
        allowNull: true,
      },
      insuranceClaim: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      followUpRequired: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      followUpDate: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },
      reminderSent: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      cancelledBy: {
        type: Sequelize.ENUM('patient', 'doctor', 'admin', 'system'),
        allowNull: true,
      },
      cancellationReason: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      rescheduledFrom: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'appointments', key: 'id' },
        onDelete: 'SET NULL',
      },
      emergencyContact: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      specialInstructions: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      vitalSigns: {
        type: Sequelize.JSON,
        allowNull: true,
      },
      prescriptions: {
        type: Sequelize.JSON,
        allowNull: true,
      },
      labTests: {
        type: Sequelize.JSON,
        allowNull: true,
      },
      referrals: {
        type: Sequelize.JSON,
        allowNull: true,
      },
      rating: {
        type: Sequelize.DECIMAL(3, 2),
        allowNull: true,
      },
      feedback: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('appointments');
  },
};
