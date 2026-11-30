# Getting started

## Install

### All-in-one (recommended)

```bash
npm i forge-express
```

```ts
import { Forge, Controller, Get } from 'forge-express'
import { ForgeEncrypt } from 'forge-express/auth'
import { ForgeValidate } from 'forge-express/validation'
```

### Pieces (scoped packages)

```bash
npm i @forge-express/core
npm i @forge-express/auth
npm i @forge-express/validation
npm i @forge-express/router
npm i @forge-express/cli
```

```ts
import { Forge } from '@forge-express/core'
import { ForgeEncrypt } from '@forge-express/auth'
```

### Scaffold

```bash
npm init forge-express my-app
cd my-app
npm install
npm run dev
```

```bash
npm create forge-express@latest my-app
npx create-forge-express my-app
npx forge-express init my-app
```

| Package | Command |
|---------|---------|
| Main | `npm i forge-express` |
| Core | `npm i @forge-express/core` |
| Router | `npm i @forge-express/router` |
| Auth | `npm i @forge-express/auth` |
| Validation | `npm i @forge-express/validation` |
| CLI | `npm i @forge-express/cli` |
| Scaffold | `npm init forge-express my-app` |

## First app

```ts
import { Forge, Controller, Get, Post, Body } from 'forge-express'

@Controller()
class AppController {
  @Get()
  home() {
    return { ok: true }
  }

  @Post('/echo')
  echo(@Body() body: unknown) {
    return { body }
  }
}

const app = new Forge()
app.controller(AppController)
await app.listen(3000)
```

### Functional style

```ts
import { Forge } from 'forge-express'

const app = new Forge()
app.get('/', () => ({ message: 'Welcome to Forge!' }))
await app.listen(3000)
```

## Auth example

```ts
import {
  Forge,
  Controller,
  Get,
  Post,
  Body,
  User,
  UseGuards,
  ForgeTokenize,
  createForgeAuthGuard
} from 'forge-express'

const SECRET = process.env.FORGE_AUTH_SECRET ?? 'change-me'

@Controller('/auth')
class AuthController {
  @Post('/login')
  login(@Body() body: { username: string }) {
    const token = ForgeTokenize.sign({ sub: body.username }, SECRET, {
      expiresIn: 3600
    })
    return { accessToken: token }
  }
}

@Controller('/me')
@UseGuards(createForgeAuthGuard(SECRET))
class MeController {
  @Get()
  me(@User() user: { sub?: string }) {
    return { user }
  }
}

const app = new Forge()
app.controller(AuthController, MeController)
await app.listen(3000)
```

## TypeScript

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
