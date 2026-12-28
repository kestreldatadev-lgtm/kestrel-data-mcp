#!/usr/bin/env node
/**
 * Commercial Workflow Example 2: Competitor App 1-Star Pain-Point Radar
 *
 * Monitors competitor iOS and Android apps for 1-star and 2-star reviews, ranks
 * deterministic pain-point themes (crash_stability, pricing_subscription, login_account,
 * sync_data_loss), and highlights version regressions for product and growth teams.
 *
 * Powered by Kestrel Data's App Store & Google Play Reviews Scraper Actor:
 *   - Apify Store ($0.001/app + $0.00025/review, $0.25/1K): https://apify.com/kestreldata_dev/app-store-review-intelligence
 *   - Developer Docs:                            https://kestreldata.pages.dev/tools/app-store-reviews-api/
 *
 * Usage:
 *   APIFY_TOKEN=apify_api_... node examples/competitor-app-pain-radar.js --ios 1232780281 --android notion.id
 *   node examples/competitor-app-pain-radar.js --ios 324684580 --max-rating 2
 *   node examples/competitor-app-pain-radar.js --help
 */

import { executeTool } from '../src/index.js';

const ACTOR_SLUG = 'kestreldata_dev/app-store-review-intelligence';
const ACTOR_URL = `https://apify.com/${ACTOR_SLUG}`;
const DOCS_URL = 'https://kestreldata.pages.dev/tools/app-store-reviews-api/';

function printHelp() {
  console.log(`Competitor App 1-Star Pain-Point Radar (Kestrel Data)

Usage:
  node examples/competitor-app-pain-radar.js [--ios <idOrUrl>] [--android <pkgId>] [--max-rating <1-5>] [--limit <n>]

Environment:
  APIFY_TOKEN    Optional. Set to run ${ACTOR_SLUG} ($0.001/app + $0.00025/review, $0.25/1K) across iOS + Google Play.

Links:
  Apify Actor:   ${ACTOR_URL}
  Docs & Schema: ${DOCS_URL}`);
}

/**
 * Aggregate pain-point themes and worst-performing app versions from review records.
 */
export function buildPainPointReport(reviews) {
  const themeCounts = new Map();
  const versionCounts = new Map();

  for (const r of reviews) {
    const themes = Array.isArray(r.themes) && r.themes.length > 0 ? r.themes : ['unclassified'];
    for (const theme of themes) {
      themeCounts.set(theme, (themeCounts.get(theme) || 0) + 1);
    }
    if (r.appVersion) {
      versionCounts.set(r.appVersion, (versionCounts.get(r.appVersion) || 0) + 1);
    }
  }

  const topThemes = [...themeCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([theme, count]) => ({
      theme,
      count,
      sharePct: reviews.length > 0 ? Number(((count / reviews.length) * 100).toFixed(1)) : 0,
    }));

  const hotspotVersions = [...versionCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([appVersion, negativeReviews]) => ({ appVersion, negativeReviews }));

  const topUrgentQuotes = [...reviews]
    .sort((a, b) => (b.urgencyScore || 0) - (a.urgencyScore || 0))
    .slice(0, 5)
    .map((r) => ({
      store: r.store,
      rating: r.rating,
      appVersion: r.appVersion || null,
      urgencyScore: r.urgencyScore ?? null,
      primaryTheme: r.primaryTheme || null,
      quote: String(r.text || r.title || '').slice(0, 220),
    }));

  return {
    analyzedLowStarReviews: reviews.length,
    topThemes,
    hotspotVersions,
    topUrgentQuotes,
  };
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--help') || argv.includes('-h')) {
    printHelp();
    return;
  }

  const iosApps = [];
  const androidApps = [];
  let maxRating = 2;
  let maxReviewsPerApp = 30;

  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--ios' && argv[i + 1]) {
      iosApps.push(argv[++i]);
    } else if (argv[i] === '--android' && argv[i + 1]) {
      androidApps.push(argv[++i]);
    } else if (argv[i] === '--max-rating' && argv[i + 1]) {
      maxRating = Math.min(5, Math.max(1, Number(argv[++i]) || 2));
    } else if (argv[i] === '--limit' && argv[i + 1]) {
      maxReviewsPerApp = Math.min(200, Math.max(1, Number(argv[++i]) || 30));
    }
  }

  if (iosApps.length === 0 && androidApps.length === 0) {
    iosApps.push('324684580'); // Spotify iOS default demo target
    if (process.env.APIFY_TOKEN) {
      androidApps.push('com.spotify.music');
    }
  }

  const response = await executeTool('analyze_app_reviews', {
    iosApps,
    androidApps,
    country: 'us',
    lang: 'en',
    maxReviewsPerApp,
    sort: 'newest',
    minRating: 1,
    maxRating,
  });

  const reviews =
    response.mode === 'apify_actor'
      ? (response.items || []).filter((item) => item.recordType === 'review')
      : response.reviews || [];

  const appProfiles =
    response.mode === 'apify_actor'
      ? (response.items || []).filter((item) => item.recordType === 'app_profile')
      : response.appProfile
        ? [response.appProfile]
        : [];

  const output = {
    workflow: 'competitor-app-pain-radar',
    provider: 'Kestrel Data',
    actor: ACTOR_SLUG,
    apifyStoreUrl: ACTOR_URL,
    docsUrl: DOCS_URL,
    pricing: '$0.001/app + $0.00025/review ($0.25/1K)',
    executionMode: response.mode,
    appProfiles,
    painPointReport: buildPainPointReport(reviews),
    ...(response.upgradeHint ? { upgradeHint: response.upgradeHint } : {}),
  };

  console.log(JSON.stringify(output, null, 2));
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('competitor-app-pain-radar.js')) {
  main().catch((err) => {
    console.error(`Radar error: ${err?.message || err}`);
    process.exit(1);
  });
}
