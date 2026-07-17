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
import newsletterRoutes from './routes/newsletter'
import Order from './models/Order'
import { isValidPaystackSignature } from './utils/paystackVerify'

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

// Paystack webhook — must read the RAW body (not JSON-parsed) to verify the
// HMAC-SHA512 signature, so this is registered before express.json() below.
// This is the real safety net: Paystack calls this directly from their
// servers, so an order still gets recorded even if the customer's browser
// crashes, loses connection, or never returns to the site after paying.
app.post('/api/orders/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const signature = req.headers['x-paystack-signature'] as string | undefined
    if (!isValidPaystackSignature(req.body, signature)) {
      return res.status(401).json({ message: 'Invalid signature.' })
    }

    const event = JSON.parse(req.body.toString('utf8'))

    if (event.event === 'charge.success') {
      const data = event.data
      const reference = data.reference
      const existing = await Order.findOne({ reference })
      if (!existing) {
        const items = data.metadata?.items || []
        const userId = data.metadata?.userId || null
        await Order.create({
          email: data.customer?.email,
          userId,
          items,
          total: data.amount / 100,
          reference,
          status: 'paid',
        })
        console.log(`✅ Order recorded via webhook: ${reference}`)
      }
    }

    return res.sendStatus(200)
  } catch (err: any) {
    console.error('Webhook error:', err.message)
    return res.sendStatus(200) // acknowledge anyway so Paystack doesn't keep retrying a broken payload
  }
})

app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/users', userRoutes)
app.use('/api/messages', messageRoutes)
app.use('/api/newsletter', newsletterRoutes)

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

