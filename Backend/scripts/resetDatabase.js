const { sequelize } = require('../config/database');
const seedSampleData = require('../seeders/sampleData');

const resetDatabase = async () => {
  try {
    console.log('🔄 Resetting database...');
    
    await sequelize.sync({ force: true });
    console.log('✅ Database tables recreated');
    
    await seedSampleData();
    console.log('🎉 Database reset and seeded successfully!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error resetting database:', error);
    process.exit(1);
  }
};

resetDatabase();