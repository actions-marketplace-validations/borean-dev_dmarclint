# DMARCLint

> Audit SPF, DKIM, DMARC, and MTA-STS email DNS policies in CI for spoofing and lookup limits.

**Live Browser Tool, Rule Docs & Hosted Team Workspaces:** [https://dmarclint.borean.dev](https://dmarclint.borean.dev)

## Quick Start (CLI)

```bash
bun run src/cli.ts --help
```

## GitHub Action

```yaml
- uses: borean-dev/dmarclint@v1
```

## Model Context Protocol (MCP) Server

Run natively over stdio under Node (`node` via the `.mcpb` Desktop Extension in Releases) or `bun run src/mcp.ts`:

- `audit_email_dns`
- `generate_dmarc_spf_records`

## Zero Dependencies

Pure TypeScript engine and MCP stdio server — zero runtime npm dependencies.

## License

MIT — © 2026 [Borea](https://borean.dev)
