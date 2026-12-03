import mongoose from 'mongoose'
import { schemaOptions } from './schemaOptions.js'

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    email: { type: String, required: true, trim: true, maxlength: 200 },
    phone: { type: String, default: '', trim: true, maxlength: 40 },
    company: { type: String, required: true, trim: true, maxlength: 160 },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
  },
  schemaOptions,
)

export const Enquiry = mongoose.models.Enquiry || mongoose.model('Enquiry', enquirySchema)
