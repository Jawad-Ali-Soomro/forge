import type { Middleware } from '../middleware/middleware.js'
import type { GuardType } from '../guards/guard.js'
import type { InterceptorType } from '../interceptors/interceptor.js'
import type { PipeType } from '../pipes/pipe.js'
import {
  META,
  getClassMetadata,
  getMethodMetadata
} from './metadata.js'
import { joinPaths, type RouteDefinition } from './http.js'

export type ControllerClass = new (...args: never[]) => object

export interface DiscoveredRoute {
  method: RouteDefinition['method']
  path: string
  propertyKey: string | symbol
  controller: object
  handler: Function
  guards: GuardType[]
  middlewares: Middleware[]
  interceptors: InterceptorType[]
  pipes: PipeType[]
}

export function exploreController(
  ControllerCtor: ControllerClass
): DiscoveredRoute[] {
  const instance = new ControllerCtor()
  const prefix =
    getClassMetadata<string>(META.CONTROLLER, ControllerCtor) ?? ''
  const routes =
    getClassMetadata<RouteDefinition[]>(META.ROUTES, ControllerCtor) ?? []

  const classGuards =
    getClassMetadata<GuardType[]>(META.GUARDS, ControllerCtor) ?? []
  const classMiddlewares =
    getClassMetadata<Middleware[]>(META.MIDDLEWARES, ControllerCtor) ?? []
  const classInterceptors =
    getClassMetadata<InterceptorType[]>(META.INTERCEPTORS, ControllerCtor) ??
    []
  const classPipes =
    getClassMetadata<PipeType[]>(META.PIPES, ControllerCtor) ?? []

  return routes.map(route => {
    const proto = ControllerCtor.prototype
    const methodGuards =
      getMethodMetadata<GuardType[]>(
        META.GUARDS,
        proto,
        route.propertyKey
      ) ?? []
    const methodMiddlewares =
      getMethodMetadata<Middleware[]>(
        META.MIDDLEWARES,
        proto,
        route.propertyKey
      ) ?? []
    const methodInterceptors =
      getMethodMetadata<InterceptorType[]>(
        META.INTERCEPTORS,
        proto,
        route.propertyKey
      ) ?? []
    const methodPipes =
      getMethodMetadata<PipeType[]>(
        META.PIPES,
        proto,
        route.propertyKey
      ) ?? []

    const handler = (instance as Record<string | symbol, Function>)[
      route.propertyKey
    ]

    if (typeof handler !== 'function') {
      throw new Error(
        `Handler ${String(route.propertyKey)} is missing on ${ControllerCtor.name}`
      )
    }

    return {
      method: route.method,
      path: joinPaths(prefix, route.path),
      propertyKey: route.propertyKey,
      controller: instance,
      handler: handler.bind(instance),
      guards: [...classGuards, ...methodGuards],
      middlewares: [...classMiddlewares, ...methodMiddlewares],
      interceptors: [...classInterceptors, ...methodInterceptors],
      pipes: [...classPipes, ...methodPipes]
    }
  })
}
