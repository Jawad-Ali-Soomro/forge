import type { HttpMethod } from '@jawad-dakhan-soomro/forge-router'
import {
  META,
  defineClassMetadata,
  getClassMetadata
} from './metadata.js'

export interface ControllerOptions {
  path?: string
}

export interface RouteDefinition {
  method: HttpMethod
  path: string
  propertyKey: string | symbol
}

function normalizePath(path = ''): string {
  if (!path || path === '/') return ''
  return path.startsWith('/') ? path : `/${path}`
}

function joinPaths(prefix: string, path: string): string {
  const left = normalizePath(prefix)
  const right = normalizePath(path)
  if (!left) return right || '/'
  if (!right) return left
  return `${left}${right}`.replace(/\/{2,}/g, '/')
}

function createRouteDecorator(method: HttpMethod) {
  return (path = '') => {
    return (
      target: object,
      propertyKey: string | symbol,
      _descriptor: PropertyDescriptor
    ) => {
      const ctor = target.constructor
      const routes =
        getClassMetadata<RouteDefinition[]>(META.ROUTES, ctor) ?? []

      routes.push({
        method,
        path: normalizePath(path),
        propertyKey
      })

      defineClassMetadata(META.ROUTES, routes, ctor)
    }
  }
}

export function Controller(prefixOrOptions: string | ControllerOptions = '') {
  const path =
    typeof prefixOrOptions === 'string'
      ? prefixOrOptions
      : prefixOrOptions.path ?? ''

  return (target: Function) => {
    defineClassMetadata(META.CONTROLLER, normalizePath(path), target)
  }
}

export const Get = createRouteDecorator('GET')
export const Post = createRouteDecorator('POST')
export const Put = createRouteDecorator('PUT')
export const Patch = createRouteDecorator('PATCH')
export const Delete = createRouteDecorator('DELETE')
export const Head = createRouteDecorator('HEAD')
export const Options = createRouteDecorator('OPTIONS')

export { joinPaths, normalizePath }
