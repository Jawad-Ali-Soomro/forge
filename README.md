# Forge

High-throughput HTTP framework for Node.js — Express-like DX, Nest-style decorators, and zero npm crypto dependencies for tokens and password hashing.

[![npm](https://img.shields.io/npm/v/forge-express.svg)](https://www.npmjs.com/package/forge-express)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-brightgreen)](https://nodejs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Repo:** [github.com/Jawad-Ali-Soomro/forge](https://github.com/Jawad-Ali-Soomro/forge)  
**npm org:** [forge-express](https://www.npmjs.com/org/forge-express)

## Requirements

- Node.js **20+**
- TypeScript **5+** (for decorators: `experimentalDecorators: true`)

## Install

```bash
npm i forge-express
```

```ts
import { Forge, Controller, Get, ForgeEncrypt } from 'forge-express'
import { Forge } from 'forge-express/core'
import { ForgeEncrypt } from 'forge-express/auth'
import { ForgeValidate } from 'forge-express/validation'
import { Router } from 'forge-express/router'
```

### Install pieces separately

npm scoped packages use `@`:

```bash
npm i @forge-express/core
npm i @forge-express/router
npm i @forge-express/auth
npm i @forge-express/validation
npm i @forge-express/cli
```

| Install | Import |
|---------|--------|
| `npm i forge-express` | `forge-express`, `forge-express/core`, `forge-express/auth`, … |
| `npm i @forge-express/core` | `@forge-express/core` |
| `npm i @forge-express/router` | `@forge-express/router` |
| `npm i @forge-express/auth` | `@forge-express/auth` |
| `npm i @forge-express/validation` | `@forge-express/validation` |
| `npm i @forge-express/cli` | `@forge-express/cli` |

### Scaffold

```bash
npm init forge-express my-app
cd my-app
npm install
npm run dev
```

Same as:

```bash
npm create forge-express@latest my-app
npx create-forge-express my-app
npx forge-express init my-app
```

## Quick start

```ts
import { Forge, Controller, Get } from 'forge-express'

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

### Functional routes

```ts
import { Forge } from 'forge-express'

const app = new Forge()

app.get('/health', () => ({ ok: true }))
app.post('/echo', req => ({ body: req.body }))

await app.listen(3000)
```

### Auth + validation

```ts
import {
  Forge,
  Controller,
  Post,
  Get,
  Body,
  User,
  UseGuards,
  ForgeEncrypt,
  ForgeTokenize,
  createForgeAuthGuard,
  ForgeValidate
} from 'forge-express'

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
| [CLI](docs/cli.md) | Scaffold commands |
| [Errors](docs/errors.md) | HTTP exceptions |
| [Architecture](docs/architecture.md) | Pipeline & design |
| [Publishing](docs/publishing.md) | Maintainers: publish to npm |
| [API reference](docs/api-reference.md) | Full export surface |

## Features

- Trie routing + body-parse skipping for high RPS
- Nest-style `@Controller`, `@Get`, `@UseGuards`, pipes, interceptors
- `ForgeTokenize` (HS256 + secret) and `ForgeEncrypt` (scrypt + salt)
- `clusterListen` for multi-core
- Modular packages — install all-in-one or pieces

## Contributing / monorepo

```bash
git clone https://github.com/Jawad-Ali-Soomro/forge.git
cd forge
npm install
npm run build
```

## License

[MIT](LICENSE) © Jawad Ali Soomro
