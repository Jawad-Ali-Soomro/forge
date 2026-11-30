import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

interface ScryptParams {
  N: number
  r: number
  p: number
  maxmem: number
}

function scryptAsync(
  password: string,
  salt: Buffer,
  keyLength: number,
  options: ScryptParams
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyLength, options, (error, derived) => {
      if (error) reject(error)
      else resolve(derived as Buffer)
    })
  })
}

export interface ForgeEncryptOptions {
  N?: number
  r?: number
  p?: number
  keyLength?: number
  saltLength?: number
}

const DEFAULTS = {
  N: 16384,
  r: 8,
  p: 1,
  keyLength: 64,
  saltLength: 16
} as const

function encodeBase64(buffer: Buffer): string {
  return buffer.toString('base64url')
}

function decodeBase64(value: string): Buffer {
  return Buffer.from(value, 'base64url')
}

function assertOptions(options: Required<ForgeEncryptOptions>): void {
  const { N, r, p, keyLength, saltLength } = options

  if (!Number.isSafeInteger(N) || N < 2 || (N & (N - 1)) !== 0) {
    throw new Error('N must be a power of 2 greater than or equal to 2')
  }
  if (!Number.isSafeInteger(r) || r <= 0) {
    throw new Error('r must be a positive safe integer')
  }
  if (!Number.isSafeInteger(p) || p <= 0) {
    throw new Error('p must be a positive safe integer')
  }
  if (!Number.isSafeInteger(keyLength) || keyLength <= 0) {
    throw new Error('keyLength must be a positive safe integer')
  }
  if (!Number.isSafeInteger(saltLength) || saltLength <= 0) {
    throw new Error('saltLength must be a positive safe integer')
  }
}

function parseStored(stored: string): {
  N: number
  r: number
  p: number
  salt: Buffer
  hash: Buffer
} {
  const parts = stored.split('$')
  if (parts.length !== 5 || parts[1] !== 'scrypt') {
    throw new Error('Invalid encrypt format')
  }

  const params = parts[2]
  const salt = decodeBase64(parts[3])
  const hash = decodeBase64(parts[4])

  const match = /^N=(\d+),r=(\d+),p=(\d+)$/.exec(params)
  if (!match) {
    throw new Error('Invalid encrypt parameters')
  }

  return {
    N: Number(match[1]),
    r: Number(match[2]),
    p: Number(match[3]),
    salt,
    hash
  }
}

export class ForgeEncrypt {
  static async hash(
    password: string,
    options: ForgeEncryptOptions = {}
  ): Promise<string> {
    if (typeof password !== 'string' || password.length === 0) {
      throw new Error('Password is required')
    }

    const resolved: Required<ForgeEncryptOptions> = {
      N: options.N ?? DEFAULTS.N,
      r: options.r ?? DEFAULTS.r,
      p: options.p ?? DEFAULTS.p,
      keyLength: options.keyLength ?? DEFAULTS.keyLength,
      saltLength: options.saltLength ?? DEFAULTS.saltLength
    }

    assertOptions(resolved)

    const salt = randomBytes(resolved.saltLength)
    const derived = await scryptAsync(password, salt, resolved.keyLength, {
      N: resolved.N,
      r: resolved.r,
      p: resolved.p,
      maxmem: 64 * 1024 * 1024
    })

    return `$scrypt$N=${resolved.N},r=${resolved.r},p=${resolved.p}$${encodeBase64(salt)}$${encodeBase64(derived)}`
  }

  static async compare(password: string, stored: string): Promise<boolean> {
    if (typeof password !== 'string' || password.length === 0) {
      return false
    }
    if (typeof stored !== 'string' || stored.length === 0) {
      return false
    }

    let parsed: ReturnType<typeof parseStored>
    try {
      parsed = parseStored(stored)
    } catch {
      return false
    }

    const derived = await scryptAsync(
      password,
      parsed.salt,
      parsed.hash.length,
      {
        N: parsed.N,
        r: parsed.r,
        p: parsed.p,
        maxmem: 64 * 1024 * 1024
      }
    )

    if (derived.length !== parsed.hash.length) {
      return false
    }

    return timingSafeEqual(derived, parsed.hash)
  }

  static verify(password: string, stored: string): Promise<boolean> {
    return ForgeEncrypt.compare(password, stored)
  }
}
