import type { ExecutionContext } from '../guards/guard.js'

export type CallHandler = () => Promise<unknown>

export interface ForgeInterceptor {
  intercept(
    context: ExecutionContext,
    next: CallHandler
  ): unknown | Promise<unknown>
}

export type InterceptorType =
  | ForgeInterceptor
  | (new (...args: never[]) => ForgeInterceptor)
