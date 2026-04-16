import { describe, test, expect, beforeAll, afterAll } from '@jest/globals'
import mongoose from 'mongoose'
import fc from 'fast-check'
import createApp from '../../app.js'
import errorHandler from '../../middleware/errorHandler.js'
import * as arbs from '../arbitraries.js'

describe('Project scaffolding smoke tests', () => {
  beforeAll(async () => {
    // MONGO_URI is set by globalSetup (mongoSetup.js)
    await mongoose.connect(process.env.MONGO_URI)
  })

  afterAll(async () => {
    await mongoose.disconnect()
  })

  test('app factory creates an Express app', () => {
    const app = createApp()
    expect(app).toBeDefined()
    expect(typeof app.listen).toBe('function')
  })

  test('errorHandler is a function with 4 parameters', () => {
    expect(typeof errorHandler).toBe('function')
    expect(errorHandler.length).toBe(4)
  })

  test('arbitraries module exports all required arbitraries', () => {
    const expected = [
      'arbEmail',
      'arbPassword',
      'arbWeakPassword',
      'arbPackageType',
      'arbPackage',
      'arbBooking',
      'arbReview',
      'arbDateRange',
      'arbPriceRange',
    ]
    for (const name of expected) {
      expect(arbs[name]).toBeDefined()
    }
  })

  test('arbPackageType generates only valid types', async () => {
    const validTypes = new Set(['flight', 'hotel', 'tour', 'car_rental'])

    await fc.assert(
      fc.asyncProperty(arbs.arbPackageType, async (type) => {
        expect(validTypes.has(type)).toBe(true)
      }),
      { numRuns: 50 }
    )
  })

  test('arbDateRange always has start <= end', async () => {
    await fc.assert(
      fc.asyncProperty(arbs.arbDateRange, async ({ start, end }) => {
        expect(start.getTime()).toBeLessThanOrEqual(end.getTime())
      }),
      { numRuns: 50 }
    )
  })

  test('arbPriceRange always has min <= max', async () => {
    await fc.assert(
      fc.asyncProperty(arbs.arbPriceRange, async ({ min, max }) => {
        expect(min).toBeLessThanOrEqual(max)
      }),
      { numRuns: 50 }
    )
  })

  test('arbPassword generates strings of length >= 8', async () => {
    await fc.assert(
      fc.asyncProperty(arbs.arbPassword, async (pwd) => {
        expect(pwd.length).toBeGreaterThanOrEqual(8)
      }),
      { numRuns: 50 }
    )
  })

  test('arbWeakPassword generates strings of length 1-7', async () => {
    await fc.assert(
      fc.asyncProperty(arbs.arbWeakPassword, async (pwd) => {
        expect(pwd.length).toBeGreaterThanOrEqual(1)
        expect(pwd.length).toBeLessThanOrEqual(7)
      }),
      { numRuns: 50 }
    )
  })
})
