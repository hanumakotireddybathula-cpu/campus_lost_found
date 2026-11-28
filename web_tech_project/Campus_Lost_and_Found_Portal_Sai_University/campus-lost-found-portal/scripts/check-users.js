
require('dotenv').config();

const mongoose = require('mongoose');
const User = require('../src/models/User');

async function checkUsers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const users = await User.find({}, '_id name email role');

    console.log('\nAccounts found in this database:\n');

    users.forEach(user => {
      console.log({
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role
      });
    });

    console.log('\nTotal accounts:', users.length);
  } catch (error) {
    console.error(error.message);
  } finally {
    await mongoose.disconnect();
  }
}

checkUsers();
