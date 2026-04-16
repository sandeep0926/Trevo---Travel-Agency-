import mongoose from 'mongoose'

const wishlistSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  packages: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Package' }],
  updatedAt: { type: Date, default: Date.now },
})

// One wishlist document per user
wishlistSchema.index({ user: 1 }, { unique: true })

export default mongoose.model('Wishlist', wishlistSchema)
