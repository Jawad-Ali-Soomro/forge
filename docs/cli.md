# CLI

Scaffold and manage Forge apps.

## Recommended

```bash
npm init forge-express my-app
```

```bash
npm create forge-express@latest my-app
npx create-forge-express my-app
npx forge-express init my-app
```

## Via forge-cli

```bash
npx @forge-express/cli init my-app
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

- `package.json` with `forge-express`
- `src/main.ts` minimal server

Then:

```bash
cd my-app
npm install
npm run dev
```

## Programmatic use

```ts
import { runCli } from '@forge-express/cli'

await runCli(['init', 'my-app'])
```
