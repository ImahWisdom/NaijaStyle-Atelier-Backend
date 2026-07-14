import { Router, Request, Response } from 'express'
import User from '../models/User'
import { requireAdmin } from '../middleware/auth'

const router = Router()

// Admin: get all users
router.get('/', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 })
    return res.json(users)
  } catch {
    return res.status(500).json({ message: 'Server error.' })
  }
})

// Admin: promote/demote user role
router.put('/:id/role', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { role } = req.body
    if (!['customer', 'admin'].includes(role))
      return res.status(400).json({ message: 'Invalid role.' })
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password')
    if (!user) return res.status(404).json({ message: 'User not found.' })
    return res.json(user)
  } catch {
    return res.status(500).json({ message: 'Server error.' })
  }
})

// Admin: delete user
router.delete('/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    await User.findByIdAndDelete(req.params.id)
    return res.json({ message: 'User deleted.' })
  } catch {
    return res.status(500).json({ message: 'Server error.' })
  }
})

export default router
