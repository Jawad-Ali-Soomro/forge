# Getting started

## Install from npm

### Minimum

```bash
npm install @forge/core
```

`@forge/router` is installed automatically as a dependency of `@forge/core`.

### Full stack

```bash
npm install @forge/core @forge/auth @forge/validation
```

### CLI

```bash
npm install -g @forge/cli
forge init my-app
```

Or without a global install:

```bash
npx @forge/cli init my-app
cd my-app
npm install
npm run dev
```

### Package cheat sheet

```bash
npm install @forge/core
npm install @forge/router
npm install @forge/auth
npm install @forge/validation
npm install @forge/cli
```

| Package | Command |
|---------|---------|
| Core framework | `npm install @forge/core` |
| Router only | `npm install @forge/router` |
| Auth (tokens + hashing) | `npm install @forge/auth` |
| Validation | `npm install @forge/validation` |
| CLI | `npm install -g @forge/cli` |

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
import { Forge, Controller, Get, Post, Body } from '@forge/core'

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
import { Forge } from '@forge/core'

const app = new Forge()

app.get('/', () => ({ ok: true }))
app.get('/users/:id', req => ({ id: req.params.id }))
app.post('/users', req => ({ created: req.body }))

await app.listen(3000)
```

## Auth in 5 minutes

```bash
npm install @forge/core @forge/auth
```

```ts
import { Forge, Controller, Get, Post, Body, User, UseGuards } from '@forge/core'
import { ForgeEncrypt, ForgeTokenize, createForgeAuthGuard } from '@forge/auth'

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
npm install @forge/validation
```

```ts
import { ForgeValidate, ForgeValidationError } from '@forge/validation'
import { BadRequestException } from '@forge/core'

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
