import React, { useState } from 'react'
import api from '../lib/api.js'

export default function ReviewForm({ packageId, bookingId, onSubmitted }) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [hovered, setHovered] = useState(0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post(`/api/packages/${packageId}/reviews`, { rating, comment, bookingId })
      onSubmitted(data)
      setComment('')
      setRating(5)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review.')
    } finally {
      setLoading(false)
    }
  }

  const displayRating = hovered || rating

  return (
    <form onSubmit={handleSubmit} className="bg-blue-50 border border-blue-100 rounded-2xl p-5 mb-6">
      <h3 className="font-bold text-gray-900 mb-4">Write a Review</h3>

      {/* Star rating */}
      <div className="flex items-center gap-1 mb-4">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            onMouseEnter={() => setHovered(n)}
            onMouseLeave={() => setHovered(0)}
            className={`text-3xl transition-all duration-100 hover:scale-110 ${n <= displayRating ? 'text-amber-400' : 'text-gray-300'}`}
          >
            ★
          </button>
        ))}
        <span className="ml-2 text-sm text-gray-500 font-medium">
          {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][displayRating]}
        </span>
      </div>

      <textarea
        className="input-modern resize-none min-h-[90px] mb-3"
        placeholder="Share your experience with other travelers…"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />

      {error && (
        <p className="text-red-500 text-xs mb-3 flex items-center gap-1">
          <span>⚠️</span> {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="btn-primary text-sm py-2.5 px-6 rounded-xl disabled:opacity-60"
      >
        {loading ? 'Submitting…' : 'Submit Review'}
      </button>
    </form>
  )
}
