const { User, Doctor, Department } = require('../models');
const { sequelize } = require('../config/database');

const fixDoctorIssue = async () => {
  try {
    console.log('🔍 Checking for doctor issue...');
    
    // Find the user with role 'doctor' and email 'doctor@gmail.com'
    const doctorUser = await User.findOne({
      where: {
        role: 'doctor',
        email: 'doctor@gmail.com'
      }
    });
    
    if (!doctorUser) {
      console.log('❌ No doctor user found with email doctor@gmail.com');
      return;
    }
    
    console.log('✅ Found doctor user:', doctorUser.firstName, doctorUser.lastName);
    
    // Check if doctor record already exists
    const existingDoctor = await Doctor.findOne({
      where: { user_id: doctorUser.id }
    });
    
    if (existingDoctor) {
      console.log('✅ Doctor record already exists');
      return;
    }
    
    console.log('🔍 No doctor record found, creating one...');
    
    // Check if any departments exist
    let department = await Department.findOne();
    
    if (!department) {
      console.log('🏥 No departments found, creating General Medicine department...');
      department = await Department.create({
        name: 'General Medicine',
        description: 'General medical consultation and treatment'
      });
      console.log('✅ Department created:', department.name);
    } else {
      console.log('✅ Using existing department:', department.name);
    }
    
    // Create doctor record
    const doctorRecord = await Doctor.create({
      user_id: doctorUser.id,
      doctor_id: `DOC-${String(doctorUser.id).padStart(3, '0')}`,
      department_id: department.id,
      license_number: `LIC-${String(doctorUser.id).padStart(6, '0')}`,
      specialty: 'General Medicine',
      experience: 5,
      consultation_fee: 100.00,
      availability: 'available',
      status: 'active',
      qualifications: 'MD - General Medicine',
      bio: 'Experienced general practitioner providing comprehensive medical care.'
    });
    
    console.log('✅ Doctor record created successfully!');
    console.log('Doctor ID:', doctorRecord.doctor_id);
    console.log('License Number:', doctorRecord.license_number);
    console.log('Specialty:', doctorRecord.specialty);
    
    // Verify by fetching the doctor with user info
    const verifyDoctor = await Doctor.findOne({
      where: { user_id: doctorUser.id },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['firstName', 'lastName', 'email']
        },
        {
          model: Department,
          as: 'department',
          attributes: ['name']
        }
      ]
    });
    
    if (verifyDoctor) {
      console.log('🎉 Verification successful!');
      console.log('Doctor:', verifyDoctor.user.firstName, verifyDoctor.user.lastName);
      console.log('Department:', verifyDoctor.department.name);
      console.log('Status:', verifyDoctor.status);
    }
    
  } catch (error) {
    console.error('❌ Error fixing doctor issue:', error);
  } finally {
    await sequelize.close();
  }
};

if (require.main === module) {
  fixDoctorIssue();
}

module.exports = fixDoctorIssue;