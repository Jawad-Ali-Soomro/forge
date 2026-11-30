import { mkdir, writeFile, access } from 'node:fs/promises'
import { join } from 'node:path'

const VERSION = '0.1.0'

function printHelp() {
  console.log(`Forge CLI v${VERSION}

Usage:
  forge <command>

Commands:
  version              Print CLI version
  init [dir]           Scaffold a minimal Forge app
  help                 Show this help
`)
}

async function exists(path: string) {
  try {
    await access(path)
    return true
  } catch {
    return false
  }
}

async function initApp(dir = '.') {
  const root = join(process.cwd(), dir)
  const srcDir = join(root, 'src')

  await mkdir(srcDir, { recursive: true })

  const packagePath = join(root, 'package.json')
  if (!(await exists(packagePath))) {
    await writeFile(
      packagePath,
      JSON.stringify(
        {
          name: 'forge-app',
          private: true,
          type: 'module',
          scripts: {
            dev: 'tsx src/main.ts',
            start: 'node --import tsx src/main.ts'
          },
          dependencies: {
            '@jawad-dakhan-soomro/forge-core': '^0.1.0',
            '@jawad-dakhan-soomro/forge-router': '^0.1.0',
            '@jawad-dakhan-soomro/forge-auth': '^0.1.0',
            '@jawad-dakhan-soomro/forge-validation': '^0.1.0'
          },
          devDependencies: {
            tsx: '^4.19.0',
            typescript: '^5.7.0',
            '@types/node': '^22.20.7'
          },
          engines: {
            node: '>=20'
          }
        },
        null,
        2
      ) + '\n'
    )
  }

  const mainPath = join(srcDir, 'main.ts')
  if (!(await exists(mainPath))) {
    await writeFile(
      mainPath,
      `import { Forge } from '@jawad-dakhan-soomro/forge-core'

const app = new Forge()

app.get('/', () => ({
  message: 'Welcome to Forge!'
}))

await app.listen(3000)
console.log('Forge running at http://localhost:3000')
`
    )
  }

  console.log(`Forge app ready in ${root}`)
  console.log('Next: npm install && npm run dev')
}

export async function runCli(args: string[]) {
  const [command = 'help', ...rest] = args

  switch (command) {
    case 'version':
    case '-v':
    case '--version':
      console.log(VERSION)
      break
    case 'init':
      await initApp(rest[0] ?? '.')
      break
    case 'help':
    case '-h':
    case '--help':
      printHelp()
      break
    default:
      console.error(`Unknown command: ${command}`)
      printHelp()
      process.exitCode = 1
  }
}
