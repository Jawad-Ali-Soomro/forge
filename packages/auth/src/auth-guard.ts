import {
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext
} from '@jawad-dakhan-soomro/forge-core'
import { ForgeTokenize, ForgeTokenError } from './tokenize.js'

export class ForgeAuthGuard implements CanActivate {
  constructor(
    private readonly secret: string,
    private readonly options: {
      header?: string
      contextKey?: string
    } = {}
  ) {
    if (typeof secret !== 'string' || secret.length === 0) {
      throw new Error('Auth secret is required')
    }
  }

  canActivate(context: ExecutionContext): boolean {
    const headerName = (this.options.header ?? 'authorization').toLowerCase()
    const contextKey = this.options.contextKey ?? 'user'
    const raw = context.req.headers[headerName]
    const value = Array.isArray(raw) ? raw[0] : raw

    if (!value) {
      throw new UnauthorizedException('Missing authorization header')
    }

    const match = /^Bearer\s+(.+)$/i.exec(value.trim())
    if (!match) {
      throw new UnauthorizedException('Invalid authorization scheme')
    }

    try {
      const payload = ForgeTokenize.verify(match[1], this.secret)
      context.context.set(contextKey, payload)
      return true
    } catch (error) {
      const message =
        error instanceof ForgeTokenError ? error.message : 'Invalid token'
      throw new UnauthorizedException(message)
    }
  }
}

export function createForgeAuthGuard(
  secret: string,
  options?: { header?: string; contextKey?: string }
) {
  return new ForgeAuthGuard(secret, options)
}
