import type { HttpRequest } from '../http/http-request.js'
import type { HttpResponse } from '../http/http-response.js'
import type { MiddlewareContext } from '../middleware/middleware-context.js'

export interface ExecutionContext {
  readonly req: HttpRequest
  readonly res: HttpResponse
  readonly context: MiddlewareContext
  readonly handler: Function
  readonly controller: object
  getClass(): Function
  getHandler(): Function
}

export interface CanActivate {
  canActivate(
    context: ExecutionContext
  ): boolean | Promise<boolean>
}

export type GuardType = CanActivate | (new (...args: never[]) => CanActivate)

export function createExecutionContext(input: {
  req: HttpRequest
  res: HttpResponse
  context: MiddlewareContext
  handler: Function
  controller: object
}): ExecutionContext {
  return {
    req: input.req,
    res: input.res,
    context: input.context,
    handler: input.handler,
    controller: input.controller,
    getClass() {
      return input.controller.constructor
    },
    getHandler() {
      return input.handler
    }
  }
}
