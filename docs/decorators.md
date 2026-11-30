# Decorators

Nest-style decorators live in `@jawad-dakhan-soomro/forge-core`. Metadata is stored with a custom WeakMap store (no `reflect-metadata` package required at runtime for Forge’s own keys).

## Controller & routes

```ts
import { Controller, Get, Post, Put, Patch, Delete } from '@jawad-dakhan-soomro/forge-core'

@Controller('/users')
export class UsersController {
  @Get()
  list() {
    return []
  }

  @Get('/:id')
  one() {}

  @Post()
  create() {}

  @Put('/:id')
  replace() {}

  @Patch('/:id')
  update() {}

  @Delete('/:id')
  remove() {}
}
```

Also available: `@Head()`, `@Options()`.

### Path joining

- `@Controller('/users')` + `@Get('/:id')` → `GET /users/:id`
- `@Controller()` + `@Get()` → `GET /`
- Paths are normalized; missing leading `/` is added

Register with:

```ts
app.controller(UsersController)
```

## Parameter decorators

| Decorator | Injects |
|-----------|---------|
| `@Req()` | `HttpRequest` |
| `@Res()` | `HttpResponse` |
| `@Ctx()` | `MiddlewareContext` |
| `@Body()` / `@Body('field')` | Full body or one field |
| `@Query()` / `@Query('q')` | Query object or one key |
| `@Param()` / `@Param('id')` | Params object or one key |
| `@Headers()` / `@Headers('authorization')` | Headers |
| `@User()` / `@User('sub')` | Value from `context.get('user')` |

Pipes can be attached to param decorators:

```ts
@Get('/:id')
byId(@Param('id', ParseIntPipe) id: number) {
  return { id }
}
```

If no param decorators are present on a method, Forge passes `(req, res)` like the functional API.

## Composition decorators

| Decorator | Scope | Purpose |
|-----------|--------|---------|
| `@UseGuards(...guards)` | class / method | Authorization checks |
| `@UseMiddleware(...mw)` | class / method | Route-scoped middleware |
| `@UseInterceptors(...i)` | class / method | Wrap handler execution |
| `@UsePipes(...pipes)` | class / method | Transform all resolved args |

Example:

```ts
@Controller('/admin')
@UseGuards(createForgeAuthGuard(SECRET))
@UseMiddleware(auditMiddleware)
export class AdminController {
  @Get('/stats')
  @UseInterceptors(TimingInterceptor)
  stats(@User() user: { sub: string }) {
    return { user }
  }
}
```

## Handler return values

- Return an object/array/stringifiable value → JSON response
- Call `res.json` / `res.send` / `res.end` yourself → Forge will not double-send
- Throw `HttpException` subclasses → mapped status + `{ statusCode, message }`
