#!/usr/bin/env node
import { runCli } from '@forge-express/cli'

await runCli(['init', ...process.argv.slice(2)])
