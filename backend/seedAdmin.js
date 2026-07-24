require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');
const Agent = require('./models/Agent');

const seedAdmin = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      console.error('MONGO_URI not found in environment variables');
      process.exit(1);
    }

    console.log('Connecting to database...');
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB.');

    // Clean up any old Admin entries stored inside Agent model
    await Agent.deleteMany({ role: 'Admin' });
    console.log('Cleaned up old Admin entries from Agent collection.');

    const adminEmail = 'kyathisri2128@gmail.com';
    const password = '12345';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Upsert into Admin model (admins collection)
    await Admin.findOneAndUpdate(
      { email: adminEmail },
      {
        name: 'System Admin',
        email: adminEmail,
        password: hashedPassword,
        employeeId: 'EMP-ADMIN-001',
        role: 'Admin',
        isVerified: true
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    console.log('Admin user seeded successfully into Admin collection!');
    console.log('Email:', adminEmail);
    console.log('Password:', password);
    console.log('Role: Admin');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding Admin:', error);
    process.exit(1);
  }
};

seedAdmin();
