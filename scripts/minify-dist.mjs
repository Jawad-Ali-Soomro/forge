import { readdir, readFile, writeFile, unlink } from 'node:fs/promises'
import { join } from 'node:path'
import * as esbuild from 'esbuild'

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  for (const entry of entries) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      await walk(path)
      continue
    }
    if (entry.name.endsWith('.map')) {
      await unlink(path)
      continue
    }
    if (!entry.name.endsWith('.js')) continue
    const source = await readFile(path, 'utf8')
    const shebang = source.startsWith('#!') ? source.slice(0, source.indexOf('\n') + 1) : ''
    const body = shebang ? source.slice(shebang.length) : source
    const result = await esbuild.transform(body, {
      loader: 'js',
      minify: true,
      format: 'esm',
      platform: 'node',
      target: 'node20',
      legalComments: 'none'
    })
    await writeFile(path, shebang + result.code)
  }
}

const dist = process.argv[2] ?? 'dist'
await walk(dist)
