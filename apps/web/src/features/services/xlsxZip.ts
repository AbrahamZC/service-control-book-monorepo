// Contenedor ZIP de XLSX. Solo se leen las partes XML de la plantilla, sin extraer archivos a disco.
import { ensure } from './exchange'

const encode = new TextEncoder()
const decode = new TextDecoder('utf-8', { fatal: true })
const invalid = 'El contenedor de Excel está dañado o no es compatible.'
const limit = 16 * 1024 * 1024
const crcTable = Array.from({ length: 256 }, (_, i) => {
  for (let b = 0; b < 8; b++) i = (i >>> 1) ^ ((i & 1) ? 0xedb88320 : 0)
  return i
})
function checksum(bytes: Uint8Array) {
  let value = -1
  for (const byte of bytes) value = (value >>> 8) ^ crcTable[(value ^ byte) & 255]
  return (value ^ -1) >>> 0
}

function header(size: number, fields: number[][]) {
  const data = new DataView(new ArrayBuffer(size))
  for (const [offset, value, width] of fields) {
    if (width === 4) data.setUint32(offset, value, true)
    else data.setUint16(offset, value, true)
  }
  return data.buffer
}

export async function zip(parts: Record<string, string>) {
  let position = 0
  let total = 0
  const files: BlobPart[] = []
  const index: BlobPart[] = []
  for (const [name, xml] of Object.entries(parts)) {
    const bytes = encode.encode(xml)
    total += bytes.length
    ensure(total <= limit, 'El libro es demasiado extenso. Exporta como .scbgapsi.')
    const compressed = await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()
    const path = encode.encode(name)
    const local = header(30, [[0, 0x04034b50, 4], [4, 20], [8, 8], [12, 33], [14, checksum(bytes), 4],
      [18, compressed.byteLength, 4], [22, bytes.length, 4], [26, path.length]])
    const central = header(46, [[0, 0x02014b50, 4], [4, 20], [42, position, 4]])
    new Uint8Array(central, 6).set(new Uint8Array(local, 4))
    files.push(local, path, compressed)
    index.push(central, path)
    position += 30 + path.length + compressed.byteLength
  }
  const directory = new Blob(index)
  const count = Object.keys(parts).length
  const end = header(22, [[0, 0x06054b50, 4], [8, count], [10, count], [12, directory.size, 4], [16, position, 4]])
  return new Blob([...files, directory, end], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}

export async function unzip(file: Blob) {
  const buffer = await file.arrayBuffer()
  const view = new DataView(buffer)
  const u32 = (i: number) => view.getUint32(i, true)
  const u16 = (i: number) => view.getUint16(i, true)
  const end = buffer.byteLength - 22
  ensure(end >= 0 && u32(end) === 0x06054b50 && u16(end + 10) < 256, invalid)
  let pos = u32(end + 16)
  let remaining = limit
  const parts = new Map<string, string>()
  for (let i = 0; i < u16(end + 10); i++) {
    ensure(u32(pos) === 0x02014b50 && !(u16(pos + 8) & 1), invalid)
    const method = u16(pos + 10)
    const crc = u32(pos + 16)
    const compressed = u32(pos + 20)
    const size = u32(pos + 24)
    const local = u32(pos + 42)
    const path = decode.decode(new Uint8Array(buffer, pos + 46, u16(pos + 28)))
    pos += 46 + u16(pos + 28) + u16(pos + 30) + u16(pos + 32)
    ensure(!/vbaProject|macrosheets/i.test(path), 'No se admiten macros.')
    if (!['[Content_Types].xml', '_rels/.rels', 'xl/_rels/workbook.xml.rels', 'xl/styles.xml',
      'xl/worksheets/sheet1.xml', 'xl/worksheets/_rels/sheet1.xml.rels', 'xl/sharedStrings.xml', 'xl/workbook.xml'].includes(path)) continue
    ensure(!parts.has(path) && u32(local) === 0x04034b50 && (method === 0 || method === 8), invalid)
    const offset = local + 30 + u16(local + 26) + u16(local + 28)
    ensure(size <= remaining && offset + compressed <= buffer.byteLength, invalid)
    remaining -= size
    const bytes = new Uint8Array(size)
    const stream = file.slice(offset, offset + compressed).stream()
    const reader = (method === 8 ? stream.pipeThrough(new DecompressionStream('deflate-raw')) : stream).getReader()
    let length = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (value.length + length > size) {
        await reader.cancel()
        throw new Error(invalid)
      }
      bytes.set(value, length)
      length += value.length
    }
    ensure(length === size && checksum(bytes) === crc, invalid)
    parts.set(path, decode.decode(bytes))
  }
  ensure(parts.has('_rels/.rels') && parts.has('xl/_rels/workbook.xml.rels') &&
    parts.get('[Content_Types].xml')?.includes('spreadsheetml.sheet.main+xml'), invalid)
  return parts
}
