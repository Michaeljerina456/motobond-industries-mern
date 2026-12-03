import mongoose from 'mongoose'
import { schemaOptions } from './schemaOptions.js'

const stockTransactionSchema = new mongoose.Schema(
  {
    transactionId: { type: String, required: true, unique: true, trim: true },
    revisionKey: { type: String, required: true, unique: true, index: true, trim: true },
    revision: { type: Number, default: 0, min: 0, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    rollId: { type: mongoose.Schema.Types.ObjectId, ref: 'Roll', required: true, index: true },
    transactionType: {
      type: String,
      required: true,
      enum: ['Received', 'Cut', 'Adjustment added', 'Adjustment removed'],
    },
    previousLength: { type: Number, required: true, min: 0 },
    addedLength: { type: Number, required: true, min: 0 },
    consumedLength: { type: Number, required: true, min: 0 },
    remainingLength: { type: Number, required: true, min: 0 },
    reason: { type: String, default: '', trim: true, maxlength: 200 },
    notes: { type: String, default: '', trim: true, maxlength: 3000 },
    timestamp: { type: Date, required: true, default: Date.now, index: true },
  },
  schemaOptions,
)

function blockMutation() {
  throw new Error('StockTransaction records are append-only and cannot be modified or deleted.')
}

stockTransactionSchema.pre('updateOne', blockMutation)
stockTransactionSchema.pre('findOneAndUpdate', blockMutation)
stockTransactionSchema.pre('deleteOne', blockMutation)
stockTransactionSchema.pre('findOneAndDelete', blockMutation)

export const StockTransaction =
  mongoose.models.StockTransaction || mongoose.model('StockTransaction', stockTransactionSchema)
