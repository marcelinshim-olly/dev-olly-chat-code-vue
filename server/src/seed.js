require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const User = require('./models/User.model');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('[Seed] Connected to MongoDB');

    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log('[Seed] Admin already exists:', existingAdmin.email);
      process.exit(0);
    }

    const admin = await User.create({
      username: 'admin',
      email: process.env.ADMIN_EMAIL || 'admin@devolly.com',
      password: process.env.ADMIN_PASSWORD || 'Admin@123456',
      firstName: 'System',
      lastName: 'Administrator',
      role: 'admin',
      status: 'active',
      isEmailVerified: true,
    });

    console.log('[Seed] Admin created successfully:');
    console.log(`  Email: ${admin.email}`);
    console.log(`  Password: ${process.env.ADMIN_PASSWORD || 'Admin@123456'}`);

    process.exit(0);
  } catch (err) {
    console.error('[Seed] Error:', err);
    process.exit(1);
  }
};

seedAdmin();
