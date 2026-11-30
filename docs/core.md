# @jawad-dakhan-soomro/forge-core

Application runtime: HTTP server, middleware, controllers, guards, pipes, interceptors, and errors.

## Install

In this monorepo it is available as a workspace package:

```ts
import { Forge } from '@jawad-dakhan-soomro/forge-core'
```

## Create an application

```ts
const app = new Forge({
  maxBodySize: 1024 * 1024,
  keepAliveTimeout: 65_000,
  headersTimeout: 66_000,
  requestTimeout: 0
})
```

### Options

| Option | Default | Description |
|--------|---------|-------------|
| `maxBodySize` | `1048576` | Max request body bytes |
| `keepAliveTimeout` | `65000` | HTTP keep-alive timeout (ms) |
| `headersTimeout` | `66000` | Headers timeout (ms) |
| `requestTimeout` | `0` | Request timeout (ms); `0` disables |

## Routing styles

### Functional

```ts
app.get('/health', () => ({ ok: true }))
app.post('/items', (req, res) => {
  res.status(201).json({ item: req.body })
})
```

Supported: `get` `post` `put` `patch` `delete` `head` `options`

### Controllers

```ts
app.controller(UsersController, OrdersController)
```

See [Decorators](decorators.md).

## Listening

```ts
await app.listen(3000)
await app.listen(3000, '0.0.0.0')
await app.clusterListen(3000, '0.0.0.0', { workers: 4 })
await app.close()
```

`clusterListen` forks workers with `node:cluster`. Each worker runs the same app entry.

## HttpRequest

| Property / method | Description |
|-------------------|-------------|
| `method` | HTTP method |
| `url` | Raw URL including query |
| `headers` | Incoming headers |
| `params` | Path params |
| `query` | Parsed query (`string \| string[]`) |
| `body` | Parsed body |
| `raw` | Node `IncomingMessage` |
| `setParams` / `setQuery` / `setBody` | Internal setters |

Body parsing supports:

- `application/json` (+ `+json`)
- `application/x-www-form-urlencoded`

## HttpResponse

```ts
res.status(201).header('X-Request-Id', id).json({ ok: true })
res.send('plain text')
res.end()
res.sent
```

If a handler returns a value and the response is not already sent, Forge calls `res.json(value)`.

## Request context

Each request runs inside `AsyncLocalStorage`:

```ts
import { getRequestContext } from '@jawad-dakhan-soomro/forge-core'

const ctx = getRequestContext()
ctx.set('traceId', '...')
```

## Re-exports

`@jawad-dakhan-soomro/forge-core` re-exports `Router`, `HttpMethod`, and `RouteHandler` from `@jawad-dakhan-soomro/forge-router` for convenience.
