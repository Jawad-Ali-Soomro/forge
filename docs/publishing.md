# Publishing to npm

Org: **[forge-express](https://www.npmjs.com/org/forge-express)**

| Package | Install | Role |
|---------|---------|------|
| `forge-express` | `npm i forge-express` | **Main** all-in-one (+ subpaths `forge-express/core`, …) |
| `@forge-express/router` | `npm i @forge-express/router` | Trie router |
| `@forge-express/core` | `npm i @forge-express/core` | App, decorators, middleware |
| `@forge-express/auth` | `npm i @forge-express/auth` | Tokenize + Encrypt + guards |
| `@forge-express/validation` | `npm i @forge-express/validation` | Schemas |
| `@forge-express/cli` | `npm i @forge-express/cli` | `forge` / `forge-express` CLI |
| `create-forge-express` | `npm init forge-express` | Required for `npm init` / `npm create` |

## Why `create-forge-express`?

npm maps:

- `npm init forge-express` → runs package **`create-forge-express`**
- `npm create forge-express` → same

Without publishing `create-forge-express`, those scaffold commands do not work. Installing the library is still just `npm i forge-express`.

## Why was the main package missing before?

Scoped packages were published/staged first. `forge-express` and `create-forge-express` need a successful publish after auth (browser/passkey). Publish them last, after the `@forge-express/*` deps are live at the same version.

## Publish order (v1.0.0)

```bash
npm run build
.\scripts\publish-all.ps1
```

Or manually:

```bash
npm publish --workspace=@forge-express/router --access public
npm publish --workspace=@forge-express/core --access public
npm publish --workspace=@forge-express/auth --access public
npm publish --workspace=@forge-express/validation --access public
npm publish --workspace=@forge-express/cli --access public
npm publish --workspace=forge-express --access public
npm publish --workspace=create-forge-express --access public
```
