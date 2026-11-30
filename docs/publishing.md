# Publishing to npm

Forge is published as scoped packages under `@forge/*`.

## Packages

| Package | npm |
|---------|-----|
| `@forge/router` | foundation (publish first) |
| `@forge/core` | depends on router |
| `@forge/auth` | depends on core |
| `@forge/validation` | depends on core |
| `@forge/cli` | standalone bin |

## One-time setup

1. Create an [npm](https://www.npmjs.com/) account
2. Create the `@forge` org/scope (or use a scope you own) and ensure you can publish public packages
3. Login:

```bash
npm login
```

4. Confirm GitHub repo: `https://github.com/Jawad-Ali-Soomro/forge`

## Build & verify

```bash
npm run build
npm run pack:check
```

`pack:check` dry-runs `npm pack` so you can confirm only `dist`, `LICENSE`, and `README.md` are included.

## Publish order

```bash
npm publish --workspace=@forge/router
npm publish --workspace=@forge/core
npm publish --workspace=@forge/auth
npm publish --workspace=@forge/validation
npm publish --workspace=@forge/cli
```

Scoped packages use `"publishConfig": { "access": "public" }`.

## Install as a consumer

```bash
npm install @forge/core @forge/auth @forge/validation
npm install -g @forge/cli
```

## Version bumps

Bump `version` in each package you release and keep internal ranges in sync (`^0.1.0` → next).

Root workspace stays `"private": true` and is never published.
