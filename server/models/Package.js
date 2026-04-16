import mongoose from 'mongoose'

const travelDatesSchema = new mongoose.Schema(
  {
    start: { type: Date },
    end: { type: Date },
  },
  { _id: false }
)

const packageSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['flight', 'hotel', 'tour', 'car_rental'],
      required: true,
    },
    region: {
      type: String,
      enum: ['domestic', 'international'],
      default: 'international',
    },
    title: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    availabilityCount: { type: Number, default: 0 },
    isAvailable: { type: Boolean, default: true },
    destination: { type: String },
    origin: { type: String }, // flights only
    travelDates: { type: travelDatesSchema, default: () => ({}) },
    images: [{ type: String }], // Cloudinary URLs
    averageRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    deletedAt: { type: Date, default: null }, // soft delete
  },
  { timestamps: true }
)

// Pre-save hook: set isAvailable = false when availabilityCount === 0
packageSchema.pre('save', function (next) {
  if (this.availabilityCount === 0) {
    this.isAvailable = false
  }
  next()
})

// Indexes for search performance
packageSchema.index({ type: 1, destination: 1, 'travelDates.start': 1 })
packageSchema.index({ isAvailable: 1, price: 1 })
packageSchema.index({ averageRating: -1 })
packageSchema.index(
  { title: 'text', description: 'text', destination: 'text' },
  { name: 'package_text_search' }
)

export default mongoose.model('Package', packageSchema)
