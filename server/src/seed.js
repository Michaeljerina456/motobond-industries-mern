import 'dotenv/config'
import crypto from 'node:crypto'
import mongoose from 'mongoose'
import { connectDB } from './config/db.js'
import { Product } from './models/Product.js'
import { Vendor } from './models/Vendor.js'
import { Roll } from './models/Roll.js'
import { Purchase } from './models/Purchase.js'
import { StockTransaction } from './models/StockTransaction.js'

const starterProducts = [
  {
    name: 'Double-Sided Acrylic Tape',
    sku: 'MB-DS-001',
    category: 'Double-sided tapes',
    width: 24,
    thickness: 1,
    brand: 'Motobond ProSpec',
    standardRollLength: 50,
    purchasePrice: 12,
    sellingPrice: 18,
    minimumStockLevel: 3,
    isActive: true,
    image: '/images/products/adhesive-materials.png',
  },
  {
    name: 'Automotive Foam Tape',
    sku: 'MB-FM-002',
    category: 'Foam tapes',
    width: 18,
    thickness: 2,
    brand: 'Motobond ProSpec',
    standardRollLength: 30,
    purchasePrice: 16,
    sellingPrice: 24,
    minimumStockLevel: 2,
    isActive: true,
    image: '/images/products/foam-tape.jpg',
  },
  {
    name: 'Precision Masking Tape',
    sku: 'MB-MS-003',
    category: 'Masking tapes',
    width: 48,
    thickness: 0.15,
    brand: 'Motobond ProSpec',
    standardRollLength: 50,
    purchasePrice: 8,
    sellingPrice: 12,
    minimumStockLevel: 2,
    isActive: true,
    image: '/images/products/masking-protection.jpg',
  },
  {
    name: 'Adhesive Transfer Tape',
    sku: 'MB-TR-004',
    category: 'Transfer tapes',
    width: 12,
    thickness: 0.05,
    brand: 'Motobond ProSpec',
    standardRollLength: 100,
    purchasePrice: 10,
    sellingPrice: 15,
    minimumStockLevel: 2,
    isActive: true,
    image: '/images/products/adhesive-materials.png',
  },
  {
    name: 'Surface Protection Film',
    sku: 'MB-PT-005',
    category: 'Protection films',
    width: 100,
    thickness: 0.08,
    brand: 'Motobond ProSpec',
    standardRollLength: 100,
    purchasePrice: 22,
    sellingPrice: 32,
    minimumStockLevel: 2,
    isActive: true,
    image: '/images/products/masking-protection.jpg',
  },
  {
    name: 'Exterior Trim Bonding Tape',
    sku: 'MB-BD-006',
    category: 'Double-sided tapes',
    width: 12,
    thickness: 0.8,
    brand: 'Motobond ProSpec',
    standardRollLength: 50,
    purchasePrice: 14,
    sellingPrice: 21,
    minimumStockLevel: 2,
    isActive: true,
    image: '/images/products/foam-tape.jpg',
  },
]

async function seed() {
  await connectDB()

  const existingProducts = await Product.countDocuments()
  if (existingProducts > 0) {
    console.log(`Database already has ${existingProducts} products. Skipping starter seed.`)
    await mongoose.disconnect()
    return
  }

  const products = await Product.insertMany(starterProducts)

  const vendors = await Vendor.insertMany([
    {
      vendorName: 'Demo Materials Supplier',
      contactPerson: 'Sample vendor — replace before use',
      email: 'supply-demo@example.invalid',
      phone: '+91 00000 00001',
      address: 'Industrial Estate Plot 14 (Demo)',
      productsSupplied: products.slice(0, 4).map((p) => p._id),
      isActive: true,
    },
    {
      vendorName: 'Apex Polymer Coatings (Demo)',
      contactPerson: 'Sample vendor — replace before use',
      email: 'polymers-demo@example.invalid',
      phone: '+91 00000 00002',
      address: 'Auto Cluster Phase II (Demo)',
      productsSupplied: products.slice(3).map((p) => p._id),
      isActive: true,
    },
  ])

  const purchaseDate = new Date()
  purchaseDate.setDate(purchaseDate.getDate() - 3)

  const sampleReceipts = [
    { product: products[0], vendor: vendors[0], ref: 'PO-DEMO-1001', lengths: [50, 50, 50], cutFirst: 15 },
    { product: products[1], vendor: vendors[0], ref: 'PO-DEMO-1002', lengths: [30, 30], cutFirst: 0 },
    { product: products[2], vendor: vendors[0], ref: 'PO-DEMO-1003', lengths: [50, 50], cutFirst: 12 },
    { product: products[3], vendor: vendors[1], ref: 'PO-DEMO-1004', lengths: [100], cutFirst: 35 },
    { product: products[4], vendor: vendors[1], ref: 'PO-DEMO-1005', lengths: [100, 100], cutFirst: 0 },
  ]

  for (const item of sampleReceipts) {
    const totalMetres = item.lengths.reduce((sum, n) => sum + n, 0)
    const purchase = await Purchase.create({
      purchaseReference: item.ref,
      vendorId: item.vendor._id,
      productId: item.product._id,
      totalRolls: item.lengths.length,
      totalMetres,
      unitPrice: item.product.purchasePrice,
      totalValue: Math.round(totalMetres * item.product.purchasePrice * 100) / 100,
      purchaseDate,
      notes: 'Initial demonstration receipt',
      receiptStatus: 'Completed',
      rollLengths: item.lengths,
      rolls: [],
    })

    const rollIds = []
    for (const [idx, orig] of item.lengths.entries()) {
      const remaining = idx === 0 && item.cutFirst > 0 ? orig - item.cutFirst : orig
      const rev = idx === 0 && item.cutFirst > 0 ? 1 : 0
      const roll = await Roll.create({
        rollId: `RL-${String(purchase._id).slice(-8).toUpperCase()}-${idx + 1}`,
        productId: item.product._id,
        vendorId: item.vendor._id,
        originalLength: orig,
        remainingLength: remaining,
        revision: rev,
        purchaseId: purchase._id,
        purchaseDate,
        status: remaining === 0 ? 'Exhausted' : 'Available',
      })
      rollIds.push(roll._id)

      await StockTransaction.create({
        transactionId: `TX-${crypto.randomUUID()}`,
        revisionKey: `${roll._id}:0`,
        revision: 0,
        productId: item.product._id,
        rollId: roll._id,
        transactionType: 'Received',
        previousLength: 0,
        addedLength: orig,
        consumedLength: 0,
        remainingLength: orig,
        reason: 'Stock receipt',
        notes: 'Initial demonstration receipt',
        timestamp: purchaseDate,
      })

      if (idx === 0 && item.cutFirst > 0) {
        await StockTransaction.create({
          transactionId: `TX-${crypto.randomUUID()}`,
          revisionKey: `${roll._id}:1`,
          revision: 1,
          productId: item.product._id,
          rollId: roll._id,
          transactionType: 'Cut',
          previousLength: orig,
          addedLength: 0,
          consumedLength: item.cutFirst,
          remainingLength: remaining,
          reason: 'Tape cutting',
          notes: 'Initial demonstration cut',
          timestamp: new Date(),
        })
      }
    }

    await Purchase.findByIdAndUpdate(purchase._id, { rolls: rollIds })
  }

  console.log(`Seeded ${products.length} products, ${vendors.length} vendors, and ${sampleReceipts.length} sample purchases.`)
  await mongoose.disconnect()
}

seed().catch(async (err) => {
  console.error('Seed failed:', err)
  await mongoose.disconnect()
  process.exit(1)
})
