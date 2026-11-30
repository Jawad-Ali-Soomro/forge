# @forge-express/router

Standalone trie router used by `@forge-express/core`.

## Usage

```ts
import { Router } from '@forge-express/router'

const router = new Router()

router.get('/users', handler)
router.get('/users/:id', handler)
router.post('/users', handler)

const match = router.match('GET', '/users/42')
```

`match` returns:

```ts
{
  handler: RouteHandler
  params: Record<string, string>
} | null
```

## Methods

`register` `get` `post` `put` `patch` `delete` `head` `options` `match`

## Path rules

- Paths must start with `/`
- `:param` captures a single segment
- Static segments win over params at the same position
- Duplicate exact routes throw
- Conflicting param names at the same trie node throw
- Param values are `decodeURIComponent`'d

## Types

```ts
type HttpMethod =
  | 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS'

type RouteHandler = (req: any, res: any) => unknown | Promise<unknown>
```

## From core

```ts
import { Router } from '@forge-express/core'
```
