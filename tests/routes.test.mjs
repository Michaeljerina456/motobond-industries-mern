import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'

const origin = process.env.TEST_BASE_URL
const routes = [
  '/',
  '/products',
  '/industries',
  '/capabilities',
  '/about',
  '/contact',
  '/employee',
  '/employee/inventory',
  '/employee/receive-stock',
  '/employee/tape-cutting',
  '/employee/stock-history',
  '/workspace/admin',
  '/workspace/admin/inventory',
  '/workspace/admin/products',
  '/workspace/admin/products/add',
  '/workspace/admin/vendors',
  '/workspace/admin/vendors/add',
  '/workspace/admin/purchases',
  '/workspace/admin/adjustments',
  '/workspace/admin/low-stock',
  '/workspace/admin/analytics',
  '/workspace/admin/receive-stock',
  '/workspace/admin/tape-cutting',
]

function jpegDimensions(buf) {
  let i = 2
  while (i < buf.length) {
    if (buf[i] !== 0xff) break
    const marker = buf[i + 1]
    if (marker === 0xc0 || marker === 0xc2) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) }
    }
    const len = buf.readUInt16BE(i + 2)
    i += 2 + len
  }
  return { width: 0, height: 0 }
}

test('all shipped local PNG and JPEG photographs have valid nonzero dimensions', async () => {
  const pngs = [
    'banners/hero-banner.png',
    'products/adhesive-materials.png',
    'industries/automotive-manufacturing.png',
    'capabilities/precision-cutting.png',
  ]
  for (const rel of pngs) {
    const data = await fs.readFile(`client/public/images/${rel}`)
    assert.equal(data.subarray(1, 4).toString(), 'PNG', rel)
    assert.ok(data.readUInt32BE(16) >= 1000 && data.readUInt32BE(20) >= 600, rel)
  }

  const jpgs = [
    'about/warehouse-logistics.jpg',
    'products/foam-tape.jpg',
    'products/masking-protection.jpg',
  ]
  for (const rel of jpgs) {
    const data = await fs.readFile(`client/public/images/${rel}`)
    assert.equal(data[0], 0xff, rel)
    assert.equal(data[1], 0xd8, rel)
    const { width, height } = jpegDimensions(data)
    assert.ok(width >= 500 && height >= 400, `${rel} dimensions ${width}x${height}`)
  }
})

test('logo SVG, favicon SVG, and local fonts exist and are non-empty', async () => {
  for (const file of [
    'client/public/images/logo.svg',
    'client/public/favicon.svg',
    'client/public/fonts/Inter-Regular.ttf',
    'client/public/fonts/Inter-Semibold.ttf',
    'client/public/fonts/Manrope-Semibold.ttf',
  ]) {
    const stat = await fs.stat(file)
    assert.ok(stat.size > 100, file)
  }
})

test('no Figma or Payload runtime dependencies remain in client or server source', async () => {
  async function scan(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true })
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name === 'dist') continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        await scan(full)
      } else if (/\.(js|jsx|json|html|css)$/.test(entry.name)) {
        const text = await fs.readFile(full, 'utf8')
        assert.ok(!text.includes('@payloadcms/figma'), `Found @payloadcms/figma in ${full}`)
        assert.ok(!text.includes('buildFigmaConfig'), `Found buildFigmaConfig in ${full}`)
        assert.ok(!text.includes('FIGMA_EID'), `Found FIGMA_EID in ${full}`)
        assert.ok(!text.includes('FIGMA_CONTENT_API'), `Found FIGMA_CONTENT_API in ${full}`)
      }
    }
  }
  await scan('client')
  await scan('server')
})

test('live frontend routes return rendered HTML when TEST_BASE_URL is set', { skip: !origin }, async () => {
  for (const route of routes) {
    const r = await fetch(`${origin}${route}`)
    assert.equal(r.status, 200, route)
    const html = await r.text()
    assert.ok(html.includes('Motobond') || html.includes('MOTOBOND'), route)
  }
})
