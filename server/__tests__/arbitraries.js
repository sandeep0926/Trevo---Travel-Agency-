/**
 * Shared fast-check arbitraries for the Travel Agency MERN property tests.
 * Import these in any property test file.
 */

import fc from 'fast-check'

// ── Email ─────────────────────────────────────────────────────────────────────

/**
 * arbEmail — valid RFC 5322-style email strings.
 * Uses fast-check's built-in emailAddress arbitrary.
 */
export const arbEmail = fc.emailAddress()

// ── Passwords ─────────────────────────────────────────────────────────────────

/**
 * arbPassword — strings of length >= 8 (valid passwords).
 */
export const arbPassword = fc.string({ minLength: 8, maxLength: 64 })

/**
 * arbWeakPassword — strings of length 1–7 (too short, should be rejected).
 */
export const arbWeakPassword = fc.string({ minLength: 1, maxLength: 7 })

// ── Package type ──────────────────────────────────────────────────────────────

/**
 * arbPackageType — one of the four valid package types.
 */
export const arbPackageType = fc.constantFrom('flight', 'hotel', 'tour')

// ── Package ───────────────────────────────────────────────────────────────────

/**
 * arbPackage — a full package object with all required fields.
 */
export const arbPackage = fc.record({
  type: arbPackageType,
  title: fc.string({ minLength: 1, maxLength: 100 }),
  description: fc.string({ minLength: 0, maxLength: 500 }),
  price: fc.float({ min: 1, max: 100000, noNaN: true }),
  availabilityCount: fc.integer({ min: 0, max: 1000 }),
  destination: fc.string({ minLength: 1, maxLength: 100 }),
  origin: fc.string({ minLength: 0, maxLength: 100 }),
})

// ── Date range ────────────────────────────────────────────────────────────────

/**
 * arbDateRange — { start: Date, end: Date } where start <= end.
 */
export const arbDateRange = fc
  .tuple(
    fc.date({ min: new Date('2020-01-01'), max: new Date('2030-12-31') }),
    fc.date({ min: new Date('2020-01-01'), max: new Date('2030-12-31') })
  )
  .map(([a, b]) => {
    const start = a <= b ? a : b
    const end = a <= b ? b : a
    return { start, end }
  })

// ── Booking ───────────────────────────────────────────────────────────────────

/**
 * arbBooking — booking object with valid user/package references (as strings).
 * Actual ObjectId references are resolved at test time.
 */
export const arbBooking = fc.record({
  travelDates: arbDateRange,
})

// ── Review ────────────────────────────────────────────────────────────────────

/**
 * arbReview — rating in [1, 5], text up to 1000 chars.
 */
export const arbReview = fc.record({
  rating: fc.integer({ min: 1, max: 5 }),
  text: fc.string({ minLength: 0, maxLength: 1000 }),
})

// ── Price range ───────────────────────────────────────────────────────────────

/**
 * arbPriceRange — { min: number, max: number } where min <= max.
 */
export const arbPriceRange = fc
  .tuple(
    fc.float({ min: 0, max: 50000, noNaN: true }),
    fc.float({ min: 0, max: 50000, noNaN: true })
  )
  .map(([a, b]) => {
    const min = a <= b ? a : b
    const max = a <= b ? b : a
    return { min, max }
  })
