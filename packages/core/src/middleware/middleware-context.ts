import type { HttpRequest } from '../http/http-request.js'
import type { HttpResponse } from '../http/http-response.js'

export class MiddlewareContext {
  private readonly state = new Map<string, unknown>()

  constructor(
    public readonly req: HttpRequest,
    public readonly res: HttpResponse
  ) {}

  set<T>(key: string, value: T) {
    this.state.set(key, value)
    return this
  }

  get<T>(key: string): T | undefined {
    return this.state.get(key) as T | undefined
  }

  has(key: string) {
    return this.state.has(key)
  }

  delete(key: string) {
    return this.state.delete(key)
  }
}