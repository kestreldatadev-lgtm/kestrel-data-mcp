#!/usr/bin/env node
/**
 * Commercial Workflow Example 3: Tech Hiring & SEC Funding Intelligence Brief
 *
 * Combines 4 Kestrel Data intelligence feeds into one outbound B2B buying-signal
 * and recruiting radar:
 *   1. US SEC EDGAR Form D newly-funded startups (free Edge API)
 *   2. Greenhouse, Lever & Ashby Jobs Scraper (kestreldata_dev/ats-jobs-intelligence, $0.0008/job, $0.80/1K)
 *   3. Remote Jobs Scraper (kestreldata_dev/remote-jobs-intelligence, $0.0008/job, $0.80/1K)
 *   4. Google News Scraper (kestreldata_dev/google-news-intelligence, $0.0009/article, $0.90/1K)
 *
 * Apify Store: https://apify.com/kestreldata_dev
 * Edge Docs:   https://kestreldata.pages.dev
 *
 * Usage:
 *   node examples/hiring-and-funding-intel.js --keyword "ai" --min-salary 160000 --days 10
 *   APIFY_TOKEN=apify_api_... node examples/hiring-and-funding-intel.js --keyword "security"
 *   node examples/hiring-and-funding-intel.js --help
 */

import { executeTool } from '../src/index.js';

const ACTORS = {
  atsJobs: 'https://apify.com/kestreldata_dev/ats-jobs-intelligence',
  remoteJobs: 'https://apify.com/kestreldata_dev/remote-jobs-intelligence',
  googleNews: 'https://apify.com/kestreldata_dev/google-news-intelligence',
};

function printHelp() {
  console.log(`Tech Hiring & SEC Funding Intelligence Brief (Kestrel Data)

Usage:
  node examples/hiring-and-funding-intel.js [--keyword <term>] [--min-salary <usd>] [--days <1-60>]

Environment:
  APIFY_TOKEN    Optional. Set to unlock full-scale Apify Pay-Per-Event Actors:
                 - kestreldata_dev/ats-jobs-intelligence ($0.0008/job, $0.80/1K)
                 - kestreldata_dev/remote-jobs-intelligence ($0.0008/job, $0.80/1K)
                 - kestreldata_dev/google-news-intelligence ($0.0009/article, $0.90/1K)
                 Runs cleanly without a token using Kestrel Data's free Edge APIs and RSS fallback.

Links:
  Apify Store:   https://apify.com/kestreldata_dev
  Web & Docs:    https://kestreldata.pages.dev`);
}

function summarizeJobs(result) {
  const rows = result.mode === 'apify_actor' ? result.items || [] : result.data?.jobs || [];
  return rows.slice(0, 8).map((j) => ({
    company: j.companyName || j.company || null,
    title: j.title || null,
    workplaceType: j.workplaceType || (j.worldwide ? 'worldwide' : 'remote'),
    salaryMinUsd: j.salaryMinUsdAnnual ?? j.salaryMinUsd ?? null,
    salaryMaxUsd: j.salaryMaxUsdAnnual ?? j.salaryMaxUsd ?? null,
    url: j.jobUrl || j.url || null,
  }));
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--help') || argv.includes('-h')) {
    printHelp();
    return;
  }

  let keyword = 'engineer';
  let minSalaryUsd = 150000;
  let days = 10;

  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--keyword' && argv[i + 1]) {
      keyword = argv[++i];
    } else if (argv[i] === '--min-salary' && argv[i + 1]) {
      minSalaryUsd = Math.max(0, Number(argv[++i]) || 0);
    } else if (argv[i] === '--days' && argv[i + 1]) {
      days = Math.min(60, Math.max(1, Number(argv[++i]) || 10));
    }
  }

  const [fundingRes, atsRes, remoteRes, newsRes] = await Promise.all([
    executeTool('get_sec_form_d_funding', {
      days,
      limit: 10,
      minSoldUsd: 1000000,
    }),
    executeTool('search_ats_jobs', {
      keywords: [keyword],
      minSalaryUsd,
      maxTotalJobs: 15,
    }),
    executeTool('search_remote_jobs', {
      keywords: [keyword],
      minSalaryUsd,
      maxResults: 15,
    }),
    executeTool('search_google_news', {
      queries: [`${keyword} startup funding`],
      timeframe: '7d',
      maxResults: 10,
    }),
  ]);

  const filings = (fundingRes.data?.filings || []).slice(0, 8).map((f) => ({
    companyName: f.companyName,
    filingDate: f.filingDate,
    industryGroup: f.industryGroup,
    totalAmountSoldUsd: f.totalAmountSoldUsd,
    location: [f.city, f.state].filter(Boolean).join(', '),
    filingUrl: f.filingUrl,
  }));

  const fundingNews = (newsRes.items || [])
    .filter((a) => Array.isArray(a.signals) && a.signals.length > 0)
    .slice(0, 8)
    .map((a) => ({
      cleanTitle: a.cleanTitle,
      sourceDomain: a.sourceDomain,
      publishedAtIso: a.publishedAtIso,
      signals: a.signals,
      url: a.url,
    }));

  const brief = {
    workflow: 'hiring-and-funding-intel',
    provider: 'Kestrel Data',
    apifyActors: ACTORS,
    docsUrl: 'https://kestreldata.pages.dev',
    filters: { keyword, minSalaryUsd, days },
    modes: {
      funding: fundingRes.mode,
      atsJobs: atsRes.mode,
      remoteJobs: remoteRes.mode,
      googleNews: newsRes.mode,
    },
    newlyFundedStartups: filings,
    highCompAtsRoles: summarizeJobs(atsRes),
    highCompRemoteRoles: summarizeJobs(remoteRes),
    marketSignalHeadlines: fundingNews,
  };

  console.log(JSON.stringify(brief, null, 2));
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('hiring-and-funding-intel.js')) {
  main().catch((err) => {
    console.error(`Intelligence brief error: ${err?.message || err}`);
    process.exit(1);
  });
}
