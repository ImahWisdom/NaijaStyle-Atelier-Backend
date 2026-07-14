import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import User from '../models/User'

interface JwtPayload { userId: string; email: string }

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ message: 'No token provided.' })
  try {
    const decoded = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET as string) as JwtPayload
    ;(req as any).userId = decoded.userId
    next()
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' })
  }
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ message: 'No token provided.' })
  try {
    const decoded = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET as string) as JwtPayload
    const user = await User.findById(decoded.userId)
    if (!user || user.role !== 'admin') return res.status(403).json({ message: 'Admin access required.' })
    ;(req as any).userId = decoded.userId
    next()
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' })
  }
}
