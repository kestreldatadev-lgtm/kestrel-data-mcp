/**
 * Lightweight zero-dependency Apify REST API client for Kestrel Data Actors.
 * Runs an Actor synchronously and returns its default dataset items.
 */

const APIFY_API_BASE = 'https://api.apify.com/v2';

export const KESTREL_ACTORS = {
  youtube: 'kestreldata_dev~youtube-transcript-intelligence',
  googleNews: 'kestreldata_dev~google-news-intelligence',
  remoteJobs: 'kestreldata_dev~remote-jobs-intelligence',
  appReviews: 'kestreldata_dev~app-store-review-intelligence',
  atsJobs: 'kestreldata_dev~ats-jobs-intelligence',
};

/**
 * Execute a Kestrel Data Apify Actor synchronously and return dataset items.
 * Never logs or echoes the API token.
 */
export async function runApifyActorSync(
  actorId,
  input,
  { token, timeoutSecs = 90, memoryMbytes = 512, fetchImpl = fetch } = {},
) {
  if (!token || typeof token !== 'string' || !token.trim()) {
    throw new Error('APIFY_TOKEN is required to run Apify Actors.');
  }

  const params = new URLSearchParams({
    timeout: String(timeoutSecs),
    memory: String(memoryMbytes),
    format: 'json',
    clean: 'true',
  });

  const url = `${APIFY_API_BASE}/acts/${encodeURIComponent(actorId)}/run-sync-get-dataset-items?${params}`;
  const res = await fetchImpl(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token.trim()}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'User-Agent': 'kestrel-data-mcp/1.0.0 (+https://kestreldata.pages.dev)',
    },
    body: JSON.stringify(input ?? {}),
    signal: AbortSignal.timeout((timeoutSecs + 15) * 1000),
  });

  const text = await res.text();
  if (!res.ok) {
    let detail = text.slice(0, 300);
    try {
      const parsed = JSON.parse(text);
      if (parsed?.error?.message) {
        detail = parsed.error.message;
      }
    } catch {
      // Keep raw text snippet
    }
    throw new Error(`Apify API error (${res.status}) for ${actorId}: ${detail}`);
  }

  let items;
  try {
    items = JSON.parse(text);
  } catch (err) {
    throw new Error(`Apify API returned invalid JSON for ${actorId}: ${err.message}`);
  }

  return Array.isArray(items) ? items : [items];
}
