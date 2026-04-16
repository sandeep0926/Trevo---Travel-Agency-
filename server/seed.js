import mongoose from 'mongoose'
import bcrypt from 'bcrypt'
import 'dotenv/config'

import User from './models/User.js'
import Package from './models/Package.js'

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {})
    console.log('MongoDB connected for seeding...')

    await User.deleteMany({})
    await Package.deleteMany({})
    console.log('Cleared existing data...')

    const adminHash = await bcrypt.hash('Trevos@2026', 10)
    const adminUser = await User.create({
      email: 'admin@trevos.in',
      passwordHash: adminHash,
      displayName: 'Trevos Admin',
      role: 'admin',
    })

    const userHash = await bcrypt.hash('user123', 10)
    await User.create({
      email: 'user@trevos.in',
      passwordHash: userHash,
      displayName: 'Test User',
      role: 'user',
    })
    console.log('Created admin (admin@trevos.in / Trevos@2026) and user (user@trevos.in / user123)...')

    const packages = [
      {
        type: 'honeymoon',
        title: 'Magical Maldives Honeymoon',
        description: '5 nights of absolute bliss in the Maldives. Overwater villa, private beach, candlelit dinners and snorkeling included.',
        price: 207499,
        duration: 6,
        availabilityCount: 10,
        destination: 'Maldives',
        region: 'international',
        isAvailable: true,
        images: ['https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80'],
        averageRating: 4.9,
        reviewCount: 124,
        createdBy: adminUser._id,
      },
      {
        type: 'tour',
        title: 'Swiss Alps Winter Escape',
        description: '7 days of skiing, snowboarding and scenic train rides through the breathtaking Swiss Alps.',
        price: 345999,
        duration: 8,
        availabilityCount: 8,
        destination: 'Swiss Alps',
        region: 'international',
        isAvailable: true,
        images: ['https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80'],
        averageRating: 4.8,
        reviewCount: 85,
        createdBy: adminUser._id,
      },
      {
        type: 'tour',
        title: 'Bali Cultural Immersion',
        description: '6 days exploring Bali\'s temples, rice terraces, and vibrant arts scene with expert local guides.',
        price: 89499,
        duration: 7,
        availabilityCount: 15,
        destination: 'Bali',
        region: 'international',
        isAvailable: true,
        images: ['https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80'],
        averageRating: 4.8,
        reviewCount: 210,
        createdBy: adminUser._id,
      },
      {
        type: 'tour',
        title: 'Santorini Sunset Romance',
        description: '5 nights in Oia with caldera views, wine tasting, and a private sunset cruise.',
        price: 187499,
        duration: 6,
        availabilityCount: 6,
        destination: 'Santorini',
        region: 'international',
        isAvailable: true,
        images: ['https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80'],
        averageRating: 4.9,
        reviewCount: 98,
        createdBy: adminUser._id,
      },
      {
        type: 'tour',
        title: 'Dubai Luxury Experience',
        description: '5 days in Dubai — Burj Khalifa, desert safari, dhow cruise and world-class shopping.',
        price: 112499,
        duration: 6,
        availabilityCount: 12,
        destination: 'Dubai',
        region: 'international',
        isAvailable: true,
        images: ['https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80'],
        averageRating: 4.7,
        reviewCount: 175,
        createdBy: adminUser._id,
      },
      {
        type: 'tour',
        title: 'Rajasthan Royal Heritage Tour',
        description: '7 days through Jaipur, Jodhpur and Udaipur — forts, palaces, camel rides and folk performances.',
        price: 65499,
        duration: 8,
        availabilityCount: 20,
        destination: 'Rajasthan',
        region: 'domestic',
        isAvailable: true,
        images: ['https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&q=80'],
        averageRating: 4.6,
        reviewCount: 310,
        createdBy: adminUser._id,
      },
    ]

    await Package.insertMany(packages)
    console.log('Created 6 packages with INR pricing.')
    console.log('Seeding completed successfully!')
    process.exit(0)
  } catch (error) {
    console.error('Error seeding data:', error)
    process.exit(1)
  }
}

seed()
