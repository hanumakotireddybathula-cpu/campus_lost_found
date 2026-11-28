
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');

async function resetPasswords() {
  try {
    console.log('Connecting to MongoDB...');

    await mongoose.connect(process.env.MONGODB_URI);

    console.log('Database:', mongoose.connection.name);

    const studentEmail = 'hanumakotireddy@gmail.com';
    const adminEmail = 'admin@saiuniversity.edu.in';

    const student = await User.findOne({
      email: studentEmail
    });

    const admin = await User.findOne({
      email: adminEmail
    });

    console.log('Student found:', !!student);
    console.log('Student role:', student?.role);
    console.log('Admin found:', !!admin);
    console.log('Admin role:', admin?.role);

    if (!student || student.role !== 'user') {
      throw new Error('Student account check failed.');
    }

    if (!admin || admin.role !== 'admin') {
      throw new Error('Admin account check failed.');
    }

    const studentPassword = process.env.RESET_STUDENT_PASSWORD;
    const adminPassword = process.env.RESET_ADMIN_PASSWORD;

    if (!studentPassword || !adminPassword) {
      throw new Error('Password environment variables are missing.');
    }

    if (studentPassword.length < 12 || adminPassword.length < 12) {
      throw new Error('Both passwords must be at least 12 characters.');
    }

    student.passwordHash = await bcrypt.hash(studentPassword, 12);
    admin.passwordHash = await bcrypt.hash(adminPassword, 12);

    await student.save();
    await admin.save();

    console.log('Student password reset successfully.');
    console.log('Admin password reset successfully.');

  } catch (error) {
    console.error('Password reset failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

resetPasswords();
