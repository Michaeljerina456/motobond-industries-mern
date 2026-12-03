import mongoose from 'mongoose'
import { schemaOptions } from './schemaOptions.js'

const vendorSchema = new mongoose.Schema(
  {
    vendorName: { type: String, required: true, unique: true, trim: true, maxlength: 200 },
    contactPerson: { type: String, default: '', trim: true, maxlength: 200 },
    phone: { type: String, default: '', trim: true, maxlength: 40 },
    email: { type: String, default: '', trim: true, maxlength: 200 },
    address: { type: String, default: '', trim: true, maxlength: 1000 },
    productsSupplied: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    isActive: { type: Boolean, default: true },
  },
  schemaOptions,
)

export const Vendor = mongoose.models.Vendor || mongoose.model('Vendor', vendorSchema)
