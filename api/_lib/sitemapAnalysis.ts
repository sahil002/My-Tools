export type SitemapFetchResponse = {
  status: number;
  headers: Record<string, string | string[] | number | undefined>;
  body: string;
  url: string;
  bytes: number;
  redirectHops?: Array<{ status: number; from: string; to: string }>;
};

export type SitemapIssue = {
  code: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  title: string;
  detail: string;
  recommendation: string;
  url?: string;
};

export type SitemapFileResult = {
  url: string;
  finalUrl: string;
  status: number;
  kind: 'urlset' | 'sitemapindex' | 'unknown';
  urlCount: number;
  bytes: number;
  contentType: string;
  error?: string;
};

export type SitemapUrlResult = {
  url: string;
  sitemapUrl: string;
  lastmod: string;
  status: number;
  finalUrl: string;
  statusCategory: 'ok' | 'redirect' | 'broken' | 'unreachable' | 'verify';
  redirectCount: number;
  error?: string;
};

const MAX_SITEMAP_FILES = 10;
const MAX_SITEMAP_URLS = 5000;
const MAX_SITEMAP_URL_CHECKS = 40;

function decodeXml(value: string): string {
  return value.replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"').replace(/&apos;|&#39;/gi, "'");
}

function tagValue(xml: string, name: string): string {
  // Tag names are internal constants, so no dynamic regex escaping is needed.
  const match = xml.match(new RegExp('<(?:[\\w.-]+:)?' + name + '(?:\\s[^>]*)?>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?' + name + '\\s*>', 'i'));
  return match ? decodeXml(match[1].replace(/<[^>]+>/g, '').trim()) : '';
}

function isValidXmlDocument(xml: string, root: 'urlset' | 'sitemapindex'): boolean {
  const opening = new RegExp('<(?:[\\w.-]+:)?' + root + '\\b', 'i');
  const closing = new RegExp('<\\/(?:[\\w.-]+:)?' + root + '\\s*>', 'i');
  if (!opening.test(xml) || !closing.test(xml)) return false;
  for (const tag of ['urlset', 'sitemapindex', 'url', 'sitemap', 'loc']) {
    const openCount = (xml.match(new RegExp('<(?:[\\w.-]+:)?' + tag + '\\b', 'gi')) || []).length;
    const closeCount = (xml.match(new RegExp('<\\/(?:[\\w.-]+:)?' + tag + '\\s*>', 'gi')) || []).length;
    if (openCount !== closeCount) return false;
  }
  return true;
}

function normalizeSitemapUrl(raw: string, base: string): string | null {
  try {
    const parsed = new URL(raw, base);
    if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password || parsed.hash) return null;
    return parsed.toString();
  } catch { return null; }
}

function validLastmod(value: string): boolean {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)?$/.test(value)) return false;
  return Number.isFinite(Date.parse(value));
}

function statusCategory(status: number): SitemapUrlResult['statusCategory'] {
  if (!status) return 'unreachable';
  if ([401, 403, 429].includes(status)) return 'verify';
  if (status >= 400) return 'broken';
  if (status >= 300) return 'redirect';
  return 'ok';
}

export async function analyzeSitemap(
  origin: string,
  robotsText: string,
  safeFetch: (url: string, maxBytes?: number, options?: { allowCrossOriginRedirect?: boolean; method?: string; discardBody?: boolean; timeoutMs?: number; maxRedirects?: number }) => Promise<SitemapFetchResponse>,
) {
  const issues: SitemapIssue[] = [];
  const files: SitemapFileResult[] = [];
  const entries: Array<{ url: string; sitemapUrl: string; lastmod: string }> = [];
  const seenFiles = new Set<string>();
  const seenUrls = new Set<string>();
  const declared = [...robotsText.matchAll(/^\s*Sitemap:\s*(https?:\/\/\S+)/gim)].map((match) => match[1].trim());
  const candidates = declared.length ? declared : [
    new URL('/sitemap.xml', origin).toString(),
    new URL('/sitemap_index.xml', origin).toString(),
    new URL('/sitemap-index.xml', origin).toString(),
    new URL('/wp-sitemap.xml', origin).toString(),
  ];
  const queue = candidates.map((url) => ({ url, depth: 0 }));
  let duplicateUrls = 0;
  let validUrlEntries = 0;
  let invalidLocs = 0;
  let crossOriginUrls = 0;
  let invalidLastmod = 0;
  let sitemapIndexCount = 0;
  let urlsetCount = 0;
  let totalBytes = 0;
  let truncated = false;

  while (queue.length && files.length < MAX_SITEMAP_FILES) {
    const item = queue.shift()!;
    const sitemapUrl = normalizeSitemapUrl(item.url, origin);
    if (!sitemapUrl || new URL(sitemapUrl).origin !== origin) {
      issues.push({ code: 'sitemap-cross-origin-file', severity: 'medium', title: 'Sitemap file is outside the audited website', detail: 'A sitemap location points to a different origin and was not fetched by the safe crawler: ' + item.url, recommendation: 'Keep sitemap files on the audited website origin, or verify cross-site sitemap ownership and submit the sitemap separately.' });
      continue;
    }
    if (seenFiles.has(sitemapUrl)) continue;
    seenFiles.add(sitemapUrl);
    let response: SitemapFetchResponse;
    try {
      response = await safeFetch(sitemapUrl);
    } catch (error) {
      files.push({ url: sitemapUrl, finalUrl: sitemapUrl, status: 0, kind: 'unknown', urlCount: 0, bytes: 0, contentType: '', error: error instanceof Error ? error.message : 'Sitemap request failed.' });
      issues.push({ code: 'sitemap-fetch-failed', severity: 'high', title: 'Sitemap could not be fetched', detail: (error instanceof Error ? error.message : 'Request failed') + ' URL: ' + sitemapUrl, recommendation: 'Check that the sitemap is publicly accessible and returns a successful HTTP response.', url: sitemapUrl });
      continue;
    }
    totalBytes += response.bytes || 0;
    const contentType = String(response.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    const xml = response.body || '';
    const isIndex = /<(?:[\w.-]+:)?sitemapindex\b/i.test(xml);
    const isUrlset = /<(?:[\w.-]+:)?urlset\b/i.test(xml);
    const kind: SitemapFileResult['kind'] = isIndex ? 'sitemapindex' : isUrlset ? 'urlset' : 'unknown';
    const file: SitemapFileResult = { url: sitemapUrl, finalUrl: response.url || sitemapUrl, status: response.status, kind, urlCount: 0, bytes: response.bytes || 0, contentType };
    files.push(file);
    if (response.status < 200 || response.status >= 300) {
      file.error = 'HTTP ' + response.status;
      issues.push({ code: 'sitemap-http-error', severity: response.status >= 500 ? 'high' : 'medium', title: 'Sitemap returned HTTP ' + response.status, detail: sitemapUrl + ' returned HTTP ' + response.status + '.', recommendation: 'Restore the sitemap endpoint and ensure it returns HTTP 200.' , url: sitemapUrl });
      continue;
    }
    if (kind === 'unknown') {
      file.error = 'Expected an XML urlset or sitemapindex root element.';
      issues.push({ code: 'sitemap-invalid-xml-root', severity: 'high', title: 'Sitemap XML structure is invalid', detail: 'The response is not a recognizable sitemap urlset or sitemapindex. Content-Type: ' + (contentType || 'not supplied') + '.', recommendation: 'Return a standards-compliant XML sitemap with a urlset or sitemapindex root element.', url: sitemapUrl });
      continue;
    }
    if (!/(application\/(?:xml|xhtml\+xml)|text\/xml)/i.test(contentType) && !/\.xml(?:\.gz)?(?:[?#]|$)/i.test(sitemapUrl)) {
      issues.push({ code: 'sitemap-content-type', severity: 'low', title: 'Unexpected sitemap content type', detail: 'The sitemap response uses ' + (contentType || 'no Content-Type header') + ' instead of an XML content type.', recommendation: 'Serve sitemap files with application/xml or text/xml.', url: sitemapUrl });
    }
    if (!isValidXmlDocument(xml, kind)) {
      file.error = 'The XML document appears incomplete or malformed.';
      issues.push({ code: 'sitemap-malformed-xml', severity: 'high', title: 'Sitemap XML appears malformed', detail: 'The ' + kind + ' root element is not properly closed or the XML structure appears incomplete.', recommendation: 'Validate the XML syntax, close all elements and escape reserved XML characters such as ampersands.', url: sitemapUrl });
      continue;
    }
    if (kind === 'sitemapindex') {
      sitemapIndexCount++;
      const blocks = [...xml.matchAll(/<(?:[\w.-]+:)?sitemap\b[^>]*>([\s\S]*?)<\/(?:[\w.-]+:)?sitemap\s*>/gi)];
      for (const block of blocks) {
        const loc = tagValue(block[1], 'loc');
        if (!loc) { invalidLocs++; continue; }
        const child = normalizeSitemapUrl(loc, sitemapUrl);
        if (!child) { invalidLocs++; continue; }
        if (item.depth >= 2) { truncated = true; continue; }
        if (!seenFiles.has(child) && queue.length + files.length < MAX_SITEMAP_FILES) queue.push({ url: child, depth: item.depth + 1 });
      }
      file.urlCount = blocks.length;
    } else {
      urlsetCount++;
      const blocks = [...xml.matchAll(/<(?:[\w.-]+:)?url\b[^>]*>([\s\S]*?)<\/(?:[\w.-]+:)?url\s*>/gi)];
      file.urlCount = blocks.length;
      for (const block of blocks) {
        if (entries.length >= MAX_SITEMAP_URLS) { truncated = true; break; }
        const loc = tagValue(block[1], 'loc');
        const lastmod = tagValue(block[1], 'lastmod');
        if (!loc) { invalidLocs++; continue; }
        const normalized = normalizeSitemapUrl(loc, sitemapUrl);
        if (!normalized) { invalidLocs++; continue; }
        if (new URL(normalized).origin !== origin) { crossOriginUrls++; continue; }
        validUrlEntries++;
        if (seenUrls.has(normalized)) { duplicateUrls++; continue; }
        seenUrls.add(normalized);
        if (!validLastmod(lastmod)) invalidLastmod++;
        entries.push({ url: normalized, sitemapUrl, lastmod });
      }
    }
  }
  if (queue.length) truncated = true;
  if (invalidLocs) issues.push({ code: 'sitemap-invalid-loc', severity: 'high', title: 'Sitemap contains invalid or missing URLs', detail: invalidLocs + ' sitemap location element(s) are empty or not valid HTTP/HTTPS URLs.', recommendation: 'Give every sitemap or URL entry one absolute, valid HTTP/HTTPS loc value.' });
  if (duplicateUrls) issues.push({ code: 'sitemap-duplicate-urls', severity: 'medium', title: 'Duplicate URLs in sitemap', detail: duplicateUrls + ' duplicate URL entrie(s) were found across the inspected sitemap files.', recommendation: 'Remove duplicate loc entries so each canonical URL appears only once.' });
  if (crossOriginUrls) issues.push({ code: 'sitemap-cross-origin-urls', severity: 'medium', title: 'Sitemap includes URLs from another origin', detail: crossOriginUrls + ' URL(s) point outside ' + origin + ' and were excluded from status checks.', recommendation: 'Include only URLs belonging to the verified site property in this sitemap.' });
  if (invalidLastmod) issues.push({ code: 'sitemap-invalid-lastmod', severity: 'low', title: 'Invalid lastmod values', detail: invalidLastmod + ' URL entrie(s) contain a lastmod value that is not a valid W3C date/time format.', recommendation: 'Use a valid YYYY-MM-DD date or ISO 8601 date-time value for lastmod.' });
  if (truncated) issues.push({ code: 'sitemap-analysis-truncated', severity: 'info', title: 'Sitemap analysis reached its safety limit', detail: 'Analysis was capped at ' + MAX_SITEMAP_FILES + ' sitemap files and ' + MAX_SITEMAP_URLS + ' URLs to keep the free audit responsive.', recommendation: 'Use a dedicated sitemap validation tool for a complete check of very large sitemap collections.' });

  const checkEntries = entries.slice(0, MAX_SITEMAP_URL_CHECKS);
  const urlResults: SitemapUrlResult[] = [];
  let next = 0;
  const worker = async () => {
    while (next < checkEntries.length) {
      const index = next++;
      const entry = checkEntries[index];
      try {
        let response = await safeFetch(entry.url, 0, { method: 'HEAD', discardBody: true, timeoutMs: 1800, maxRedirects: 5 });
        if (response.status === 405 || response.status === 501) response = await safeFetch(entry.url, 0, { method: 'GET', discardBody: true, timeoutMs: 1800, maxRedirects: 5 });
        const category = response.redirectHops?.length ? 'redirect' : statusCategory(response.status);
        urlResults[index] = { ...entry, status: response.status, finalUrl: response.url || entry.url, statusCategory: category, redirectCount: response.redirectHops?.length || 0,
          error: response.redirectHops?.length ? response.redirectHops.map((hop) => 'HTTP ' + hop.status + ' ' + hop.from + ' → ' + hop.to).join(' | ') : undefined };
      } catch (error) {
        urlResults[index] = { ...entry, status: 0, finalUrl: entry.url, statusCategory: 'unreachable', redirectCount: 0, error: error instanceof Error ? error.message : 'URL check failed.' };
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(5, checkEntries.length) }, () => worker()));
  const brokenUrls = urlResults.filter((entry) => entry.statusCategory === 'broken').length;
  const redirectedUrls = urlResults.filter((entry) => entry.statusCategory === 'redirect').length;
  const unreachableUrls = urlResults.filter((entry) => entry.statusCategory === 'unreachable').length;
  const verifyUrls = urlResults.filter((entry) => entry.statusCategory === 'verify').length;
  if (brokenUrls) issues.push({ code: 'sitemap-broken-urls', severity: 'high', title: 'Sitemap contains URLs that return HTTP errors', detail: brokenUrls + ' of ' + urlResults.length + ' checked sitemap URLs returned 4xx/5xx responses.', recommendation: 'Remove deleted URLs or restore the pages. Sitemap entries should resolve successfully, preferably directly to their canonical URL.' });
  if (redirectedUrls) issues.push({ code: 'sitemap-redirected-urls', severity: 'medium', title: 'Sitemap contains redirected URLs', detail: redirectedUrls + ' checked URL(s) redirect instead of resolving directly.', recommendation: 'Replace redirected sitemap entries with their final canonical destinations.' });
  if (unreachableUrls) issues.push({ code: 'sitemap-unverified-urls', severity: 'info', title: 'Some sitemap URLs could not be verified', detail: unreachableUrls + ' checked URL(s) returned no HTTP response. These are unverified, not confirmed broken.', recommendation: 'Retry these URLs from a normal browser or another network before changing the sitemap.' });

  return {
    summary: {
      sitemapFiles: files.length, sitemapIndexCount, urlsetCount, totalUrls: validUrlEntries, uniqueUrls: seenUrls.size,
      duplicateUrls, invalidLocs, crossOriginUrls, invalidLastmod, urlsChecked: urlResults.length,
      brokenUrls, redirectedUrls, unreachableUrls, verifyUrls, totalBytes, truncated, declaredInRobots: declared.length > 0,
    },
    files, urls: urlResults, issues,
  };
}
