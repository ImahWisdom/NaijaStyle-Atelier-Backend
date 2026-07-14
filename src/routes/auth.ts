import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User'
import OTP from '../models/OTP'
import { sendWelcomeEmail, sendPasswordResetEmail } from '../utils/email'

const router = Router()

// POST /api/auth/signup
router.post('/signup', async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields are required.' })
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters.' })
    if (await User.findOne({ email })) return res.status(409).json({ message: 'Email already registered.' })

    const hashed = await bcrypt.hash(password, 12)
    const user = await User.create({ name, email, password: hashed })

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET as string,
      { expiresIn: '7d' }
    )

    // Send welcome email (non-blocking — don't fail signup if email fails)
    sendWelcomeEmail(name, email).catch(err =>
      console.error('Welcome email failed:', err.message)
    )

    return res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    })
  } catch (err) {
    console.error('Signup error:', err)
    return res.status(500).json({ message: 'Server error.' })
  }
})

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' })

    const user = await User.findOne({ email })
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: 'Invalid email or password.' })

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET as string,
      { expiresIn: '7d' }
    )

    return res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    })
  } catch (err) {
    console.error('Login error:', err)
    return res.status(500).json({ message: 'Server error.' })
  }
})

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req: Request, res: Response) => {
  try {
    const { email } = req.body
    if (!email) return res.status(400).json({ message: 'Email is required.' })

    const user = await User.findOne({ email })

    // Always return success even if user doesn't exist (security best practice)
    if (!user) {
      return res.json({ message: 'If this email exists, a reset code has been sent.' })
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString()

    // Delete any existing OTPs for this email
    await OTP.deleteMany({ email })

    // Save new OTP — expires in 15 minutes
    await OTP.create({
      email,
      otp,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    })

    // Send reset email
    await sendPasswordResetEmail(user.name, email, otp)

    return res.json({ message: 'Reset code sent to your email.' })
  } catch (err) {
    console.error('Forgot password error:', err)
    return res.status(500).json({ message: 'Failed to send reset email. Please try again.' })
  }
})

// POST /api/auth/reset-password
router.post('/reset-password', async (req: Request, res: Response) => {
  try {
    const { email, otp, password } = req.body

    if (!email || !otp || !password)
      return res.status(400).json({ message: 'All fields are required.' })

    if (password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters.' })

    // Find OTP
    const otpRecord = await OTP.findOne({ email, otp })
    if (!otpRecord) return res.status(400).json({ message: 'Invalid or expired reset code.' })

    // Check expiry
    if (otpRecord.expiresAt < new Date())
      return res.status(400).json({ message: 'Reset code has expired. Please request a new one.' })

    // Update password
    const hashed = await bcrypt.hash(password, 12)
    await User.findOneAndUpdate({ email }, { password: hashed })

    // Delete used OTP
    await OTP.deleteMany({ email })

    return res.json({ message: 'Password reset successfully.' })
  } catch (err) {
    console.error('Reset password error:', err)
    return res.status(500).json({ message: 'Server error.' })
  }
})

export default router
