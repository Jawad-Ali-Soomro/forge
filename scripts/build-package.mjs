import { rm, mkdir, writeFile, readFile, access } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import * as esbuild from 'esbuild'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const pkgDir = process.cwd()
const dist = join(pkgDir, 'dist')
const pkg = JSON.parse(await readFile(join(pkgDir, 'package.json'), 'utf8'))
const dtsBin = join(root, 'node_modules/dts-bundle-generator/dist/bin/dts-bundle-generator.js')

async function exists(path) {
  try {
    await access(path)
    return true
  } catch {
    return false
  }
}

const entryFiles = new Set()
if (await exists(join(pkgDir, 'src/index.ts'))) entryFiles.add('index')
if (await exists(join(pkgDir, 'src/bin.ts'))) entryFiles.add('bin')
if (pkg.exports && typeof pkg.exports === 'object') {
  for (const key of Object.keys(pkg.exports)) {
    if (!key.startsWith('./')) continue
    const name = key.slice(2)
    if (await exists(join(pkgDir, `src/${name}.ts`))) entryFiles.add(name)
  }
}

const entries = [...entryFiles]
await rm(dist, { recursive: true, force: true })
await mkdir(dist, { recursive: true })

await esbuild.build({
  entryPoints: entries.map(name => join(pkgDir, `src/${name}.ts`)),
  outdir: dist,
  entryNames: '[name]',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  minify: true,
  legalComments: 'none',
  sourcemap: false,
  packages: 'external',
  logLevel: 'silent'
})

if (entries.includes('bin')) {
  const binPath = join(dist, 'bin.js')
  const code = await readFile(binPath, 'utf8')
  if (!code.startsWith('#!')) {
    await writeFile(binPath, `#!/usr/bin/env node\n${code}`)
  }
}

for (const name of entries) {
  if (name === 'bin') continue
  const input = join(pkgDir, `src/${name}.ts`)
  const output = join(dist, `${name}.d.ts`)
  execFileSync(
    process.execPath,
    [
      dtsBin,
      input,
      '--out-file',
      output,
      '--no-check',
      '--project',
      join(pkgDir, 'tsconfig.json'),
      '--external-imports',
      '@forge-express/core',
      '--external-imports',
      '@forge-express/router',
      '--external-imports',
      '@forge-express/auth',
      '--external-imports',
      '@forge-express/validation',
      '--external-imports',
      '@forge-express/cli'
    ],
    { cwd: pkgDir, stdio: 'pipe' }
  )
}

console.log(
  `built ${pkg.name} -> ${entries.map(n => `dist/${n}.js`).join(', ')}`
)
