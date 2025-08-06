const { User } = require('../models');
const { sequelize } = require('../config/database');

const createAdminUser = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    const existingAdmin = await User.findOne({
      where: { email: 'admin@gmail.com' }
    });

    if (existingAdmin) {
      console.log('⚠️ Admin user already exists with email: admin@gmail.com');
      return;
    }

    const adminUser = await User.create({
      first_name: 'Admin',
      last_name: 'User',
      email: 'admin@gmail.com',
      password: 'admin123',
      role: 'admin',
      is_active: true,
      is_email_verified: true
    });

    console.log('🎉 Admin user created successfully!');
    console.log('📧 Email: admin@gmail.com');
    console.log('🔑 Password: admin123');
    console.log('👤 Role: admin');
    console.log('🆔 User ID:', adminUser.id);

  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    if (error.name === 'SequelizeValidationError') {
      error.errors.forEach(err => {
        console.error(`  - ${err.path}: ${err.message}`);
      });
    }
  } finally {
    await sequelize.close();
    console.log('🔌 Database connection closed.');
    process.exit(0);
  }
};

createAdminUser();