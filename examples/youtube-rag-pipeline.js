#!/usr/bin/env node
/**
 * Commercial Workflow Example 1: YouTube RAG Transcript Pipeline
 *
 * Pulls structured YouTube transcripts, chapter boundaries, and keyword deep links
 * from Kestrel Data's YouTube Transcript Scraper Actor:
 *   - Apify Store ($0.0005/transcript, $0.50/1K): https://apify.com/kestreldata_dev/youtube-transcript-intelligence
 *   - Developer Docs:                  https://kestreldata.pages.dev/tools/youtube-transcript-api/
 *
 * Mode behavior:
 *   - With APIFY_TOKEN set: executes kestreldata_dev/youtube-transcript-intelligence
 *     over Apify Residential Proxy to extract full transcripts and chunks them for RAG.
 *   - Without APIFY_TOKEN:  runs in zero-config oEmbed metadata fallback mode and prints
 *     an upgrade notice pointing to the Apify Actor.
 *
 * Usage:
 *   APIFY_TOKEN=apify_api_... node examples/youtube-rag-pipeline.js UF8uR6Z6KLc
 *   node examples/youtube-rag-pipeline.js https://www.youtube.com/watch?v=UF8uR6Z6KLc --keyword "connecting"
 *   node examples/youtube-rag-pipeline.js --help
 */

import { executeTool } from '../src/index.js';

const ACTOR_SLUG = 'kestreldata_dev/youtube-transcript-intelligence';
const ACTOR_URL = `https://apify.com/${ACTOR_SLUG}`;
const DOCS_URL = 'https://kestreldata.pages.dev/tools/youtube-transcript-api/';

function printHelp() {
  console.log(`YouTube RAG Transcript Pipeline (Kestrel Data)

Usage:
  node examples/youtube-rag-pipeline.js [videoUrlOrId ...] [--keyword <term>] [--chunk-words <n>]

Environment:
  APIFY_TOKEN    Optional. Set to run ${ACTOR_SLUG} ($0.0005/transcript, $0.50/1K) at full scale.

Links:
  Apify Actor:   ${ACTOR_URL}
  Docs & Schema: ${DOCS_URL}`);
}

/**
 * Split clean transcript text into overlapping word windows ready for vector DB upserts.
 */
export function chunkTranscript(text, { chunkWords = 220, overlapWords = 40 } = {}) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const step = Math.max(1, chunkWords - overlapWords);
  const chunks = [];
  for (let start = 0, idx = 0; start < words.length; start += step, idx += 1) {
    const slice = words.slice(start, start + chunkWords);
    chunks.push({
      chunkIndex: idx,
      wordCount: slice.length,
      text: slice.join(' '),
    });
    if (start + chunkWords >= words.length) break;
  }
  return chunks;
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--help') || argv.includes('-h')) {
    printHelp();
    return;
  }

  let searchKeyword = '';
  let chunkWords = 220;
  const videos = [];

  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--keyword' && argv[i + 1]) {
      searchKeyword = argv[++i];
    } else if (argv[i] === '--chunk-words' && argv[i + 1]) {
      chunkWords = Math.max(50, Number(argv[++i]) || 220);
    } else if (!argv[i].startsWith('--')) {
      videos.push(argv[i]);
    }
  }

  const targetVideos = videos.length > 0 ? videos : ['https://www.youtube.com/watch?v=UF8uR6Z6KLc'];

  const response = await executeTool('get_youtube_transcript', {
    videos: targetVideos,
    languages: ['en'],
    includeTimestamps: false,
    includeSrt: false,
    searchKeyword,
  });

  const documents = (response.items || []).map((item) => {
    const chunks = item.fullText ? chunkTranscript(item.fullText, { chunkWords }) : [];
    return {
      videoId: item.videoId,
      url: item.url,
      title: item.title || null,
      channelName: item.channelName || null,
      wordCount: item.wordCount || 0,
      chapters: item.chapters || [],
      keywordMatches: item.keywordMatches || [],
      ragChunkCount: chunks.length,
      ragChunks: chunks.slice(0, 3),
      error: item.error || null,
    };
  });

  const output = {
    workflow: 'youtube-rag-pipeline',
    provider: 'Kestrel Data',
    actor: ACTOR_SLUG,
    apifyStoreUrl: ACTOR_URL,
    docsUrl: DOCS_URL,
    pricing: '$0.0005/transcript ($0.50/1K)',
    executionMode: response.mode,
    videosProcessed: documents.length,
    documents,
    ...(response.upgradeHint ? { upgradeHint: response.upgradeHint } : {}),
  };

  console.log(JSON.stringify(output, null, 2));
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('youtube-rag-pipeline.js')) {
  main().catch((err) => {
    console.error(`Pipeline error: ${err?.message || err}`);
    process.exit(1);
  });
}
