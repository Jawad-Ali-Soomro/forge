# Getting started

## Install from npm

### Minimum

```bash
npm install @jawad-dakhan-soomro/forge-core
```

`@jawad-dakhan-soomro/forge-router` is installed automatically as a dependency of `@jawad-dakhan-soomro/forge-core`.

### Full stack

```bash
npm install @jawad-dakhan-soomro/forge-core @jawad-dakhan-soomro/forge-auth @jawad-dakhan-soomro/forge-validation
```

### CLI

```bash
npm install -g @jawad-dakhan-soomro/forge-cli
forge init my-app
```

Or without a global install:

```bash
npx @jawad-dakhan-soomro/forge-cli init my-app
cd my-app
npm install
npm run dev
```

### Package cheat sheet

```bash
npm install @jawad-dakhan-soomro/forge-core
npm install @jawad-dakhan-soomro/forge-router
npm install @jawad-dakhan-soomro/forge-auth
npm install @jawad-dakhan-soomro/forge-validation
npm install @jawad-dakhan-soomro/forge-cli
```

| Package | Command |
|---------|---------|
| Core framework | `npm install @jawad-dakhan-soomro/forge-core` |
| Router only | `npm install @jawad-dakhan-soomro/forge-router` |
| Auth (tokens + hashing) | `npm install @jawad-dakhan-soomro/forge-auth` |
| Validation | `npm install @jawad-dakhan-soomro/forge-validation` |
| CLI | `npm install -g @jawad-dakhan-soomro/forge-cli` |

Requires **Node.js 20+**.

## TypeScript config

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  }
}
```

Decorators need `experimentalDecorators: true`.

## First app (controllers)

`src/main.ts`:

```ts
import { Forge, Controller, Get, Post, Body } from '@jawad-dakhan-soomro/forge-core'

@Controller()
class AppController {
  @Get()
  home() {
    return { message: 'Welcome to Forge!' }
  }

  @Post('/echo')
  echo(@Body() body: unknown) {
    return { body }
  }
}

const app = new Forge({ maxBodySize: 1024 * 1024 })
app.controller(AppController)
await app.listen(3000)
console.log('http://localhost:3000')
```

Run with:

```bash
npx tsx src/main.ts
```

## Functional style

```ts
import { Forge } from '@jawad-dakhan-soomro/forge-core'

const app = new Forge()

app.get('/', () => ({ ok: true }))
app.get('/users/:id', req => ({ id: req.params.id }))
app.post('/users', req => ({ created: req.body }))

await app.listen(3000)
```

## Auth in 5 minutes

```bash
npm install @jawad-dakhan-soomro/forge-core @jawad-dakhan-soomro/forge-auth
```

```ts
import { Forge, Controller, Get, Post, Body, User, UseGuards } from '@jawad-dakhan-soomro/forge-core'
import { ForgeEncrypt, ForgeTokenize, createForgeAuthGuard } from '@jawad-dakhan-soomro/forge-auth'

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
    return { accessToken: token, tokenType: 'Bearer' }
  }
}

@Controller('/me')
@UseGuards(createForgeAuthGuard(SECRET))
class MeController {
  @Get()
  profile(@User() user: { sub?: string }) {
    return { user }
  }
}

const app = new Forge()
app.controller(AuthController, MeController)
await app.listen(3000)
```

Password hashing:

```ts
const hash = await ForgeEncrypt.hash('password123')
const ok = await ForgeEncrypt.compare('password123', hash)
```

## Validation

```bash
npm install @jawad-dakhan-soomro/forge-validation
```

```ts
import { ForgeValidate, ForgeValidationError } from '@jawad-dakhan-soomro/forge-validation'
import { BadRequestException } from '@jawad-dakhan-soomro/forge-core'

try {
  const data = ForgeValidate.object({
    email: ForgeValidate.string({ email: true }),
    age: ForgeValidate.optional(ForgeValidate.number({ min: 0 }))
  }).parse(req.body)
} catch (error) {
  if (error instanceof ForgeValidationError) {
    throw new BadRequestException(error.message)
  }
  throw error
}
```

## Next

- [Core](core.md) — options, listen, cluster
- [Decorators](decorators.md) — controllers & params
- [Auth](auth.md) — tokenize & encrypt
- [API reference](api-reference.md)
