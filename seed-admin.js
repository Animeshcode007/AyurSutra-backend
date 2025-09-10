// seed-admin.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

(async ()=>{
  try{
    await mongoose.connect(process.env.MONGO_URI);
    const email = 'admin@example.com';
    const existing = await User.findOne({ email });
    if (existing) return console.log('Admin already exists');

    const hashed = await bcrypt.hash('Admin123!', 10);
    const admin = new User({ name:'Admin', email, password:hashed, role:'admin' });
    await admin.save();
    console.log('Admin created:', admin.email);
    process.exit(0);
  }catch(e){
    console.error(e);
    process.exit(1);
  }
})();
