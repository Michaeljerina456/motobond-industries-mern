import express from 'express'
import mongoose from 'mongoose'

function handleError(res, error, req) {
  const message = error instanceof Error ? error.message : 'Unable to save. Please retry.'
  const isDuplicate =
    (error && typeof error === 'object' && error.code === 11000) ||
    /unique|duplicate/i.test(message)
  const safeMessage = isDuplicate
    ? 'A reference, SKU, or stock revision already exists. Refresh before retrying.'
    : message

  if (process.env.NODE_ENV !== 'test' && req) {
    console.warn(`[API 400] ${req.method} ${req.originalUrl}: ${safeMessage}`)
  }

  return res.status(400).json({ error: safeMessage })
}

export function createApiRouter(service) {
  const router = express.Router()

  router.get('/health', (_req, res) => {
    const states = ['disconnected', 'connected', 'connecting', 'disconnecting']
    res.json({
      status: 'ok',
      database: states[mongoose.connection.readyState] || 'unknown',
    })
  })

  router.get('/catalogue', async (_req, res) => {
    try {
      const products = await service.getCatalogue()
      res.setHeader('Cache-Control', 'no-store')
      res.json({ products })
    } catch {
      res.status(503).json({ error: 'Catalogue is temporarily unavailable. Please retry.' })
    }
  })

  router.get('/operations/inventory', async (_req, res) => {
    try {
      const data = await service.getInventory()
      res.setHeader('Cache-Control', 'no-store')
      res.json(data)
    } catch {
      res.status(503).json({ error: 'Inventory is temporarily unavailable. Please retry.' })
    }
  })

  router.get('/products', async (_req, res) => {
    try {
      const { products } = await service.getInventory()
      res.json({ docs: products })
    } catch (error) {
      handleError(res, error)
    }
  })

  router.post('/products', async (req, res) => {
    try {
      res.json(await service.saveProduct(req.body))
    } catch (error) {
      handleError(res, error)
    }
  })

  router.put('/products/:id', async (req, res) => {
    try {
      res.json(await service.saveProduct({ ...req.body, id: req.params.id }))
    } catch (error) {
      handleError(res, error)
    }
  })

  router.get('/vendors', async (_req, res) => {
    try {
      const { vendors } = await service.getInventory()
      res.json({ docs: vendors })
    } catch (error) {
      handleError(res, error)
    }
  })

  router.post('/vendors', async (req, res) => {
    try {
      res.json(await service.saveVendor(req.body))
    } catch (error) {
      handleError(res, error)
    }
  })

  router.get('/rolls', async (_req, res) => {
    try {
      const { rolls } = await service.getInventory()
      res.json({ docs: rolls })
    } catch (error) {
      handleError(res, error)
    }
  })

  // Raw unvalidated writes to rolls are intentionally blocked.
  router.post('/rolls', (_req, res) => {
    res.status(403).json({ error: 'Direct roll writes are forbidden. Use stock workflows.' })
  })

  router.get('/purchases', async (_req, res) => {
    try {
      const { purchases } = await service.getInventory()
      res.json({ docs: purchases })
    } catch (error) {
      handleError(res, error)
    }
  })

  router.get('/stock-transactions', async (_req, res) => {
    try {
      const { transactions } = await service.getInventory()
      res.json({ docs: transactions })
    } catch (error) {
      handleError(res, error)
    }
  })

  // Private enquiries cannot be listed publicly.
  router.get('/enquiries', (_req, res) => {
    res.status(403).json({ error: 'Enquiries are private and cannot be read publicly.' })
  })

  router.post('/operations/enquiries', async (req, res) => {
    try {
      res.json(await service.submitEnquiry(req.body))
    } catch (error) {
      handleError(res, error)
    }
  })

  router.post('/operations/products/save', async (req, res) => {
    try {
      res.json(await service.saveProduct(req.body))
    } catch (error) {
      handleError(res, error)
    }
  })

  router.post('/operations/products/deactivate', async (req, res) => {
    try {
      res.json(await service.deactivateProduct(req.body))
    } catch (error) {
      handleError(res, error)
    }
  })

  router.post('/operations/vendors/save', async (req, res) => {
    try {
      res.json(await service.saveVendor(req.body))
    } catch (error) {
      handleError(res, error)
    }
  })

  router.post('/operations/rolls/receive', async (req, res) => {
    try {
      res.json(await service.receiveStock(req.body))
    } catch (error) {
      handleError(res, error)
    }
  })

  router.post('/operations/rolls/cut', async (req, res) => {
    try {
      res.json(await service.cutRoll(req.body))
    } catch (error) {
      handleError(res, error, req)
    }
  })

  router.post('/operations/rolls/adjust', async (req, res) => {
    try {
      res.json(await service.adjustRoll(req.body))
    } catch (error) {
      handleError(res, error, req)
    }
  })

  router.use((_req, res) => {
    res.status(404).json({ error: 'Unknown API endpoint.' })
  })

  return router
}
