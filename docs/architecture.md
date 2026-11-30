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
  examples/
    hello-world/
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
@forge/cli -------------+
```

- `@forge/core` depends on `@forge/router`
- `@forge/auth` and `@forge/validation` depend on `@forge/core`
- `@forge/cli` depends on `@forge/core`

## Request pipeline

```text
Client
  -> node:http Server
  -> AsyncLocalStorage request context
  -> parse path/query (no URL alloc)
  -> trie router match
  -> optional body parse (skipped for GET/HEAD/OPTIONS)
  -> global middleware compose
  -> route handler
       -> route middlewares
       -> guards
       -> interceptors
       -> pipes + param resolve
       -> controller method / functional handler
  -> auto JSON response if handler returns a value
  -> HttpException mapping on errors
```

## Performance choices

- Method-scoped trie router (static segments preferred over params)
- Skip body parsing for `GET` / `HEAD` / `OPTIONS` and `Content-Length: 0`
- Manual query parsing instead of `new URL(...)` per request
- Tunable `keepAliveTimeout`, `headersTimeout`, `requestTimeout`
- `clusterListen` via `node:cluster` for multi-core

## Security primitives

Implemented with Node builtins only (`node:crypto`):

- **Tokenize** — HS256 HMAC tokens with required secret
- **Encrypt** — scrypt password hashes with per-hash random salt

No npm packages such as `jsonwebtoken` or `bcrypt` are required.
