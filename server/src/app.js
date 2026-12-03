import fs from 'node:fs'
import path from 'node:path'
import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import { createInventoryService } from './services/inventoryService.js'
import { createApiRouter } from './routes/api.js'

export function createApp({ service = createInventoryService(), clientOrigin, enableLogging = true } = {}) {
  const app = express()

  const allowedOrigins = (clientOrigin || process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  const isLocalDevOrigin = (origin) =>
    process.env.NODE_ENV !== 'production' &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin) || isLocalDevOrigin(origin)) {
          callback(null, true)
          return
        }
        callback(new Error('Origin not allowed by CORS policy.'))
      },
    }),
  )

  if (enableLogging && process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'))
  }

  app.use(express.json({ limit: '25kb' }))

  app.use((err, _req, res, next) => {
    if (err instanceof SyntaxError && 'body' in err) {
      return res.status(400).json({ error: 'Invalid JSON request body.' })
    }
    return next(err)
  })

  app.use('/api', createApiRouter(service))

  if (process.env.SERVE_CLIENT === 'true') {
    const clientDist = path.resolve(import.meta.dirname, '../../client/dist')
    if (fs.existsSync(clientDist)) {
      app.use(express.static(clientDist))
      app.get('*', (_req, res) => {
        res.sendFile(path.join(clientDist, 'index.html'))
      })
    }
  }

  app.use((err, _req, res, _next) => {
    const status = err && typeof err === 'object' && err.status ? err.status : 500
    const message =
      err instanceof Error && status < 500
        ? err.message
        : err instanceof Error && err.message === 'Origin not allowed by CORS policy.'
          ? err.message
          : 'Internal server error.'
    res.status(err?.message === 'Origin not allowed by CORS policy.' ? 403 : status).json({
      error: message,
    })
  })

  return app
}
