import mongoose from 'mongoose'

const oauthProviderSchema = new mongoose.Schema(
  {
    provider: { type: String, enum: ['google', 'facebook'], required: true },
    providerId: { type: String, required: true },
  },
  { _id: false }
)

const preferencesSchema = new mongoose.Schema(
  {
    currency: { type: String, default: 'USD' },
    language: { type: String, default: 'en' },
  },
  { _id: false }
)

const userSchema = new mongoose.Schema(
  {
    email: { type: String, unique: true, required: true },
    passwordHash: { type: String, default: null }, // null for OAuth-only users
    displayName: { type: String },
    phoneNumber: { type: String },
    profilePhoto: { type: String }, // Cloudinary URL
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    isActive: { type: Boolean, default: true },
    oauthProviders: [oauthProviderSchema],
    preferences: { type: preferencesSchema, default: () => ({}) },
    passwordResetToken: { type: String },
    passwordResetExpiry: { type: Date },
  },
  { timestamps: true }
)

export default mongoose.model('User', userSchema)
