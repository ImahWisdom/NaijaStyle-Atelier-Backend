import { Router, Request, Response } from 'express'
import Product from '../models/Product'
import { requireAdmin } from '../middleware/auth'
import multer from 'multer'
import { v2 as cloudinary } from 'cloudinary'
import { Readable } from 'stream'

const router = Router()
const upload = multer({ storage: multer.memoryStorage() })

// Public: get all products
router.get('/', async (_req: Request, res: Response) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 })
    return res.json(products)
  } catch {
    return res.status(500).json({ message: 'Server error.' })
  }
})

// Public: get single product
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) return res.status(404).json({ message: 'Product not found.' })
    return res.json(product)
  } catch {
    return res.status(500).json({ message: 'Server error.' })
  }
})

// Admin: upload image to Cloudinary
router.post('/upload-image', requireAdmin, upload.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No image provided.' })

    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    })

    const stream = cloudinary.uploader.upload_stream(
      { folder: 'naijastyle', transformation: [{ width: 800, quality: 'auto', fetch_format: 'auto' }] },
      (error, result) => {
        if (error) return res.status(500).json({ message: 'Image upload failed.' })
        return res.json({ url: result!.secure_url })
      }
    )
    Readable.from(req.file.buffer).pipe(stream)
  } catch {
    return res.status(500).json({ message: 'Server error.' })
  }
})

// Admin: create product
router.post('/', requireAdmin, async (req: Request, res: Response) => {
  try {
    const product = await Product.create(req.body)
    return res.status(201).json(product)
  } catch (err: any) {
    return res.status(400).json({ message: err.message })
  }
})

// Admin: update product
router.put('/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!product) return res.status(404).json({ message: 'Product not found.' })
    return res.json(product)
  } catch (err: any) {
    return res.status(400).json({ message: err.message })
  }
})

// Admin: delete product
router.delete('/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    await Product.findByIdAndDelete(req.params.id)
    return res.json({ message: 'Product deleted.' })
  } catch {
    return res.status(500).json({ message: 'Server error.' })
  }
})

export default router
