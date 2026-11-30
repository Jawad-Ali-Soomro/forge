# Middleware

Forge middleware is Koa-style: `(context, next) => ...`.

## Global middleware

```ts
import type { Middleware } from '@jawad-dakhan-soomro/forge-core'

const logger: Middleware = async (context, next) => {
  const start = Date.now()
  await next()
  console.log(context.req.method, context.req.url, Date.now() - start)
}

app.use(logger)
```

Global middleware runs for every request, before the matched route handler.

## Route / controller middleware

```ts
@UseMiddleware(authTouchMiddleware)
@Controller('/secure')
class SecureController {}
```

Also valid on methods with `@UseMiddleware(...)`.

## MiddlewareContext

```ts
context.req
context.res
context.set('key', value)
context.get<T>('key')
context.has('key')
context.delete('key')
```

Use this bag for request-scoped data (user, request id, etc.).

## Composition rules

- `next()` must not be called more than once (throws)
- Throwing inside middleware is caught by the app error handler
- Prefer `HttpException` subclasses for client errors

## Auth as middleware

`@jawad-dakhan-soomro/forge-auth` also exposes middleware form:

```ts
import { createForgeAuth } from '@jawad-dakhan-soomro/forge-auth'

app.use(async (context, next) => {
  if (!context.req.url.startsWith('/api')) {
    await next()
    return
  }
  await createForgeAuth({ secret: SECRET })(context, next)
})
```

Prefer `@UseGuards(createForgeAuthGuard(secret))` for controller routes.
