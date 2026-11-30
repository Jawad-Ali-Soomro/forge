import { AsyncLocalStorage } from 'node:async_hooks'
import type { MiddlewareContext } from '../middleware/middleware-context.js'

export const requestContext = new AsyncLocalStorage<MiddlewareContext>()

export function getRequestContext(): MiddlewareContext {
  const context = requestContext.getStore()
  if (!context) {
    throw new Error('No active Forge request context')
  }
  return context
}
