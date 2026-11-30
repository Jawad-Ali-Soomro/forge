import type { MiddlewareContext } from './middleware-context.js'

export type NextFunction = () => Promise<void>

export type Middleware = (
  context: MiddlewareContext,
  next: NextFunction
) => void | Promise<void>