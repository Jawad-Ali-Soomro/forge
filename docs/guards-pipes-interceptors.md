# Guards, pipes & interceptors

## Guards

Guards decide whether a request may reach a handler.

```ts
import type { CanActivate, ExecutionContext } from '@jawad-dakhan-soomro/forge-core'
import { ForbiddenException } from '@jawad-dakhan-soomro/forge-core'

export class RolesGuard implements CanActivate {
  constructor(private readonly role: string) {}

  canActivate(ctx: ExecutionContext): boolean {
    const user = ctx.context.get<{ role?: string }>('user')
    if (!user || user.role !== this.role) {
      throw new ForbiddenException('Insufficient role')
    }
    return true
  }
}
```

Apply:

```ts
@UseGuards(new RolesGuard('admin'))
```

Or pass a zero-arg class:

```ts
@UseGuards(MyGuard)
```

### ExecutionContext

| Member | Description |
|--------|-------------|
| `req` | `HttpRequest` |
| `res` | `HttpResponse` |
| `context` | `MiddlewareContext` |
| `handler` | Bound route method |
| `controller` | Controller instance |
| `getClass()` | Controller constructor |
| `getHandler()` | Handler function |

If `canActivate` returns `false`, Forge throws `ForbiddenException`.
Throwing `UnauthorizedException` / `ForbiddenException` yourself is preferred for auth failures.

### Built-in auth guard

From `@jawad-dakhan-soomro/forge-auth`:

```ts
import { createForgeAuthGuard } from '@jawad-dakhan-soomro/forge-auth'

@UseGuards(createForgeAuthGuard(process.env.FORGE_AUTH_SECRET!))
```

Reads `Authorization: Bearer <token>`, verifies with `ForgeTokenize`, stores payload on `context` as `user`.

## Pipes

Pipes transform (and can validate) parameter values.

Built-ins:

| Pipe | Behavior |
|------|----------|
| `ParseIntPipe` | Coerce to finite number or throw |
| `ParseBoolPipe` | Coerce `true/false/1/0` or throw |
| `DefaultValuePipe(value)` | Replace `null`/`undefined` |

Custom pipe:

```ts
import type { PipeTransform } from '@jawad-dakhan-soomro/forge-core'

export class TrimPipe implements PipeTransform<unknown, string> {
  transform(value: unknown): string {
    return String(value ?? '').trim()
  }
}
```

Usage:

```ts
@Get()
search(
  @Query('q', TrimPipe, new DefaultValuePipe('')) q: string
) {
  return { q }
}
```

Method/class `@UsePipes(...)` runs before per-parameter pipes.

## Interceptors

Interceptors wrap the handler call:

```ts
import type {
  ForgeInterceptor,
  ExecutionContext,
  CallHandler
} from '@jawad-dakhan-soomro/forge-core'

export class TimingInterceptor implements ForgeInterceptor {
  async intercept(ctx: ExecutionContext, next: CallHandler) {
    const start = Date.now()
    const result = await next()
    ctx.res.header('X-Response-Time', `${Date.now() - start}ms`)
    return result
  }
}
```

```ts
@UseInterceptors(TimingInterceptor)
@Get('/fast')
fast() {
  return { ok: true }
}
```

## Execution order (route)

1. Route `@UseMiddleware`
2. Guards (`@UseGuards`)
3. Interceptors (`@UseInterceptors`) outer → inner
4. Param resolve + `@UsePipes` + param pipes
5. Controller method
