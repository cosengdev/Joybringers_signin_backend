require('dotenv').config()
const mongoose = require('mongoose')
const Staff = require('./models/Staff')

if (!process.env.MONGODB_URI) { console.error('❌ MONGODB_URI not found in .env'); process.exit(1) }

const ADMIN = {
  badgeNumber: 'ADM-001',
  firstName:   'Admin',        // ← change to real first name
  lastName:    'User',         // ← change to real last name
  phone:       '08000000000',  // ← change to real phone
  role:        'Directors',
  isAdmin:     true,
  pin:         '748291',       // ← change to secure 6-digit PIN
}

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {serverSelectionTimeoutMS:10000})
    console.log('✅ Connected to MongoDB...')
    await Staff.deleteOne({badgeNumber:ADMIN.badgeNumber})
    await new Staff(ADMIN).save()
    console.log(`✅ Admin created! Badge: ${ADMIN.badgeNumber} | PIN: ${ADMIN.pin}`)
    console.log('⚠️  Change the PIN before going live!')
  } catch(err) { console.error('❌ Seed failed:', err.message) }
  finally { await mongoose.disconnect(); console.log('🔌 Disconnected') }
}
seed()
