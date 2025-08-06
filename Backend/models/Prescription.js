const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Prescription = sequelize.define('Prescription', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  prescription_id: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: true
    }
  },
  patient_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'patients',
      key: 'id'
    }
  },
  doctor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'doctors',
      key: 'id'
    }
  },
  appointment_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'appointments',
      key: 'id'
    }
  },
  diagnosis: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  symptoms: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  medications: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  dosage: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  instructions: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  duration: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 7, // days
    validate: {
      min: 1,
      max: 365
    }
  },
  frequency: {
    type: DataTypes.STRING,
    allowNull: true
  },
  quantity: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  refills: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0,
    validate: {
      min: 0,
      max: 10
    }
  },
  refill_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('active', 'completed', 'discontinued', 'expired'),
    allowNull: false,
    defaultValue: 'active'
  },
  prescribed_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  expiry_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  allergies: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  contraindications: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  side_effects: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  lab_tests: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  follow_up_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  follow_up_notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  is_urgent: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_controlled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  requires_monitoring: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  monitoring_instructions: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  diet_restrictions: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  lifestyle_changes: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  alternative_medications: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  cost: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0.00
  },
  insurance_coverage: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    defaultValue: 0.00,
    validate: {
      min: 0,
      max: 100
    }
  },
  patient_cost: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0.00
  },
  dispensed_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  dispensed_by: {
    type: DataTypes.STRING,
    allowNull: true
  },
  pharmacy_notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'prescriptions',
  timestamps: true,
  indexes: [
    {
      fields: ['patientId', 'prescribedDate']
    },
    {
      fields: ['doctorId', 'prescribedDate']
    },
    {
      fields: ['status']
    },
    {
      fields: ['expiryDate']
    }
  ]
});

// Instance method to check if prescription is active
Prescription.prototype.isActive = function() {
  return this.status === 'active';
};

// Instance method to check if prescription is expired
Prescription.prototype.isExpired = function() {
  if (!this.expiryDate) return false;
  const today = new Date();
  const expiryDate = new Date(this.expiryDate);
  return expiryDate < today;
};

// Instance method to get total cost
Prescription.prototype.getTotalCost = function() {
  return parseFloat(this.cost || 0);
};

// Instance method to get insurance amount
Prescription.prototype.getInsuranceAmount = function() {
  const total = this.getTotalCost();
  const coverage = parseFloat(this.insuranceCoverage || 0);
  return (total * coverage) / 100;
};

// Instance method to get patient cost
Prescription.prototype.getPatientCost = function() {
  const total = this.getTotalCost();
  const insuranceAmount = this.getInsuranceAmount();
  return total - insuranceAmount;
};

// Instance method to check if prescription needs refill
Prescription.prototype.needsRefill = function() {
  if (this.refills <= 0) return false;
  if (!this.refillDate) return false;
  
  const today = new Date();
  const refillDate = new Date(this.refillDate);
  return refillDate <= today;
};

// Instance method to get medication count
Prescription.prototype.getMedicationCount = function() {
  return this.medications ? this.medications.length : 0;
};

module.exports = Prescription;
