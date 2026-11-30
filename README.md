# Forge

High-throughput Express-like framework for Node.js with zero runtime npm dependencies for crypto and auth primitives. TypeScript monorepo with Nest-style decorators, guards, pipes, interceptors, validation, and clustering.

**Repository:** [github.com/Jawad-Ali-Soomro/forge](https://github.com/Jawad-Ali-Soomro/forge)

## Install (npm)

```bash
npm install @forge/core
```

Optional packages:

```bash
npm install @forge/auth @forge/validation @forge/router
npm install -g @forge/cli
```

Requires **Node.js 20+**.

## Packages

| Package | Description |
|---------|-------------|
| [`@forge/core`](packages/core) | HTTP app, middleware, decorators, guards, pipes, interceptors, errors |
| [`@forge/router`](packages/router) | Trie router |
| [`@forge/auth`](packages/auth) | Tokenize, encrypt (scrypt), auth middleware & guards |
| [`@forge/validation`](packages/validation) | Schema validation |
| [`@forge/cli`](packages/cli) | `forge` CLI |

## Quick start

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

Scaffold with the CLI:

```bash
npx @forge/cli init my-app
cd my-app
npm install
npm run dev
```

## Develop this monorepo

```bash
npm install
npm run build
npm run dev
```

## Documentation

- [Getting started](docs/getting-started.md)
- [Publishing to npm](docs/publishing.md)
- [Architecture](docs/architecture.md)
- [Core](docs/core.md)
- [Decorators](docs/decorators.md)
- [Guards, pipes & interceptors](docs/guards-pipes-interceptors.md)
- [Auth](docs/auth.md)
- [Validation](docs/validation.md)
- [API reference](docs/api-reference.md)
- [Full docs index](docs/README.md)

## License

[MIT](LICENSE) © Jawad Ali Soomro
