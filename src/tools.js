/**
 * MCP Tool definitions and strict input validation for Kestrel Data MCP Server.
 * Covers all 5 published Apify Store Pay-Per-Event Actors plus Kestrel Data's
 * free public Edge intelligence APIs at https://kestreldata.pages.dev.
 */

export const APIFY_STORE_BASE = 'https://apify.com/kestreldata_dev';
export const EDGE_API_BASE = 'https://kestreldata.pages.dev';

export const TOOLS = [
  {
    name: 'get_youtube_transcript',
    description:
      'Extract clean YouTube transcripts, timestamped segments, chapters, SRT subtitles, keyword deep links, and video metadata via Kestrel Data YouTube Transcript Scraper (kestreldata_dev/youtube-transcript-intelligence, $0.0005/transcript, $0.50/1K videos, $0.00 on disabled captions with APIFY_TOKEN, or zero-config public fallback).',
    annotations: {
      title: 'YouTube Transcript Scraper · Captions, Chapters & SRT',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        videos: {
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          maxItems: 25,
          description:
            'One or more YouTube watch URLs, youtu.be links, /shorts/ URLs, or 11-character video IDs.',
        },
        languages: {
          type: 'array',
          items: { type: 'string' },
          default: ['en'],
          description: 'Priority-ordered ISO language codes (e.g. ["en", "es"]).',
        },
        includeTimestamps: {
          type: 'boolean',
          default: false,
          description:
            'Include per-cue timestamped segments array. Defaults to false for compact LLM/RAG context.',
        },
        includeSrt: {
          type: 'boolean',
          default: false,
          description: 'Include SubRip (.srt) subtitle output.',
        },
        searchKeyword: {
          type: 'string',
          default: '',
          description: 'Optional case-insensitive keyword to locate with clickable timestamp URLs.',
        },
      },
      required: ['videos'],
      additionalProperties: false,
    },
  },
  {
    name: 'search_google_news',
    description:
      'Fetch real-time Google News articles from official RSS search queries and headline topics (WORLD, NATION, BUSINESS, TECHNOLOGY, ENTERTAINMENT, SPORTS, SCIENCE, HEALTH) with clean headlines, publisher domains, deduplication, and market signal tags via kestreldata_dev/google-news-intelligence ($0.0009/article, $0.90/1K articles with APIFY_TOKEN, or zero-config RSS fallback).',
    annotations: {
      title: 'Google News Scraper · Live Headlines & Market Signals',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        queries: {
          type: 'array',
          items: { type: 'string' },
          default: [],
          description: 'Search queries (e.g. ["AI startup funding", "cloud cybersecurity"]).',
        },
        topics: {
          type: 'array',
          items: {
            type: 'string',
            enum: ['WORLD', 'NATION', 'BUSINESS', 'TECHNOLOGY', 'ENTERTAINMENT', 'SPORTS', 'SCIENCE', 'HEALTH'],
          },
          default: [],
          description: 'Official Google News headline topics.',
        },
        timeframe: {
          type: 'string',
          enum: ['', '1h', '1d', '7d', '30d'],
          default: '7d',
          description: 'Recency window filter (1h, 1d, 7d, 30d, or empty for any time).',
        },
        language: {
          type: 'string',
          default: 'en',
          description: 'Two-letter ISO 639-1 language code (default: en).',
        },
        country: {
          type: 'string',
          default: 'US',
          description: 'Two-letter ISO 3166-1 country code (default: US).',
        },
        maxResults: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
          default: 20,
          description: 'Maximum number of deduplicated articles to return (1-200).',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'search_remote_jobs',
    description:
      'Aggregate live deduplicated remote jobs across 6 public boards (RemoteOK, Remotive, Himalayas, Jobicy, Arbeitnow, WeWorkRemotely) with normalized USD annual salaries, region buckets, seniority, and tech stack tags via kestreldata_dev/remote-jobs-intelligence ($0.0008/job, $0.80/1K jobs with APIFY_TOKEN) or zero-config fallback to Kestrel Data free Edge API (/api/jobs).',
    annotations: {
      title: 'Remote Jobs Scraper · 6 Boards + USD Salary Data',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        keywords: {
          type: 'array',
          items: { type: 'string' },
          default: [],
          description: 'Include keywords matched against title, company, stack, and description.',
        },
        excludeKeywords: {
          type: 'array',
          items: { type: 'string' },
          default: [],
          description: 'Exclude listings containing any of these terms.',
        },
        sources: {
          type: 'array',
          items: {
            type: 'string',
            enum: ['remoteok', 'remotive', 'himalayas', 'jobicy', 'arbeitnow', 'weworkremotely'],
          },
          description: 'Optional subset of the 6 remote boards (Apify mode).',
        },
        region: {
          type: 'string',
          enum: ['any', 'worldwide', 'us_only', 'americas', 'europe', 'apac'],
          default: 'any',
          description: 'Normalized remote region bucket filter.',
        },
        minSalaryUsd: {
          type: 'integer',
          minimum: 0,
          default: 0,
          description: 'Minimum annual USD salary equivalent (0 disables filter).',
        },
        requireSalary: {
          type: 'boolean',
          default: false,
          description: 'Only return listings with a parsed salary range.',
        },
        seniority: {
          type: 'array',
          items: {
            type: 'string',
            enum: ['intern', 'junior', 'mid', 'senior', 'staff', 'lead', 'manager', 'director', 'executive'],
          },
          default: [],
          description: 'Optional seniority level filter.',
        },
        maxResults: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
          default: 25,
          description: 'Maximum number of remote jobs to return (1-200).',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'analyze_app_reviews',
    description:
      'Extract unified Apple App Store and Google Play app metadata and customer reviews enriched with zero-LLM pain-point themes, sentiment polarity, urgency scores, and version regression signals via kestreldata_dev/app-store-review-intelligence ($0.001/app + $0.00025/review, $0.25/1K reviews with APIFY_TOKEN, or zero-config Apple iTunes/RSS fallback).',
    annotations: {
      title: 'App Store & Google Play Reviews Scraper · Pain Analytics',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        iosApps: {
          type: 'array',
          items: { type: 'string' },
          default: [],
          description: 'Apple App Store numeric IDs (e.g. "324684580"), App Store URLs, bundle IDs, or search terms.',
        },
        androidApps: {
          type: 'array',
          items: { type: 'string' },
          default: [],
          description: 'Google Play package IDs (e.g. "com.spotify.music"), Play Store URLs, or search terms.',
        },
        country: {
          type: 'string',
          default: 'us',
          minLength: 2,
          maxLength: 2,
          description: 'Two-letter ISO storefront country code (default: us).',
        },
        lang: {
          type: 'string',
          default: 'en',
          description: 'Language code for Google Play reviews (default: en).',
        },
        maxReviewsPerApp: {
          type: 'integer',
          minimum: 0,
          maximum: 200,
          default: 25,
          description: 'Maximum reviews to collect per app (0-200).',
        },
        sort: {
          type: 'string',
          enum: ['newest', 'helpful'],
          default: 'newest',
          description: 'Review sort order.',
        },
        minRating: {
          type: 'integer',
          minimum: 1,
          maximum: 5,
          default: 1,
          description: 'Minimum star rating filter (1-5).',
        },
        maxRating: {
          type: 'integer',
          minimum: 1,
          maximum: 5,
          default: 5,
          description: 'Maximum star rating filter (1-5).',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'search_ats_jobs',
    description:
      'Pull structured job postings with normalized annual USD salary bands, workplace type, and seniority directly from official public Greenhouse, Lever, Ashby, SmartRecruiters, and Workable JSON APIs via kestreldata_dev/ats-jobs-intelligence ($0.0008/job, $0.80/1K jobs with APIFY_TOKEN) or zero-config fallback to Kestrel Data free Edge API (/api/jobs).',
    annotations: {
      title: 'Greenhouse, Lever & Ashby Jobs Scraper · ATS Salaries',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        companies: {
          type: 'array',
          items: { type: 'string' },
          default: [],
          description:
            'Career board URLs or provider:slug pairs (e.g. ["https://boards.greenhouse.io/stripe", "ashby:linear", "lever:palantir"]). Leave empty to search curated tech companies.',
        },
        keywords: {
          type: 'array',
          items: { type: 'string' },
          default: [],
          description: 'Include keywords matched across title, department, team, and description.',
        },
        excludeKeywords: {
          type: 'array',
          items: { type: 'string' },
          default: [],
          description: 'Exclude postings matching any of these keywords.',
        },
        providers: {
          type: 'array',
          items: {
            type: 'string',
            enum: ['greenhouse', 'lever', 'ashby', 'smartrecruiters', 'workable'],
          },
          default: [],
          description: 'Optional ATS provider filter.',
        },
        remoteOnly: {
          type: 'boolean',
          default: false,
          description: 'Return only roles classified as remote.',
        },
        minSalaryUsd: {
          type: 'integer',
          minimum: 0,
          default: 0,
          description: 'Minimum annual USD salary equivalent (0 disables filter).',
        },
        includeDescription: {
          type: 'boolean',
          default: false,
          description: 'Include full cleaned plain-text job description (Apify mode).',
        },
        maxTotalJobs: {
          type: 'integer',
          minimum: 1,
          maximum: 500,
          default: 30,
          description: 'Maximum total job postings to return (1-500).',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'audit_website_seo_ai',
    description:
      'Run a live Website SEO and AI-Visibility (GEO) audit checking SSR non-JS readable HTML, /llms.txt Soft-404 guard, /.well-known/ard.json, Schema.org JSON-LD, 5 AI crawlers (GPTBot, ClaudeBot, PerplexityBot, OAI-SearchBot, Google-Extended), edge TTFB, 42+ tech signatures, and public contacts via Kestrel Data free public Edge API (https://kestreldata.pages.dev/api/audit | web UI: https://kestreldata.pages.dev/tools/ai-visibility-checker/). Zero API key required.',
    annotations: {
      title: 'Website SEO & AI-Visibility Audit (Free Edge API)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'Public http(s) website URL to audit (e.g. "https://stripe.com").',
        },
      },
      required: ['url'],
      additionalProperties: false,
    },
  },
  {
    name: 'get_sec_form_d_funding',
    description:
      'Fetch live US SEC EDGAR Form D newly-funded startup filings (capital sold, offering size, industry, location, executives, direct SEC URLs) via Kestrel Data free public Edge API (https://kestreldata.pages.dev/api/funding). Zero API key required.',
    annotations: {
      title: 'US SEC EDGAR Form D Startup Funding Feed (Free Edge API)',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        days: {
          type: 'integer',
          minimum: 1,
          maximum: 60,
          default: 10,
          description: 'Lookback window in days (1-60).',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 25,
          default: 15,
          description: 'Maximum number of filings to return (1-25).',
        },
        query: {
          type: 'string',
          default: '',
          description: 'Optional keyword or company filter.',
        },
        includeFunds: {
          type: 'boolean',
          default: false,
          description: 'Include pooled investment funds (default false returns operating companies only).',
        },
        minSoldUsd: {
          type: 'integer',
          minimum: 0,
          default: 0,
          description: 'Minimum total capital sold in USD.',
        },
      },
      additionalProperties: false,
    },
  },
];

export const TOOL_BY_NAME = Object.fromEntries(TOOLS.map((t) => [t.name, t]));

/**
 * Validate tool arguments against lightweight JSON Schema rules without external deps.
 * Throws an Error with a clear diagnostic message on invalid input.
 */
export function validateToolArgs(toolName, rawArgs) {
  const tool = TOOL_BY_NAME[toolName];
  if (!tool) {
    throw new Error(`Unknown tool: ${toolName}`);
  }
  const args = rawArgs === undefined || rawArgs === null ? {} : rawArgs;
  if (typeof args !== 'object' || Array.isArray(args)) {
    throw new Error(`Arguments for "${toolName}" must be a JSON object.`);
  }

  const schema = tool.inputSchema;
  const props = schema.properties || {};

  if (schema.additionalProperties === false) {
    for (const key of Object.keys(args)) {
      if (!Object.hasOwn(props, key)) {
        throw new Error(`Unknown parameter "${key}" for tool "${toolName}".`);
      }
    }
  }

  for (const req of schema.required || []) {
    if (args[req] === undefined || args[req] === null) {
      throw new Error(`Missing required parameter "${req}" for tool "${toolName}".`);
    }
  }

  for (const [key, spec] of Object.entries(props)) {
    const val = args[key];
    if (val === undefined) continue;

    if (spec.type === 'string') {
      if (typeof val !== 'string') {
        throw new Error(`Parameter "${key}" must be a string.`);
      }
      if (spec.minLength !== undefined && val.length < spec.minLength) {
        throw new Error(`Parameter "${key}" must be at least ${spec.minLength} characters.`);
      }
      if (spec.maxLength !== undefined && val.length > spec.maxLength) {
        throw new Error(`Parameter "${key}" must be at most ${spec.maxLength} characters.`);
      }
      if (spec.enum && !spec.enum.includes(val)) {
        throw new Error(`Parameter "${key}" must be one of: ${spec.enum.join(', ')}.`);
      }
    } else if (spec.type === 'boolean') {
      if (typeof val !== 'boolean') {
        throw new Error(`Parameter "${key}" must be a boolean.`);
      }
    } else if (spec.type === 'integer') {
      if (typeof val !== 'number' || !Number.isInteger(val)) {
        throw new Error(`Parameter "${key}" must be an integer.`);
      }
      if (spec.minimum !== undefined && val < spec.minimum) {
        throw new Error(`Parameter "${key}" must be >= ${spec.minimum}.`);
      }
      if (spec.maximum !== undefined && val > spec.maximum) {
        throw new Error(`Parameter "${key}" must be <= ${spec.maximum}.`);
      }
    } else if (spec.type === 'array') {
      if (!Array.isArray(val)) {
        throw new Error(`Parameter "${key}" must be an array.`);
      }
      if (spec.minItems !== undefined && val.length < spec.minItems) {
        throw new Error(`Parameter "${key}" must contain at least ${spec.minItems} item(s).`);
      }
      if (spec.maxItems !== undefined && val.length > spec.maxItems) {
        throw new Error(`Parameter "${key}" must contain at most ${spec.maxItems} item(s).`);
      }
      if (spec.items?.type === 'string') {
        for (const item of val) {
          if (typeof item !== 'string') {
            throw new Error(`All items in "${key}" must be strings.`);
          }
          if (spec.items.enum && !spec.items.enum.includes(item)) {
            throw new Error(
              `Invalid item "${item}" in "${key}". Allowed: ${spec.items.enum.join(', ')}.`,
            );
          }
        }
      }
    }
  }

  // Tool-specific semantic checks
  if (toolName === 'analyze_app_reviews') {
    const ios = Array.isArray(args.iosApps) ? args.iosApps.filter((s) => s.trim()) : [];
    const android = Array.isArray(args.androidApps) ? args.androidApps.filter((s) => s.trim()) : [];
    if (ios.length === 0 && android.length === 0) {
      throw new Error('Provide at least one app in "iosApps" or "androidApps".');
    }
    if (
      args.minRating !== undefined &&
      args.maxRating !== undefined &&
      args.minRating > args.maxRating
    ) {
      throw new Error('Parameter "minRating" cannot be greater than "maxRating".');
    }
  }

  if (toolName === 'audit_website_seo_ai') {
    const u = String(args.url || '').trim();
    if (!/^https?:\/\/[^\s]+$/i.test(u)) {
      throw new Error('Parameter "url" must be a valid http:// or https:// URL.');
    }
  }

  return args;
}
