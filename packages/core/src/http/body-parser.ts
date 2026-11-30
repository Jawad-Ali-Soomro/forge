import type { IncomingMessage } from 'node:http'
import {
  BadRequestException,
  PayloadTooLargeException,
  UnsupportedMediaTypeException
} from '../errors/http-exception.js'

export async function parseRequestBody(
  request: IncomingMessage,
  maxBodySize: number
): Promise<unknown> {
  const contentLength = request.headers['content-length']

  if (contentLength !== undefined) {
    const length = Number(contentLength)

    if (!Number.isSafeInteger(length) || length < 0) {
      throw new BadRequestException('Invalid Content-Length')
    }

    if (length > maxBodySize) {
      throw new PayloadTooLargeException()
    }
  }

  const chunks: Buffer[] = []
  let totalSize = 0
  let tooLarge = false

  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk)
      ? chunk
      : Buffer.from(chunk)

    totalSize += buffer.length

    if (totalSize > maxBodySize) {
      tooLarge = true
      continue
    }

    chunks.push(buffer)
  }

  if (tooLarge) {
    throw new PayloadTooLargeException()
  }

  if (totalSize === 0) {
    return undefined
  }

  const contentType = request.headers['content-type']
    ?.split(';')[0]
    .trim()
    .toLowerCase()

  const body = Buffer.concat(chunks).toString('utf8')

  if (
    contentType === 'application/json' ||
    contentType?.endsWith('+json')
  ) {
    try {
      return JSON.parse(body)
    } catch {
      throw new BadRequestException('Invalid JSON payload')
    }
  }

  if (contentType === 'application/x-www-form-urlencoded') {
    const params = new URLSearchParams(body)
    const result: Record<string, string | string[]> = {}

    for (const [key, value] of params.entries()) {
      const existing = result[key]

      if (existing === undefined) {
        result[key] = value
      } else if (Array.isArray(existing)) {
        existing.push(value)
      } else {
        result[key] = [existing, value]
      }
    }

    return result
  }

  throw new UnsupportedMediaTypeException()
}