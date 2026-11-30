import type { Middleware } from '../middleware/middleware.js'
import { createServer, type Server } from 'node:http'
import { once } from 'node:events'
import { HttpRequest, type QueryValue } from '../http/http-request.js'
import { HttpResponse } from '../http/http-response.js'
import { parseRequestBody } from '../http/body-parser.js'
import { Router } from '@jawad-dakhan-soomro/forge-router'
import { MiddlewareContext } from '../middleware/middleware-context.js'
import { compose } from '../middleware/middleware-composer.js'
import {
  HttpException,
  BadRequestException
} from '../errors/http-exception.js'
import {
  runClustered,
  type ClusterListenOptions
} from '../runtime/cluster.js'
import { requestContext } from '../runtime/request-context.js'
import {
  exploreController,
  type ControllerClass
} from '../decorators/explorer.js'
import { createRouteInvoker } from '../decorators/invoke.js'

export type ForgeRouteHandler = (
  req: HttpRequest,
  res: HttpResponse
) => unknown | Promise<unknown>

export interface ForgeOptions {
  maxBodySize?: number
  keepAliveTimeout?: number
  headersTimeout?: number
  requestTimeout?: number
}

const METHODS_WITHOUT_BODY = new Set(['GET', 'HEAD', 'OPTIONS'])

export class Forge {
  private readonly router = new Router()
  private server?: Server
  private readonly maxBodySize: number
  private readonly keepAliveTimeout: number
  private readonly headersTimeout: number
  private readonly requestTimeout: number

  private readonly middlewares: Middleware[] = []

  use(middleware: Middleware) {
    this.middlewares.push(middleware)
    return this
  }

  constructor(options: ForgeOptions = {}) {
    this.maxBodySize = options.maxBodySize ?? 1024 * 1024
    this.keepAliveTimeout = options.keepAliveTimeout ?? 65_000
    this.headersTimeout = options.headersTimeout ?? 66_000
    this.requestTimeout = options.requestTimeout ?? 0

    if (
      !Number.isSafeInteger(this.maxBodySize) ||
      this.maxBodySize <= 0
    ) {
      throw new Error('maxBodySize must be a positive safe integer')
    }
  }

  controller(...controllers: ControllerClass[]) {
    for (const ControllerCtor of controllers) {
      const routes = exploreController(ControllerCtor)
      for (const route of routes) {
        this.router.register(
          route.method,
          route.path,
          createRouteInvoker(route)
        )
      }
    }
    return this
  }

  get(path: string, handler: ForgeRouteHandler) {
    this.router.get(path, handler)
    return this
  }

  post(path: string, handler: ForgeRouteHandler) {
    this.router.post(path, handler)
    return this
  }

  put(path: string, handler: ForgeRouteHandler) {
    this.router.put(path, handler)
    return this
  }

  patch(path: string, handler: ForgeRouteHandler) {
    this.router.patch(path, handler)
    return this
  }

  delete(path: string, handler: ForgeRouteHandler) {
    this.router.delete(path, handler)
    return this
  }

  head(path: string, handler: ForgeRouteHandler) {
    this.router.head(path, handler)
    return this
  }

  options(path: string, handler: ForgeRouteHandler) {
    this.router.options(path, handler)
    return this
  }

  private parsePathAndQuery(url: string): {
    pathname: string
    query: Record<string, QueryValue>
  } {
    const queryStart = url.indexOf('?')
    const pathname = queryStart === -1 ? url : url.slice(0, queryStart)

    if (queryStart === -1 || queryStart === url.length - 1) {
      return { pathname, query: {} }
    }

    const query: Record<string, QueryValue> = {}
    const search = url.slice(queryStart + 1)
    let i = 0

    while (i < search.length) {
      let amp = search.indexOf('&', i)
      if (amp === -1) amp = search.length

      const pair = search.slice(i, amp)
      if (pair.length > 0) {
        const eq = pair.indexOf('=')
        let key: string
        let value: string

        try {
          if (eq === -1) {
            key = decodeURIComponent(pair)
            value = ''
          } else {
            key = decodeURIComponent(pair.slice(0, eq))
            value = decodeURIComponent(pair.slice(eq + 1))
          }
        } catch {
          throw new URIError('Invalid URL encoding')
        }

        const existing = query[key]
        if (existing === undefined) {
          query[key] = value
        } else if (Array.isArray(existing)) {
          existing.push(value)
        } else {
          query[key] = [existing, value]
        }
      }

      i = amp + 1
    }

    return { pathname, query }
  }

  private handleError(error: unknown, res: HttpResponse) {
    if (res.sent) return

    if (error instanceof HttpException) {
      res.status(error.statusCode).json({
        statusCode: error.statusCode,
        message: error.message
      })
      return
    }

    res.status(500).json({
      statusCode: 500,
      message: 'Internal server error'
    })
  }

  private createServer(): Server {
    const server = createServer(async (rawRequest, rawResponse) => {
      const req = new HttpRequest(rawRequest)
      const res = new HttpResponse(rawResponse)
      const context = new MiddlewareContext(req, res)

      await requestContext.run(context, async () => {
        try {
          const { pathname, query } = this.parsePathAndQuery(req.url)
          req.setQuery(query)

          const route = this.router.match(req.method, pathname)

          if (route) {
            req.setParams(route.params)
          }

          if (!METHODS_WITHOUT_BODY.has(req.method)) {
            const contentLength = rawRequest.headers['content-length']
            if (contentLength !== '0') {
              req.setBody(
                await parseRequestBody(rawRequest, this.maxBodySize)
              )
            }
          }

          await compose(
            this.middlewares,
            context,
            async () => {
              if (!route) {
                res.status(404).json({
                  statusCode: 404,
                  message: 'Route not found'
                })
                return
              }

              const result = await route.handler(req, res)

              if (!res.sent) {
                if (result !== undefined) {
                  res.json(result)
                } else {
                  res.end()
                }
              }
            }
          )
        } catch (error) {
          this.handleError(
            error instanceof URIError
              ? new BadRequestException('Invalid URL encoding')
              : error,
            res
          )
        }
      })
    })

    server.keepAliveTimeout = this.keepAliveTimeout
    server.headersTimeout = this.headersTimeout
    if (this.requestTimeout > 0) {
      server.requestTimeout = this.requestTimeout
    }

    return server
  }

  async listen(port: number, host = '127.0.0.1') {
    if (this.server?.listening) {
      throw new Error('Forge application is already running')
    }

    const server = this.createServer()
    this.server = server
    server.listen(port, host)

    await once(server, 'listening')

    return this
  }

  async clusterListen(
    port: number,
    host = '127.0.0.1',
    options: ClusterListenOptions = {}
  ) {
    await runClustered(async () => {
      await this.listen(port, host)
    }, options)
    return this
  }

  async close() {
    const server = this.server

    if (!server?.listening) return

    await new Promise<void>((resolve, reject) => {
      server.close(error => {
        if (error) reject(error)
        else resolve()
      })
    })

    this.server = undefined
  }
}
