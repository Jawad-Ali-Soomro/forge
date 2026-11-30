import { createHmac, timingSafeEqual } from 'node:crypto'

export interface ForgeTokenSignOptions {
  expiresIn?: number
}

export type ForgeTokenPayload = Record<string, unknown>

export class ForgeTokenError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ForgeTokenError'
  }
}

const HEADER = base64UrlEncode(
  Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' }), 'utf8')
)

function base64UrlEncode(buffer: Buffer): string {
  return buffer
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

function base64UrlDecode(value: string): Buffer {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/')
  const padLength = (4 - (padded.length % 4)) % 4
  return Buffer.from(padded + '='.repeat(padLength), 'base64')
}

function requireSecret(secret: string): void {
  if (typeof secret !== 'string' || secret.length === 0) {
    throw new ForgeTokenError('Token secret is required')
  }
}

function signInput(input: string, secret: string): string {
  return base64UrlEncode(
    createHmac('sha256', secret).update(input).digest()
  )
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  if (left.length !== right.length) return false
  return timingSafeEqual(left, right)
}

export class ForgeTokenize {
  static sign(
    payload: ForgeTokenPayload,
    secret: string,
    options: ForgeTokenSignOptions = {}
  ): string {
    requireSecret(secret)

    const body: ForgeTokenPayload = { ...payload }
    const now = Math.floor(Date.now() / 1000)
    body.iat = now

    if (options.expiresIn !== undefined) {
      if (
        !Number.isSafeInteger(options.expiresIn) ||
        options.expiresIn <= 0
      ) {
        throw new ForgeTokenError(
          'expiresIn must be a positive safe integer (seconds)'
        )
      }
      body.exp = now + options.expiresIn
    }

    const encodedPayload = base64UrlEncode(
      Buffer.from(JSON.stringify(body), 'utf8')
    )
    const unsigned = `${HEADER}.${encodedPayload}`
    const signature = signInput(unsigned, secret)

    return `${unsigned}.${signature}`
  }

  static verify(token: string, secret: string): ForgeTokenPayload {
    requireSecret(secret)

    if (typeof token !== 'string' || token.length === 0) {
      throw new ForgeTokenError('Token is required')
    }

    const parts = token.split('.')
    if (parts.length !== 3) {
      throw new ForgeTokenError('Malformed token')
    }

    const [encodedHeader, encodedPayload, signature] = parts
    const unsigned = `${encodedHeader}.${encodedPayload}`
    const expected = signInput(unsigned, secret)

    if (!safeEqual(signature, expected)) {
      throw new ForgeTokenError('Invalid token signature')
    }

    let header: { alg?: string; typ?: string }
    try {
      header = JSON.parse(base64UrlDecode(encodedHeader).toString('utf8'))
    } catch {
      throw new ForgeTokenError('Malformed token header')
    }

    if (header.alg !== 'HS256') {
      throw new ForgeTokenError('Unsupported token algorithm')
    }

    let payload: ForgeTokenPayload
    try {
      payload = JSON.parse(base64UrlDecode(encodedPayload).toString('utf8'))
    } catch {
      throw new ForgeTokenError('Malformed token payload')
    }

    if (payload.exp !== undefined) {
      if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) {
        throw new ForgeTokenError('Invalid exp claim')
      }
      if (Math.floor(Date.now() / 1000) >= payload.exp) {
        throw new ForgeTokenError('Token expired')
      }
    }

    return payload
  }
}
