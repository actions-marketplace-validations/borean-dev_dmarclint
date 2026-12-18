#!/usr/bin/env bun
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { audit, levels } from './engine/index.ts'
import { format, formats } from './engine/format.ts'
import { validDomain } from './engine/parse.ts'
import { startMcp } from './mcp.ts'

const help = `dmarclint check <zone.txt|-> [--domain example.com] [--format ${formats.join('|')}] [--fail-on ${levels.join('|')}|none]\ndmarclint mcp\nDefault gate: high. Exit 0 pass, 1 findings, 2 invalid input.`
try {
  const { positionals, values } = parseArgs({ allowPositionals: true, options: { format: { type: 'string' }, 'fail-on': { type: 'string', default: 'high' }, domain: { type: 'string' }, help: { type: 'boolean', short: 'h' } } })
  const [cmd, file] = positionals
  if (values.help || !cmd) console.log(help)
  else if (cmd === 'mcp') startMcp()
  else {
    const gate = values['fail-on']!.toLowerCase()
    if (cmd !== 'check' || !file || positionals.length !== 2 || (gate !== 'none' && !levels.some(l => l === gate)) || (values.domain && !validDomain(values.domain))) throw new Error(help)
    const report = audit(readFileSync(file === '-' ? 0 : file, 'utf8'), values.domain)
    console.log(format(report, values.format, file))
    if (gate !== 'none' && report.findings.some(f => levels.indexOf(f.severity) >= levels.findIndex(l => l === gate))) process.exitCode = 1
  }
} catch (e) {
  console.error((e as Error).message)
  process.exitCode = 2
}
