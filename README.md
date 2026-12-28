# Kestrel Data MCP Server (`kestrel-data-mcp`)

Zero-dependency Model Context Protocol (MCP) server and CLI built by **[Kestrel Data](https://kestreldata.pages.dev)** for Claude Desktop, Cursor, Windsurf, Claude Code, and any MCP-compatible AI agent.

Give your AI agent live structured access to **YouTube transcripts, real-time Google News market signals, 6-board remote tech jobs, iOS/Android App Store review pain points, multi-ATS company career boards, Website SEO/AI-Visibility audits, and US SEC EDGAR Form D startup funding**.

- **Zero Runtime Dependencies**: Pure Node.js ESM (`>=20`). Sub-100ms cold start via `npx`.
- **Dual-Mode Execution**:
  - **Zero-Config Free Mode (no API key needed)**: Instantly calls Kestrel Data's free public Edge APIs (`https://kestreldata.pages.dev/api/...`) and official public RSS/JSON endpoints.
  - **Full-Scale Apify PPE Mode (`APIFY_TOKEN` set)**: Routes directly to Kestrel Data's 5 live Pay-Per-Event Actors on the **[Apify Store](https://apify.com/kestreldata_dev)** for Residential-Proxy YouTube captions, 6-board remote job deduplication, Google Play + App Store review pain-point summaries, and 50,000-job custom ATS runs.

**Links:**
- Apify Store (Pay-Per-Event Actors): [https://apify.com/kestreldata_dev](https://apify.com/kestreldata_dev)
- Developer Docs & Live Free Edge APIs: [https://kestreldata.pages.dev](https://kestreldata.pages.dev)
- Contact: `kestreldata.dev@gmail.com`

---

## Available MCP Tools (7 Total)

### 5 Flagship Apify Store Intelligence Tools (Dual-Mode: Apify PPE + Free Fallback)

| MCP Tool | Apify Store Actor (`APIFY_TOKEN` Mode) | PPE Pricing | Zero-Config Free Fallback |
| :--- | :--- | :--- | :--- |
| `get_youtube_transcript` | [`kestreldata_dev/youtube-transcript-intelligence`](https://apify.com/kestreldata_dev/youtube-transcript-intelligence) | `$0.002` / video | Official YouTube oEmbed metadata + upgrade hint |
| `search_google_news` | [`kestreldata_dev/google-news-intelligence`](https://apify.com/kestreldata_dev/google-news-intelligence) | `$1.20-$2.00` / 1K articles | Direct official Google News RSS + 8 market signals (up to 15 items) |
| `search_remote_jobs` | [`kestreldata_dev/remote-jobs-intelligence`](https://apify.com/kestreldata_dev/remote-jobs-intelligence) | `$0.002` / job | Live [`kestreldata.pages.dev/api/jobs`](https://kestreldata.pages.dev/api/jobs?workplace=remote) Edge feed |
| `analyze_app_reviews` | [`kestreldata_dev/app-store-review-intelligence`](https://apify.com/kestreldata_dev/app-store-review-intelligence) | `$0.003` / app + `$0.0008` / review | Official Apple iTunes Lookup + public App Store RSS reviews |
| `search_ats_jobs` | [`kestreldata_dev/ats-jobs-intelligence`](https://apify.com/kestreldata_dev/ats-jobs-intelligence) | `$0.002` / job | Live [`kestreldata.pages.dev/api/jobs`](https://kestreldata.pages.dev/api/jobs) Greenhouse/Ashby/Lever feed |

### 2 Free Kestrel Edge Intelligence Tools (No API Key Required)

| MCP Tool | Live Kestrel Edge Endpoint | Capabilities |
| :--- | :--- | :--- |
| `audit_website_seo_ai` | [`GET /api/audit`](https://kestreldata.pages.dev/api/audit?url=https://stripe.com) | Live SEO, AI-Visibility (`llms.txt`, JSON-LD Schema.org, GPTBot/ClaudeBot rules), TTFB, 42+ tech signatures, and public contacts |
| `get_sec_form_d_funding` | [`GET /api/funding`](https://kestreldata.pages.dev/api/funding?days=10) | Live US SEC EDGAR Form D newly-funded operating startups with capital sold, offering size, industry, city/state, and executives |

---

## Quick Setup (Claude Desktop, Cursor, Windsurf, Claude Code)

### Option 1: Zero-Config Free Mode (No API Key)

#### Claude Desktop (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "kestrel-data": {
      "command": "npx",
      "args": ["-y", "kestrel-data-mcp"]
    }
  }
}
```

#### Cursor (`.cursor/mcp.json`) or Windsurf (`mcp_config.json`)

```json
{
  "mcpServers": {
    "kestrel-data": {
      "command": "npx",
      "args": ["-y", "kestrel-data-mcp"]
    }
  }
}
```

### Option 2: Full-Scale Apify Store PPE Mode (Recommended)

Add your Apify API token (`https://console.apify.com/account/integrations`) to unlock all 5 full-scale Apify Actors (Residential-Proxy YouTube transcripts, all 6 remote job boards, Google Play + App Store pain-point summaries, and custom Greenhouse/Lever/Ashby/SmartRecruiters/Workable boards):

```json
{
  "mcpServers": {
    "kestrel-data": {
      "command": "npx",
      "args": ["-y", "kestrel-data-mcp"],
      "env": {
        "APIFY_TOKEN": "apify_api_YOUR_TOKEN_HERE"
      }
    }
  }
}
```

### Running Directly From GitHub or Local Clone

```bash
git clone https://github.com/kestreldatadev-lgtm/kestrel-data-mcp.git
cd kestrel-data-mcp
npm test
node ./bin/kestrel-data-mcp.js --list-tools
```

---

## CLI Usage

Invoke any tool straight from your terminal without an MCP client:

```bash
# List all 7 tools
npx kestrel-data-mcp --list-tools

# Search live remote engineering jobs (zero-config Edge API or 6-board Apify Actor with APIFY_TOKEN)
npx kestrel-data-mcp --call search_remote_jobs '{"keywords":["typescript"],"minSalaryUsd":150000,"maxResults":10}'

# Pull Google News AI funding & security headlines with deterministic market signals
npx kestrel-data-mcp --call search_google_news '{"queries":["AI startup funding"],"timeframe":"7d","maxResults":10}'

# Audit any public website for SEO, llms.txt, JSON-LD, and tech stack
npx kestrel-data-mcp --call audit_website_seo_ai '{"url":"https://stripe.com"}'

# Query live US SEC EDGAR Form D startup raises
npx kestrel-data-mcp --call get_sec_form_d_funding '{"days":7,"limit":10}'

# Extract a YouTube transcript with keyword deep links (set APIFY_TOKEN for full captions)
APIFY_TOKEN=apify_api_... npx kestrel-data-mcp --call get_youtube_transcript '{"videos":["https://www.youtube.com/watch?v=dQw4w9WgXcQ"],"searchKeyword":"never"}'
```

---

## Tool Schemas & Example Outputs

### 1. `get_youtube_transcript`
- **Required:** `videos: string[]` (watch URLs, `youtu.be`, `/shorts/`, or 11-char IDs)
- **Optional:** `languages: string[]` (default `["en"]`), `includeTimestamps: boolean` (default `false`), `includeSrt: boolean` (default `false`), `searchKeyword: string`
- **Docs:** [https://kestreldata.pages.dev/tools/youtube-transcript-api/](https://kestreldata.pages.dev/tools/youtube-transcript-api/)

### 2. `search_google_news`
- **Optional:** `queries: string[]`, `topics: string[]` (`WORLD`, `NATION`, `BUSINESS`, `TECHNOLOGY`, `ENTERTAINMENT`, `SPORTS`, `SCIENCE`, `HEALTH`), `timeframe: "" | "1h" | "1d" | "7d" | "30d"`, `language: string`, `country: string`, `maxResults: integer` (1-200)
- **Docs:** [https://kestreldata.pages.dev/tools/google-news-scraper/](https://kestreldata.pages.dev/tools/google-news-scraper/)

Example output (`search_google_news`):
```json
{
  "provider": "Kestrel Data",
  "mode": "apify_actor",
  "actor": "kestreldata_dev/google-news-intelligence",
  "storeUrl": "https://apify.com/kestreldata_dev/google-news-intelligence",
  "count": 1,
  "items": [
    {
      "cleanTitle": "Acme AI raises $45M Series B for cloud security automation",
      "url": "https://news.google.com/rss/articles/...",
      "publishedAtIso": "2026-12-28T14:10:00.000Z",
      "sourceName": "TechCrunch",
      "sourceDomain": "techcrunch.com",
      "queryOrTopic": "AI startup funding",
      "signals": ["funding", "security_incident"]
    }
  ]
}
```

### 3. `search_remote_jobs`
- **Optional:** `keywords: string[]`, `excludeKeywords: string[]`, `sources: string[]`, `region: "any" | "worldwide" | "us_only" | "americas" | "europe" | "apac"`, `minSalaryUsd: integer`, `requireSalary: boolean`, `seniority: string[]`, `maxResults: integer`
- **Docs:** [https://kestreldata.pages.dev/tools/remote-jobs-api/](https://kestreldata.pages.dev/tools/remote-jobs-api/)

### 4. `analyze_app_reviews`
- **Required:** At least one entry in `iosApps: string[]` or `androidApps: string[]`
- **Optional:** `country: string` (default `"us"`), `lang: string` (default `"en"`), `maxReviewsPerApp: integer` (0-200), `sort: "newest" | "helpful"`, `minRating: integer` (1-5), `maxRating: integer` (1-5)
- **Docs:** [https://kestreldata.pages.dev/tools/app-store-reviews-api/](https://kestreldata.pages.dev/tools/app-store-reviews-api/)

### 5. `search_ats_jobs`
- **Optional:** `companies: string[]` (URLs or `provider:slug`), `keywords: string[]`, `excludeKeywords: string[]`, `providers: string[]` (`greenhouse`, `lever`, `ashby`, `smartrecruiters`, `workable`), `remoteOnly: boolean`, `minSalaryUsd: integer`, `includeDescription: boolean`, `maxTotalJobs: integer`
- **Docs:** [https://kestreldata.pages.dev/tools/ats-jobs-scraper/](https://kestreldata.pages.dev/tools/ats-jobs-scraper/)

### 6. `audit_website_seo_ai`
- **Required:** `url: string` (`http://` or `https://`)

### 7. `get_sec_form_d_funding`
- **Optional:** `days: integer` (1-60), `limit: integer` (1-25), `query: string`, `includeFunds: boolean`, `minSoldUsd: integer`

---

## Development & Testing

```bash
npm test
```

Runs the full `node --test` unit and stdio transport integration test suite covering `initialize`, `ping`, `tools/list`, `tools/call` routing (both Apify PPE mode and zero-config Edge API / RSS fallback mode), JSON Schema input validation, JSON-RPC error codes, and stdout protocol purity.

## License

MIT License. Copyright (c) 2026 [Kestrel Data](https://kestreldata.pages.dev).
