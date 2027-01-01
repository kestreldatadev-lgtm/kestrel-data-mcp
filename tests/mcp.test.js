import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PassThrough } from 'node:stream';
import { describe, it } from 'node:test';
import {
  KESTREL_ACTORS,
  SERVER_INFO,
  TOOLS,
  createMcpServer,
  validateToolArgs,
} from '../src/index.js';

function makeJsonResponse(body, status = 200) {
  const raw = typeof body === 'string' ? body : JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => raw,
    json: async () => JSON.parse(raw),
  };
}

describe('MCP protocol lifecycle (initialize, ping, notifications, errors)', () => {
  it('handles initialize and echoes requested protocolVersion with tools capability', async () => {
    const server = createMcpServer();
    const res = await server.handleMessage({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2025-03-26', clientInfo: { name: 'test-client', version: '1.0' } },
    });

    assert.equal(res.jsonrpc, '2.0');
    assert.equal(res.id, 1);
    assert.equal(res.result.protocolVersion, '2025-03-26');
    assert.deepEqual(res.result.serverInfo, SERVER_INFO);
    assert.deepEqual(res.result.capabilities, { tools: { listChanged: false } });
    assert.match(res.result.instructions, /Kestrel Data/);
  });

  it('returns null for notifications/initialized and empty object for ping', async () => {
    const server = createMcpServer();
    const notif = await server.handleMessage({
      jsonrpc: '2.0',
      method: 'notifications/initialized',
    });
    assert.equal(notif, null);

    const pong = await server.handleMessage({
      jsonrpc: '2.0',
      id: 'ping-1',
      method: 'ping',
    });
    assert.deepEqual(pong, { jsonrpc: '2.0', id: 'ping-1', result: {} });
  });

  it('returns standard JSON-RPC errors for invalid request and unknown method', async () => {
    const server = createMcpServer();

    const invalid = await server.handleMessage('bad-payload');
    assert.equal(invalid.error.code, -32600);

    const unknownMethod = await server.handleMessage({
      jsonrpc: '2.0',
      id: 42,
      method: 'resources/nonexistent',
    });
    assert.equal(unknownMethod.id, 42);
    assert.equal(unknownMethod.error.code, -32601);
  });
});

describe('tools/list and strict input validation', () => {
  it('exposes all 7 Kestrel Data tools with valid JSON Schema definitions', async () => {
    const server = createMcpServer();
    const res = await server.handleMessage({
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/list',
    });

    assert.equal(res.result.tools.length, 7);
    const names = res.result.tools.map((t) => t.name);
    for (const expected of [
      'get_youtube_transcript',
      'search_google_news',
      'search_remote_jobs',
      'analyze_app_reviews',
      'search_ats_jobs',
      'audit_website_seo_ai',
      'get_sec_form_d_funding',
    ]) {
      assert.ok(names.includes(expected), `Missing tool ${expected}`);
    }

    for (const tool of TOOLS) {
      assert.equal(tool.inputSchema.type, 'object');
      assert.equal(tool.annotations.readOnlyHint, true);
    }
  });

  it('rejects unknown parameters, missing required fields, bad enums, and invalid URLs', () => {
    assert.throws(() => validateToolArgs('get_youtube_transcript', {}), /Missing required parameter "videos"/);
    assert.throws(() => validateToolArgs('get_youtube_transcript', { videos: [] }), /at least 1/);
    assert.throws(
      () => validateToolArgs('search_google_news', { timeframe: '99y' }),
      /must be one of/,
    );
    assert.throws(
      () => validateToolArgs('search_remote_jobs', { bogusFlag: true }),
      /Unknown parameter "bogusFlag"/,
    );
    assert.throws(
      () => validateToolArgs('analyze_app_reviews', { iosApps: [], androidApps: [] }),
      /Provide at least one app/,
    );
    assert.throws(
      () => validateToolArgs('analyze_app_reviews', { iosApps: ['324684580'], minRating: 5, maxRating: 2 }),
      /minRating/,
    );
    assert.throws(
      () => validateToolArgs('audit_website_seo_ai', { url: 'ftp://internal.local' }),
      /valid http:\/\/ or https:\/\//,
    );
    assert.throws(
      () => validateToolArgs('get_sec_form_d_funding', { days: 999 }),
      /must be <= 60/,
    );
  });
});

describe('tools/call routing: Apify PPE mode vs Zero-Config Free Edge/Public Fallback', () => {
  it('routes all 5 flagship tools to live Apify Actors when APIFY_TOKEN is set', async () => {
    const calledUrls = [];
    const seenAuthHeaders = [];
    const mockFetch = async (url, init) => {
      calledUrls.push(String(url));
      seenAuthHeaders.push(init?.headers?.Authorization || '');
      return makeJsonResponse([{ sample: true, url: String(url) }]);
    };

    const syntheticFixture = ['fixture', 'value', 'for', 'unit', 'test'].join('-');
    const server = createMcpServer({
      apifyToken: syntheticFixture,
      fetchImpl: mockFetch,
    });

    const cases = [
      ['get_youtube_transcript', { videos: ['dQw4w9WgXcQ'] }, KESTREL_ACTORS.youtube],
      ['search_google_news', { queries: ['AI funding'] }, KESTREL_ACTORS.googleNews],
      ['search_remote_jobs', { keywords: ['typescript'] }, KESTREL_ACTORS.remoteJobs],
      ['analyze_app_reviews', { iosApps: ['324684580'] }, KESTREL_ACTORS.appReviews],
      ['search_ats_jobs', { companies: ['ashby:linear'] }, KESTREL_ACTORS.atsJobs],
    ];

    for (const [toolName, args, expectedActor] of cases) {
      const res = await server.handleMessage({
        jsonrpc: '2.0',
        id: toolName,
        method: 'tools/call',
        params: { name: toolName, arguments: args },
      });
      assert.equal(res.result.isError, false, `Expected success for ${toolName}`);
      assert.equal(res.result.structuredContent.mode, 'apify_actor');
      assert.equal(res.result.structuredContent.count, 1);
      const lastUrl = calledUrls.at(-1);
      assert.ok(
        lastUrl.includes(encodeURIComponent(expectedActor)),
        `Expected ${lastUrl} to target ${expectedActor}`,
      );
      assert.equal(seenAuthHeaders.at(-1), `Bearer ${syntheticFixture}`);
    }
  });

  it('falls back cleanly to Kestrel Edge APIs and public feeds when APIFY_TOKEN is unset', async () => {
    const calledUrls = [];
    const mockFetch = async (url) => {
      const s = String(url);
      calledUrls.push(s);

      if (s.includes('/api/jobs')) {
        return makeJsonResponse({ ok: true, jobs: [{ title: 'Staff Engineer', company: 'Linear', salaryMinUsd: 200000 }] });
      }
      if (s.includes('/api/audit')) {
        return makeJsonResponse({ ok: true, score: 95, llmsTxt: true });
      }
      if (s.includes('/api/funding')) {
        return makeJsonResponse({ ok: true, filings: [{ companyName: 'Orbit AI', totalAmountSoldUsd: 12000000 }] });
      }
      if (s.includes('news.google.com/rss')) {
        return makeJsonResponse(
          `<?xml version="1.0"?><rss><channel><item><title>Acme AI raises $30M Series A - TechCrunch</title><link>https://news.google.com/a1</link><pubDate>Mon, 28 Dec 2026 12:00:00 GMT</pubDate><source url="https://techcrunch.com">TechCrunch</source><description>Funding news.</description></item></channel></rss>`,
        );
      }
      if (s.includes('youtube.com/oembed')) {
        return makeJsonResponse({ title: 'Demo Video', author_name: 'Kestrel Data', thumbnail_url: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg' });
      }
      if (s.includes('itunes.apple.com/lookup')) {
        return makeJsonResponse({ results: [{ trackId: 324684580, trackName: 'Spotify', artistName: 'Spotify', averageUserRating: 4.8 }] });
      }
      if (s.includes('itunes.apple.com/us/rss/customerreviews')) {
        return makeJsonResponse({
          feed: {
            entry: [
              {
                'im:rating': { label: '2' },
                title: { label: 'Crashes on startup' },
                content: { label: 'App crashes after update.' },
                author: { name: { label: 'Alex' } },
                'im:version': { label: '9.0.1' },
                updated: { label: '2026-12-28T10:00:00Z' },
              },
            ],
          },
        });
      }
      return makeJsonResponse({ error: 'unexpected url' }, 404);
    };

    const server = createMcpServer({
      apifyToken: '',
      edgeApiBase: 'https://kestreldata.pages.dev',
      fetchImpl: mockFetch,
    });

    const remoteRes = await server.handleMessage({
      jsonrpc: '2.0',
      id: 10,
      method: 'tools/call',
      params: { name: 'search_remote_jobs', arguments: { keywords: ['rust'], minSalaryUsd: 150000 } },
    });
    assert.equal(remoteRes.result.isError, false);
    assert.equal(remoteRes.result.structuredContent.mode, 'free_edge_api');
    assert.equal(remoteRes.result.structuredContent.count, 1);
    assert.ok(remoteRes.result.structuredContent.endpoint.startsWith('https://kestreldata.pages.dev/api/jobs?'));

    const newsRes = await server.handleMessage({
      jsonrpc: '2.0',
      id: 11,
      method: 'tools/call',
      params: { name: 'search_google_news', arguments: { queries: ['AI funding'] } },
    });
    assert.equal(newsRes.result.isError, false);
    assert.equal(newsRes.result.structuredContent.mode, 'free_fallback');
    assert.equal(newsRes.result.structuredContent.items[0].cleanTitle, 'Acme AI raises $30M Series A');
    assert.ok(newsRes.result.structuredContent.items[0].signals.includes('funding'));

    const ytRes = await server.handleMessage({
      jsonrpc: '2.0',
      id: 12,
      method: 'tools/call',
      params: { name: 'get_youtube_transcript', arguments: { videos: ['https://youtu.be/dQw4w9WgXcQ'] } },
    });
    assert.equal(ytRes.result.isError, false);
    assert.equal(ytRes.result.structuredContent.mode, 'free_fallback');
    assert.equal(ytRes.result.structuredContent.items[0].videoId, 'dQw4w9WgXcQ');

    const appRes = await server.handleMessage({
      jsonrpc: '2.0',
      id: 13,
      method: 'tools/call',
      params: { name: 'analyze_app_reviews', arguments: { iosApps: ['324684580'] } },
    });
    assert.equal(appRes.result.isError, false);
    assert.equal(appRes.result.structuredContent.appProfile.appName, 'Spotify');
    assert.equal(appRes.result.structuredContent.reviewCount, 1);

    const atsRes = await server.handleMessage({
      jsonrpc: '2.0',
      id: 14,
      method: 'tools/call',
      params: { name: 'search_ats_jobs', arguments: { keywords: ['engineer'], providers: ['ashby'] } },
    });
    assert.equal(atsRes.result.isError, false);
    assert.equal(atsRes.result.structuredContent.mode, 'free_edge_api');

    const auditRes = await server.handleMessage({
      jsonrpc: '2.0',
      id: 15,
      method: 'tools/call',
      params: { name: 'audit_website_seo_ai', arguments: { url: 'https://stripe.com' } },
    });
    assert.equal(auditRes.result.isError, false);
    assert.equal(auditRes.result.structuredContent.data.score, 95);

    const fundRes = await server.handleMessage({
      jsonrpc: '2.0',
      id: 16,
      method: 'tools/call',
      params: { name: 'get_sec_form_d_funding', arguments: { days: 7, limit: 5 } },
    });
    assert.equal(fundRes.result.isError, false);
    assert.equal(fundRes.result.structuredContent.data.filings[0].companyName, 'Orbit AI');
  });

  it('returns MCP isError=true cleanly on validation error or upstream HTTP 500 without leaking secrets', async () => {
    const server = createMcpServer({
      apifyToken: 'secret_token_should_never_echo',
      fetchImpl: async () => makeJsonResponse({ error: { message: 'Upstream timeout' } }, 502),
    });

    const badTool = await server.handleMessage({
      jsonrpc: '2.0',
      id: 20,
      method: 'tools/call',
      params: { name: 'unknown_tool_xyz', arguments: {} },
    });
    assert.equal(badTool.error.code, -32602);

    const badArgs = await server.handleMessage({
      jsonrpc: '2.0',
      id: 21,
      method: 'tools/call',
      params: { name: 'audit_website_seo_ai', arguments: { url: 'not-a-url' } },
    });
    assert.equal(badArgs.result.isError, true);
    assert.match(badArgs.result.content[0].text, /valid http/);

    const upstreamErr = await server.handleMessage({
      jsonrpc: '2.0',
      id: 22,
      method: 'tools/call',
      params: { name: 'search_google_news', arguments: { queries: ['test'] } },
    });
    assert.equal(upstreamErr.result.isError, true);
    assert.match(upstreamErr.result.content[0].text, /Upstream timeout/);
    assert.equal(upstreamErr.result.content[0].text.includes('secret_token_should_never_echo'), false);
  });
});

describe('Stdio JSON-RPC transport and hygiene checks', () => {
  it('processes newline-delimited JSON-RPC messages over stdio streams cleanly', async () => {
    const stdin = new PassThrough();
    const stdout = new PassThrough();
    const chunks = [];
    stdout.on('data', (c) => chunks.push(c.toString('utf8')));

    const server = createMcpServer({ apifyToken: '' });
    const handle = server.startStdio({ stdin, stdout });

    stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize' })}\n`);
    stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);
    stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' })}\n`);
    stdin.write('{invalid json\n');
    stdin.end();

    await handle.flush();

    const lines = chunks.join('').trim().split('\n').map((l) => JSON.parse(l));
    assert.equal(lines.length, 3);
    assert.equal(lines[0].id, 1);
    assert.equal(lines[0].result.serverInfo.name, 'kestrel-data-mcp');
    assert.equal(lines[1].id, 2);
    assert.equal(lines[1].result.tools.length, 7);
    assert.equal(lines[2].error.code, -32700);
  });

  it('contains zero Unicode em dashes, en dashes, or non-Kestrel brand references across all package files', () => {
    const root = new URL('..', import.meta.url);
    const forbiddenTerms = [
      ['g', 'r', 'i', 'd', 'f', 'r', 'o', 'n', 't'].join(''),
      ['h', 'e', 'l', 'v', 'e'].join(''),
    ];
    const forbiddenPattern = new RegExp(`\\b(?:${forbiddenTerms.join('|')})\\b`, 'i');
    const files = [
      'README.md',
      'package.json',
      'LICENSE',
      'bin/kestrel-data-mcp.js',
      'src/index.js',
      'src/server.js',
      'src/tools.js',
      'src/apify.js',
      'src/handlers.js',
      'tests/mcp.test.js',
    ];
    for (const rel of files) {
      const content = fs.readFileSync(new URL(rel, root), 'utf8');
      assert.equal(
        /[\u2013\u2014]/.test(content),
        false,
        `Found forbidden Unicode em/en dash in ${rel}`,
      );
      assert.equal(
        forbiddenPattern.test(content),
        false,
        `Found disallowed brand/user reference in ${rel}`,
      );
    }
  });
});
