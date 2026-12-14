import type { IncomingMessage } from 'node:http'

export class RequestError extends Error {
  constructor(readonly code: number, readonly status: string, readonly field?: string) {
    super(status)
  }
}

export async function readJson(req: IncomingMessage, limit: number): Promise<unknown> {
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new RequestError(415, 'unsupported_media_type')
  }
  const tooLarge = new RequestError(413, 'payload_too_large')
  if (Number(req.headers['content-length']) > limit) throw tooLarge
  const chunks: Buffer[] = []
  let bytes = 0
  for await (const chunk of req) {
    bytes += chunk.length
    if (bytes > limit) throw tooLarge
    chunks.push(chunk)
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')) }
  catch { throw new RequestError(400, 'invalid_request') }
}
