import { Router, Request, Response } from 'express'
import Order from '../models/Order'
import { requireAdmin, requireAuth } from '../middleware/auth'
import { verifyPaystackTransaction } from '../utils/paystackVerify'

const router = Router()

// Public: verify a payment with Paystack directly, then create the order.
// Safe to call multiple times with the same reference (idempotent) — this is
// what makes it safe to retry after a page reload/refresh mid-checkout.
router.post('/verify', async (req: Request, res: Response) => {
  try {
    const { reference } = req.body
    if (!reference) return res.status(400).json({ message: 'Reference is required.' })

    const existing = await Order.findOne({ reference })
    if (existing) return res.json(existing)

    const result = await verifyPaystackTransaction(reference)
    if (!result.success) {
      return res.status(400).json({ message: `Payment not successful (status: ${result.status}).` })
    }

    const items = result.metadata?.items || []
    const userId = result.metadata?.userId || null

    const order = await Order.create({
      email: result.email,
      userId,
      items,
      total: result.amountKobo / 100,
      reference: result.reference,
      status: 'paid',
    })

    return res.status(201).json(order)
  } catch (err: any) {
    if (err.code === 11000) {
      const existing = await Order.findOne({ reference: req.body.reference })
      return res.json(existing)
    }
    console.error('Order verify error:', err.message)
    return res.status(500).json({ message: 'Could not verify payment. Please contact support with your reference.' })
  }
})

// Public: look up a single order by its reference (used to recover an order
// confirmation after a page reload, without needing to log in).
router.get('/reference/:reference', async (req: Request, res: Response) => {
  try {
    const order = await Order.findOne({ reference: req.params.reference })
    if (!order) return res.status(404).json({ message: 'Order not found.' })
    return res.json(order)
  } catch {
    return res.status(500).json({ message: 'Server error.' })
  }
})

// Logged-in user: get my own order/transaction history
router.get('/mine', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const orders = await Order.find({ userId }).sort({ createdAt: -1 })
    return res.json(orders)
  } catch {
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
