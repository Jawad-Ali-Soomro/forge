# Publishing to npm

Published under [jawad-dakhan-soomro](https://www.npmjs.com/~jawad-dakhan-soomro) as `@jawad-dakhan-soomro/forge-*`.

The `@forge` scope on npm belongs to Atlassian and cannot be used.

## Packages

| Package | Order |
|---------|-------|
| `@jawad-dakhan-soomro/forge-router` | 1 |
| `@jawad-dakhan-soomro/forge-core` | 2 |
| `@jawad-dakhan-soomro/forge-auth` | 3 |
| `@jawad-dakhan-soomro/forge-validation` | 3 |
| `@jawad-dakhan-soomro/forge-cli` | 4 |

## Login

```bash
npm login
npm whoami
```

## Build and publish

```bash
npm run build
npm publish --workspace=@jawad-dakhan-soomro/forge-router --access public
npm publish --workspace=@jawad-dakhan-soomro/forge-core --access public
npm publish --workspace=@jawad-dakhan-soomro/forge-auth --access public
npm publish --workspace=@jawad-dakhan-soomro/forge-validation --access public
npm publish --workspace=@jawad-dakhan-soomro/forge-cli --access public
```

## Install

```bash
npm install @jawad-dakhan-soomro/forge-core @jawad-dakhan-soomro/forge-auth @jawad-dakhan-soomro/forge-validation
```
