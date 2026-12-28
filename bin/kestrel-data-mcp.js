#!/usr/bin/env node
/**
 * Kestrel Data MCP Server & CLI entrypoint.
 * - Default (no flags): starts JSON-RPC 2.0 MCP server on stdio.
 * - --list-tools: prints available MCP tools.
 * - --call <tool> '<json>': runs a single tool from the command line.
 */

import { executeTool } from '../src/handlers.js';
import { SERVER_INFO, createMcpServer } from '../src/server.js';
import { TOOLS } from '../src/tools.js';

function printHelp() {
  console.log(`kestrel-data-mcp v${SERVER_INFO.version} (Kestrel Data)

Usage:
  kestrel-data-mcp                         Start stdio MCP server (for Claude Desktop, Cursor, Windsurf)
  kestrel-data-mcp --list-tools            List all available MCP tools and descriptions
  kestrel-data-mcp --call <tool> '<json>'  Invoke one tool directly and print JSON output
  kestrel-data-mcp --version               Print package version
  kestrel-data-mcp --help                  Show this help message

Environment Variables:
  APIFY_TOKEN             Optional. When set, executes Kestrel Data's 5 Apify Pay-Per-Event Actors at full scale.
                          When unset, automatically falls back to Kestrel Data free public Edge APIs and RSS/JSON feeds.
  KESTREL_EDGE_API_BASE   Optional override for Kestrel Edge API base URL (default: https://kestreldata.pages.dev).

Links:
  Apify Store: https://apify.com/kestreldata_dev
  Web & Docs:  https://kestreldata.pages.dev
  Contact:     kestreldata.dev@gmail.com`);
}

async function main() {
  const argv = process.argv.slice(2);

  if (argv.includes('--help') || argv.includes('-h')) {
    printHelp();
    return;
  }

  if (argv.includes('--version') || argv.includes('-v')) {
    console.log(SERVER_INFO.version);
    return;
  }

  if (argv.includes('--list-tools')) {
    const summary = TOOLS.map((t) => ({
      name: t.name,
      title: t.annotations?.title || t.name,
      description: t.description,
    }));
    console.log(JSON.stringify(summary, null, 2));
    return;
  }

  const callIdx = argv.indexOf('--call');
  if (callIdx !== -1) {
    const toolName = argv[callIdx + 1];
    const rawJson = argv[callIdx + 2] || '{}';
    if (!toolName) {
      console.error('Error: --call requires a tool name. Run --list-tools to inspect available tools.');
      process.exitCode = 1;
      return;
    }
    let parsedArgs;
    try {
      parsedArgs = JSON.parse(rawJson);
    } catch (err) {
      console.error(`Error: invalid JSON arguments: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    try {
      const output = await executeTool(toolName, parsedArgs);
      console.log(JSON.stringify(output, null, 2));
    } catch (err) {
      console.error(`Tool error (${toolName}): ${err.message}`);
      process.exitCode = 1;
    }
    return;
  }

  // Standard MCP stdio mode (never print non-JSON-RPC text to stdout)
  const server = createMcpServer();
  server.startStdio();
}

main().catch((err) => {
  console.error(`Fatal error: ${err?.message || err}`);
  process.exit(1);
});
