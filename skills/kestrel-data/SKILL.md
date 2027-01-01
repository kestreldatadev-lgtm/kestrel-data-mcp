---
name: kestrel-data
description: Extract YouTube transcripts, Google News market signals, 6-board remote tech jobs, 5-provider ATS salary bands (Greenhouse, Ashby, Lever, SmartRecruiters, Workable), App Store/Google Play 1-star pain points, website AI-visibility SEO audits, and US SEC EDGAR Form D startup raises via Kestrel Data's zero-auth Remote MCP, stdio CLI, or Pay-Per-Event Apify Actors.
---

# Kestrel Data Web Intelligence Skill

Use this skill when an agent needs live, structured web intelligence without launching brittle headless browsers or paying monthly SaaS subscriptions.

## 1. Zero-Auth Remote MCP (Fastest, Zero API Keys)

Connect any MCP client (`2025-03-26` or `2024-11-05` Streamable HTTP) to `https://kestreldata.pages.dev/api/mcp`:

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

Or run locally over stdio with zero runtime dependencies (Node.js 18+):

```bash
npx -y github:kestreldatadev-lgtm/kestrel-data-mcp
```

## 2. Available Tools & Pay-Per-Event Scale (`$0.25-$0.90/1K`, `$0/mo`)

| Tool | Free Edge / Public Mode | Bulk Apify PPE Mode (`APIFY_TOKEN`) |
| :--- | :--- | :--- |
| `get_youtube_transcript` | Official oEmbed + caption preview | `kestreldata_dev/youtube-transcript-intelligence` (`$0.50/1K`, `$0` on missing captions, chapters, SRT, keyword timestamps) |
| `search_google_news` | 3-tier RSS/HN failover + 8 signals | `kestreldata_dev/google-news-intelligence` (`$0.90/1K`, multi-query dedup, zero CAPTCHAs) |
| `search_remote_jobs` | Remotive + Himalayas live API | `kestreldata_dev/remote-jobs-intelligence` (`$0.80/1K`, 6 boards, USD salary normalization) |
| `analyze_app_reviews` | 4-tier Apple iOS rating gap | `kestreldata_dev/app-store-review-intelligence` (`$0.25/1K`, iOS + Google Play + 10 pain themes) |
| `search_ats_jobs` | Live Greenhouse/Ashby/Lever feed | `kestreldata_dev/ats-jobs-intelligence` (`$0.80/1K`, 5 official ATS JSON APIs, `-92.8%` payload bloat) |
| `audit_website_seo_ai` | Live `/api/audit` (free) | SSR non-JS text, 5 AI bots in `robots.txt`, `/llms.txt` Soft-404, JSON-LD, TTFB |
| `get_sec_form_d_funding` | Live `/api/funding` (free) | US SEC EDGAR Form D operating raises with pooled-fund filtering |

## 3. Ready-to-Import n8n Templates & Scheduled Worker

- YouTube Transcript RAG (`n8n`): `https://kestreldata.pages.dev/templates/n8n-youtube-transcript-rag.json`
- App Store 1-Star Regression Alert (`n8n`): `https://kestreldata.pages.dev/templates/n8n-app-store-1star-slack-alert.json`
- Google News Market Signals (`n8n`): `https://kestreldata.pages.dev/templates/n8n-google-news-market-signals.json`
- 6-Board Remote Tech Jobs USD Alert (`n8n`): `https://kestreldata.pages.dev/templates/n8n-remote-tech-jobs-usd-alert.json`
- 5-ATS Direct Salary Monitor (`n8n`): `https://kestreldata.pages.dev/templates/n8n-ats-greenhouse-ashby-salary-monitor.json`
- 1-Click Always-On Scheduled Worker (MIT): `https://github.com/kestreldatadev-lgtm/kestrel-ai-briefing-worker`

## 4. Best Practices

- Keep `includeTimestamps: false` (YouTube) and `includeDescription: false` (ATS jobs) when feeding results to an LLM to cut payload bloat by `65%-93%`.
- Always pass `maxTotalChargeUsd` on bulk Apify PPE runs to enforce strict spend caps.
