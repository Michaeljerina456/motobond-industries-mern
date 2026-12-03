import mongoose from 'mongoose'
import { schemaOptions } from './schemaOptions.js'

const purchaseSchema = new mongoose.Schema(
  {
    purchaseReference: { type: String, required: true, unique: true, index: true, trim: true },
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    rolls: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Roll' }],
    receiptStatus: {
      type: String,
      enum: ['Processing', 'Completed'],
      default: 'Processing',
    },
    rollLengths: [{ type: Number, required: true, min: 0.01 }],
    totalRolls: { type: Number, required: true, min: 1 },
    totalMetres: { type: Number, required: true, min: 0.01 },
    unitPrice: { type: Number, required: true, min: 0 },
    totalValue: { type: Number, required: true, min: 0 },
    purchaseDate: { type: Date, required: true },
    notes: { type: String, default: '', trim: true, maxlength: 3000 },
  },
  schemaOptions,
)

export const Purchase = mongoose.models.Purchase || mongoose.model('Purchase', purchaseSchema)
