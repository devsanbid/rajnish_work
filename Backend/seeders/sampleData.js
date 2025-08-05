const bcrypt = require('bcryptjs');
const { User, Patient, Doctor, Department, Appointment } = require('../models');

const seedSampleData = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // No sample departments - departments will be created through admin panel

    // Create sample admin user
    const hashedPassword = await bcrypt.hash('admin123', 12);
    const adminUser = await User.create({
      firstName: 'Hospital',
      lastName: 'Administrator',
      email: 'admin@hospital.com',
      password: hashedPassword,
      phone: '+1-555-0001',
      role: 'admin',
      gender: 'other',
      dateOfBirth: '1980-01-01',
      address: '123 Hospital Street',
      city: 'Medical City',
      state: 'Healthcare State',
      zipCode: '12345',
      country: 'USA',
      nationality: 'American',
      isActive: true,
      isVerified: true
    });

    console.log('✅ Admin user created successfully');

    // Create sample doctor users
    const doctorUsers = await User.bulkCreate([
      {
        firstName: 'Dr. Sarah',
        lastName: 'Johnson',
        email: 'sarah.johnson@hospital.com',
        password: await bcrypt.hash('doctor123', 12),
        phone: '+1-555-1001',
        role: 'doctor',
        gender: 'female',
        dateOfBirth: '1975-03-15',
        address: '456 Medical Avenue',
        city: 'Medical City',
        state: 'Healthcare State',
        zipCode: '12345',
        country: 'USA',
        nationality: 'American',
        isActive: true,
        isVerified: true
      },
      {
        firstName: 'Dr. Michael',
        lastName: 'Chen',
        email: 'michael.chen@hospital.com',
        password: await bcrypt.hash('doctor123', 12),
        phone: '+1-555-1002',
        role: 'doctor',
        gender: 'male',
        dateOfBirth: '1978-07-22',
        address: '789 Health Boulevard',
        city: 'Medical City',
        state: 'Healthcare State',
        zipCode: '12345',
        country: 'USA',
        nationality: 'American',
        isActive: true,
        isVerified: true
      },
      {
        firstName: 'Dr. Emily',
        lastName: 'Rodriguez',
        email: 'emily.rodriguez@hospital.com',
        password: await bcrypt.hash('doctor123', 12),
        phone: '+1-555-1003',
        role: 'doctor',
        gender: 'female',
        dateOfBirth: '1982-11-08',
        address: '321 Care Street',
        city: 'Medical City',
        state: 'Healthcare State',
        zipCode: '12345',
        country: 'USA',
        nationality: 'American',
        isActive: true,
        isVerified: true
      }
    ]);

    console.log('✅ Doctor users created successfully');

    // Create sample departments
    const departments = await Department.bulkCreate([
      {
        name: 'Cardiology',
        description: 'Heart and cardiovascular system care'
      },
      {
        name: 'Neurology',
        description: 'Brain and nervous system disorders'
      },
      {
        name: 'Pediatrics',
        description: 'Medical care for infants, children, and adolescents'
      }
    ]);

    console.log('✅ Departments created successfully');

    // Create sample doctors
    const doctors = await Doctor.bulkCreate([
      {
        userId: doctorUsers[0].id,
        fullName: 'Dr. Sarah Johnson',
        specialization: 'Cardiology',
        phone: '+1-555-1001',
        email: 'sarah.johnson@hospital.com',
        qualifications: 'MD - Harvard Medical School, Fellowship in Interventional Cardiology',
        experienceYears: 10
      },
      {
        userId: doctorUsers[1].id,
        fullName: 'Dr. Michael Chen',
        specialization: 'Neurology',
        phone: '+1-555-1002',
        email: 'michael.chen@hospital.com',
        qualifications: 'MD - Johns Hopkins, Residency in Neurology',
        experienceYears: 8
      },
      {
        userId: doctorUsers[2].id,
        fullName: 'Dr. Emily Rodriguez',
        specialization: 'Pediatrics',
        phone: '+1-555-1003',
        email: 'emily.rodriguez@hospital.com',
        qualifications: 'MD - Stanford Medical School, Board Certified Pediatrician',
        experienceYears: 12
      }
    ]);

    console.log('✅ Doctors created successfully');

    // Create sample patient users
    const patientUsers = await User.bulkCreate([
      {
        firstName: 'John',
        lastName: 'Smith',
        email: 'john.smith@email.com',
        password: await bcrypt.hash('patient123', 12),
        phone: '+1-555-2001',
        role: 'patient',
        gender: 'male',
        dateOfBirth: '1985-05-15',
        address: '123 Patient Street',
        city: 'Patient City',
        state: 'Patient State',
        zipCode: '54321',
        country: 'USA',
        nationality: 'American',
        isActive: true,
        isVerified: true
      },
      {
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'jane.doe@email.com',
        password: await bcrypt.hash('patient123', 12),
        phone: '+1-555-2002',
        role: 'patient',
        gender: 'female',
        dateOfBirth: '1990-08-22',
        address: '456 Patient Avenue',
        city: 'Patient City',
        state: 'Patient State',
        zipCode: '54321',
        country: 'USA',
        nationality: 'American',
        isActive: true,
        isVerified: true
      }
    ]);

    console.log('✅ Patient users created successfully');

    // Create sample patients
    const patients = await Patient.bulkCreate([
      {
        userId: patientUsers[0].id,
        fullName: 'John Smith',
        dateOfBirth: '1985-05-15',
        gender: 'male',
        bloodGroup: 'O+',
        phone: '+1-555-2001',
        address: '123 Patient Street, Patient City, Patient State 54321'
      },
      {
        userId: patientUsers[1].id,
        fullName: 'Jane Doe',
        dateOfBirth: '1990-08-22',
        gender: 'female',
        bloodGroup: 'A+',
        phone: '+1-555-2002',
        address: '456 Patient Avenue, Patient City, Patient State 54321'
      }
    ]);

    console.log('✅ Patients created successfully');

    // Create sample appointments
    const appointments = await Appointment.bulkCreate([
      {
        appointmentId: 'APT001',
        patientId: patients[0].id,
        doctorId: doctors[0].id,
        departmentId: departments[0].id,
        appointmentDate: '2024-02-15',
        appointmentTime: '10:00:00',
        appointmentType: 'consultation',
        patientType: 'existing',
        priority: 'normal',
        status: 'scheduled',
        symptoms: 'Chest pain and shortness of breath',
        duration: 30,
        consultationFee: 200.00,
        paymentStatus: 'pending'
      },
      {
        appointmentId: 'APT002',
        patientId: patients[1].id,
        doctorId: doctors[1].id,
        departmentId: departments[1].id,
        appointmentDate: '2024-02-16',
        appointmentTime: '14:30:00',
        appointmentType: 'follow-up',
        patientType: 'existing',
        priority: 'normal',
        status: 'scheduled',
        symptoms: 'Headaches and dizziness',
        duration: 30,
        consultationFee: 180.00,
        paymentStatus: 'pending'
      },
      {
        appointmentId: 'APT003',
        patientId: patients[0].id,
        doctorId: doctors[2].id,
        departmentId: departments[2].id,
        appointmentDate: '2024-02-17',
        appointmentTime: '09:00:00',
        appointmentType: 'routine',
        patientType: 'existing',
        priority: 'low',
        status: 'scheduled',
        symptoms: 'Regular checkup for child',
        duration: 45,
        consultationFee: 150.00,
        paymentStatus: 'pending'
      }
    ]);

    console.log('✅ Appointments created successfully');
    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📋 Sample Login Credentials:');
    console.log('Admin: admin@hospital.com / admin123');
    console.log('Doctor: sarah.johnson@hospital.com / doctor123');
    console.log('Patient: john.smith@email.com / patient123');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  }
};

// Run the seeder if this file is executed directly
if (require.main === module) {
  seedSampleData().then(() => {
    process.exit(0);
  }).catch((error) => {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  });
}

module.exports = seedSampleData;
