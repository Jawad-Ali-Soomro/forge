# @jawad-dakhan-soomro/forge-auth

Zero-npm-dep auth primitives built on `node:crypto`.

## ForgeTokenize

HMAC-SHA256 tokens with a required secret.

```ts
import { ForgeTokenize } from '@jawad-dakhan-soomro/forge-auth'

const token = ForgeTokenize.sign(
  { sub: 'user-1', role: 'admin' },
  SECRET,
  { expiresIn: 3600 }
)

const payload = ForgeTokenize.verify(token, SECRET)
```

### Behavior

- Header fixed to `{ alg: 'HS256', typ: 'JWT' }`
- Always sets `iat`
- Sets `exp` when `expiresIn` (seconds) is provided
- Timing-safe signature compare
- Throws `ForgeTokenError` on missing secret, bad signature, malformed token, expiry

## ForgeEncrypt

Salted scrypt password hashing (bcrypt-like API).

```ts
import { ForgeEncrypt } from '@jawad-dakhan-soomro/forge-auth'

const hash = await ForgeEncrypt.hash('password123')
const ok = await ForgeEncrypt.compare('password123', hash)
```

Encoded format:

```text
$scrypt$N=16384,r=8,p=1$<salt_b64url>$<hash_b64url>
```

### Options

| Option | Default | Description |
|--------|---------|-------------|
| `N` | `16384` | Cost (power of 2) |
| `r` | `8` | Block size |
| `p` | `1` | Parallelization |
| `keyLength` | `64` | Derived key bytes |
| `saltLength` | `16` | Random salt bytes |

`verify` is an alias of `compare`.

## createForgeAuth (middleware)

```ts
import { createForgeAuth } from '@jawad-dakhan-soomro/forge-auth'

app.use(createForgeAuth({
  secret: SECRET,
  header: 'authorization',
  contextKey: 'user'
}))
```

Expects `Authorization: Bearer <token>`.
On success stores payload in middleware context.
On failure throws `UnauthorizedException`.

## ForgeAuthGuard / createForgeAuthGuard

```ts
import { UseGuards, Controller, Get, User } from '@jawad-dakhan-soomro/forge-core'
import { createForgeAuthGuard } from '@jawad-dakhan-soomro/forge-auth'

@Controller('/profile')
@UseGuards(createForgeAuthGuard(SECRET))
export class ProfileController {
  @Get()
  me(@User() user: { sub?: string }) {
    return { user }
  }
}
```

Same Bearer verification as middleware, integrated with the decorator guard pipeline.

## Typical login flow

1. `ForgeEncrypt.hash(password)` on register
2. `ForgeEncrypt.compare(password, stored)` on login
3. `ForgeTokenize.sign(claims, secret, { expiresIn })`
4. Client sends `Authorization: Bearer ...`
5. Guard/middleware verifies and exposes `@User()`
