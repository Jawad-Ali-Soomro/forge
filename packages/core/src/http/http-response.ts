import type { ServerResponse } from 'node:http'

export class HttpResponse {
  constructor(private readonly raw: ServerResponse) {}

  status(code: number) {
    this.raw.statusCode = code
    return this
  }

  header(name: string, value: string) {
    this.raw.setHeader(name, value)
    return this
  }

  json(data: unknown) {
    const payload = JSON.stringify(data)

    if (payload === undefined) {
      throw new TypeError('Response cannot be serialized as JSON')
    }

    if (!this.raw.headersSent) {
      this.raw.setHeader(
        'Content-Type',
        'application/json; charset=utf-8'
      )
    }

    this.raw.end(payload)
  }

  send(data: string) {
    if (!this.raw.headersSent) {
      this.raw.setHeader('Content-Type', 'text/plain; charset=utf-8')
    }

    this.raw.end(data)
  }

  end() {
    this.raw.end()
  }

  get sent() {
    return this.raw.writableEnded
  }
}