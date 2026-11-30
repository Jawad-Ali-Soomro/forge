# API reference

## @jawad-dakhan-soomro/forge-core

### Application

```ts
class Forge {
  constructor(options?: ForgeOptions)
  use(middleware: Middleware): this
  controller(...controllers: ControllerClass[]): this
  get/post/put/patch/delete/head/options(path, handler): this
  listen(port: number, host?: string): Promise<this>
  clusterListen(port: number, host?: string, options?: ClusterListenOptions): Promise<this>
  close(): Promise<void>
}
```

```ts
interface ForgeOptions {
  maxBodySize?: number
  keepAliveTimeout?: number
  headersTimeout?: number
  requestTimeout?: number
}

type ForgeRouteHandler = (
  req: HttpRequest,
  res: HttpResponse
) => unknown | Promise<unknown>
```

### HTTP

- `HttpRequest`
- `HttpResponse`
- `QueryValue = string | string[]`

### Middleware

```ts
type NextFunction = () => Promise<void>
type Middleware = (
  context: MiddlewareContext,
  next: NextFunction
) => void | Promise<void>

class MiddlewareContext {
  readonly req: HttpRequest
  readonly res: HttpResponse
  set<T>(key: string, value: T): this
  get<T>(key: string): T | undefined
  has(key: string): boolean
  delete(key: string): boolean
}
```

### Decorators

- `@Controller(prefix | { path })`
- `@Get @Post @Put @Patch @Delete @Head @Options`
- `@Req @Res @Ctx @Body @Query @Param @Headers @User`
- `@UseGuards @UseMiddleware @UseInterceptors @UsePipes`

### Guards / interceptors / pipes

```ts
interface CanActivate {
  canActivate(context: ExecutionContext): boolean | Promise<boolean>
}

interface ForgeInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): unknown | Promise<unknown>
}

interface PipeTransform<T = unknown, R = unknown> {
  transform(value: T): R | Promise<R>
}

class ParseIntPipe implements PipeTransform
class ParseBoolPipe implements PipeTransform
class DefaultValuePipe<T> implements PipeTransform
```

### Runtime

```ts
runClustered(start, options?: { workers?: number }): Promise<void>
requestContext: AsyncLocalStorage<MiddlewareContext>
getRequestContext(): MiddlewareContext
```

### Errors

`HttpException` `BadRequestException` `UnauthorizedException` `ForbiddenException` `PayloadTooLargeException` `UnsupportedMediaTypeException`

### Re-exports

`Router` `HttpMethod` `RouteHandler` from `@jawad-dakhan-soomro/forge-router`

---

## @jawad-dakhan-soomro/forge-router

```ts
class Router {
  register(method: HttpMethod, path: string, handler: RouteHandler): void
  get/post/put/patch/delete/head/options(path, handler): void
  match(method: string, pathname: string): { handler; params } | null
}
```

---

## @jawad-dakhan-soomro/forge-auth

```ts
class ForgeTokenize {
  static sign(payload, secret, options?: { expiresIn?: number }): string
  static verify(token, secret): ForgeTokenPayload
}

class ForgeTokenError extends Error

class ForgeEncrypt {
  static hash(password, options?: ForgeEncryptOptions): Promise<string>
  static compare(password, stored): Promise<boolean>
  static verify(password, stored): Promise<boolean>
}

createForgeAuth(options: {
  secret: string
  header?: string
  contextKey?: string
}): Middleware

class ForgeAuthGuard implements CanActivate
createForgeAuthGuard(secret, options?): ForgeAuthGuard
```

---

## @jawad-dakhan-soomro/forge-validation

```ts
class ForgeValidate {
  static string(options?): ForgeFieldSchema
  static number(options?): ForgeFieldSchema
  static boolean(options?): ForgeFieldSchema
  static optional(field): ForgeFieldSchema
  static object(schema): {
    parse(data): Record<string, unknown>
    safeParse(data): { success: true, data } | { success: false, error }
  }
}

class ForgeValidationError extends Error {
  issues: ForgeValidationIssue[]
}

createForgeValidate(schema, options?: { target?: 'body' | 'query' | 'params' }): Middleware
```

---

## @jawad-dakhan-soomro/forge-cli

```ts
runCli(args: string[]): Promise<void>
```

Bin: `forge` → `version` | `init [dir]` | `help`
