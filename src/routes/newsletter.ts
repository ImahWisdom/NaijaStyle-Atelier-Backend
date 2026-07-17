import { Router, Request, Response } from 'express'
import Subscriber from '../models/Subscriber'
import { requireAdmin } from '../middleware/auth'
import { sendNewsletterWelcomeEmail } from '../utils/email'

const router = Router()

// Public: subscribe to newsletter
router.post('/', async (req: Request, res: Response) => {
  try {
    const { email } = req.body
    if (!email || !/^\S+@\S+\.\S+$/.test(email))
      return res.status(400).json({ message: 'Please enter a valid email address.' })

    const existing = await Subscriber.findOne({ email: email.toLowerCase() })
    if (existing) return res.status(200).json({ message: "You're already subscribed!" })

    const saved = await Subscriber.create({ email })

    sendNewsletterWelcomeEmail(email).catch(err =>
      console.error('Newsletter welcome email failed to send:', err.message)
    )

    return res.status(201).json({ message: 'Subscribed successfully! Check your inbox 📬', subscriber: saved })
  } catch (err: any) {
    if (err.code === 11000) return res.status(200).json({ message: "You're already subscribed!" })
    console.error('Newsletter subscribe error:', err)
    return res.status(500).json({ message: 'Something went wrong. Please try again.' })
  }
})

// Admin: get all subscribers
router.get('/', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const subscribers = await Subscriber.find().sort({ createdAt: -1 })
    return res.json(subscribers)
  } catch {
    return res.status(500).json({ message: 'Server error.' })
  }
})

export default router
