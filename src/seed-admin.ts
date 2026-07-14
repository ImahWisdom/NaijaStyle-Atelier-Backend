import { setServers } from 'dns'
setServers(['8.8.8.8', '8.8.4.4'])

import dotenv from 'dotenv'
dotenv.config()

import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import User from './models/User'

async function seed() {
  await mongoose.connect(process.env.MONGO_URI as string)
  console.log('✅ Connected')

  const email = 'admin@naijastyle.com'
  const existing = await User.findOne({ email })

  if (existing) {
    existing.role = 'admin'
    await existing.save()
    console.log('✅ Existing user promoted to admin')
  } else {
    const password = await bcrypt.hash('Admin1234!', 12)
    await User.create({ name: 'Admin', email, password, role: 'admin' })
    console.log('✅ Admin user created')
  }

  console.log('📧 Email:', email)
  console.log('🔑 Password: Admin1234!')
  await mongoose.disconnect()
  process.exit(0)
}

seed().catch(err => { console.error(err); process.exit(1) })