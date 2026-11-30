# Errors

All HTTP-facing errors extend `HttpException` from `@jawad-dakhan-soomro/forge-core`.

## Built-in exceptions

| Class | Status |
|-------|--------|
| `BadRequestException` | 400 |
| `UnauthorizedException` | 401 |
| `ForbiddenException` | 403 |
| `PayloadTooLargeException` | 413 |
| `UnsupportedMediaTypeException` | 415 |
| `HttpException` | custom |

```ts
throw new BadRequestException('username is required')
throw new HttpException(409, 'Conflict')
```

## Response shape

```json
{
  "statusCode": 400,
  "message": "username is required"
}
```

Unknown errors become:

```json
{
  "statusCode": 500,
  "message": "Internal server error"
}
```

## Related non-HTTP errors

| Error | Package | When |
|-------|---------|------|
| `ForgeTokenError` | `@jawad-dakhan-soomro/forge-auth` | Token sign/verify failures (usually wrapped by auth guard/middleware into 401) |
| `ForgeValidationError` | `@jawad-dakhan-soomro/forge-validation` | Schema parse failures (convert to `BadRequestException` in handlers, or use `createForgeValidate`) |

## Body parser errors

Automatically thrown while reading bodies:

- invalid `Content-Length` → 400
- body too large → 413
- invalid JSON → 400
- unsupported content type → 415
