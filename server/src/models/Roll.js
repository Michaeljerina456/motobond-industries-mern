import mongoose from 'mongoose'
import { schemaOptions } from './schemaOptions.js'

const rollSchema = new mongoose.Schema(
  {
    rollId: { type: String, required: true, unique: true, index: true, trim: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
    originalLength: { type: Number, required: true, min: 0.01, immutable: true },
    remainingLength: { type: Number, required: true, min: 0 },
    revision: { type: Number, required: true, default: 0, min: 0 },
    purchaseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Purchase' },
    purchaseDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ['Available', 'Exhausted', 'Pending'],
      default: 'Available',
    },
  },
  schemaOptions,
)

rollSchema.pre('validate', function enforceRollInvariants() {
  if (!Number.isFinite(this.originalLength) || this.originalLength <= 0) {
    throw new Error('Invalid original roll length.')
  }
  if (
    !Number.isFinite(this.remainingLength) ||
    this.remainingLength < 0 ||
    this.remainingLength > this.originalLength
  ) {
    throw new Error('Remaining length must stay between 0 and original length.')
  }
  if (this.status !== 'Pending') {
    this.status = this.remainingLength === 0 ? 'Exhausted' : 'Available'
  }
})

export const Roll = mongoose.models.Roll || mongoose.model('Roll', rollSchema)
