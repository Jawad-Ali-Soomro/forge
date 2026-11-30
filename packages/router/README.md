# @jawad-dakhan-soomro/forge-router

High-performance trie router for [Forge](https://github.com/Jawad-Ali-Soomro/forge).

```bash
npm install @jawad-dakhan-soomro/forge-router
```

```ts
import { Router } from '@jawad-dakhan-soomro/forge-router'

const router = new Router()
router.get('/users/:id', (req, res) => {})
const match = router.match('GET', '/users/1')
```

Docs: [Router](https://github.com/Jawad-Ali-Soomro/forge/blob/main/docs/router.md)
