import { Router, Request, Response } from 'express'
import Message from '../models/Message'
import { requireAdmin } from '../middleware/auth'
import { sendContactNotification } from '../utils/email'

const router = Router()

// Public: submit contact form
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, email, message } = req.body
    if (!name || !email || !message)
      return res.status(400).json({ message: 'All fields are required.' })

    const saved = await Message.create({ name, email, message })

    sendContactNotification(name, email, message).catch(err =>
      console.error('Contact notification email failed:', err.message)
    )

    return res.status(201).json(saved)
  } catch (err) {
    console.error('Message submit error:', err)
    return res.status(500).json({ message: 'Failed to send message. Please try again.' })
  }
})

// Admin: get all messages
router.get('/', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 })
    return res.json(messages)
  } catch {
    return res.status(500).json({ message: 'Server error.' })
  }
})

// Admin: mark as read
router.put('/:id/read', requireAdmin, async (req: Request, res: Response) => {
  try {
    const msg = await Message.findByIdAndUpdate(req.params.id, { read: true }, { new: true })
    if (!msg) return res.status(404).json({ message: 'Message not found.' })
    return res.json(msg)
  } catch {
    return res.status(500).json({ message: 'Server error.' })
  }
})

// Admin: delete message
router.delete('/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    await Message.findByIdAndDelete(req.params.id)
    return res.json({ message: 'Message deleted.' })
  } catch {
    return res.status(500).json({ message: 'Server error.' })
  }
})

export default router
