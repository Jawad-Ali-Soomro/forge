# Forge

High-throughput HTTP framework for Node.js — Express-like DX, Nest-style decorators, and zero npm crypto dependencies for tokens and password hashing.

[![npm](https://img.shields.io/npm/v/@forge/core.svg)](https://www.npmjs.com/package/@forge/core)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-brightgreen)](https://nodejs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Repo:** [github.com/Jawad-Ali-Soomro/forge](https://github.com/Jawad-Ali-Soomro/forge)

## Requirements

- Node.js **20+**
- TypeScript **5+** (for decorators: `experimentalDecorators: true`)

## Install

### Core only

```bash
npm install @forge/core
```

### Recommended stack

```bash
npm install @forge/core @forge/auth @forge/validation
```

### Individual packages

```bash
npm install @forge/router
npm install @forge/auth
npm install @forge/validation
npm install -g @forge/cli
```

| Package | npm | Purpose |
|---------|-----|---------|
| `@forge/core` | `npm i @forge/core` | App, HTTP, middleware, decorators, guards, pipes |
| `@forge/router` | `npm i @forge/router` | Trie router (also pulled in by core) |
| `@forge/auth` | `npm i @forge/auth` | Tokenize + Encrypt + auth guards |
| `@forge/validation` | `npm i @forge/validation` | Schema validation |
| `@forge/cli` | `npm i -g @forge/cli` | Scaffold apps (`forge init`) |

## Quick start

### 1. Scaffold (optional)

```bash
npx @forge/cli init my-app
cd my-app
npm install
npm run dev
```

### 2. Minimal server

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

### 3. Functional routes

```ts
import { Forge } from '@forge/core'

const app = new Forge()

app.get('/health', () => ({ ok: true }))
app.post('/echo', req => ({ body: req.body }))

await app.listen(3000)
```

### 4. Auth + validation

```bash
npm install @forge/core @forge/auth @forge/validation
```

```ts
import {
  Forge,
  Controller,
  Post,
  Get,
  Body,
  User,
  UseGuards,
  BadRequestException
} from '@forge/core'
import {
  ForgeEncrypt,
  ForgeTokenize,
  createForgeAuthGuard
} from '@forge/auth'
import { ForgeValidate, ForgeValidationError } from '@forge/validation'

const SECRET = process.env.FORGE_AUTH_SECRET ?? 'change-me'

@Controller('/auth')
class AuthController {
  @Post('/register')
  async register(@Body() body: unknown) {
    const data = ForgeValidate.object({
      username: ForgeValidate.string({ min: 3 }),
      password: ForgeValidate.string({ min: 6 })
    }).parse(body)

    const passwordHash = await ForgeEncrypt.hash(String(data.password))
    return { username: data.username, passwordHash }
  }

  @Post('/login')
  async login(@Body() body: unknown) {
    const data = ForgeValidate.object({
      username: ForgeValidate.string({ min: 3 }),
      password: ForgeValidate.string({ min: 6 })
    }).parse(body)

    const token = ForgeTokenize.sign(
      { sub: String(data.username) },
      SECRET,
      { expiresIn: 3600 }
    )
    return { accessToken: token, tokenType: 'Bearer' }
  }
}

@Controller('/profile')
@UseGuards(createForgeAuthGuard(SECRET))
class ProfileController {
  @Get()
  me(@User() user: { sub?: string }) {
    return { user }
  }
}

const app = new Forge()
app.controller(AuthController, ProfileController)
await app.listen(3000)
```

Call protected routes with:

```http
Authorization: Bearer <accessToken>
```

## TypeScript setup

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}
```

## Documentation

| Guide | Description |
|-------|-------------|
| [Getting started](docs/getting-started.md) | Install, first app, TS config |
| [Core](docs/core.md) | `Forge` app, HTTP, cluster |
| [Decorators](docs/decorators.md) | Controllers, params, composition |
| [Guards, pipes & interceptors](docs/guards-pipes-interceptors.md) | AuthZ and transforms |
| [Middleware](docs/middleware.md) | Global & route middleware |
| [Auth](docs/auth.md) | Tokenize, Encrypt, guards |
| [Validation](docs/validation.md) | Schemas |
| [Router](docs/router.md) | Trie router |
| [CLI](docs/cli.md) | `forge` commands |
| [Errors](docs/errors.md) | HTTP exceptions |
| [Architecture](docs/architecture.md) | Pipeline & design |
| [Publishing](docs/publishing.md) | Maintainers: publish to npm |
| [API reference](docs/api-reference.md) | Full export surface |

## Features

- Trie routing + body-parse skipping for high RPS
- Nest-style `@Controller`, `@Get`, `@UseGuards`, pipes, interceptors
- `ForgeTokenize` (HS256 + secret) and `ForgeEncrypt` (scrypt + salt)
- `clusterListen` for multi-core
- Modular packages — install only what you need

## Contributing / monorepo

```bash
git clone https://github.com/Jawad-Ali-Soomro/forge.git
cd forge
npm install
npm run build
```

## License

[MIT](LICENSE) © Jawad Ali Soomro
