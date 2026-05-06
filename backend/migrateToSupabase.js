require('dotenv').config();
const mongoose = require('mongoose');
const { createClient } = require('@supabase/supabase-js');
const User = require('./models/User');
const City = require('./models/City');
const Investor = require('./models/Investor');
const WaterData = require('./models/WaterData');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/water_management';
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Please provide SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env');
}

const supabase = createClient(SUPABASE_URL || '', SUPABASE_SERVICE_ROLE_KEY || '');

async function migrate() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // 1. Migrate Cities
    const cities = await City.find();
    console.log(`Migrating ${cities.length} cities...`);
    for (const city of cities) {
      const { error } = await supabase.from('cities').upsert({
        name: city.name,
        investors_count: city.investors,
        status: city.status,
        created_at: city.createdAt
      }, { onConflict: 'name' });
      if (error) console.error(`Error migrating city ${city.name}:`, error.message);
    }

    // 2. Migrate Investors
    const investors = await Investor.find();
    console.log(`Migrating ${investors.length} investors...`);
    for (const investor of investors) {
      const { error } = await supabase.from('investors').upsert({
        name: investor.name,
        city: investor.city,
        mobile: investor.mobile,
        vehicle: investor.vehicle,
        status: investor.status,
        amount: investor.amount,
        project: investor.project,
        login_id: investor.loginId,
        password: investor.password,
        created_at: investor.date
      }, { onConflict: 'login_id' });
      if (error) console.error(`Error migrating investor ${investor.name}:`, error.message);
    }

    // 3. Migrate Users
    const users = await User.find().select('+password');
    console.log(`Migrating ${users.length} users...`);
    for (const user of users) {
      const { error } = await supabase.from('users').upsert({
        name: user.name,
        email: user.email,
        role: user.role,
        password: user.password,
        created_at: user.createdAt
      }, { onConflict: 'email' });
      if (error) console.error(`Error migrating user ${user.email}:`, error.message);
    }

    // 4. Migrate Water Data
    const waterData = await WaterData.find();
    console.log(`Migrating ${waterData.length} water data entries...`);
    for (const entry of waterData) {
      const { error } = await supabase.from('water_data').insert({
        city: entry.city,
        status: entry.status,
        consumption: entry.consumption,
        last_updated: entry.lastUpdated
      });
      if (error) console.error(`Error migrating water data for ${entry.city}:`, error.message);
    }

    console.log('Migration completed!');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err.message);
    process.exit(1);
  }
}

migrate();
