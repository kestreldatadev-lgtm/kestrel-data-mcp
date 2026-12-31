/**
 * Pure Node.js zero-dependency MCP (Model Context Protocol) JSON-RPC 2.0 server.
 * Supports stdio transport (newline-delimited JSON per MCP spec) and programmatic dispatch.
 */

import { executeTool } from './handlers.js';
import { TOOL_BY_NAME, TOOLS } from './tools.js';

export const SERVER_INFO = {
  name: 'kestrel-data-mcp',
  version: '1.2.0',
};

export const SUPPORTED_PROTOCOL_VERSION = '2025-03-26';

export function createMcpServer({
  apifyToken = process.env.APIFY_TOKEN || '',
  edgeApiBase = process.env.KESTREL_EDGE_API_BASE || 'https://kestreldata.pages.dev',
  fetchImpl = fetch,
} = {}) {
  async function handleMessage(msg) {
    if (!msg || typeof msg !== 'object' || Array.isArray(msg)) {
      return {
        jsonrpc: '2.0',
        id: null,
        error: { code: -32600, message: 'Invalid Request: expected JSON-RPC object.' },
      };
    }

    const hasId = Object.hasOwn(msg, 'id') && msg.id !== undefined;
    const id = hasId ? msg.id : null;

    if (msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
      if (!hasId) return null;
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32600, message: 'Invalid Request: missing jsonrpc "2.0" or method.' },
      };
    }

    const { method, params = {} } = msg;

    // Notifications (no id) never return a JSON-RPC response
    if (method === 'notifications/initialized' || method === 'notifications/cancelled') {
      return null;
    }

    if (method === 'initialize') {
      const requestedVersion =
        typeof params?.protocolVersion === 'string' && params.protocolVersion.trim()
          ? params.protocolVersion.trim()
          : SUPPORTED_PROTOCOL_VERSION;
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: requestedVersion,
          capabilities: {
            tools: { listChanged: false },
          },
          serverInfo: SERVER_INFO,
          instructions:
            'Kestrel Data MCP provides live web, news, YouTube transcript, remote/ATS jobs, app review, SEO/AI audit, and SEC Form D funding tools. Works zero-config via Kestrel Edge APIs or at full scale when APIFY_TOKEN is configured.',
        },
      };
    }

    if (method === 'ping') {
      return { jsonrpc: '2.0', id, result: {} };
    }

    if (method === 'tools/list') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          tools: TOOLS,
        },
      };
    }

    if (method === 'tools/call') {
      const toolName = params?.name;
      const toolArgs = params?.arguments ?? {};

      if (typeof toolName !== 'string' || !toolName.trim()) {
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32602, message: 'Invalid params: tools/call requires a string "name".' },
        };
      }

      if (!Object.hasOwn(TOOL_BY_NAME, toolName)) {
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32602, message: `Unknown tool "${toolName}".` },
        };
      }

      try {
        const payload = await executeTool(toolName, toolArgs, {
          apifyToken,
          edgeApiBase,
          fetchImpl,
        });
        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify(payload, null, 2),
              },
            ],
            structuredContent: payload,
            isError: false,
          },
        };
      } catch (err) {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    error: err?.message || String(err),
                    tool: toolName,
                    docsUrl: 'https://kestreldata.pages.dev',
                    apifyStoreUrl: 'https://apify.com/kestreldata_dev',
                  },
                  null,
                  2,
                ),
              },
            ],
            isError: true,
          },
        };
      }
    }

    if (!hasId) return null;
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    };
  }

  /**
   * Attach server to newline-delimited stdio streams (standard MCP stdio transport).
   */
  function startStdio({ stdin = process.stdin, stdout = process.stdout } = {}) {
    let buffer = '';
    stdin.setEncoding('utf8');

    const writeResponse = (resp) => {
      if (resp !== null && resp !== undefined) {
        stdout.write(`${JSON.stringify(resp)}\n`);
      }
    };

    const processLine = async (line) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      let parsed;
      try {
        parsed = JSON.parse(trimmed);
      } catch (err) {
        writeResponse({
          jsonrpc: '2.0',
          id: null,
          error: { code: -32700, message: `Parse error: ${err.message}` },
        });
        return;
      }
      const resp = await handleMessage(parsed);
      writeResponse(resp);
    };

    // Preserve message ordering on stdout
    let chain = Promise.resolve();
    stdin.on('data', (chunk) => {
      buffer += chunk;
      let idx = buffer.indexOf('\n');
      while (idx !== -1) {
        const line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 1);
        chain = chain.then(() => processLine(line));
        idx = buffer.indexOf('\n');
      }
    });

    stdin.on('end', () => {
      if (buffer.trim()) {
        const tail = buffer;
        buffer = '';
        chain = chain.then(() => processLine(tail));
      }
    });

    return {
      flush: () => chain,
    };
  }

  return {
    handleMessage,
    startStdio,
  };
}
