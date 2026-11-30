# @forge/validation

Schema validation for [Forge](https://github.com/Jawad-Ali-Soomro/forge).

```bash
npm install @forge/validation @forge/core
```

```ts
import { ForgeValidate } from '@forge/validation'

const data = ForgeValidate.object({
  email: ForgeValidate.string({ email: true }),
  age: ForgeValidate.optional(ForgeValidate.number({ min: 0 }))
}).parse(input)
```

Docs: [Validation](https://github.com/Jawad-Ali-Soomro/forge/blob/main/docs/validation.md)
