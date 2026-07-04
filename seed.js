require('dotenv').config()
const mongoose = require('mongoose')
const Staff = require('./models/Staff')

if (!process.env.MONGODB_URI) { console.error('❌ MONGODB_URI not found in .env'); process.exit(1) }

const ADMINS = [
  {
    badgeNumber: 'ADM-001',
    firstName:   'Mwanret',        
    lastName:    'Panji',        
    phone:       '09121269336', 
    role:        'Directors',
    isAdmin:     true,
    pin:         process.env.ADMIN_1_PIN,
  },
  {
    badgeNumber: 'ADM-002',
    firstName:   'Beatrice',       
    lastName:    'Egwu',        
    phone:       '00000000000',  
    role:        'Directors',
    isAdmin:     true,
    pin:         process.env.ADMIN_2_PIN,
  },
]

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
    console.log('✅ Connected to MongoDB...')

    for (const admin of ADMINS) {
      await Staff.deleteOne({ badgeNumber: admin.badgeNumber })
      await new Staff(admin).save()
      console.log(`✅ Admin created! Badge: ${admin.badgeNumber}`)
    }

    console.log('⚠️  Change PINs before going live!')
  } catch(err) { console.error('❌ Seed failed:', err.message) }
  finally { await mongoose.disconnect(); console.log('🔌 Disconnected') }
}
seed()