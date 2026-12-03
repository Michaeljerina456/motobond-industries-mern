import test from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { PassThrough } from 'node:stream'
import crypto from 'node:crypto'
import { createRequire } from 'node:module'

const require = createRequire(new URL('../server/package.json', import.meta.url))
const mongoose = require('mongoose')
import { createApp } from '../server/src/app.js'
import { createInventoryService } from '../server/src/services/inventoryService.js'
import { Product } from '../server/src/models/Product.js'
import { Vendor } from '../server/src/models/Vendor.js'
import { Roll } from '../server/src/models/Roll.js'
import { Purchase } from '../server/src/models/Purchase.js'
import { StockTransaction } from '../server/src/models/StockTransaction.js'
import { Enquiry } from '../server/src/models/Enquiry.js'

function createMemoryStore(uniqueFields = []) {
  const docs = []

  class Query {
    constructor(items) {
      this._items = [...items]
    }
    sort(spec) {
      const [[field, dir]] = Object.entries(spec)
      this._items.sort((a, b) => {
        const av = a[field]
        const bv = b[field]
        if (av instanceof Date && bv instanceof Date) return (av - bv) * dir
        if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir
        return String(av ?? '').localeCompare(String(bv ?? '')) * dir
      })
      return this
    }
    then(resolve, reject) {
      return Promise.resolve(this._items.map((d) => ({ ...d }))).then(resolve, reject)
    }
  }

  function matches(doc, query) {
    return Object.entries(query).every(([k, v]) => {
      if (k === '$or' && Array.isArray(v)) {
        return v.some((sub) => matches(doc, sub))
      }
      if (v && typeof v === 'object' && '$exists' in v) {
        return v.$exists ? doc[k] !== undefined : doc[k] === undefined
      }
      if (k === '_id') return String(doc.id) === String(v)
      return String(doc[k]) === String(v)
    })
  }

  return {
    docs,
    find(query = {}) {
      return new Query(docs.filter((d) => matches(d, query)))
    },
    async findOne(query = {}) {
      const found = docs.find((d) => matches(d, query))
      return found ? { ...found } : null
    },
    async findById(id) {
      const found = docs.find((d) => d.id === String(id))
      return found ? { ...found } : null
    },
    async create(data) {
      for (const field of uniqueFields) {
        if (docs.some((d) => String(d[field]) === String(data[field]))) {
          const err = new Error(`duplicate key error on ${field}`)
          err.code = 11000
          throw err
        }
      }
      const doc = {
        ...data,
        id: new mongoose.Types.ObjectId().toString(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      doc._id = doc.id
      docs.push(doc)
      return { ...doc }
    },
    async findByIdAndUpdate(id, update) {
      const idx = docs.findIndex((d) => d.id === String(id))
      if (idx === -1) return null
      docs[idx] = { ...docs[idx], ...update, updatedAt: new Date() }
      return { ...docs[idx] }
    },
    async findOneAndUpdate(query, update) {
      const idx = docs.findIndex((d) => matches(d, query))
      if (idx === -1) return null
      docs[idx] = { ...docs[idx], ...update, updatedAt: new Date() }
      return { ...docs[idx] }
    },
  }
}

function invokeApp(app, method, url, body) {
  return new Promise((resolve, reject) => {
    const raw = body !== undefined ? Buffer.from(JSON.stringify(body), 'utf8') : null
    const req = new PassThrough()
    req.method = method
    req.url = url
    req.headers = {
      'content-type': 'application/json',
      ...(raw ? { 'content-length': String(raw.length) } : {}),
    }
    req.connection = {}
    req.socket = {}

    const chunks = []
    const headers = {}
    const res = new EventEmitter()
    res.statusCode = 200
    res.setHeader = (k, v) => {
      headers[k.toLowerCase()] = v
    }
    res.getHeader = (k) => headers[k.toLowerCase()]
    res.removeHeader = (k) => {
      delete headers[k.toLowerCase()]
    }
    res.writeHead = (code, hdrs = {}) => {
      res.statusCode = code
      for (const [k, v] of Object.entries(hdrs)) headers[k.toLowerCase()] = v
    }
    res.write = (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)))
      return true
    }
    res.end = (chunk) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)))
      const text = Buffer.concat(chunks).toString('utf8')
      let json = null
      try {
        json = text ? JSON.parse(text) : null
      } catch {
        json = text
      }
      resolve({ status: res.statusCode, headers, data: json })
    }

    app.handle(req, res, (err) => {
      if (err) reject(err)
      else res.end()
    })

    if (raw) req.push(raw)
    req.push(null)
  })
}

test('Mongoose schemas enforce required fields, categories, and roll invariants', async () => {
  const validProduct = new Product({
    name: 'Test Acrylic Tape',
    sku: 'MB-TEST-1',
    category: 'Double-sided tapes',
    width: 24,
    thickness: 1,
    brand: 'Motobond',
    standardRollLength: 50,
    purchasePrice: 10,
    sellingPrice: 15,
    minimumStockLevel: 2,
  })
  await validProduct.validate()

  const badProduct = new Product({
    name: 'Bad Roll Min',
    sku: 'MB-BAD-1',
    category: 'Invalid category',
    width: 0,
    thickness: 1,
    brand: 'Motobond',
    standardRollLength: 50,
    purchasePrice: 10,
    sellingPrice: 15,
    minimumStockLevel: 1.5,
  })
  const pErr = badProduct.validateSync()
  assert.ok(pErr?.errors?.category)
  assert.ok(pErr?.errors?.width)
  assert.ok(pErr?.errors?.minimumStockLevel)

  const oid = new mongoose.Types.ObjectId()
  const roll = new Roll({
    rollId: 'RL-TEST-1',
    productId: oid,
    vendorId: oid,
    originalLength: 100,
    remainingLength: 65,
    revision: 1,
    purchaseDate: new Date(),
  })
  await roll.validate()
  assert.equal(roll.status, 'Available')

  const exhaustedRoll = new Roll({
    rollId: 'RL-TEST-2',
    productId: oid,
    vendorId: oid,
    originalLength: 100,
    remainingLength: 0,
    revision: 2,
    purchaseDate: new Date(),
  })
  await exhaustedRoll.validate()
  assert.equal(exhaustedRoll.status, 'Exhausted')

  const overRoll = new Roll({
    rollId: 'RL-TEST-3',
    productId: oid,
    vendorId: oid,
    originalLength: 100,
    remainingLength: 120,
    purchaseDate: new Date(),
  })
  await assert.rejects(() => overRoll.validate())

  await new Vendor({ vendorName: 'V1' }).validate()
  await new Purchase({
    purchaseReference: 'PO-1',
    vendorId: oid,
    productId: oid,
    totalRolls: 1,
    totalMetres: 100,
    unitPrice: 10,
    totalValue: 1000,
    purchaseDate: new Date(),
  }).validate()
  await new StockTransaction({
    transactionId: `TX-${crypto.randomUUID()}`,
    revisionKey: `${oid}:0`,
    revision: 0,
    productId: oid,
    rollId: oid,
    transactionType: 'Received',
    previousLength: 0,
    addedLength: 100,
    consumedLength: 0,
    remainingLength: 100,
  }).validate()
  await new Enquiry({
    name: 'User',
    email: 'user@example.invalid',
    company: 'Co',
    subject: 'Subj',
    message: 'Msg',
  }).validate()
})

test('Express REST API enforces product/vendor CRUD, 100-35=65 roll isolation, concurrency, and access rules', async () => {
  const models = {
    Product: createMemoryStore(['sku']),
    Vendor: createMemoryStore(['vendorName']),
    Roll: createMemoryStore(['rollId']),
    Purchase: createMemoryStore(['purchaseReference']),
    StockTransaction: createMemoryStore(['transactionId', 'revisionKey']),
    Enquiry: createMemoryStore([]),
  }

  const service = createInventoryService(models)
  const app = createApp({ service, enableLogging: false })

  assert.equal((await invokeApp(app, 'GET', '/api/health')).status, 200)

  const prodRes = await invokeApp(app, 'POST', '/api/operations/products/save', {
    name: 'Workflow Acrylic Tape',
    sku: 'MB-WF-001',
    category: 'Foam tapes',
    width: 24,
    thickness: 1,
    brand: 'Motobond',
    standardRollLength: 100,
    purchasePrice: 5,
    sellingPrice: 8,
    minimumStockLevel: 2,
  })
  assert.equal(prodRes.status, 200)
  const productId = prodRes.data.product.id

  // SKU cannot change after creation
  const skuChange = await invokeApp(app, 'POST', '/api/operations/products/save', {
    id: productId,
    name: 'Workflow Acrylic Tape',
    sku: 'MB-WF-999',
    category: 'Foam tapes',
    width: 24,
    thickness: 1,
    brand: 'Motobond',
    standardRollLength: 100,
    purchasePrice: 5,
    sellingPrice: 8,
    minimumStockLevel: 2,
  })
  assert.equal(skuChange.status, 400)

  const vendorRes = await invokeApp(app, 'POST', '/api/operations/vendors/save', {
    vendorName: 'Workflow Supplier',
    contactPerson: 'QA Contact',
    productsSupplied: [productId],
  })
  assert.equal(vendorRes.status, 200)
  const vendorId = vendorRes.data.vendor.id

  const today = new Date().toISOString().slice(0, 10)
  const receiveRes = await invokeApp(app, 'POST', '/api/operations/rolls/receive', {
    productId,
    vendorId,
    lengths: [100, 100],
    purchaseDate: today,
    purchaseReference: 'PO-WF-001',
    notes: 'Two 100m rolls',
  })
  assert.equal(receiveRes.status, 200)

  // Duplicate completed purchase reference is rejected
  const dupReceive = await invokeApp(app, 'POST', '/api/operations/rolls/receive', {
    productId,
    vendorId,
    lengths: [100, 100],
    purchaseDate: today,
    purchaseReference: 'PO-WF-001',
  })
  assert.equal(dupReceive.status, 400)

  let inv = (await invokeApp(app, 'GET', '/api/operations/inventory')).data
  assert.equal(inv.rolls.length, 2)
  const [roll1, roll2] = inv.rolls

  // Cut 35m from roll 1 -> 65m remaining, roll 2 stays 100m
  const cutRes = await invokeApp(app, 'POST', '/api/operations/rolls/cut', {
    rollId: roll1.id,
    revision: 0,
    length: 35,
  })
  assert.equal(cutRes.status, 200)

  inv = (await invokeApp(app, 'GET', '/api/operations/inventory')).data
  const updatedRoll1 = inv.rolls.find((r) => r.id === roll1.id)
  const untouchedRoll2 = inv.rolls.find((r) => r.id === roll2.id)
  assert.equal(updatedRoll1.originalLength, 100)
  assert.equal(updatedRoll1.remainingLength, 65)
  assert.equal(updatedRoll1.revision, 1)
  assert.equal(untouchedRoll2.remainingLength, 100)

  // Overcut rejected
  const overcut = await invokeApp(app, 'POST', '/api/operations/rolls/cut', {
    rollId: roll1.id,
    revision: 1,
    length: 66,
  })
  assert.equal(overcut.status, 400)

  // Concurrent cuts at revision 0 on roll 2: one succeeds, one fails
  const [c1, c2] = await Promise.all([
    invokeApp(app, 'POST', '/api/operations/rolls/cut', { rollId: roll2.id, revision: 0, length: 10 }),
    invokeApp(app, 'POST', '/api/operations/rolls/cut', { rollId: roll2.id, revision: 0, length: 20 }),
  ])
  assert.deepEqual([c1.status, c2.status].sort(), [200, 400])

  // Adjustment on roll 1 (+5m -> 70m)
  const adjRes = await invokeApp(app, 'POST', '/api/operations/rolls/adjust', {
    rollId: roll1.id,
    revision: 1,
    length: 5,
    adjustmentType: 'Add',
    reason: 'Measurement correction',
  })
  assert.equal(adjRes.status, 200)

  inv = (await invokeApp(app, 'GET', '/api/operations/inventory')).data
  assert.equal(inv.rolls.find((r) => r.id === roll1.id).remainingLength, 70)

  // Cut by human-readable rollId with omitted revision succeeds atomically (70 -> 60)
  const cutByCode = await invokeApp(app, 'POST', '/api/operations/rolls/cut', {
    rollId: roll1.rollId,
    length: '10',
  })
  assert.equal(cutByCode.status, 200)
  assert.equal(cutByCode.data.roll.remainingLength, 60)
  assert.equal(cutByCode.data.roll.revision, 3)

  // Reject boolean/empty/invalid cut length inputs
  assert.equal(
    (await invokeApp(app, 'POST', '/api/operations/rolls/cut', { rollId: roll1.id, length: true })).status,
    400,
  )
  assert.equal(
    (await invokeApp(app, 'POST', '/api/operations/rolls/cut', { rollId: roll1.id, length: '' })).status,
    400,
  )

  // Exhaust roll1 completely (60 -> 0) and confirm subsequent cuts are rejected
  const exhaustCut = await invokeApp(app, 'POST', '/api/operations/rolls/cut', {
    rollId: roll1.id,
    revision: 3,
    length: 60,
  })
  assert.equal(exhaustCut.status, 200)
  assert.equal(exhaustCut.data.roll.status, 'Exhausted')
  assert.equal(
    (await invokeApp(app, 'POST', '/api/operations/rolls/cut', { rollId: roll1.id, length: 1 })).status,
    400,
  )

  // Direct roll POST is blocked, private enquiry GET is blocked
  assert.equal((await invokeApp(app, 'POST', '/api/rolls', { remainingLength: 999 })).status, 403)
  assert.equal((await invokeApp(app, 'GET', '/api/enquiries')).status, 403)

  const enqRes = await invokeApp(app, 'POST', '/api/operations/enquiries', {
    name: 'QA User',
    email: 'qa@example.invalid',
    phone: '',
    company: 'Motobond Test',
    subject: 'Sample inquiry',
    message: 'Testing enquiry validation',
    website: '',
  })
  assert.equal(enqRes.status, 200)

  // Public catalogue returns active products; deactivated products drop from catalogue
  assert.equal((await invokeApp(app, 'GET', '/api/catalogue')).data.products.length, 1)
  assert.equal(
    (
      await invokeApp(app, 'POST', '/api/operations/products/deactivate', {
        id: productId,
        isActive: false,
      })
    ).status,
    200,
  )
  assert.equal((await invokeApp(app, 'GET', '/api/catalogue')).data.products.length, 0)
})
