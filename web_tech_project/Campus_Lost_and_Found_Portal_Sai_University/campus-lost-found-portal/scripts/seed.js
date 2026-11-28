require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');
const Item = require('../src/models/Item');
const Claim = require('../src/models/Claim');
(async () => {
  try {
    if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in .env before seeding.');
    await mongoose.connect(process.env.MONGODB_URI);
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@saiuniversity.edu.in').toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeThisAdminPassword123!';
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) admin = await User.create({ name: 'Portal Administrator', email: adminEmail, passwordHash: await bcrypt.hash(adminPassword, 12), role: 'admin' });
    else if (admin.role !== 'admin') { admin.role = 'admin'; await admin.save(); }
    let student = await User.findOne({ email: 'student.demo@saiuniversity.edu.in' });
    if (!student) student = await User.create({ name: 'Demo Student', email: 'student.demo@saiuniversity.edu.in', passwordHash: await bcrypt.hash('DemoStudent123!', 12), role: 'user' });
    const samples = [
      ['Olive canvas backpack','Bags','Olive green backpack with a small stitched mountain patch on the front pocket.','Central Library',-1,'lost'],
      ['Silver wireless earbuds','Electronics','Compact silver charging case; one small sticker on the lid.','Main Auditorium',-2,'lost'],
      ['Blue spiral notebook','Books','A5 blue notebook with handwritten lecture notes inside.','Academic Block B',-1,'found'],
      ['Black access card holder','Documents','Black card sleeve with a plain white lanyard.','Cafeteria',-3,'lost'],
      ['Transparent water bottle','Accessories','Clear bottle with a teal cap and a few small decals.','Sports Complex',-2,'found'],
      ['Brown leather wallet','Accessories','Slim brown wallet; owner can identify the contents.','Parking Area',-4,'lost'],
      ['USB-C charging adapter','Electronics','White 30W adapter, no cable attached.','Computer Lab 2',-1,'found'],
      ['Grey zip-up hoodie','Clothing','Medium grey hoodie with a small embroidered logo.','Lecture Hall 1',-5,'lost'],
      ['Brass key ring','Keys','Two keys on a circular brass key ring.','Student Centre',-2,'found'],
      ['Paperback statistics book','Books','Introductory statistics textbook with orange cover.','Reading Room',-6,'lost'],
      ['Black-framed spectacles','Accessories','Rectangular black frames in a soft grey case.','Innovation Hub',-1,'found'],
      ['Campus shuttle umbrella','Other','Compact navy umbrella with a wooden-look handle.','North Gate',-3,'found']
    ];
    let inserted = 0;
    for (const [name,category,description,location,days,type] of samples) {
      const exists = await Item.findOne({ name, ownerId: student._id });
      if (!exists) { await Item.create({ ownerId: admin._id, name, category, description, location, dateReported: new Date(Date.now()+days*86400000), type, status: 'Open' }); inserted++; }
    }
    console.log(`Seed complete. Admin: ${adminEmail}; demo user: student.demo@saiuniversity.edu.in; ${inserted} sample items added.`);
    console.log('Demo student password: DemoStudent123!');
    console.log('Admin password is the ADMIN_PASSWORD value in your .env. Change it before deployment.');
  } catch (error) { console.error(error.message); process.exitCode = 1; }
  finally { await mongoose.disconnect(); }
})();
