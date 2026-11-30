# Getting started

## Install (monorepo)

From the repo root:

```bash
npm install
npm run build
```

Workspaces:

- `packages/*` — framework packages
- `examples/*` — sample apps

## TypeScript config

Root `tsconfig.json` already enables:

```json
{
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "target": "ES2022",
    "strict": true
  }
}
```

Decorators require `experimentalDecorators: true`.

## Create an app with the CLI

```bash
npx forge init my-app
cd my-app
npm install
npm run dev
```

## Run the hello-world example

```bash
npm run build
npm run dev
```

Useful routes from the example:

| Method | Path | Notes |
|--------|------|--------|
| `GET` | `/` | Welcome payload |
| `POST` | `/auth/register` | `{ username, password }` |
| `POST` | `/auth/login` | returns Bearer token |
| `GET` | `/profile` | requires `Authorization: Bearer <token>` |
| `GET` | `/users/:id` | path param + `ParseIntPipe` |
| `POST` | `/users` | validated body |

## First controller app

```ts
import {
  Forge,
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards
} from '@forge/core'
import { createForgeAuthGuard, ForgeEncrypt, ForgeTokenize } from '@forge/auth'

const SECRET = process.env.FORGE_AUTH_SECRET ?? 'dev-secret'

@Controller('/auth')
class AuthController {
  @Post('/login')
  async login(@Body() body: { username?: string; password?: string }) {
    const token = ForgeTokenize.sign(
      { sub: body?.username },
      SECRET,
      { expiresIn: 3600 }
    )
    return { accessToken: token }
  }
}

@Controller('/me')
@UseGuards(createForgeAuthGuard(SECRET))
class MeController {
  @Get()
  profile() {
    return { ok: true }
  }
}

const app = new Forge()
app.controller(AuthController, MeController)
await app.listen(3000, '0.0.0.0')
```

## Next

- [Core](core.md)
- [Decorators](decorators.md)
- [Auth](auth.md)
