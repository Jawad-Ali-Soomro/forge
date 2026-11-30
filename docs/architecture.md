# Architecture

## Monorepo layout

```text
forge/
  packages/
    forge/                 forge-express (umbrella + subpaths)
    create-forge-express/  create-forge-express
    core/                  @forge-express/core
    router/                @forge-express/router
    auth/                  @forge-express/auth
    validation/            @forge-express/validation
    cli/                   @forge-express/cli
  docs/
```

## Dependency graph

```text
@forge-express/router
        ^
@forge-express/core
        ^
@forge-express/auth
@forge-express/validation
@forge-express/cli
        ^
forge-express
create-forge-express -> @forge-express/cli
```

- Prefer `npm i forge-express`
- Subpaths: `forge-express/core`, `forge-express/auth`, `forge-express/router`, `forge-express/validation`, `forge-express/cli`
- Pieces: `npm i @forge-express/core` (and siblings)

## Request pipeline

```text
Client
  -> node:http Server
  -> AsyncLocalStorage request context
  -> parse path/query
  -> trie router match
  -> optional body parse (skipped for GET/HEAD/OPTIONS)
  -> global middleware
  -> route middleware
  -> guards
  -> pipes
  -> handler
  -> interceptors
  -> response
```
