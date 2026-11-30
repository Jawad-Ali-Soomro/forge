import type { IncomingMessage } from 'node:http'

export type QueryValue = string | string[]

export class HttpRequest {
  public readonly method: string
  public readonly url: string
  public readonly headers: IncomingMessage['headers']
  public readonly params: Record<string, string> = {}
  public readonly query: Record<string, QueryValue> = {}
  public body: unknown

  constructor(public readonly raw: IncomingMessage) {
    this.method = raw.method ?? 'GET'
    this.url = raw.url ?? '/'
    this.headers = raw.headers
  }

  setParams(params: Record<string, string>) {
    Object.assign(this.params, params)
  }

  setQuery(query: Record<string, QueryValue>) {
    Object.assign(this.query, query)
  }

  setBody(body: unknown) {
    this.body = body
  }
}