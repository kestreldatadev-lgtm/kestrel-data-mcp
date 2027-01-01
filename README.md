# Kestrel Data MCP Server (`kestrel-data-mcp`)

[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![Node.js >= 18](https://img.shields.io/badge/Node-%3E%3D18-339933.svg)](https://nodejs.org)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-0ea5e9.svg)](./package.json)
[![MCP Compatible](https://img.shields.io/badge/MCP-Compatible-6366f1.svg)](./server.json)
[![Add to Claude](https://img.shields.io/badge/Add_to-Claude-D97757?logo=claude&logoColor=white)](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Kestrel%20Data&connectorUrl=https%3A%2F%2Fkestreldata.pages.dev%2Fapi%2Fmcp)
[![Glama MCP Server](https://glama.ai/mcp/servers/kestreldatadev-lgtm/kestrel-data-mcp/badges/score.svg)](https://glama.ai/mcp/servers/kestreldatadev-lgtm/kestrel-data-mcp)
[![mcptry Score: 95/100](https://img.shields.io/badge/mcptry-95%2F100_%C2%B7_30ms_%C2%B7_Security_A-10b981.svg)](https://mcptry.com/servers/io.github.kestreldatadev-lgtm/kestrel-data-mcp)
[![Apify Store: 5 Live Actors](https://img.shields.io/badge/Apify_Store-5_Live_Actors-ff9012.svg)](https://apify.com/kestreldata_dev)
[![Live Docs & Edge APIs](https://img.shields.io/badge/Docs-kestreldata.pages.dev-111827.svg)](https://kestreldata.pages.dev)

Zero-dependency Model Context Protocol (MCP) server and CLI built by **[Kestrel Data](https://kestreldata.pages.dev)** for **Claude Desktop, Cursor, Windsurf, Claude Code, VS Code Copilot, Antigravity**, and any MCP-compatible AI agent.

Give your AI agent live, structured access to **YouTube transcripts, real-time Google News market signals, 6-board remote tech jobs, iOS & Android App Store review pain points, 5-provider ATS career boards, Website SEO/AI-Visibility audits, and US SEC EDGAR Form D startup funding**.

- **Zero-Install Remote MCP (Streamable HTTP)**: Connect directly to `https://kestreldata.pages.dev/api/mcp` with zero API keys required (`2025-03-26` / `2024-11-05` JSON-RPC 2.0, full 7/7 live tools, Official MCP Registry `io.github.kestreldatadev-lgtm/kestrel-data-mcp`, Glama Grade A) in Claude Connectors, Cursor, Windsurf, or VS Code.
- **Zero Runtime Dependencies**: Pure Node.js ESM (`>=18`). Sub-100ms cold start via `npx` or non-root Alpine `Dockerfile`.
- **Dual-Mode Execution**:
  - **Zero-Config Free Mode (no API key required)**: Calls Kestrel Data's free public Edge APIs (`https://kestreldata.pages.dev/api/...`) and official public RSS/JSON endpoints immediately out of the box.
  - **Full-Scale Apify Pay-Per-Event Mode (`APIFY_TOKEN` set)**: Routes directly to Kestrel Data's 5 live Pay-Per-Event Actors on the **[Apify Store](https://apify.com/kestreldata_dev)** for Residential-Proxy YouTube captions, 6-board remote job deduplication, Google Play + App Store review pain-point summaries, 500-article Google News runs, and 50,000-job custom ATS extractions.
- **Registry & Directory Ready**: Ships with official [`server.json`](./server.json) (MCP Registry), [`smithery.yaml`](./smithery.yaml) (Smithery 1-click), [`glama.json`](./glama.json) + non-root [`Dockerfile`](./Dockerfile) (Glama Inspection), [`SECURITY.md`](./SECURITY.md), [`mcp.json`](./mcp.json), and [`.well-known/mcp.json`](./.well-known/mcp.json).

**Quick Links:**
- **Public Remote MCP Endpoint (Zero Install, Zero Auth, Streamable HTTP):** `https://kestreldata.pages.dev/api/mcp` ([1-Click Add to Claude](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Kestrel%20Data&connectorUrl=https%3A%2F%2Fkestreldata.pages.dev%2Fapi%2Fmcp) · [Setup & Live Tester](https://kestreldata.pages.dev/tools/mcp-server/))
- **Glama MCP Listing & Inspector:** [https://glama.ai/mcp/servers/kestreldatadev-lgtm/kestrel-data-mcp](https://glama.ai/mcp/servers/kestreldatadev-lgtm/kestrel-data-mcp) (browse tools, inspect quality score, and test online via Glama MCP Inspector)
- **Apify Store (5 Live Pay-Per-Event Actors):** [https://apify.com/kestreldata_dev](https://apify.com/kestreldata_dev)
- **1-Click Always-On Railway Worker + 5 Ready-to-Import n8n Templates (MIT):** [kestrel-ai-briefing-worker](https://kestreldata.pages.dev/api/go?slug=starter-worker&src=github&v=mcp-readme) (deploys in 45s on [Railway with $20 Free Credit](https://kestreldata.pages.dev/api/go?slug=partner-railway&src=github&v=mcp-readme) + optional [ElevenLabs Flash MP3 Audio](https://kestreldata.pages.dev/api/go?slug=partner-elevenlabs&src=github&v=mcp-readme))
- **Developer Docs & Free Edge APIs:** [https://kestreldata.pages.dev](https://kestreldata.pages.dev)
- **LLM Index (`llms.txt`):** [https://kestreldata.pages.dev/llms.txt](https://kestreldata.pages.dev/llms.txt)
- **Contact:** `kestreldata.dev@gmail.com`

---

## Complete 7-Tool Comparison Table

| MCP Tool | Live Docs Page | Live Apify Store Actor | Pay-Per-Event Pricing | Zero-Config Free Fallback |
| :--- | :--- | :--- | :--- | :--- |
| `get_youtube_transcript` | [YouTube Transcript Scraper Docs](https://kestreldata.pages.dev/tools/youtube-transcript-api/) | [`kestreldata_dev/youtube-transcript-intelligence`](https://apify.com/kestreldata_dev/youtube-transcript-intelligence) | `$0.0005` / transcript (`$0.50`/1K) | Official YouTube oEmbed + edge caption preview + upgrade hint |
| `search_google_news` | [Google News Scraper Docs](https://kestreldata.pages.dev/tools/google-news-scraper/) | [`kestreldata_dev/google-news-intelligence`](https://apify.com/kestreldata_dev/google-news-intelligence) | `$0.0009` / article (`$0.90`/1K) | Official Google News RSS + 8 market signals (up to 15 items) |
| `search_remote_jobs` | [Remote Jobs Scraper Docs](https://kestreldata.pages.dev/tools/remote-jobs-api/) | [`kestreldata_dev/remote-jobs-intelligence`](https://apify.com/kestreldata_dev/remote-jobs-intelligence) | `$0.0008` / job (`$0.80`/1K) | Live Remotive/Himalayas & [`/api/jobs?workplace=remote`](https://kestreldata.pages.dev/api/jobs?workplace=remote) Edge feed |
| `analyze_app_reviews` | [App Store & Google Play Reviews Scraper Docs](https://kestreldata.pages.dev/tools/app-store-reviews-api/) | [`kestreldata_dev/app-store-review-intelligence`](https://apify.com/kestreldata_dev/app-store-review-intelligence) | `$0.001` / app + `$0.00025` / review (`$0.25`/1K) | Official Apple iTunes Lookup + public App Store RSS reviews |
| `search_ats_jobs` | [Greenhouse, Lever & Ashby Jobs Scraper Docs](https://kestreldata.pages.dev/tools/ats-jobs-scraper/) | [`kestreldata_dev/ats-jobs-intelligence`](https://apify.com/kestreldata_dev/ats-jobs-intelligence) | `$0.0008` / job (`$0.80`/1K) | Live [`/api/jobs`](https://kestreldata.pages.dev/api/jobs) Greenhouse/Ashby/Lever Edge feed |
| `audit_website_seo_ai` | [Live AI Visibility & SEO Checker](https://kestreldata.pages.dev/tools/ai-visibility-checker/) | Free Public Edge API | `$0.00` (no key needed) | Live [`GET /api/audit`](https://kestreldata.pages.dev/api/audit?url=https://stripe.com) (SSR HTML, `llms.txt` Soft-404, `ard.json`, 5 AI bots, JSON-LD, TTFB, 42+ tech) |
| `get_sec_form_d_funding` | [Live SEC Form D Feed Docs](https://kestreldata.pages.dev/) | Free Public Edge API | `$0.00` (no key needed) | Live [`GET /api/funding`](https://kestreldata.pages.dev/api/funding?days=10&limit=10) (US SEC EDGAR Form D startups) |

> **Want to unlock all 5 Apify Actors at full scale?** Grab a free Apify API token at [console.apify.com/account/integrations](https://console.apify.com/account/integrations) and pass it as `APIFY_TOKEN` below. Filtered-out items and missing YouTube captions cost `$0.00`.

---

## Ready-to-Import n8n Workflow JSON Templates (5/5 Live Actors)

Import any template straight into n8n (`Workflows -> Import from File`) or self-host the 1-click MIT worker repo ([`kestrel-ai-briefing-worker`](https://kestreldata.pages.dev/api/go?slug=starter-worker&src=github&v=mcp-readme)):

| n8n Workflow JSON | Target Apify PPE Actor | Pricing / 1K |
| :--- | :--- | :---: |
| [n8n-youtube-transcript-rag.json](https://kestreldata.pages.dev/templates/n8n-youtube-transcript-rag.json) | `kestreldata_dev/youtube-transcript-intelligence` | `$0.50` (`$0` on missing captions) |
| [n8n-app-store-1star-slack-alert.json](https://kestreldata.pages.dev/templates/n8n-app-store-1star-slack-alert.json) | `kestreldata_dev/app-store-review-intelligence` | `$0.25` (iOS + Android + 10 themes) |
| [n8n-google-news-market-signals.json](https://kestreldata.pages.dev/templates/n8n-google-news-market-signals.json) | `kestreldata_dev/google-news-intelligence` | `$0.90` (0 CAPTCHAs + 8 signals) |
| [n8n-remote-tech-jobs-usd-alert.json](https://kestreldata.pages.dev/templates/n8n-remote-tech-jobs-usd-alert.json) | `kestreldata_dev/remote-jobs-intelligence` | `$0.80` (6 boards + USD salaries) |
| [n8n-ats-greenhouse-ashby-salary-monitor.json](https://kestreldata.pages.dev/templates/n8n-ats-greenhouse-ashby-salary-monitor.json) | `kestreldata_dev/ats-jobs-intelligence` | `$0.80` (5 official ATS JSON APIs) |

---

## Empirical Engineering Benchmarks & Production Stack

Every architectural claim behind `kestrel-data-mcp` is published with reproducible cost math and live crawl datasets:

- **[5 Official ATS JSON APIs Benchmarked (2,791 Jobs, 38.08 MB Raw -> -92.8% Bloat)](https://kestreldata.pages.dev/research/ats-json-api-payload-bloat-salary-benchmark/):** Live Jan 1 benchmark across Greenhouse, Ashby, Lever, SmartRecruiters, and Workable (`13.97 KB/job` raw -> `1.00 KB/job` compact, `$232.5K` median USD salary).
- **[4.41 Hours of AI Lectures Indexed in 13.4s (-65.2% JSON Bloat, 636x Cheaper Than Whisper)](https://kestreldata.pages.dev/research/youtube-lecture-transcript-compression-benchmark/):** Live Apify Cloud extraction of `49,096` words across Karpathy and 3Blue1Brown talks (`$0.0025` PPE vs. `$1.59` Whisper).
- **[Why Serverless Edge MCP Tools Silently Return Empty Arrays (146ms-8.7s Benchmark)](https://kestreldata.pages.dev/research/cloudflare-edge-mcp-silent-empty-array-fallbacks/):** Production Cloudflare Workers 4-tier Apple review and 3-tier RSS failover telemetry.
- **[472 Live Google News Articles in 460ms (202 Domains, Zero CAPTCHAs)](https://kestreldata.pages.dev/research/google-news-rss-market-signals-audit/):** Replacing `$449/mo` News APIs with zero-CAPTCHA RSS and deterministic market signals.
- **[App Store Rating Inflation Audit (300 Live iOS Reviews, 4.68 vs 3.20 Star Gap)](https://kestreldata.pages.dev/research/app-store-rating-inflation-audit/):** Why 4.7-star badges hide 46%-64% 1-star regression waves (`$0.25/1K` API).
- **[6-Board Remote Tech Jobs Audit (284 Roles, 1.0% Overlap, $140K Median)](https://kestreldata.pages.dev/research/remote-tech-jobs-6-board-salary-audit/):** Why single-board scrapers miss 65%+ of remote tech roles.
- **[Replacing $300/mo B2B Funding & Hiring Feeds with Zero-Auth SEC Form D + ATS MCP](https://kestreldata.pages.dev/research/sec-form-d-ats-salary-mcp-benchmark/):** Live dataset covering `$222.8M` across 22 operating SEC Form D filings and 202 Greenhouse/Ashby AI roles (`$317K` median midpoint).
- **[5 Open-Source AI & MCP Repos That Hit 114K Stars in 28 Days ($1,800+/yr SaaS Savings)](https://kestreldata.pages.dev/research/open-source-ai-mcp-breakout-2027/):** Live Dec 30 GitHub API benchmark (`freefall`, `sculta`, `opensky`, `alma`, `blood-browser`) with exact Railway + ElevenLabs + MCP self-hosting math.
- **[YouTube Transcript RAG Pipelines in 2026 ($0.50/1K vs. $90 Whisper API)](https://kestreldata.pages.dev/research/youtube-transcript-rag-benchmark/):** Exact 1,000-video (250 audio hours) extraction and token cost comparison plus copy-paste Python/MCP ingestion (`examples/youtube-rag-pipeline.js`).
- **[MCP + Pay-Per-Event Scrapers vs. Raw Long-Context Prompts ($300 vs. $7.20/1K)](https://kestreldata.pages.dev/research/mcp-vs-custom-scrapers-cost-math/):** Why stuffing raw web HTML into a 100K-token window burns 97.6% more spend than structured MCP tools.
- **[AI Search Visibility Across 110 US Business Websites](https://kestreldata.pages.dev/research/smb-ai-visibility-benchmark/):** Live crawl findings (`65.7%` missing `/llms.txt`, `52.0%` zero analytics, `32.4%` no JSON-LD) measured with our free `audit_website_seo_ai` tool.
- **Recommended Cloud & Voice Stack for Deployed Agents:**
  - [Deploy MCP & AI Workers on Railway ($20 Free Credit)](https://kestreldata.pages.dev/api/go?slug=partner-railway&src=github&v=mcp-readme) (skip VPS/Nginx setup, Git-push auto-HTTPS)
  - [Build Sub-350ms AI Voice Agents on ElevenLabs (Free API Tier)](https://kestreldata.pages.dev/api/go?slug=partner-elevenlabs&src=github&v=mcp-readme)
  - *(Disclosure: Partner links such as Railway and ElevenLabs support Kestrel Data at no extra cost to you.)*

---

## 1-Click Setup for Every MCP Client

Connect directly to the **hosted Remote MCP endpoint** (`https://kestreldata.pages.dev/api/mcp`, Streamable HTTP, zero auth) or run locally via `npx` (works with **no API key** in free mode or at full Pay-Per-Event scale when `APIFY_TOKEN` is supplied).

### 0. Zero-Install Remote MCP (Streamable HTTP)

Use in Claude Connectors, Cursor, Windsurf, VS Code, or any MCP `2025-03-26` / `2024-11-05` HTTP client:

```json
{
  "mcpServers": {
    "kestrel-data-remote": {
      "type": "http",
      "url": "https://kestreldata.pages.dev/api/mcp"
    }
  }
}
```

### 1. Claude Desktop

Add to `claude_desktop_config.json` (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS or `%APPDATA%\Claude\claude_desktop_config.json` on Windows):

```json
{
  "mcpServers": {
    "kestrel-data": {
      "command": "npx",
      "args": ["-y", "github:kestreldatadev-lgtm/kestrel-data-mcp"],
      "env": {
        "APIFY_TOKEN": "apify_api_OPTIONAL_FOR_FULL_SCALE"
      }
    }
  }
}
```

### 2. Cursor

Add to `.cursor/mcp.json` (project-level) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "kestrel-data": {
      "command": "npx",
      "args": ["-y", "github:kestreldatadev-lgtm/kestrel-data-mcp"],
      "env": {
        "APIFY_TOKEN": "apify_api_OPTIONAL_FOR_FULL_SCALE"
      }
    }
  }
}
```

### 3. Windsurf

Add to `~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "kestrel-data": {
      "command": "npx",
      "args": ["-y", "github:kestreldatadev-lgtm/kestrel-data-mcp"],
      "env": {
        "APIFY_TOKEN": "apify_api_OPTIONAL_FOR_FULL_SCALE"
      }
    }
  }
}
```

### 4. Claude Code

Install in one command from your terminal:

```bash
# Zero-config free mode
claude mcp add kestrel-data -- npx -y github:kestreldatadev-lgtm/kestrel-data-mcp

# Full-scale Apify PPE mode
claude mcp add -e APIFY_TOKEN=apify_api_YOUR_TOKEN kestrel-data -- npx -y github:kestreldatadev-lgtm/kestrel-data-mcp
```

Or commit a shared `.mcp.json` at the root of your repository:

```json
{
  "mcpServers": {
    "kestrel-data": {
      "command": "npx",
      "args": ["-y", "github:kestreldatadev-lgtm/kestrel-data-mcp"]
    }
  }
}
```

### 5. VS Code Copilot

Add to `.vscode/mcp.json` in your workspace (prompts securely for an optional `APIFY_TOKEN` on first run):

```json
{
  "inputs": [
    {
      "type": "promptString",
      "id": "kestrel-apify-token",
      "description": "Optional Apify API token for full-scale Kestrel Data Actors (leave empty for free mode)",
      "password": true
    }
  ],
  "servers": {
    "kestrel-data": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "github:kestreldatadev-lgtm/kestrel-data-mcp"],
      "env": {
        "APIFY_TOKEN": "${input:kestrel-apify-token}"
      }
    }
  }
}
```

### 6. Antigravity

Add to `~/.gemini/config/mcp_config.json` (or your workspace Antigravity MCP config):

```json
{
  "mcpServers": {
    "kestrel-data": {
      "command": "npx",
      "args": ["-y", "github:kestreldatadev-lgtm/kestrel-data-mcp"],
      "env": {
        "APIFY_TOKEN": "apify_api_OPTIONAL_FOR_FULL_SCALE"
      }
    }
  }
}
```

### Direct Apify MCP Server Alternative

Prefer hosted remote SSE/HTTP MCP without running `npx` locally? Connect any MCP client to `https://mcp.apify.com` and enable Kestrel Data's 5 published Actors directly:
- `kestreldata_dev/youtube-transcript-intelligence`
- `kestreldata_dev/google-news-intelligence`
- `kestreldata_dev/remote-jobs-intelligence`
- `kestreldata_dev/app-store-review-intelligence`
- `kestreldata_dev/ats-jobs-intelligence`

---

## Runnable Commercial Workflow Examples (`examples/`)

This repository includes 3 zero-dependency Node.js (`>=18`) commercial workflow scripts ready to run directly against `kestreldata_dev/*`:

| Workflow Script | Target Actors & APIs | Commercial Use Case |
| :--- | :--- | :--- |
| [`examples/youtube-rag-pipeline.js`](./examples/youtube-rag-pipeline.js) | `kestreldata_dev/youtube-transcript-intelligence` | Extract YouTube transcripts, chapter splits, and keyword timestamp links, then chunk `fullText` into overlapping windows for RAG / vector DB ingestion. |
| [`examples/competitor-app-pain-radar.js`](./examples/competitor-app-pain-radar.js) | `kestreldata_dev/app-store-review-intelligence` | Pull 1-star and 2-star iOS + Google Play competitor reviews, rank pain-point themes (`crash_stability`, `pricing_subscription`, `login_account`), and surface hotspot versions. |
| [`examples/hiring-and-funding-intel.js`](./examples/hiring-and-funding-intel.js) | `kestreldata_dev/ats-jobs-intelligence`, `kestreldata_dev/remote-jobs-intelligence`, `kestreldata_dev/google-news-intelligence`, SEC Form D Edge API | Build a live B2B outbound & recruiting intelligence brief combining newly funded SEC Form D startups, high-salary engineering jobs, and funding/M&A news signals. |

```bash
# 1. YouTube RAG Transcript Pipeline ($0.0005/transcript, $0.50/1K with APIFY_TOKEN, or free oEmbed fallback)
APIFY_TOKEN=apify_api_... node examples/youtube-rag-pipeline.js UF8uR6Z6KLc --keyword "connecting"

# 2. Competitor App 1-Star Pain-Point Radar ($0.001/app + $0.00025/review, $0.25/1K with APIFY_TOKEN, or free iOS RSS fallback)
APIFY_TOKEN=apify_api_... node examples/competitor-app-pain-radar.js --ios 1232780281 --android notion.id --max-rating 2

# 3. Tech Hiring & SEC Funding Intelligence Brief (works zero-config or full-scale with APIFY_TOKEN)
node examples/hiring-and-funding-intel.js --keyword "ai" --min-salary 160000 --days 10
```

---

## CLI Usage

Invoke any of the 7 tools straight from your shell without an MCP client:

```bash
# List all 7 tools
npx -y github:kestreldatadev-lgtm/kestrel-data-mcp --list-tools

# Extract a YouTube transcript with keyword deep links ($0.0005/transcript, $0.50/1K with APIFY_TOKEN)
APIFY_TOKEN=apify_api_... npx -y github:kestreldatadev-lgtm/kestrel-data-mcp --call get_youtube_transcript '{"videos":["https://www.youtube.com/watch?v=UF8uR6Z6KLc"],"searchKeyword":"passion"}'

# Pull Google News AI funding & cybersecurity headlines with 8 deterministic market signals
npx -y github:kestreldatadev-lgtm/kestrel-data-mcp --call search_google_news '{"queries":["AI startup funding"],"timeframe":"7d","maxResults":10}'

# Search live remote engineering jobs with USD salary filtering
npx -y github:kestreldatadev-lgtm/kestrel-data-mcp --call search_remote_jobs '{"keywords":["typescript"],"minSalaryUsd":150000,"maxResults":10}'

# Analyze competitor App Store & Google Play 1-2 star pain points
npx -y github:kestreldatadev-lgtm/kestrel-data-mcp --call analyze_app_reviews '{"iosApps":["324684580"],"maxRating":2,"maxReviewsPerApp":15}'

# Query official public Greenhouse, Ashby, Lever, SmartRecruiters, and Workable job boards
npx -y github:kestreldatadev-lgtm/kestrel-data-mcp --call search_ats_jobs '{"companies":["ashby:linear","https://boards.greenhouse.io/stripe"],"keywords":["engineer"]}'

# Audit any public website for SEO, llms.txt, JSON-LD, AI crawler rules, and 42+ tech signatures
npx -y github:kestreldatadev-lgtm/kestrel-data-mcp --call audit_website_seo_ai '{"url":"https://stripe.com"}'

# Query live US SEC EDGAR Form D newly-funded startups
npx -y github:kestreldatadev-lgtm/kestrel-data-mcp --call get_sec_form_d_funding '{"days":7,"limit":10,"minSoldUsd":1000000}'
```

---

## Tool Schemas & Verified JSON Output Examples

### 1. `get_youtube_transcript`

- **Docs:** [https://kestreldata.pages.dev/tools/youtube-transcript-api/](https://kestreldata.pages.dev/tools/youtube-transcript-api/)
- **Apify Store (YouTube Transcript Scraper · Captions, Chapters & SRT, `$0.0005`/transcript, `$0.50`/1K, `$0.00` on disabled captions):** [https://apify.com/kestreldata_dev/youtube-transcript-intelligence](https://apify.com/kestreldata_dev/youtube-transcript-intelligence)
- **Input:** `videos: string[]` (required), `languages?: string[]`, `includeTimestamps?: boolean`, `includeSrt?: boolean`, `searchKeyword?: string`

```json
{
  "provider": "Kestrel Data",
  "mode": "apify_actor",
  "actor": "kestreldata_dev/youtube-transcript-intelligence",
  "storeUrl": "https://apify.com/kestreldata_dev/youtube-transcript-intelligence",
  "count": 1,
  "items": [
    {
      "videoId": "UF8uR6Z6KLc",
      "url": "https://www.youtube.com/watch?v=UF8uR6Z6KLc",
      "title": "Steve Jobs' 2005 Stanford Commencement Address",
      "channelName": "Stanford",
      "lengthSeconds": 904,
      "language": "en",
      "isAutoGenerated": false,
      "chapters": [
        { "startSec": 0, "title": "Introduction" },
        { "startSec": 120, "title": "Connecting the Dots" }
      ],
      "wordCount": 2255,
      "segmentCount": 420,
      "fullText": "I am honored to be with you today at your commencement...",
      "keywordMatches": [
        {
          "startSec": 512.4,
          "timestampUrl": "https://www.youtube.com/watch?v=UF8uR6Z6KLc&t=512s",
          "text": "Keep looking. Don't settle."
        }
      ],
      "error": null
    }
  ]
}
```

### 2. `search_google_news`

- **Docs:** [https://kestreldata.pages.dev/tools/google-news-scraper/](https://kestreldata.pages.dev/tools/google-news-scraper/)
- **Apify Store (Google News Scraper · Live Headlines & Market Signals, `$0.0009`/article, `$0.90`/1K):** [https://apify.com/kestreldata_dev/google-news-intelligence](https://apify.com/kestreldata_dev/google-news-intelligence)
- **Input:** `queries?: string[]`, `topics?: string[]`, `timeframe?: "" | "1h" | "1d" | "7d" | "30d"`, `language?: string`, `country?: string`, `maxResults?: integer`

```json
{
  "provider": "Kestrel Data",
  "mode": "apify_actor",
  "actor": "kestreldata_dev/google-news-intelligence",
  "storeUrl": "https://apify.com/kestreldata_dev/google-news-intelligence",
  "count": 1,
  "items": [
    {
      "cleanTitle": "Acme AI raises $45M Series B for autonomous cloud security",
      "url": "https://news.google.com/rss/articles/CBMi...",
      "publishedAtIso": "2026-12-28T14:10:00.000Z",
      "ageHours": 2.3,
      "sourceName": "TechCrunch",
      "sourceDomain": "techcrunch.com",
      "queryOrTopic": "AI startup funding",
      "signals": ["funding", "security_incident"]
    }
  ]
}
```

### 3. `search_remote_jobs`

- **Docs:** [https://kestreldata.pages.dev/tools/remote-jobs-api/](https://kestreldata.pages.dev/tools/remote-jobs-api/)
- **Apify Store (Remote Jobs Scraper · 6 Boards + USD Salary Data, `$0.0008`/job, `$0.80`/1K):** [https://apify.com/kestreldata_dev/remote-jobs-intelligence](https://apify.com/kestreldata_dev/remote-jobs-intelligence)
- **Input:** `keywords?: string[]`, `excludeKeywords?: string[]`, `sources?: string[]`, `region?: "any" | "worldwide" | "us_only" | "americas" | "europe" | "apac"`, `minSalaryUsd?: integer`, `requireSalary?: boolean`, `seniority?: string[]`, `maxResults?: integer`

```json
{
  "provider": "Kestrel Data",
  "mode": "apify_actor",
  "actor": "kestreldata_dev/remote-jobs-intelligence",
  "storeUrl": "https://apify.com/kestreldata_dev/remote-jobs-intelligence",
  "count": 1,
  "items": [
    {
      "source": "remoteok",
      "jobId": "remoteok:1098421",
      "title": "Senior TypeScript Platform Engineer",
      "company": "Acme Cloud",
      "url": "https://remoteok.com/remote-jobs/1098421",
      "publishedAtIso": "2026-12-28T10:15:00.000Z",
      "regionBucket": "worldwide",
      "worldwide": true,
      "salaryMinUsd": 165000,
      "salaryMaxUsd": 195000,
      "hasSalary": true,
      "seniority": "senior",
      "techStack": ["TypeScript", "Node.js", "PostgreSQL", "AWS", "Docker"],
      "sourcesSeen": ["remoteok", "himalayas"]
    }
  ]
}
```

### 4. `analyze_app_reviews`

- **Docs:** [https://kestreldata.pages.dev/tools/app-store-reviews-api/](https://kestreldata.pages.dev/tools/app-store-reviews-api/)
- **Apify Store (App Store & Google Play Reviews Scraper · Pain Analytics, `$0.001`/app + `$0.00025`/review, `$0.25`/1K):** [https://apify.com/kestreldata_dev/app-store-review-intelligence](https://apify.com/kestreldata_dev/app-store-review-intelligence)
- **Input:** `iosApps?: string[]`, `androidApps?: string[]` (at least one required), `country?: string`, `lang?: string`, `maxReviewsPerApp?: integer`, `sort?: "newest" | "helpful"`, `minRating?: integer`, `maxRating?: integer`

```json
{
  "provider": "Kestrel Data",
  "mode": "apify_actor",
  "actor": "kestreldata_dev/app-store-review-intelligence",
  "storeUrl": "https://apify.com/kestreldata_dev/app-store-review-intelligence",
  "count": 2,
  "items": [
    {
      "recordType": "app_profile",
      "store": "apple_app_store",
      "appId": "324684580",
      "appName": "Spotify: Music and Podcasts",
      "developer": "Spotify",
      "averageRating": 4.79,
      "ratingCount": 34500000,
      "currentVersion": "9.0.12"
    },
    {
      "recordType": "review",
      "store": "google_play",
      "appId": "com.spotify.music",
      "rating": 1,
      "text": "After the latest update the app keeps crashing and logged me out of my account.",
      "appVersion": "9.0.12.104",
      "sentiment": "negative",
      "sentimentScore": -0.78,
      "urgencyScore": 87,
      "themes": ["crash_stability", "login_account"],
      "primaryTheme": "crash_stability",
      "matchedSignals": ["crash", "forced_logout", "post_update_regression"]
    }
  ]
}
```

### 5. `search_ats_jobs`

- **Docs:** [https://kestreldata.pages.dev/tools/ats-jobs-scraper/](https://kestreldata.pages.dev/tools/ats-jobs-scraper/)
- **Apify Store (Greenhouse, Lever & Ashby Jobs Scraper · ATS Salaries, `$0.0008`/job, `$0.80`/1K):** [https://apify.com/kestreldata_dev/ats-jobs-intelligence](https://apify.com/kestreldata_dev/ats-jobs-intelligence)
- **Input:** `companies?: string[]`, `keywords?: string[]`, `excludeKeywords?: string[]`, `providers?: string[]`, `remoteOnly?: boolean`, `minSalaryUsd?: integer`, `includeDescription?: boolean`, `maxTotalJobs?: integer`

```json
{
  "provider": "Kestrel Data",
  "mode": "apify_actor",
  "actor": "kestreldata_dev/ats-jobs-intelligence",
  "storeUrl": "https://apify.com/kestreldata_dev/ats-jobs-intelligence",
  "count": 1,
  "items": [
    {
      "jobId": "ashby:linear:9f41c0d2-3c1b-4c60-9a91-example",
      "provider": "ashby",
      "companySlug": "linear",
      "companyName": "Linear",
      "title": "Senior Backend Engineer",
      "department": "Engineering",
      "workplaceType": "remote",
      "seniority": "senior",
      "salaryMinUsdAnnual": 190000,
      "salaryMaxUsdAnnual": 240000,
      "salaryText": "$190,000 - $240,000 / year",
      "jobUrl": "https://jobs.ashbyhq.com/linear/9f41c0d2-3c1b-4c60-9a91-example"
    }
  ]
}
```

### 6. `audit_website_seo_ai`

- **Interactive Web Tool & Free Edge API:** [https://kestreldata.pages.dev/tools/ai-visibility-checker/](https://kestreldata.pages.dev/tools/ai-visibility-checker/) (`GET /api/audit`, `$0.00`, no key required)
- **Input:** `url: string` (required, `http://` or `https://`)

```json
{
  "provider": "Kestrel Data",
  "mode": "free_edge_api",
  "endpoint": "https://kestreldata.pages.dev/api/audit?url=https%3A%2F%2Fstripe.com",
  "data": {
    "ok": true,
    "domain": "stripe.com",
    "statusCode": 200,
    "ttfbMs": 142,
    "isHttps": true,
    "overallScore": 91,
    "seoScore": 94,
    "aiVisibilityScore": 88,
    "performanceScore": 90,
    "hasRobotsTxt": true,
    "hasSitemapXml": true,
    "hasLlmsTxt": true,
    "blockedAiBots": [],
    "techStack": ["Cloudflare", "Stripe"],
    "topIssues": []
  }
}
```

### 7. `get_sec_form_d_funding`

- **Docs & Free Edge API:** [https://kestreldata.pages.dev/](https://kestreldata.pages.dev/) (`GET /api/funding`, `$0.00`, no key required)
- **Input:** `days?: integer` (`1-60`), `limit?: integer` (`1-25`), `query?: string`, `includeFunds?: boolean`, `minSoldUsd?: integer`

```json
{
  "provider": "Kestrel Data",
  "mode": "free_edge_api",
  "endpoint": "https://kestreldata.pages.dev/api/funding?days=10&limit=10&includeFunds=false",
  "data": {
    "ok": true,
    "source": "US SEC EDGAR Form D (Live)",
    "stats": {
      "returnedCount": 1,
      "pooledFundsExcluded": 6,
      "totalCapitalSoldUsd": 12000000,
      "medianSoldUsd": 12000000
    },
    "filings": [
      {
        "cik": "0002012345",
        "formType": "D",
        "filingDate": "2026-12-27",
        "companyName": "Orbit AI Inc.",
        "industryGroup": "Other Technology",
        "totalOfferingAmountUsd": 15000000,
        "totalAmountSoldUsd": 12000000,
        "city": "San Francisco",
        "state": "CA",
        "executives": ["Jane Doe (Executive Officer, Director)"],
        "filingUrl": "https://www.sec.gov/Archives/edgar/data/2012345/..."
      }
    ]
  }
}
```

---

## Ecosystem Discovery Manifests

This package ships standardized manifests so MCP directories and IDE marketplaces index and install `kestrel-data-mcp` automatically:

- [`server.json`](./server.json): Official Model Context Protocol Registry manifest (`io.github.kestreldatadev-lgtm/kestrel-data-mcp`)
- [`smithery.yaml`](./smithery.yaml): Smithery.ai 1-click stdio deployment manifest with optional `APIFY_TOKEN` schema
- [`glama.json`](./glama.json): Glama.ai MCP directory ownership and maintainer manifest
- [`mcp.json`](./mcp.json): Copy-paste MCP client configuration template
- [`.well-known/mcp.json`](./.well-known/mcp.json): Machine-readable tool, docs, and Apify Store pricing index

---

## Development & Testing

```bash
git clone https://github.com/kestreldatadev-lgtm/kestrel-data-mcp.git
cd kestrel-data-mcp
npm test
node ./bin/kestrel-data-mcp.js --list-tools
```

`npm test` runs the zero-dependency `node --test` suite across protocol lifecycle, JSON Schema validation, dual-mode Apify PPE vs. Edge API routing, stdio framing, manifest schema verification (`server.json`, `smithery.yaml`, `glama.json`, `mcp.json`, `.well-known/mcp.json`), example script syntax checks (`node --check`), and repo-wide hygiene checks.

## License

MIT License. Copyright (c) 2026 [Kestrel Data](https://kestreldata.pages.dev).
