import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { SERVER_INFO, TOOLS } from '../src/index.js';
import { buildPainPointReport } from '../examples/competitor-app-pain-radar.js';
import { chunkTranscript } from '../examples/youtube-rag-pipeline.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
}

function readJson(relPath) {
  return JSON.parse(readText(relPath));
}

function walkRepoFiles(dir, relPrefix = '') {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const fullPath = path.join(dir, entry.name);
    const relPath = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      results.push(...walkRepoFiles(fullPath, relPath));
    } else if (entry.isFile()) {
      results.push(relPath);
    }
  }
  return results;
}

describe('MCP discovery manifests (server.json, smithery.yaml, glama.json, mcp.json)', () => {
  it('validates server.json against official MCP Registry manifest requirements', () => {
    const pkg = readJson('package.json');
    const manifest = readJson('server.json');

    assert.equal(
      manifest.$schema,
      'https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json',
    );
    assert.equal(manifest.name, 'io.github.kestreldatadev-lgtm/kestrel-data-mcp');
    assert.equal(manifest.name, pkg.mcpName);
    assert.equal(manifest.version, pkg.version);
    assert.equal(manifest.version, SERVER_INFO.version);
    assert.ok(
      typeof manifest.description === 'string' && manifest.description.length > 10 && manifest.description.length <= 100,
      `server.json description must be <= 100 chars (got ${manifest.description?.length})`,
    );
    assert.equal(manifest.websiteUrl, 'https://kestreldata.pages.dev');
    assert.equal(manifest.repository.source, 'github');
    assert.equal(manifest.repository.url, 'https://github.com/kestreldatadev-lgtm/kestrel-data-mcp');

    assert.ok(Array.isArray(manifest.packages) && manifest.packages.length >= 1);
    const npmPkg = manifest.packages[0];
    assert.equal(npmPkg.registryType, 'npm');
    assert.equal(npmPkg.identifier, 'kestrel-data-mcp');
    assert.equal(npmPkg.version, pkg.version);
    assert.equal(npmPkg.transport.type, 'stdio');

    const apifyEnv = npmPkg.environmentVariables.find((v) => v.name === 'APIFY_TOKEN');
    assert.ok(apifyEnv, 'server.json must declare optional APIFY_TOKEN environmentVariable');
    assert.equal(apifyEnv.isRequired, false);
    assert.equal(apifyEnv.isSecret, true);
  });

  it('validates smithery.yaml structure and executes its commandFunction lambda cleanly', () => {
    const yaml = readText('smithery.yaml');
    assert.match(yaml, /^startCommand:/m);
    assert.match(yaml, /^\s{2}type:\s*stdio$/m);
    assert.match(yaml, /^\s{2}configSchema:/m);
    assert.match(yaml, /^\s{6}apifyToken:/m);
    assert.match(yaml, /^\s{2}commandFunction:\s*\|-$/m);
    assert.match(yaml, /^\s{2}exampleConfig:/m);

    const fnMatch = yaml.match(/commandFunction:\s*\|-\r?\n([\s\S]*?)\r?\n\s{2}exampleConfig:/);
    assert.ok(fnMatch, 'Could not extract commandFunction JS body from smithery.yaml');
    const jsSource = fnMatch[1].replace(/^ {4}/gm, '');
    const commandFn = new Function(`return (${jsSource});`)();

    const freeCmd = commandFn({});
    assert.equal(freeCmd.command, 'node');
    assert.deepEqual(freeCmd.args, ['bin/kestrel-data-mcp.js']);
    assert.deepEqual(freeCmd.env, {});

    const paidCmd = commandFn({
      apifyToken: 'apify_api_demo',
      edgeApiBase: 'https://kestreldata.pages.dev',
    });
    assert.equal(paidCmd.command, 'node');
    assert.deepEqual(paidCmd.args, ['bin/kestrel-data-mcp.js']);
    assert.equal(paidCmd.env.APIFY_TOKEN, 'apify_api_demo');
    assert.equal(paidCmd.env.KESTREL_EDGE_API_BASE, 'https://kestreldata.pages.dev');
  });

  it('validates glama.json, mcp.json, and .well-known/mcp.json', () => {
    const glama = readJson('glama.json');
    assert.equal(glama.$schema, 'https://glama.ai/mcp/schemas/server.json');
    assert.deepEqual(glama.maintainers, ['kestreldatadev-lgtm']);

    const mcpExample = readJson('mcp.json');
    assert.equal(mcpExample.mcpServers['kestrel-data'].command, 'npx');
    assert.deepEqual(mcpExample.mcpServers['kestrel-data'].args, ['-y', 'github:kestreldatadev-lgtm/kestrel-data-mcp']);

    const wellKnown = readJson('.well-known/mcp.json');
    assert.equal(wellKnown.name, 'kestrel-data-mcp');
    assert.equal(wellKnown.version, SERVER_INFO.version);
    assert.equal(wellKnown.provider.homepage, 'https://kestreldata.pages.dev');
    assert.equal(wellKnown.provider.apifyStore, 'https://apify.com/kestreldata_dev');
    assert.equal(wellKnown.tools.length, TOOLS.length);
    const listedNames = wellKnown.tools.map((t) => t.name);
    for (const tool of TOOLS) {
      assert.ok(listedNames.includes(tool.name), `.well-known/mcp.json missing tool ${tool.name}`);
    }
  });

  it('validates package.json distribution metadata and keywords', () => {
    const pkg = readJson('package.json');
    assert.equal(pkg.homepage, 'https://kestreldata.pages.dev');
    assert.equal(pkg.repository.url, 'https://github.com/kestreldatadev-lgtm/kestrel-data-mcp.git');
    assert.equal(pkg.bugs.url, 'https://github.com/kestreldatadev-lgtm/kestrel-data-mcp/issues');
    assert.equal(pkg.bin['kestrel-data-mcp'], './bin/kestrel-data-mcp.js');
    assert.equal(pkg.author, 'Kestrel Data <kestreldata.dev@gmail.com> (https://kestreldata.pages.dev)');

    const requiredKeywords = [
      'mcp',
      'model-context-protocol',
      'apify',
      'youtube-transcript',
      'google-news',
      'app-store-reviews',
      'remote-jobs',
      'sec-form-d',
      'seo-audit',
      'ai-agents',
    ];
    for (const kw of requiredKeywords) {
      assert.ok(pkg.keywords.includes(kw), `package.json missing keyword "${kw}"`);
    }

    for (const requiredFile of ['bin/', 'src/', 'examples/', 'server.json', 'smithery.yaml', 'glama.json', 'mcp.json']) {
      assert.ok(pkg.files.includes(requiredFile), `package.json files[] missing "${requiredFile}"`);
    }
  });
});

describe('Example workflow scripts and README distribution links', () => {
  it('passes node --check syntax validation on every JS file in the repository', () => {
    const jsFiles = walkRepoFiles(ROOT_DIR).filter((rel) => rel.endsWith('.js') || rel.endsWith('.mjs'));
    assert.ok(jsFiles.length >= 10, `Expected >= 10 JS files, found ${jsFiles.length}`);

    for (const rel of jsFiles) {
      execFileSync(process.execPath, ['--check', path.join(ROOT_DIR, rel)], {
        stdio: 'pipe',
      });
    }
  });

  it('runs --help cleanly on all 3 example workflow scripts and verifies helper utilities', () => {
    const exampleFiles = [
      'examples/youtube-rag-pipeline.js',
      'examples/competitor-app-pain-radar.js',
      'examples/hiring-and-funding-intel.js',
    ];

    for (const rel of exampleFiles) {
      const out = execFileSync(process.execPath, [path.join(ROOT_DIR, rel), '--help'], {
        encoding: 'utf8',
      });
      assert.match(out, /apify\.com\/kestreldata_dev/);
      assert.match(out, /kestreldata\.pages\.dev/);
    }

    const chunks = chunkTranscript('one two three four five six seven eight nine ten', {
      chunkWords: 4,
      overlapWords: 1,
    });
    assert.equal(chunks.length, 3);
    assert.equal(chunks[0].text, 'one two three four');

    const report = buildPainPointReport([
      { store: 'apple_app_store', rating: 1, appVersion: '9.0.1', urgencyScore: 90, themes: ['crash_stability'], primaryTheme: 'crash_stability', text: 'Crash on launch' },
      { store: 'google_play', rating: 2, appVersion: '9.0.1', urgencyScore: 60, themes: ['crash_stability', 'login_account'], primaryTheme: 'crash_stability', text: 'Logged out' },
    ]);
    assert.equal(report.analyzedLowStarReviews, 2);
    assert.equal(report.topThemes[0].theme, 'crash_stability');
    assert.equal(report.hotspotVersions[0].appVersion, '9.0.1');
  });

  it('verifies README.md includes badges, all 6 client configs, all 5 docs URLs, and all 5 Apify Actor URLs', () => {
    const readme = readText('README.md');

    for (const clientHeading of [
      'Claude Desktop',
      'Cursor',
      'Windsurf',
      'Claude Code',
      'VS Code Copilot',
      'Antigravity',
    ]) {
      assert.ok(readme.includes(clientHeading), `README.md missing setup block for ${clientHeading}`);
    }

    const requiredUrls = [
      'https://kestreldata.pages.dev/tools/youtube-transcript-api/',
      'https://kestreldata.pages.dev/tools/google-news-scraper/',
      'https://kestreldata.pages.dev/tools/remote-jobs-api/',
      'https://kestreldata.pages.dev/tools/app-store-reviews-api/',
      'https://kestreldata.pages.dev/tools/ats-jobs-scraper/',
      'https://apify.com/kestreldata_dev/youtube-transcript-intelligence',
      'https://apify.com/kestreldata_dev/google-news-intelligence',
      'https://apify.com/kestreldata_dev/remote-jobs-intelligence',
      'https://apify.com/kestreldata_dev/app-store-review-intelligence',
      'https://apify.com/kestreldata_dev/ats-jobs-intelligence',
    ];
    for (const url of requiredUrls) {
      assert.ok(readme.includes(url), `README.md missing required funnel URL: ${url}`);
    }
  });
});

describe('Repo-wide typography and brand isolation hygiene', () => {
  it('contains zero Unicode em dashes, en dashes, or personal/unrelated brand leaks across EVERY repo file', () => {
    const forbiddenTerms = [
      ['g', 'r', 'i', 'd', 'f', 'r', 'o', 'n', 't'].join(''),
      ['t', 'y', 'l', 'e', 'r'].join(''),
      ['h', 'e', 'l', 'v', 'e'].join(''),
      ['n', 'i', 'n', 'e', 'b', 'o', 'x'].join(''),
    ];
    const forbiddenPattern = new RegExp(`\\b(?:${forbiddenTerms.join('|')})\\b`, 'i');

    const allFiles = walkRepoFiles(ROOT_DIR);
    assert.ok(allFiles.length >= 16, `Expected >= 16 files in repo, found ${allFiles.length}`);

    for (const rel of allFiles) {
      const content = readText(rel);
      assert.equal(
        /[\u2013\u2014]/.test(content),
        false,
        `Found forbidden Unicode em/en dash in ${rel}`,
      );
      assert.equal(
        forbiddenPattern.test(content),
        false,
        `Found disallowed personal or unrelated brand mention in ${rel}`,
      );
    }
  });
});
