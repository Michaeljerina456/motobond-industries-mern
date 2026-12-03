import crypto from 'node:crypto'
import mongoose from 'mongoose'
import { finiteNumber, nextLength } from '../lib/inventoryMath.js'
import { Product as DefaultProduct, PRODUCT_CATEGORIES } from '../models/Product.js'
import { Vendor as DefaultVendor } from '../models/Vendor.js'
import { Roll as DefaultRoll } from '../models/Roll.js'
import { Purchase as DefaultPurchase } from '../models/Purchase.js'
import { StockTransaction as DefaultStockTransaction } from '../models/StockTransaction.js'
import { Enquiry as DefaultEnquiry } from '../models/Enquiry.js'

function text(value, label, required = true, max = 200) {
  if (typeof value !== 'string' || value.length > max || (required && !value.trim())) {
    throw new Error(`${label} is required and must be at most ${max} characters.`)
  }
  return value.trim()
}

function recordId(value, label = 'Record ID') {
  return text(String(value ?? ''), label, true, 100)
}

function allow(body, fields) {
  if (!body || Array.isArray(body) || typeof body !== 'object') {
    throw new Error('Expected a JSON object.')
  }
  if (Object.keys(body).some((k) => !fields.includes(k))) {
    throw new Error('Unexpected input field.')
  }
}

function relationId(value) {
  if (value && typeof value === 'object') {
    if (typeof value.toHexString === 'function') return value.toHexString()
    if (value._id !== undefined) return relationId(value._id)
    if (typeof value.id === 'string') return value.id
    return String(value)
  }
  return String(value ?? '')
}

function parseFiniteInput(value, label, min = 0) {
  if (typeof value === 'boolean' || value === null || value === undefined || typeof value === 'object') {
    throw new Error(`${label} must be a valid number.`)
  }
  if (typeof value === 'string' && !value.trim()) {
    throw new Error(`${label} must be a valid number.`)
  }
  return finiteNumber(Number(value), label, min)
}

function toPlain(doc) {
  if (!doc) return doc
  if (typeof doc.toJSON === 'function') return doc.toJSON()
  return { ...doc, id: String(doc.id ?? doc._id) }
}

export function createInventoryService(models = {}) {
  const Product = models.Product || DefaultProduct
  const Vendor = models.Vendor || DefaultVendor
  const Roll = models.Roll || DefaultRoll
  const Purchase = models.Purchase || DefaultPurchase
  const StockTransaction = models.StockTransaction || DefaultStockTransaction
  const Enquiry = models.Enquiry || DefaultEnquiry

  async function getCatalogue() {
    const docs = await Product.find({ isActive: true }).sort({ name: 1 })
    return docs.map(toPlain)
  }

  async function getInventory() {
    const [products, vendors, rolls, purchases, transactions] = await Promise.all([
      Product.find({}).sort({ name: 1 }),
      Vendor.find({}).sort({ vendorName: 1 }),
      Roll.find({}).sort({ createdAt: -1 }),
      Purchase.find({}).sort({ purchaseDate: -1, createdAt: -1 }),
      StockTransaction.find({}).sort({ timestamp: -1, createdAt: -1 }),
    ])

    return {
      products: products.map(toPlain),
      vendors: vendors.map(toPlain),
      rolls: rolls.map(toPlain),
      purchases: purchases.map(toPlain),
      transactions: transactions.map(toPlain),
    }
  }

  async function saveProduct(body) {
    allow(body, [
      'id',
      'name',
      'sku',
      'category',
      'width',
      'thickness',
      'brand',
      'standardRollLength',
      'purchasePrice',
      'sellingPrice',
      'minimumStockLevel',
      'isActive',
      'image',
    ])

    const category = text(body.category, 'Category')
    if (!PRODUCT_CATEGORIES.includes(category)) {
      throw new Error('Choose a valid product category.')
    }

    const image =
      typeof body.image === 'string' && body.image.trim()
        ? text(body.image, 'Image path', false, 300)
        : '/images/products/adhesive-materials.png'

    const data = {
      name: text(body.name, 'Product name', true, 160),
      sku: text(body.sku, 'SKU'),
      category,
      width: finiteNumber(Number(body.width), 'Width', 0.01),
      thickness: finiteNumber(Number(body.thickness), 'Thickness', 0.001),
      brand: text(body.brand, 'Brand'),
      standardRollLength: finiteNumber(Number(body.standardRollLength), 'Roll length', 0.01),
      purchasePrice: finiteNumber(Number(body.purchasePrice), 'Purchase price'),
      sellingPrice: finiteNumber(Number(body.sellingPrice), 'Selling price'),
      minimumStockLevel: finiteNumber(Number(body.minimumStockLevel), 'Minimum rolls'),
      isActive: body.isActive !== false,
      image,
    }

    if (!Number.isInteger(data.minimumStockLevel)) {
      throw new Error('Minimum rolls must be a whole number.')
    }

    if (body.id) {
      const id = recordId(body.id)
      const previous = await Product.findById(id)
      if (!previous) throw new Error('Product not found.')
      if (previous.sku !== data.sku) {
        throw new Error('SKU cannot change after creation.')
      }
      const updated = await Product.findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true,
      })
      return { success: true, message: 'Product saved.', product: toPlain(updated) }
    }

    const created = await Product.create(data)
    return { success: true, message: 'Product saved.', product: toPlain(created) }
  }

  async function deactivateProduct(body) {
    allow(body, ['id', 'isActive'])
    const id = recordId(body.id)
    const updated = await Product.findByIdAndUpdate(
      id,
      { isActive: body.isActive === true },
      { new: true, runValidators: true },
    )
    if (!updated) throw new Error('Product not found.')
    return {
      success: true,
      message: 'Product status updated. Existing stock is preserved.',
      product: toPlain(updated),
    }
  }

  async function saveVendor(body) {
    allow(body, [
      'id',
      'vendorName',
      'contactPerson',
      'phone',
      'email',
      'address',
      'isActive',
      'productsSupplied',
    ])

    const email = text(body.email || '', 'Email', false)
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Enter a valid vendor email.')
    }

    const data = {
      vendorName: text(body.vendorName, 'Vendor name'),
      contactPerson: text(body.contactPerson || '', 'Contact person', false),
      phone: text(body.phone || '', 'Phone', false, 40),
      email,
      address: text(body.address || '', 'Address', false, 1000),
      isActive: body.isActive !== false,
      productsSupplied: Array.isArray(body.productsSupplied)
        ? body.productsSupplied.map((v) => recordId(v, 'Product ID'))
        : [],
    }

    if (body.id) {
      const id = recordId(body.id)
      const updated = await Vendor.findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true,
      })
      if (!updated) throw new Error('Vendor not found.')
      return { success: true, message: 'Vendor saved.', vendor: toPlain(updated) }
    }

    const created = await Vendor.create(data)
    return { success: true, message: 'Vendor saved.', vendor: toPlain(created) }
  }

  async function receiveStock(body) {
    allow(body, ['productId', 'vendorId', 'lengths', 'purchaseDate', 'purchaseReference', 'notes'])

    const product = await Product.findById(recordId(body.productId, 'Product ID'))
    const vendor = await Vendor.findById(recordId(body.vendorId, 'Vendor ID'))
    if (!product || !vendor) throw new Error('Product or vendor not found.')
    if (!product.isActive || !vendor.isActive) {
      throw new Error('Choose an active product and vendor.')
    }

    if (!Array.isArray(body.lengths) || !body.lengths.length || body.lengths.length > 100) {
      throw new Error('Enter 1–100 individual rolls.')
    }
    const lengths = body.lengths.map((v) => finiteNumber(Number(v), 'Roll length', 0.01))

    const purchaseDate = text(body.purchaseDate, 'Purchase date')
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(purchaseDate) ||
      !Number.isFinite(Date.parse(purchaseDate)) ||
      new Date(`${purchaseDate}T00:00:00Z`) > new Date()
    ) {
      throw new Error('Choose a valid purchase date, not in the future.')
    }

    const reference = text(body.purchaseReference, 'Purchase reference')
    const totalMetres = Math.round(lengths.reduce((s, n) => s + n, 0) * 1000) / 1000

    let purchase = await Purchase.findOne({ purchaseReference: reference })
    if (purchase) {
      if (purchase.receiptStatus === 'Completed') {
        throw new Error('Purchase reference already received.')
      }
      if (
        relationId(purchase.productId) !== relationId(product) ||
        relationId(purchase.vendorId) !== relationId(vendor) ||
        JSON.stringify(purchase.rollLengths) !== JSON.stringify(lengths)
      ) {
        throw new Error(
          'Reference is reserved by a different receipt. Use the original data to resume.',
        )
      }
    } else {
      purchase = await Purchase.create({
        purchaseReference: reference,
        vendorId: relationId(vendor),
        productId: relationId(product),
        totalRolls: lengths.length,
        totalMetres,
        unitPrice: product.purchasePrice,
        totalValue: Math.round(totalMetres * product.purchasePrice * 100) / 100,
        purchaseDate: new Date(`${purchaseDate}T00:00:00Z`),
        notes: text(body.notes || '', 'Notes', false, 3000),
        receiptStatus: 'Processing',
        rollLengths: lengths,
        rolls: [],
      })
    }

    const purchaseId = relationId(purchase)
    const rollIds = []

    for (const [index, length] of lengths.entries()) {
      const stableId = `RL-${purchaseId.slice(-12)}-${index + 1}`
      let roll = await Roll.findOne({ rollId: stableId })
      if (!roll) {
        roll = await Roll.create({
          rollId: stableId,
          productId: relationId(product),
          vendorId: relationId(vendor),
          originalLength: length,
          remainingLength: length,
          revision: 0,
          purchaseDate: new Date(`${purchaseDate}T00:00:00Z`),
          purchaseId,
          status: 'Pending',
        })
      }

      const rollDocId = relationId(roll)
      rollIds.push(rollDocId)

      const revisionKey = `${rollDocId}:0`
      const existingEvent = await StockTransaction.findOne({ revisionKey })
      if (!existingEvent) {
        await StockTransaction.create({
          transactionId: `TX-${crypto.randomUUID()}`,
          revisionKey,
          revision: 0,
          productId: relationId(product),
          rollId: rollDocId,
          transactionType: 'Received',
          previousLength: 0,
          addedLength: length,
          consumedLength: 0,
          remainingLength: length,
          reason: 'Stock receipt',
          notes: text(body.notes || '', 'Notes', false, 3000),
          timestamp: new Date(),
        })
      }
    }

    for (const rId of rollIds) {
      await Roll.findByIdAndUpdate(rId, { status: 'Available' })
    }

    await Purchase.findByIdAndUpdate(purchaseId, {
      rolls: rollIds,
      receiptStatus: 'Completed',
    })

    return {
      success: true,
      message: 'Inventory updated and transaction recorded.',
      purchaseId,
      rollIds,
    }
  }

  async function updateRollStock(body, mode) {
    allow(body, ['rollId', 'length', 'revision', 'adjustmentType', 'reason', 'notes'])

    const lookupId = recordId(body.rollId, 'Roll ID')
    const roll = mongoose.Types.ObjectId.isValid(lookupId)
      ? await Roll.findById(lookupId)
      : await Roll.findOne({ rollId: lookupId })

    if (!roll) throw new Error('Roll not found.')
    if (roll.status === 'Pending') {
      throw new Error('This receipt is not complete. Resume it before cutting.')
    }
    if (mode === 'cut' && (roll.status === 'Exhausted' || roll.remainingLength <= 0)) {
      throw new Error('This roll has 0 m remaining and cannot be cut.')
    }

    const currentRevision = Number.isInteger(roll.revision) ? roll.revision : 0
    if (body.revision !== undefined && body.revision !== null && body.revision !== '') {
      const submittedRevision = Number(body.revision)
      if (!Number.isInteger(submittedRevision) || submittedRevision !== currentRevision) {
        throw new Error(
          `This roll changed in another session (expected revision ${currentRevision}, got ${body.revision}). Refresh and try again.`,
        )
      }
    }

    if (mode === 'adjust' && !['Add', 'Remove'].includes(String(body.adjustmentType))) {
      throw new Error('Choose Add or Remove for adjustment type.')
    }

    const rollDocId = relationId(roll)
    const add = mode === 'adjust' && body.adjustmentType === 'Add'
    const requestedLength = parseFiniteInput(body.length, 'Length', 0.01)
    const remainingLength = nextLength(roll.originalLength, roll.remainingLength, requestedLength, add)
    const nextRevision = currentRevision + 1
    const reason = mode === 'adjust' ? text(body.reason, 'Adjustment reason') : 'Tape cutting'
    const nextStatus = remainingLength === 0 ? 'Exhausted' : 'Available'

    const revisionFilter =
      currentRevision === 0
        ? { $or: [{ revision: 0 }, { revision: { $exists: false } }] }
        : { revision: currentRevision }

    const updatedRoll = await Roll.findOneAndUpdate(
      { _id: rollDocId, ...revisionFilter },
      {
        remainingLength,
        revision: nextRevision,
        status: nextStatus,
      },
      { new: true, runValidators: true },
    )

    if (!updatedRoll) {
      throw new Error('This roll changed in another session. Refresh and try again.')
    }

    let tx
    try {
      tx = await StockTransaction.create({
        transactionId: `TX-${crypto.randomUUID()}`,
        revisionKey: `${rollDocId}:${nextRevision}`,
        revision: nextRevision,
        productId: relationId(roll.productId),
        rollId: rollDocId,
        transactionType:
          mode === 'cut' ? 'Cut' : add ? 'Adjustment added' : 'Adjustment removed',
        previousLength: roll.remainingLength,
        addedLength: add ? requestedLength : 0,
        consumedLength: add ? 0 : requestedLength,
        remainingLength,
        reason,
        notes: text(body.notes || '', 'Notes', false, 3000),
        timestamp: new Date(),
      })
    } catch (txError) {
      await Roll.findByIdAndUpdate(rollDocId, {
        remainingLength: roll.remainingLength,
        revision: currentRevision,
        status: roll.status,
      }).catch(() => {})
      throw txError
    }

    return {
      success: true,
      message: 'Inventory updated and transaction recorded.',
      roll: toPlain(updatedRoll),
      transaction: toPlain(tx),
    }
  }

  async function submitEnquiry(body) {
    allow(body, ['name', 'email', 'phone', 'company', 'subject', 'message', 'website'])
    if (body.website) throw new Error('Submission rejected.')
    const email = text(body.email, 'Email')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Enter a valid email.')
    }

    const created = await Enquiry.create({
      name: text(body.name, 'Name', true, 160),
      email,
      phone: text(body.phone || '', 'Phone', false, 40),
      company: text(body.company, 'Company', true, 160),
      subject: text(body.subject, 'Subject'),
      message: text(body.message, 'Message', true, 5000),
    })

    return {
      success: true,
      message: 'Your enquiry has been saved securely. Our team will respond shortly.',
      enquiryId: relationId(created),
    }
  }

  return {
    getCatalogue,
    getInventory,
    saveProduct,
    deactivateProduct,
    saveVendor,
    receiveStock,
    cutRoll: (body) => updateRollStock(body, 'cut'),
    adjustRoll: (body) => updateRollStock(body, 'adjust'),
    submitEnquiry,
  }
}
