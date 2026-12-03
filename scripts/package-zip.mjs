import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

const rootDir = path.resolve(import.meta.dirname, '..')
const outputDir = path.join(rootDir, 'dist')
const outputZip = path.join(outputDir, 'motobond-industries-mern.zip')

const excludedDirs = new Set(['node_modules', '.git', 'dist', '.next'])
const excludedFiles = new Set(['.env', '.DS_Store', 'Thumbs.db'])

function crc32(buf) {
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i += 1) {
    crc ^= buf[i]
    for (let j = 0; j < 8; j += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}

function collectFiles(dir, base = '') {
  const results = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    const rel = base ? `${base}/${entry.name}` : entry.name

    if (entry.isDirectory()) {
      if (excludedDirs.has(entry.name)) continue
      if (rel === 'client/dist') continue
      results.push(...collectFiles(full, rel))
    } else if (entry.isFile()) {
      if (excludedFiles.has(entry.name) || entry.name.endsWith('.log')) continue
      results.push({ full, rel })
    }
  }
  return results
}

function buildZip(entries) {
  const localParts = []
  const centralParts = []
  let offset = 0

  for (const { full, rel } of entries) {
    const raw = fs.readFileSync(full)
    const compressed = zlib.deflateRawSync(raw, { level: 6 })
    const nameBuf = Buffer.from(`motobond-industries-mern/${rel}`, 'utf8')
    const crc = crc32(raw)

    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0x0800, 6)
    local.writeUInt16LE(8, 8)
    local.writeUInt16LE(0, 10)
    local.writeUInt16LE(0, 12)
    local.writeUInt32LE(crc, 14)
    local.writeUInt32LE(compressed.length, 18)
    local.writeUInt32LE(raw.length, 22)
    local.writeUInt16LE(nameBuf.length, 26)
    local.writeUInt16LE(0, 28)

    localParts.push(local, nameBuf, compressed)

    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(20, 4)
    central.writeUInt16LE(20, 6)
    central.writeUInt16LE(0x0800, 8)
    central.writeUInt16LE(8, 10)
    central.writeUInt16LE(0, 12)
    central.writeUInt16LE(0, 14)
    central.writeUInt32LE(crc, 16)
    central.writeUInt32LE(compressed.length, 20)
    central.writeUInt32LE(raw.length, 24)
    central.writeUInt16LE(nameBuf.length, 28)
    central.writeUInt16LE(0, 30)
    central.writeUInt16LE(0, 32)
    central.writeUInt16LE(0, 34)
    central.writeUInt16LE(0, 36)
    central.writeUInt32LE(0, 38)
    central.writeUInt32LE(offset, 42)

    centralParts.push(central, nameBuf)
    offset += local.length + nameBuf.length + compressed.length
  }

  const centralSize = centralParts.reduce((s, b) => s + b.length, 0)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(0, 4)
  end.writeUInt16LE(0, 6)
  end.writeUInt16LE(entries.length, 8)
  end.writeUInt16LE(entries.length, 10)
  end.writeUInt32LE(centralSize, 12)
  end.writeUInt32LE(offset, 16)
  end.writeUInt16LE(0, 20)

  return Buffer.concat([...localParts, ...centralParts, end])
}

fs.mkdirSync(outputDir, { recursive: true })
const files = collectFiles(rootDir).sort((a, b) => a.rel.localeCompare(b.rel))
const zipBuffer = buildZip(files)
fs.writeFileSync(outputZip, zipBuffer)

console.log(`Created ${outputZip} (${files.length} files, ${zipBuffer.length.toLocaleString()} bytes)`)
