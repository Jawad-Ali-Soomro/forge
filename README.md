# Forge

High-throughput Express-like framework for Node.js with zero runtime npm dependencies for crypto and auth primitives. Built as a TypeScript monorepo with Nest-style decorators, guards, pipes, interceptors, validation, and clustering.

## Packages

| Package | Description |
|---------|-------------|
| [`@forge/core`](docs/core.md) | HTTP app, middleware, decorators, guards, pipes, interceptors, errors |
| [`@forge/router`](docs/router.md) | Trie/radix router |
| [`@forge/auth`](docs/auth.md) | `ForgeTokenize`, `ForgeEncrypt`, auth middleware & guards |
| [`@forge/validation`](docs/validation.md) | Schema validation & validate middleware |
| [`@forge/cli`](docs/cli.md) | `forge` CLI (`init`, `version`, `help`) |

## Requirements

- Node.js 20+
- TypeScript 5+ with `experimentalDecorators` enabled

## Quick start

```bash
npm install
npm run build
npm run dev
```

Hello-world example runs at `http://localhost:3000`.

### Minimal app

```ts
import { Forge, Controller, Get } from '@forge/core'

@Controller()
class AppController {
  @Get()
  home() {
    return { message: 'Welcome to Forge!' }
  }
}

const app = new Forge()
app.controller(AppController)
await app.listen(3000)
```

### Functional style

```ts
import { Forge } from '@forge/core'

const app = new Forge()

app.get('/', () => ({ ok: true }))
app.post('/echo', req => ({ body: req.body }))

await app.listen(3000)
```

## Documentation

- [Getting started](docs/getting-started.md)
- [Core](docs/core.md)
- [Decorators](docs/decorators.md)
- [Guards, pipes & interceptors](docs/guards-pipes-interceptors.md)
- [Middleware](docs/middleware.md)
- [Router](docs/router.md)
- [Auth](docs/auth.md)
- [Validation](docs/validation.md)
- [CLI](docs/cli.md)
- [Errors](docs/errors.md)
- [API reference](docs/api-reference.md)
- [Architecture](docs/architecture.md)

## Design goals

- Express-like DX with optional Nest-style controllers
- High RPS via trie routing, body-parse skipping, timeouts, and `clusterListen`
- First-party tokenization (HMAC) and password hashing (scrypt + salt) without npm crypto libs
- Modular packages you can adopt independently

## License

Private / unpublished workspace (`0.1.0`).
