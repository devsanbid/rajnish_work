const { User, Patient } = require('../models');
const { sequelize } = require('../config/database');

async function fixPatientRecords() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully');
    
    const users = await User.findAll({ where: { role: 'patient' } });
    console.log(`Found ${users.length} patient users`);
    
    let createdCount = 0;
    
    for (const user of users) {
      const existingPatient = await Patient.findOne({ where: { userId: user.id } });
      
      if (!existingPatient) {
        console.log(`Creating patient record for user: ${user.email}`);
        
        await Patient.create({
          userId: user.id,
          fullName: `${user.firstName} ${user.lastName}`,
          dateOfBirth: user.dateOfBirth || '1990-01-01',
          gender: user.gender || 'other',
          phone: user.phone
        });
        
        createdCount++;
      }
    }
    
    console.log(`Created ${createdCount} patient records`);
    console.log('Patient records fix completed successfully');
    
  } catch (error) {
    console.error('Error fixing patient records:', error);
  } finally {
    await sequelize.close();
  }
}

fixPatientRecords();