# Architecture

## Monorepo layout

```text
forge/
  packages/
    core/          @jawad-dakhan-soomro/forge-core
    router/        @jawad-dakhan-soomro/forge-router
    auth/          @jawad-dakhan-soomro/forge-auth
    validation/    @jawad-dakhan-soomro/forge-validation
    cli/           @jawad-dakhan-soomro/forge-cli
  docs/
```

## Dependency graph

```text
@jawad-dakhan-soomro/forge-router          (standalone)
        ^
@jawad-dakhan-soomro/forge-core  ----------+
        ^              |
@jawad-dakhan-soomro/forge-auth            |
@jawad-dakhan-soomro/forge-validation      |
@jawad-dakhan-soomro/forge-cli
```

- `@jawad-dakhan-soomro/forge-core` depends on `@jawad-dakhan-soomro/forge-router`
- `@jawad-dakhan-soomro/forge-auth` and `@jawad-dakhan-soomro/forge-validation` depend on `@jawad-dakhan-soomro/forge-core`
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
