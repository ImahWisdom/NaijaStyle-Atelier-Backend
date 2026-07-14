import { Router, Request, Response } from 'express'
import Order from '../models/Order'
import { requireAdmin } from '../middleware/auth'

const router = Router()

// Public: create order after successful payment
router.post('/', async (req: Request, res: Response) => {
  try {
    const { email, userId, items, total, reference } = req.body
    if (!email || !items?.length || !total || !reference)
      return res.status(400).json({ message: 'Missing required order fields.' })

    const order = await Order.create({ email, userId, items, total, reference, status: 'paid' })
    return res.status(201).json(order)
  } catch (err: any) {
    if (err.code === 11000) return res.status(409).json({ message: 'Order with this reference already exists.' })
    return res.status(500).json({ message: 'Server error.' })
  }
})

// Admin: get all orders
router.get('/', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 })
    return res.json(orders)
  } catch {
    return res.status(500).json({ message: 'Server error.' })
  }
})

// Admin: get order stats
router.get('/stats', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const total = await Order.countDocuments()
    const revenue = await Order.aggregate([{ $group: { _id: null, total: { $sum: '$total' } } }])
    return res.json({ totalOrders: total, totalRevenue: revenue[0]?.total || 0 })
  } catch {
    return res.status(500).json({ message: 'Server error.' })
  }
})

export default router
