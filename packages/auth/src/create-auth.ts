import type { Middleware } from '@jawad-dakhan-soomro/forge-core'
import { UnauthorizedException } from '@jawad-dakhan-soomro/forge-core'
import {
  ForgeTokenize,
  ForgeTokenError,
  type ForgeTokenPayload
} from './tokenize.js'

export interface ForgeAuthOptions {
  secret: string
  header?: string
  contextKey?: string
}

export function createForgeAuth(options: ForgeAuthOptions): Middleware {
  const secret = options.secret
  if (typeof secret !== 'string' || secret.length === 0) {
    throw new Error('Auth secret is required')
  }

  const headerName = (options.header ?? 'authorization').toLowerCase()
  const contextKey = options.contextKey ?? 'user'

  return async (context, next) => {
    const raw = context.req.headers[headerName]
    const value = Array.isArray(raw) ? raw[0] : raw

    if (!value) {
      throw new UnauthorizedException('Missing authorization header')
    }

    const match = /^Bearer\s+(.+)$/i.exec(value.trim())
    if (!match) {
      throw new UnauthorizedException('Invalid authorization scheme')
    }

    let payload: ForgeTokenPayload
    try {
      payload = ForgeTokenize.verify(match[1], secret)
    } catch (error) {
      const message =
        error instanceof ForgeTokenError ? error.message : 'Invalid token'
      throw new UnauthorizedException(message)
    }

    context.set(contextKey, payload)
    await next()
  }
}
