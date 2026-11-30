# Architecture

## Monorepo layout

```text
forge/
  packages/
    core/          @forge/core
    router/        @forge/router
    auth/          @forge/auth
    validation/    @forge/validation
    cli/           @forge/cli
  docs/
```

## Dependency graph

```text
@forge/router          (standalone)
        ^
@forge/core  ----------+
        ^              |
@forge/auth            |
@forge/validation      |
@forge/cli
```

- `@forge/core` depends on `@forge/router`
- `@forge/auth` and `@forge/validation` depend on `@forge/core`
- Install what you need from npm; core alone is enough for a basic API

## Request pipeline

```text
Client
  -> node:http Server
  -> AsyncLocalStorage request context
  -> parse path/query
  -> trie router match
  -> optional body parse (skipped for GET/HEAD/OPTIONS)
  -> global middleware
  -> route handler
       -> route middlewares
       -> guards
       -> interceptors
       -> pipes + param resolve
       -> controller method / functional handler
  -> auto JSON response if handler returns a value
  -> HttpException mapping on errors
```

## Performance

- Method-scoped trie router
- Skip body parsing for safe methods and empty bodies
- Manual query parsing
- Tunable keep-alive / header / request timeouts
- `clusterListen` via `node:cluster`

## Security primitives

Node builtins only (`node:crypto`):

- **ForgeTokenize** — HS256 HMAC, required secret
- **ForgeEncrypt** — scrypt + random salt per hash
