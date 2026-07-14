import mongoose, { Document, Schema } from 'mongoose'

export interface IProduct extends Document {
  name: string
  category: string
  price: number
  image: string
  images: string[]
  description: string
  details: string[]
  badge?: string
  inStock: boolean
  createdAt: Date
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: ['Dresses', 'Jackets', 'Shirts', 'Accessories'] },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    images: { type: [String], default: [] },
    description: { type: String, default: '' },
    details: { type: [String], default: [] },
    badge: { type: String, enum: ['Bestseller', 'New', ''], default: '' },
    inStock: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export default mongoose.model<IProduct>('Product', ProductSchema)
