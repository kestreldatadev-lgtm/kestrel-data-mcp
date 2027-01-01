/**
 * Dual-mode tool execution handlers for Kestrel Data MCP Server.
 * - When APIFY_TOKEN is configured: executes Kestrel Data's live Apify Store Actors.
 * - When APIFY_TOKEN is unset: seamlessly falls back to Kestrel Data's free public
 *   Edge APIs (https://kestreldata.pages.dev/api/...) and official public JSON/RSS feeds.
 */

import { KESTREL_ACTORS, runApifyActorSync } from './apify.js';
import { APIFY_STORE_BASE, EDGE_API_BASE, validateToolArgs } from './tools.js';

const USER_AGENT = 'kestrel-data-mcp/1.3.2 (+https://kestreldata.pages.dev)';
const STARTER_WORKER_URL = 'https://kestreldata.pages.dev/api/go?slug=starter-worker&src=mcp-stdio';

function decodeBasicEntities(str) {
  return String(str ?? '')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(html) {
  return decodeBasicEntities(String(html ?? '').replace(/<[^>]+>/g, ' '));
}

function readXmlTag(block, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = block.match(re);
  if (!m) return '';
  const raw = m[1].trim();
  const cdata = raw.match(/^<!\[CDATA\[([\s\S]*?)\]\]>$/);
  return (cdata ? cdata[1] : raw).trim();
}

function extractYoutubeVideoId(raw) {
  const s = String(raw || '').trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  const patterns = [
    /[?&]v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/(?:shorts|embed|live)\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = s.match(re);
    if (m) return m[1];
  }
  return null;
}

function detectNewsSignals(text) {
  const s = String(text || '').toLowerCase();
  const signals = [];
  if (/\b(raises?|raised|series [a-f]|seed round|funding|million|billion)\b/.test(s)) signals.push('funding');
  if (/\b(acquires?|acquired|acquisition|merger|buyout)\b/.test(s)) signals.push('acquisition');
  if (/\b(layoffs?|cuts? jobs|workforce reduction|restructuring)\b/.test(s)) signals.push('layoff');
  if (/\b(launches?|launched|unveils?|introduces?|releases?)\b/.test(s)) signals.push('product_launch');
  if (/\b(breach|ransomware|vulnerability|cve-|zero-day|hacked|cyberattack)\b/.test(s)) signals.push('security_incident');
  if (/\b(earnings|quarterly revenue|q[1-4] results|profit)\b/.test(s)) signals.push('earnings');
  if (/\b(sec |ftc |fda |antitrust|lawsuit|regulation|fine)\b/.test(s)) signals.push('regulation');
  if (/\b(partners? with|partnership|collaboration|deal with)\b/.test(s)) signals.push('partnership');
  return signals;
}

async function fetchJson(url, { timeoutMs = 15000, fetchImpl = fetch } = {}) {
  const res = await fetchImpl(url, {
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'application/json',
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // Handle non-JSON error body below
  }
  if (!res.ok) {
    const msg = json?.error?.message || json?.error || text.slice(0, 200);
    throw new Error(`HTTP ${res.status} from ${url}: ${msg}`);
  }
  if (json === null) {
    throw new Error(`Invalid JSON returned by ${url}`);
  }
  return json;
}

async function handleYoutubeTranscript(args, ctx) {
  const actorUrl = `${APIFY_STORE_BASE}/youtube-transcript-intelligence`;
  if (ctx.apifyToken) {
    const actorInput = {
      videos: args.videos,
      languages: args.languages?.length ? args.languages : ['en'],
      includeTimestamps: Boolean(args.includeTimestamps),
      includeSrt: Boolean(args.includeSrt),
      searchKeyword: args.searchKeyword || '',
      proxyConfiguration: { useApifyProxy: true, apifyProxyGroups: ['RESIDENTIAL'] },
    };
    const items = await runApifyActorSync(KESTREL_ACTORS.youtube, actorInput, {
      token: ctx.apifyToken,
      fetchImpl: ctx.fetchImpl,
    });
    return {
      provider: 'Kestrel Data',
      mode: 'apify_actor',
      actor: 'kestreldata_dev/youtube-transcript-intelligence',
      storeUrl: actorUrl,
      count: items.length,
      items,
    };
  }

  // Zero-config public metadata fallback via YouTube official oEmbed endpoint
  const results = [];
  for (const raw of args.videos.slice(0, 5)) {
    const videoId = extractYoutubeVideoId(raw);
    if (!videoId) {
      results.push({ input: raw, error: 'Invalid YouTube URL or 11-character video ID.' });
      continue;
    }
    const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
    try {
      const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`;
      const meta = await fetchJson(oembedUrl, { fetchImpl: ctx.fetchImpl, timeoutMs: 10000 });
      results.push({
        videoId,
        url: watchUrl,
        title: meta.title || null,
        channelName: meta.author_name || null,
        channelUrl: meta.author_url || null,
        thumbnailUrl: meta.thumbnail_url || null,
        transcriptAvailableInFallback: false,
        note: 'Set APIFY_TOKEN to extract full captions, timestamps, chapters, SRT, and keyword deep links via Apify Residential Proxy.',
      });
    } catch (err) {
      results.push({
        videoId,
        url: watchUrl,
        error: err.message,
      });
    }
  }

  return {
    provider: 'Kestrel Data',
    mode: 'free_fallback',
    source: 'youtube_oembed',
    count: results.length,
    items: results,
    upgradeHint: `Set APIFY_TOKEN to extract full transcripts, chapters, SRT, and keyword search ($0.0005/transcript, $0.50/1K, $0.00 on disabled captions) via ${actorUrl}`,
    n8nTemplateUrl: 'https://kestreldata.pages.dev/templates/n8n-youtube-transcript-rag.json',
    starterWorkerUrl: STARTER_WORKER_URL,
  };
}

async function handleGoogleNews(args, ctx) {
  const actorUrl = `${APIFY_STORE_BASE}/google-news-intelligence`;
  const queries = Array.isArray(args.queries) ? args.queries.filter((q) => q.trim()) : [];
  const topics = Array.isArray(args.topics) ? args.topics : [];
  const timeframe = args.timeframe ?? '7d';
  const language = args.language || 'en';
  const country = (args.country || 'US').toUpperCase();
  const maxResults = args.maxResults ?? 20;

  if (ctx.apifyToken) {
    const items = await runApifyActorSync(
      KESTREL_ACTORS.googleNews,
      {
        queries,
        topics,
        timeframe,
        language,
        country,
        maxResults,
        deduplicate: true,
      },
      { token: ctx.apifyToken, fetchImpl: ctx.fetchImpl },
    );
    return {
      provider: 'Kestrel Data',
      mode: 'apify_actor',
      actor: 'kestreldata_dev/google-news-intelligence',
      storeUrl: actorUrl,
      count: items.length,
      items,
    };
  }

  // Zero-config fallback: direct official Google News RSS XML feed (first query or topic)
  const ceid = `${country}:${language}`;
  const hl = `${language}-${country}`;
  let feedUrl;
  let queryOrTopic;
  if (queries.length > 0) {
    queryOrTopic = queries[0].trim();
    const q = timeframe ? `${queryOrTopic} when:${timeframe}` : queryOrTopic;
    feedUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=${encodeURIComponent(hl)}&gl=${encodeURIComponent(country)}&ceid=${encodeURIComponent(ceid)}`;
  } else {
    const topic = topics[0] || 'TECHNOLOGY';
    queryOrTopic = topic;
    feedUrl = `https://news.google.com/rss/headlines/section/topic/${encodeURIComponent(topic)}?hl=${encodeURIComponent(hl)}&gl=${encodeURIComponent(country)}&ceid=${encodeURIComponent(ceid)}`;
  }

  const res = await ctx.fetchImpl(feedUrl, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/rss+xml, application/xml, text/xml' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    throw new Error(`Google News RSS HTTP ${res.status}`);
  }
  const xml = await res.text();
  const blocks = xml.match(/<item\b[^>]*>[\s\S]*?<\/item>/gi) || [];
  const cap = Math.min(maxResults, 15);
  const items = [];

  for (const block of blocks.slice(0, cap)) {
    const rawTitle = decodeBasicEntities(readXmlTag(block, 'title'));
    const url = decodeBasicEntities(readXmlTag(block, 'link'));
    const pubDate = decodeBasicEntities(readXmlTag(block, 'pubDate'));
    const sourceName = decodeBasicEntities(readXmlTag(block, 'source'));
    const sourceUrlMatch = block.match(/<source\b[^>]*url=["']([^"']+)["']/i);
    const sourceUrl = sourceUrlMatch ? sourceUrlMatch[1] : '';
    let sourceDomain = '';
    try {
      if (sourceUrl) sourceDomain = new URL(sourceUrl).hostname.replace(/^www\./, '');
    } catch {
      sourceDomain = '';
    }
    const cleanTitle = sourceName && rawTitle.endsWith(` - ${sourceName}`)
      ? rawTitle.slice(0, -(` - ${sourceName}`).length).trim()
      : rawTitle;
    const parsedTs = Date.parse(pubDate);
    const publishedAtIso = Number.isFinite(parsedTs) ? new Date(parsedTs).toISOString() : '';

    items.push({
      cleanTitle,
      url,
      publishedAtIso,
      sourceName,
      sourceDomain,
      queryOrTopic,
      signals: detectNewsSignals(`${cleanTitle} ${stripTags(readXmlTag(block, 'description'))}`),
    });
  }

  return {
    provider: 'Kestrel Data',
    mode: 'free_fallback',
    source: 'google_news_rss_direct',
    count: items.length,
    items,
    upgradeHint: `Set APIFY_TOKEN for multi-query/multi-topic parallel dedup and up to 500 articles/run ($0.0009/article, $0.90/1K) via ${actorUrl}`,
    n8nTemplateUrl: 'https://kestreldata.pages.dev/templates/n8n-google-news-market-signals.json',
    starterWorkerUrl: STARTER_WORKER_URL,
  };
}

async function handleRemoteJobs(args, ctx) {
  const actorUrl = `${APIFY_STORE_BASE}/remote-jobs-intelligence`;
  if (ctx.apifyToken) {
    const actorInput = {
      ...(args.sources?.length ? { sources: args.sources } : {}),
      keywords: args.keywords || [],
      excludeKeywords: args.excludeKeywords || [],
      region: args.region || 'any',
      minSalaryUsd: args.minSalaryUsd || 0,
      requireSalary: Boolean(args.requireSalary),
      seniority: args.seniority || [],
      maxResults: args.maxResults || 25,
    };
    const items = await runApifyActorSync(KESTREL_ACTORS.remoteJobs, actorInput, {
      token: ctx.apifyToken,
      fetchImpl: ctx.fetchImpl,
    });
    return {
      provider: 'Kestrel Data',
      mode: 'apify_actor',
      actor: 'kestreldata_dev/remote-jobs-intelligence',
      storeUrl: actorUrl,
      count: items.length,
      items,
    };
  }

  // Zero-config fallback: Kestrel Data's free public Edge API (/api/jobs?workplace=remote)
  const keyword = Array.isArray(args.keywords) && args.keywords.length > 0 ? args.keywords[0] : 'engineer';
  const params = new URLSearchParams({
    keyword,
    workplace: 'remote',
    salaryOnly: String(Boolean(args.requireSalary)),
    limit: String(Math.min(args.maxResults || 25, 50)),
  });
  if (args.minSalaryUsd > 0) {
    params.set('minSalary', String(args.minSalaryUsd));
  }
  const edgeUrl = `${ctx.edgeApiBase}/api/jobs?${params}`;
  const data = await fetchJson(edgeUrl, { fetchImpl: ctx.fetchImpl });

  return {
    provider: 'Kestrel Data',
    mode: 'free_edge_api',
    endpoint: edgeUrl,
    count: Array.isArray(data.jobs) ? data.jobs.length : 0,
    data,
    upgradeHint: `Set APIFY_TOKEN to aggregate all 6 remote job boards (RemoteOK, Remotive, Himalayas, Jobicy, Arbeitnow, WeWorkRemotely) with cross-board dedup ($0.0008/job, $0.80/1K) via ${actorUrl}`,
    n8nTemplateUrl: 'https://kestreldata.pages.dev/templates/n8n-remote-tech-jobs-usd-alert.json',
    starterWorkerUrl: STARTER_WORKER_URL,
  };
}

async function handleAppReviews(args, ctx) {
  const actorUrl = `${APIFY_STORE_BASE}/app-store-review-intelligence`;
  if (ctx.apifyToken) {
    const actorInput = {
      iosApps: args.iosApps || [],
      androidApps: args.androidApps || [],
      country: (args.country || 'us').toLowerCase(),
      lang: (args.lang || 'en').toLowerCase(),
      maxReviewsPerApp: args.maxReviewsPerApp ?? 25,
      sort: args.sort || 'newest',
      minRating: args.minRating ?? 1,
      maxRating: args.maxRating ?? 5,
      includeSummary: true,
    };
    const items = await runApifyActorSync(KESTREL_ACTORS.appReviews, actorInput, {
      token: ctx.apifyToken,
      fetchImpl: ctx.fetchImpl,
    });
    return {
      provider: 'Kestrel Data',
      mode: 'apify_actor',
      actor: 'kestreldata_dev/app-store-review-intelligence',
      storeUrl: actorUrl,
      count: items.length,
      items,
    };
  }

  // Zero-config fallback: Apple official iTunes Search/Lookup + public RSS reviews for first iOS app
  const country = (args.country || 'us').toLowerCase();
  const target = (args.iosApps && args.iosApps[0]) || (args.androidApps && args.androidApps[0]) || '';
  let appProfile = null;
  let numericId = null;

  const idMatch = String(target).match(/(?:^|id)(\d{6,12})(?:\b|$)/i);
  if (idMatch) {
    numericId = idMatch[1];
    const lookup = await fetchJson(
      `https://itunes.apple.com/lookup?id=${numericId}&country=${encodeURIComponent(country)}`,
      { fetchImpl: ctx.fetchImpl },
    );
    appProfile = lookup.results?.[0] || null;
  } else if (target) {
    const search = await fetchJson(
      `https://itunes.apple.com/search?term=${encodeURIComponent(target)}&entity=software&country=${encodeURIComponent(country)}&limit=1`,
      { fetchImpl: ctx.fetchImpl },
    );
    appProfile = search.results?.[0] || null;
    if (appProfile?.trackId) numericId = String(appProfile.trackId);
  }

  const reviews = [];
  if (numericId && (args.maxReviewsPerApp ?? 25) > 0) {
    const sortKey = args.sort === 'helpful' ? 'mostHelpful' : 'mostRecent';
    const rssUrl = `https://itunes.apple.com/${encodeURIComponent(country)}/rss/customerreviews/page=1/id=${numericId}/sortBy=${sortKey}/json`;
    try {
      const feed = await fetchJson(rssUrl, { fetchImpl: ctx.fetchImpl });
      const entries = Array.isArray(feed?.feed?.entry) ? feed.feed.entry : [];
      const minR = args.minRating ?? 1;
      const maxR = args.maxRating ?? 5;
      for (const e of entries) {
        const rating = Number(e?.['im:rating']?.label);
        if (!Number.isFinite(rating) || rating < minR || rating > maxR) continue;
        reviews.push({
          store: 'apple_app_store',
          rating,
          title: decodeBasicEntities(e?.title?.label || ''),
          text: decodeBasicEntities(e?.content?.label || ''),
          author: decodeBasicEntities(e?.author?.name?.label || ''),
          appVersion: e?.['im:version']?.label || null,
          publishedAt: e?.updated?.label || null,
        });
        if (reviews.length >= Math.min(args.maxReviewsPerApp ?? 15, 15)) break;
      }
    } catch {
      // Return profile cleanly even if RSS cache page is temporarily empty
    }
  }

  return {
    provider: 'Kestrel Data',
    mode: 'free_fallback',
    source: 'apple_itunes_public_api',
    appProfile: appProfile
      ? {
          store: 'apple_app_store',
          appId: String(appProfile.trackId),
          appName: appProfile.trackName,
          developer: appProfile.artistName,
          averageRating: appProfile.averageUserRating ?? null,
          ratingCount: appProfile.userRatingCount ?? null,
          currentVersion: appProfile.version ?? null,
          storeUrl: appProfile.trackViewUrl ?? null,
        }
      : null,
    reviewCount: reviews.length,
    reviews,
    upgradeHint: `Set APIFY_TOKEN for combined iOS + Google Play reviews, 10 pain-point themes, urgency scores, and version regression SUMMARY ($0.001/app + $0.00025/review, $0.25/1K) via ${actorUrl}`,
    n8nTemplateUrl: 'https://kestreldata.pages.dev/templates/n8n-app-store-1star-slack-alert.json',
    starterWorkerUrl: STARTER_WORKER_URL,
  };
}

async function handleAtsJobs(args, ctx) {
  const actorUrl = `${APIFY_STORE_BASE}/ats-jobs-intelligence`;
  if (ctx.apifyToken) {
    const actorInput = {
      companies: args.companies || [],
      useDefaultCompanies: !(args.companies && args.companies.length > 0),
      providers: args.providers || [],
      keywords: args.keywords || [],
      excludeKeywords: args.excludeKeywords || [],
      remoteOnly: Boolean(args.remoteOnly),
      ...(args.minSalaryUsd > 0 ? { minSalaryUsd: args.minSalaryUsd } : {}),
      includeDescription: Boolean(args.includeDescription),
      maxTotalJobs: args.maxTotalJobs || 30,
    };
    const items = await runApifyActorSync(KESTREL_ACTORS.atsJobs, actorInput, {
      token: ctx.apifyToken,
      fetchImpl: ctx.fetchImpl,
    });
    return {
      provider: 'Kestrel Data',
      mode: 'apify_actor',
      actor: 'kestreldata_dev/ats-jobs-intelligence',
      storeUrl: actorUrl,
      count: items.length,
      items,
    };
  }

  // Zero-config fallback: Kestrel Data's free public Edge API (/api/jobs)
  const keyword = Array.isArray(args.keywords) && args.keywords.length > 0 ? args.keywords[0] : 'engineer';
  const supportedEdgeProviders = ['greenhouse', 'ashby', 'lever'];
  const provider =
    Array.isArray(args.providers) &&
    args.providers.length === 1 &&
    supportedEdgeProviders.includes(args.providers[0])
      ? args.providers[0]
      : 'all';

  const params = new URLSearchParams({
    keyword,
    workplace: args.remoteOnly ? 'remote' : 'all',
    provider,
    salaryOnly: String(Boolean(args.minSalaryUsd > 0)),
    limit: String(Math.min(args.maxTotalJobs || 30, 50)),
  });
  if (args.minSalaryUsd > 0) {
    params.set('minSalary', String(args.minSalaryUsd));
  }
  const edgeUrl = `${ctx.edgeApiBase}/api/jobs?${params}`;
  const data = await fetchJson(edgeUrl, { fetchImpl: ctx.fetchImpl });

  return {
    provider: 'Kestrel Data',
    mode: 'free_edge_api',
    endpoint: edgeUrl,
    count: Array.isArray(data.jobs) ? data.jobs.length : 0,
    data,
    upgradeHint: `Set APIFY_TOKEN to target custom Greenhouse, Lever, Ashby, SmartRecruiters, and Workable boards ($0.0008/job, $0.80/1K) via ${actorUrl}`,
    n8nTemplateUrl: 'https://kestreldata.pages.dev/templates/n8n-ats-greenhouse-ashby-salary-monitor.json',
    starterWorkerUrl: STARTER_WORKER_URL,
  };
}

async function handleWebsiteAudit(args, ctx) {
  const edgeUrl = `${ctx.edgeApiBase}/api/audit?url=${encodeURIComponent(args.url.trim())}`;
  const data = await fetchJson(edgeUrl, { fetchImpl: ctx.fetchImpl, timeoutMs: 20000 });
  return {
    provider: 'Kestrel Data',
    mode: 'free_edge_api',
    endpoint: edgeUrl,
    data,
  };
}

async function handleSecFormD(args, ctx) {
  const params = new URLSearchParams({
    days: String(args.days ?? 10),
    limit: String(args.limit ?? 15),
    includeFunds: String(Boolean(args.includeFunds)),
  });
  if (args.query) params.set('q', args.query);
  if (args.minSoldUsd > 0) params.set('minSold', String(args.minSoldUsd));

  const edgeUrl = `${ctx.edgeApiBase}/api/funding?${params}`;
  const data = await fetchJson(edgeUrl, { fetchImpl: ctx.fetchImpl, timeoutMs: 20000 });
  return {
    provider: 'Kestrel Data',
    mode: 'free_edge_api',
    endpoint: edgeUrl,
    data,
  };
}

const HANDLERS = {
  get_youtube_transcript: handleYoutubeTranscript,
  search_google_news: handleGoogleNews,
  search_remote_jobs: handleRemoteJobs,
  analyze_app_reviews: handleAppReviews,
  search_ats_jobs: handleAtsJobs,
  audit_website_seo_ai: handleWebsiteAudit,
  get_sec_form_d_funding: handleSecFormD,
};

/**
 * Validate and execute a Kestrel Data MCP tool call.
 */
export async function executeTool(
  toolName,
  rawArgs,
  {
    apifyToken = process.env.APIFY_TOKEN || '',
    edgeApiBase = process.env.KESTREL_EDGE_API_BASE || EDGE_API_BASE,
    fetchImpl = fetch,
  } = {},
) {
  const args = validateToolArgs(toolName, rawArgs);
  const handler = HANDLERS[toolName];
  if (!handler) {
    throw new Error(`No handler registered for tool: ${toolName}`);
  }
  return handler(args, {
    apifyToken: String(apifyToken || '').trim(),
    edgeApiBase: String(edgeApiBase || EDGE_API_BASE).replace(/\/+$/, ''),
    fetchImpl,
  });
}
