import { createInterface } from 'node:readline'
import { audit, generate } from './engine/index.ts'
import { validDomain } from './engine/parse.ts'

const domain = { type: 'string', description: 'Apex domain, e.g. example.com' }
const tools = [
  { name: 'audit_email_dns', description: 'Check a DNS zone, TXT policies or literal Terraform records offline. SPF costs include only supplied policies.', inputSchema: { type: 'object', required: ['zone'], properties: { zone: { type: 'string' }, domain }, additionalProperties: false } },
  { name: 'generate_dmarc_spf_records', description: 'Draft hardened DNS and Route 53 records. Without approved includes SPF denies all senders.', inputSchema: { type: 'object', required: ['domain'], properties: { domain, email: { type: 'string' }, includes: { type: 'array', items: { type: 'string' } }, logo: { type: 'string' } }, additionalProperties: false } }
]

export function startMcp() {
  const lines = createInterface({ input: process.stdin, crlfDelay: Infinity })
  lines.on('line', line => {
    let id: unknown = null
    function send(response: object) { process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, ...response }) + '\n') }
    let req
    try { req = JSON.parse(line) } catch { return send({ error: { code: -32700, message: 'Parse error' } }) }
    if (req?.jsonrpc !== '2.0' || typeof req.method !== 'string') return send({ error: { code: -32600, message: 'Invalid request' } })
    if (!('id' in req)) return
    id = req.id
    switch (req.method) {
      case 'initialize': {
        const protocol = req.params?.protocolVersion
        return send({ result: { protocolVersion: ['2024-11-05','2025-03-26','2025-06-18','2025-11-25'].includes(protocol) ? protocol : '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'dmarclint', version: '1.0.0' } } })
      }
      case 'ping': return send({ result: {} })
      case 'tools/list': return send({ result: { tools } })
      case 'tools/call': {
        const { name, arguments: args } = req.params ?? {}
        if (!tools.some(tool => tool.name === name) || !args || (args.domain !== undefined && !validDomain(args.domain)) || (name === 'audit_email_dns' && typeof args.zone !== 'string')) return send({ error: { code: -32602, message: 'Invalid tool or arguments' } })
        try {
          const data = name === 'audit_email_dns' ? audit(args.zone, args.domain) : generate(args)
          return send({ result: { content: [{ type: 'text', text: JSON.stringify(data) }] } })
        } catch (e) {
          return send({ result: { isError: true, content: [{ type: 'text', text: (e as Error).message }] } })
        }
      }
      default: send({ error: { code: -32601, message: 'Method not found' } })
    }
  })
}
if (import.meta.main) startMcp()
