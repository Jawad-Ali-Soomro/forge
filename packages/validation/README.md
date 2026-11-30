# @jawad-dakhan-soomro/forge-validation

Schema validation for [Forge](https://github.com/Jawad-Ali-Soomro/forge).

```bash
npm install @jawad-dakhan-soomro/forge-validation @jawad-dakhan-soomro/forge-core
```

```ts
import { ForgeValidate } from '@jawad-dakhan-soomro/forge-validation'

const data = ForgeValidate.object({
  email: ForgeValidate.string({ email: true }),
  age: ForgeValidate.optional(ForgeValidate.number({ min: 0 }))
}).parse(input)
```

Docs: [Validation](https://github.com/Jawad-Ali-Soomro/forge/blob/main/docs/validation.md)
