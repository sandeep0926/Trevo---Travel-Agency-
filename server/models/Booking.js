import mongoose from 'mongoose'

const bookingTravelDatesSchema = new mongoose.Schema(
  {
    start: { type: Date },
    end: { type: Date },
  },
  { _id: false }
)

const bookingSchema = new mongoose.Schema(
  {
    referenceNumber: { type: String, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', required: true },
    status: {
      type: String,
      enum: ['pending', 'enquiry_sent', 'confirmed', 'cancelled'],
      default: 'pending',
    },
    travelDates: { type: bookingTravelDatesSchema, default: () => ({}) },
    whatsappLink: { type: String },
    cancellationReason: { type: String },
    cancelledBy: { type: String, enum: ['user', 'admin'] },
    confirmedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // admin user
  },
  { timestamps: true }
)

// Indexes
bookingSchema.index({ user: 1, createdAt: -1 })
bookingSchema.index({ status: 1, createdAt: -1 })
bookingSchema.index({ package: 1, status: 1 })

export default mongoose.model('Booking', bookingSchema)
