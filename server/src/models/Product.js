import mongoose from 'mongoose'
import { schemaOptions } from './schemaOptions.js'

export const PRODUCT_CATEGORIES = [
  'Double-sided tapes',
  'Foam tapes',
  'Masking tapes',
  'Transfer tapes',
  'Protection films',
]

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    sku: { type: String, required: true, unique: true, index: true, trim: true, maxlength: 200 },
    category: { type: String, required: true, enum: PRODUCT_CATEGORIES },
    width: { type: Number, required: true, min: 0.01 },
    thickness: { type: Number, required: true, min: 0.001 },
    brand: { type: String, required: true, trim: true, maxlength: 200 },
    standardRollLength: { type: Number, required: true, min: 0.01 },
    purchasePrice: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    minimumStockLevel: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: (v) => Number.isInteger(v),
        message: 'Minimum rolls must be a whole number.',
      },
    },
    isActive: { type: Boolean, default: true },
    image: { type: String, default: '/images/products/adhesive-materials.png', trim: true },
  },
  schemaOptions,
)

export const Product = mongoose.models.Product || mongoose.model('Product', productSchema)
