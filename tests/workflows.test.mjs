import test from 'node:test'
import assert from 'node:assert/strict'

// Exercise application workflows, not a database seed/migration path.
// Intentionally leaves identifiable demo records as an audit trail.
const origin = process.env.TEST_BASE_URL
test('live product, vendor, receipt, cut, adjustment and concurrent update workflows', { skip: !origin }, async () => {
  const health = await fetch(`${origin}/api/health`)
  assert.equal(health.status, 200)
  const healthData = await health.json()
  assert.equal(healthData.database, 'connected')

  const catalogue = await fetch(`${origin}/api/catalogue`)
  assert.equal(catalogue.status, 200)

  const post = async (path, body) => {
    const response = await fetch(`${origin}/api/operations/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    return { status: response.status, data: await response.json() }
  }
  const snapshot = async () => {
    const r = await fetch(`${origin}/api/operations/inventory`)
    assert.equal(r.status, 200)
    return r.json()
  }
  const key = Date.now().toString(), sku = `QA-${key}`
  const fields = { name: `Validation Tape ${key}`, sku, category: 'Foam tapes', width: 24, thickness: 1, brand: 'Validation only', standardRollLength: 100, purchasePrice: 2, sellingPrice: 3, minimumStockLevel: 2 }
  assert.equal((await post('products/save', fields)).status, 200)
  assert.equal((await post('vendors/save', { vendorName: `Validation Supplier ${key}`, contactPerson: 'Demo contact' })).status, 200)
  let data = await snapshot()
  const product = data.products.find(p => p.sku === sku), vendor = data.vendors.find(v => v.vendorName.endsWith(key))
  assert.ok(product && vendor)
  assert.equal((await post('products/save', { ...fields, id: product.id, name: `Verified Tape ${key}` })).status, 200)
  assert.equal((await post('vendors/save', { id: vendor.id, vendorName: vendor.vendorName, contactPerson: 'Verified demo contact', productsSupplied: [product.id] })).status, 200)
  assert.equal((await post('rolls/receive', { productId: product.id, vendorId: vendor.id, lengths: [100, 100], purchaseDate: new Date().toISOString().slice(0, 10), purchaseReference: `QA-${key}`, notes: 'Automated workflow validation' })).status, 200)
  data = await snapshot()
  const [first, second] = data.rolls.filter(r => r.productId === product.id)
  assert.equal(data.purchases.find(p => p.purchaseReference === `QA-${key}`).totalMetres, 200)
  assert.equal((await post('rolls/cut', { rollId: first.id, revision: 0, length: 35 })).status, 200)
  data = await snapshot()
  assert.equal(data.rolls.find(r => r.id === first.id).remainingLength, 65)
  assert.equal(data.rolls.find(r => r.id === first.id).originalLength, 100)
  assert.equal(data.rolls.find(r => r.id === second.id).remainingLength, 100)
  assert.equal((await post('rolls/cut', { rollId: first.id, revision: 1, length: 66 })).status, 400)
  assert.equal((await post('rolls/cut', { rollId: first.id, revision: 0, length: 5 })).status, 400)
  const concurrent = await Promise.all([10, 20].map(length => post('rolls/cut', { rollId: second.id, revision: 0, length })))
  assert.deepEqual(concurrent.map(r => r.status).sort(), [200, 400])
  data = await snapshot()
  assert.ok([80, 90].includes(data.rolls.find(r => r.id === second.id).remainingLength))
  assert.equal(data.rolls.find(r => r.id === first.id).remainingLength, 65)
  assert.equal((await post('rolls/adjust', { rollId: first.id, revision: 1, length: 5, adjustmentType: 'Add', reason: 'Validation correction', notes: 'Automated test' })).status, 200)
  data = await snapshot()
  assert.equal(data.rolls.find(r => r.id === first.id).remainingLength, 70)
  assert.equal(data.transactions.filter(t => t.rollId === first.id).length, 3)
  assert.equal(data.vendors.find(v => v.id === vendor.id).contactPerson, 'Verified demo contact')
  assert.equal((await post('products/deactivate', { id: product.id, isActive: false })).status, 200)
  data = await snapshot()
  assert.equal(data.products.find(p => p.id === product.id).isActive, false)
  const directWrite = await fetch(`${origin}/api/rolls`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ remainingLength: 99999 }) })
  assert.ok([401, 403].includes(directWrite.status))
  const enquiry = await post('enquiries', { name: 'Workflow test', email: 'validation@example.invalid', phone: '', company: 'Demo only', subject: `Validation ${key}`, message: 'Automated privacy and submission test.', website: '' })
  assert.equal(enquiry.status, 200)
  const enquiryRead = await fetch(`${origin}/api/enquiries`)
  assert.ok([401, 403].includes(enquiryRead.status))
})
