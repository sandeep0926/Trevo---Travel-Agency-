import Booking from '../models/Booking.js'
import { stringify } from 'csv-stringify/sync'

/**
 * Get revenue grouped by package type for confirmed bookings within a date range.
 * @param {{ start: Date, end: Date }} dateRange
 * @returns {Promise<Array<{ type: string, revenue: number }>>}
 */
export async function getRevenueByType(dateRange) {
  const { start, end } = dateRange

  const results = await Booking.aggregate([
    {
      $match: {
        status: 'confirmed',
        createdAt: { $gte: new Date(start), $lte: new Date(end) },
      },
    },
    {
      $lookup: {
        from: 'packages',
        localField: 'package',
        foreignField: '_id',
        as: 'packageData',
      },
    },
    { $unwind: '$packageData' },
    {
      $group: {
        _id: '$packageData.type',
        revenue: { $sum: '$packageData.price' },
      },
    },
    {
      $project: {
        _id: 0,
        type: '$_id',
        revenue: 1,
      },
    },
  ])

  return results
}

/**
 * Get booking counts grouped by status within a date range.
 * @param {{ start: Date, end: Date }} dateRange
 * @returns {Promise<Array<{ status: string, count: number }>>}
 */
export async function getBookingsByStatus(dateRange) {
  const { start, end } = dateRange

  const results = await Booking.aggregate([
    {
      $match: {
        createdAt: { $gte: new Date(start), $lte: new Date(end) },
      },
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        status: '$_id',
        count: 1,
      },
    },
  ])

  return results
}

/**
 * Get top packages by confirmed booking count within a date range.
 * @param {{ start: Date, end: Date }} dateRange
 * @param {number} [limit=10]
 * @returns {Promise<Array<{ package: { _id, title, type, destination }, bookingCount: number }>>}
 */
export async function getTopPackages(dateRange, limit = 10) {
  const { start, end } = dateRange

  const results = await Booking.aggregate([
    {
      $match: {
        status: 'confirmed',
        createdAt: { $gte: new Date(start), $lte: new Date(end) },
      },
    },
    {
      $group: {
        _id: '$package',
        bookingCount: { $sum: 1 },
      },
    },
    { $sort: { bookingCount: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'packages',
        localField: '_id',
        foreignField: '_id',
        as: 'packageData',
      },
    },
    { $unwind: '$packageData' },
    {
      $project: {
        _id: 0,
        package: {
          _id: '$packageData._id',
          title: '$packageData.title',
          type: '$packageData.type',
          destination: '$packageData.destination',
        },
        bookingCount: 1,
      },
    },
  ])

  return results
}

/**
 * Export revenue by type as a CSV string.
 * @param {{ start: Date, end: Date }} dateRange
 * @returns {Promise<string>} CSV content
 */
export async function exportRevenueCSV(dateRange) {
  const data = await getRevenueByType(dateRange)

  const csv = stringify(data, {
    header: true,
    columns: ['type', 'revenue'],
  })

  return csv
}
