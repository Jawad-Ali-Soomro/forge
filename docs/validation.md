# @jawad-dakhan-soomro/forge-validation

Lightweight schema validation without external schema libraries.

## ForgeValidate

```ts
import { ForgeValidate, ForgeValidationError } from '@jawad-dakhan-soomro/forge-validation'
import { BadRequestException } from '@jawad-dakhan-soomro/forge-core'

const schema = {
  username: ForgeValidate.string({ min: 3, max: 32 }),
  age: ForgeValidate.optional(ForgeValidate.number({ min: 0 })),
  email: ForgeValidate.string({ email: true })
}

try {
  const data = ForgeValidate.object(schema).parse(req.body)
} catch (error) {
  if (error instanceof ForgeValidationError) {
    throw new BadRequestException(error.message)
  }
  throw error
}
```

### Helpers

| Helper | Description |
|--------|-------------|
| `ForgeValidate.string(opts?)` | string field |
| `ForgeValidate.number(opts?)` | number field |
| `ForgeValidate.boolean(opts?)` | boolean field |
| `ForgeValidate.optional(field)` | marks `required: false` |
| `ForgeValidate.object(schema)` | returns `{ parse, safeParse }` |

### Field options

| Option | Applies to | Description |
|--------|------------|-------------|
| `required` | all | default `true` for helpers |
| `min` / `max` | string length, number value, array length | bounds |
| `email` | string | simple email check |
| `pattern` | string | `RegExp` |
| `properties` | object | nested object schema |
| `items` | array | item schema |

### safeParse

```ts
const result = ForgeValidate.object(schema).safeParse(input)
if (!result.success) {
  console.log(result.error.issues)
} else {
  console.log(result.data)
}
```

`ForgeValidationError.issues` is `{ path, message }[]`.

## createForgeValidate (middleware)

```ts
import { createForgeValidate, ForgeValidate } from '@jawad-dakhan-soomro/forge-validation'

app.use(createForgeValidate({
  name: ForgeValidate.string({ min: 1 })
}, { target: 'body' }))
```

`target`: `'body' | 'query' | 'params'` (default `'body'`).

On failure throws `BadRequestException`.
On success writes parsed data back onto the request via `setBody` / `setQuery` / `setParams`.
