# @jawad-dakhan-soomro/forge-core

HTTP framework core for [Forge](https://github.com/Jawad-Ali-Soomro/forge) — app, middleware, Nest-style decorators, guards, pipes, and interceptors.

```bash
npm install @jawad-dakhan-soomro/forge-core
```

```ts
import { Forge, Controller, Get } from '@jawad-dakhan-soomro/forge-core'

@Controller()
class AppController {
  @Get()
  home() {
    return { ok: true }
  }
}

const app = new Forge()
app.controller(AppController)
await app.listen(3000)
```

Requires Node.js 20+.

Docs: [Core](https://github.com/Jawad-Ali-Soomro/forge/blob/main/docs/core.md) · [Decorators](https://github.com/Jawad-Ali-Soomro/forge/blob/main/docs/decorators.md)
