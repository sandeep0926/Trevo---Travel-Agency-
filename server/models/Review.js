import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    text: { type: String, maxlength: 1000 },
  },
  { timestamps: true }
)

// One review per user per package
reviewSchema.index({ user: 1, package: 1 }, { unique: true })

export default mongoose.model('Review', reviewSchema)
