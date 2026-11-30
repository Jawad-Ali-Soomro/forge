# @jawad-dakhan-soomro/forge-auth

Auth for [Forge](https://github.com/Jawad-Ali-Soomro/forge) — HMAC tokenize, scrypt password hashing, middleware, and guards. Built on `node:crypto` only.

```bash
npm install @jawad-dakhan-soomro/forge-auth @jawad-dakhan-soomro/forge-core
```

```ts
import { ForgeEncrypt, ForgeTokenize, createForgeAuthGuard } from '@jawad-dakhan-soomro/forge-auth'
import { UseGuards, Controller, Get, User } from '@jawad-dakhan-soomro/forge-core'

const hash = await ForgeEncrypt.hash('secret')
const token = ForgeTokenize.sign({ sub: '1' }, process.env.SECRET!, { expiresIn: 3600 })

@Controller('/me')
@UseGuards(createForgeAuthGuard(process.env.SECRET!))
class MeController {
  @Get()
  profile(@User() user: { sub: string }) {
    return { user }
  }
}
```

Docs: [Auth](https://github.com/Jawad-Ali-Soomro/forge/blob/main/docs/auth.md)
