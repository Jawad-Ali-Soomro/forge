import type { Middleware } from '../middleware/middleware.js'
import type { GuardType } from '../guards/guard.js'
import type { InterceptorType } from '../interceptors/interceptor.js'
import type { PipeType } from '../pipes/pipe.js'
import {
  META,
  defineClassMetadata,
  defineMethodMetadata,
  getClassMetadata,
  getMethodMetadata
} from './metadata.js'

function appendMetadata<T>(
  key: string,
  values: T[],
  target: object,
  propertyKey?: string | symbol
) {
  if (propertyKey === undefined) {
    const existing = getClassMetadata<T[]>(key, target) ?? []
    defineClassMetadata(key, [...existing, ...values], target)
    return
  }

  const existing =
    getMethodMetadata<T[]>(key, target, propertyKey) ?? []
  defineMethodMetadata(key, [...existing, ...values], target, propertyKey)
}

export function UseGuards(...guards: GuardType[]) {
  return (
    target: object | Function,
    propertyKey?: string | symbol,
    _descriptor?: PropertyDescriptor
  ) => {
    const metaTarget =
      typeof target === 'function' ? target : target
    appendMetadata(
      META.GUARDS,
      guards,
      metaTarget,
      typeof target === 'function' ? undefined : propertyKey
    )
  }
}

export function UseMiddleware(...middlewares: Middleware[]) {
  return (
    target: object | Function,
    propertyKey?: string | symbol,
    _descriptor?: PropertyDescriptor
  ) => {
    const metaTarget =
      typeof target === 'function' ? target : target
    appendMetadata(
      META.MIDDLEWARES,
      middlewares,
      metaTarget,
      typeof target === 'function' ? undefined : propertyKey
    )
  }
}

export function UseInterceptors(...interceptors: InterceptorType[]) {
  return (
    target: object | Function,
    propertyKey?: string | symbol,
    _descriptor?: PropertyDescriptor
  ) => {
    const metaTarget =
      typeof target === 'function' ? target : target
    appendMetadata(
      META.INTERCEPTORS,
      interceptors,
      metaTarget,
      typeof target === 'function' ? undefined : propertyKey
    )
  }
}

export function UsePipes(...pipes: PipeType[]) {
  return (
    target: object | Function,
    propertyKey?: string | symbol,
    _descriptor?: PropertyDescriptor
  ) => {
    const metaTarget =
      typeof target === 'function' ? target : target
    appendMetadata(
      META.PIPES,
      pipes,
      metaTarget,
      typeof target === 'function' ? undefined : propertyKey
    )
  }
}
