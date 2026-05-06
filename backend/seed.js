const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const WaterData = require('./models/WaterData');
const Investor = require('./models/Investor');
const City = require('./models/City');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/water_management');
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany();
    await WaterData.deleteMany();
    await Investor.deleteMany();
    await City.deleteMany();

    // 1. Create Admin User
    const admin = await User.create({
      name: 'Super Admin',
      email: 'admin@water.com',
      password: 'password123',
      role: 'admin'
    });
    console.log('Admin user created: admin@water.com / password123');

    // 2. Create Water Data
    await WaterData.create([
      { city: 'Ahmedabad', consumption: 5000, status: 'active' },
      { city: 'Vadodara', consumption: 7500, status: 'active' },
      { city: 'Surat', consumption: 4200, status: 'maintenance' }
    ]);
    console.log('Water data seeded.');

    // 3. Create Investors (with all required fields)
    await Investor.create([
      { 
        name: 'Rajesh Kumar', 
        city: 'Ahmedabad', 
        mobile: '9876543210', 
        vehicle: 'GJ-01-AX-1234',
        status: 'Active',
        amount: 1000000, 
        project: 'Clean River Initiative',
        loginId: 'rajesh001'
      },
      { 
        name: 'Suresh Patel', 
        city: 'Vadodara', 
        mobile: '9876543211', 
        vehicle: 'GJ-06-BT-5678',
        status: 'Active',
        amount: 500000, 
        project: 'Smart Metering',
        loginId: 'suresh001'
      },
      { 
        name: 'Amit Shah', 
        city: 'Surat', 
        mobile: '9876543212', 
        vehicle: 'GJ-05-CC-9012',
        status: 'Pending',
        amount: 750000, 
        project: 'Water Quality Monitoring',
        loginId: 'amit001'
      }
    ]);
    console.log('Investors seeded.');

    // 4. Create Cities
    await City.create([
      { name: 'Ahmedabad', investors: 12, status: 'Active' },
      { name: 'Vadodara', investors: 8, status: 'Active' },
      { name: 'Surat', investors: 15, status: 'Active' },
      { name: 'Rajkot', investors: 6, status: 'Inactive' },
      { name: 'Gandhinagar', investors: 4, status: 'Active' },
      { name: 'Jamnagar', investors: 3, status: 'Active' },
      { name: 'Bhavnagar', investors: 5, status: 'Active' }
    ]);
    console.log('Cities seeded (7 Gujarat cities).');

    console.log('\n✅ Data Seeding Completed Successfully!');
    console.log('Admin Login: admin@water.com / password123');
    process.exit();
  } catch (err) {
    console.error('Error seeding data:', err.message);
    process.exit(1);
  }
};

seedData();
