import { setServers } from 'dns'
setServers(['8.8.8.8', '8.8.4.4'])

import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import authRoutes from './routes/auth'
import productRoutes from './routes/products'
import orderRoutes from './routes/orders'
import userRoutes from './routes/users'
import messageRoutes from './routes/messages'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:4000',
  process.env.FRONTEND_URL,
  process.env.ADMIN_URL,
].filter(Boolean) as string[]

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}))
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/users', userRoutes)
app.use('/api/messages', messageRoutes)

app.get('/', (_req, res) => res.json({ message: '✅ NaijaStyle Atelier API running' }))

mongoose
  .connect(process.env.MONGO_URI as string)
  .then(async () => {
    console.log('✅ MongoDB connected')
    console.log('📂 Connected to database:', mongoose.connection.name)
    const collections = await mongoose.connection.db!.listCollections().toArray()
    for (const c of collections) {
      const count = await mongoose.connection.db!.collection(c.name).countDocuments()
      console.log(`   - ${c.name}: ${count} documents`)
    }
    app.listen(PORT, () => console.log(`🚀 Server → http://localhost:${PORT}`))
  })
  .catch(err => { console.error('❌ MongoDB error:', err.message); process.exit(1) })

