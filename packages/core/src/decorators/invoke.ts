import { ForbiddenException } from '../errors/http-exception.js'
import { compose } from '../middleware/middleware-composer.js'
import {
  createExecutionContext,
  type CanActivate,
  type GuardType
} from '../guards/guard.js'
import type {
  ForgeInterceptor,
  InterceptorType
} from '../interceptors/interceptor.js'
import type { PipeType } from '../pipes/pipe.js'
import type { DiscoveredRoute } from './explorer.js'
import { resolveHandlerArgs } from './resolve.js'
import { getRequestContext } from '../runtime/request-context.js'
import type { HttpRequest } from '../http/http-request.js'
import type { HttpResponse } from '../http/http-response.js'

function instantiateGuard(guard: GuardType): CanActivate {
  if (typeof guard === 'function') {
    return new (guard as new () => CanActivate)()
  }
  return guard
}

function instantiateInterceptor(
  interceptor: InterceptorType
): ForgeInterceptor {
  if (typeof interceptor === 'function') {
    return new (interceptor as new () => ForgeInterceptor)()
  }
  return interceptor
}

async function runGuards(
  guards: GuardType[],
  context: ReturnType<typeof createExecutionContext>
) {
  for (const guard of guards) {
    const allowed = await instantiateGuard(guard).canActivate(context)
    if (!allowed) {
      throw new ForbiddenException('Forbidden resource')
    }
  }
}

function runInterceptors(
  interceptors: InterceptorType[],
  context: ReturnType<typeof createExecutionContext>,
  terminal: () => Promise<unknown>
): Promise<unknown> {
  const invoke = (index: number): Promise<unknown> => {
    const interceptor = interceptors[index]
    if (!interceptor) {
      return terminal()
    }

    return Promise.resolve(
      instantiateInterceptor(interceptor).intercept(context, () =>
        invoke(index + 1)
      )
    )
  }

  return invoke(0)
}

export function createRouteInvoker(route: DiscoveredRoute) {
  return async (req: HttpRequest, res: HttpResponse) => {
    const context = getRequestContext()

    const execution = createExecutionContext({
      req,
      res,
      context,
      handler: route.handler,
      controller: route.controller
    })

    let result: unknown

    await compose(route.middlewares, context, async () => {
      await runGuards(route.guards, execution)

      result = await runInterceptors(route.interceptors, execution, async () => {
        const args = await resolveHandlerArgs(
          Object.getPrototypeOf(route.controller),
          route.propertyKey,
          req,
          res,
          context,
          route.pipes as PipeType[]
        )

        return route.handler(...args)
      })
    })

    return result
  }
}
