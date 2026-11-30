# @jawad-dakhan-soomro/forge-cli

Command-line tooling for Forge apps.

## Commands

```bash
npx forge help
npx forge version
npx forge init [dir]
```

| Command | Description |
|---------|-------------|
| `help` / `-h` / `--help` | Show usage |
| `version` / `-v` / `--version` | Print CLI version |
| `init [dir]` | Scaffold `package.json` + `src/main.ts` |

## init

Creates (if missing):

- `package.json` with `@jawad-dakhan-soomro/forge-core`, `@jawad-dakhan-soomro/forge-router`, `@jawad-dakhan-soomro/forge-auth`, `@jawad-dakhan-soomro/forge-validation`
- `src/main.ts` minimal server

Then:

```bash
cd my-app
npm install
npm run dev
```

## Programmatic use

```ts
import { runCli } from '@jawad-dakhan-soomro/forge-cli'

await runCli(['init', 'my-app'])
```
