import mongoose, { Document, Schema } from 'mongoose'

export interface IOrderItem {
  productId: string
  name: string
  image: string
  price: number
  quantity: number
}

export interface IOrder extends Document {
  email: string
  userId?: string
  items: IOrderItem[]
  total: number
  reference: string
  status: 'pending' | 'paid' | 'failed'
  createdAt: Date
}

const OrderSchema = new Schema<IOrder>(
  {
    email: { type: String, required: true },
    userId: { type: String },
    items: [
      {
        productId: String,
        name: String,
        image: String,
        price: Number,
        quantity: Number,
      },
    ],
    total: { type: Number, required: true },
    reference: { type: String, required: true, unique: true },
    status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  },
  { timestamps: true }
)

export default mongoose.model<IOrder>('Order', OrderSchema)
