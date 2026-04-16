import mongoose from 'mongoose'
import bcrypt from 'bcrypt'
import 'dotenv/config'
import User from './models/User.js'

async function createAdmin() {
  await mongoose.connect(process.env.MONGO_URI)
  console.log('Connected to MongoDB...')

  const email = 'admin@trevos.in'
  const password = 'Trevos@2026'

  const existing = await User.findOne({ email })
  if (existing) {
    existing.passwordHash = await bcrypt.hash(password, 10)
    existing.role = 'admin'
    existing.displayName = 'Sandeep Prajapati'
    await existing.save()
    console.log('✅ Admin updated:', email)
  } else {
    await User.create({
      email,
      passwordHash: await bcrypt.hash(password, 10),
      displayName: 'Sandeep Prajapati',
      role: 'admin',
    })
    console.log('✅ Admin created:', email)
  }

  console.log('─────────────────────────────')
  console.log('  Email   :', email)
  console.log('  Password:', password)
  console.log('─────────────────────────────')
  process.exit(0)
}

createAdmin().catch((e) => { console.error(e); process.exit(1) })
