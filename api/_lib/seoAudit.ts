import dns from 'node:dns/promises';
import net from 'node:net';
import http from 'node:http';
import https from 'node:https';
import { analyzeSitemap } from './sitemapAnalysis.js';
import { analyzeRobotsTxt, evaluateRobotsUrl, isRobotsAllowed, parseRobotsTxt } from './robotsAnalysis.js';

export interface AuditProgress {
  stage: 'validating' | 'connecting' | 'crawling' | 'analyzing' | 'complete';
  message: string;
  completedPages: number;
  totalPages: number;
  currentUrl?: string;
}

type RedirectHop = { from: string; to: string; status: number; type: 'permanent' | 'temporary' | 'see-other' | 'other'; responseTimeMs: number };
type SafeResponse = { status: number; headers: http.IncomingHttpHeaders; body: string; url: string; bytes: number; responseTimeMs?: number; redirectChain?: string[]; redirectHops?: RedirectHop[]; redirectLoop?: boolean; redirectLimitReached?: boolean };
type LinkResult = { url: string; finalUrl: string; status: number; statusText: string; statusExplanation: string; statusCategory: 'ok' | 'redirect' | 'broken' | 'unreachable' | 'verify' | 'info'; type: 'internal' | 'external'; sourcePages: string[]; redirectCount: number; redirectType: 'permanent' | 'temporary' | 'see-other' | 'other' | 'none'; redirectChain: string[]; redirectHops: RedirectHop[]; redirectLoop: boolean; redirectLimitReached: boolean; responseTimeMs: number; error?: string };
type AuditIssue = { code: string; severity: 'critical' | 'high' | 'medium' | 'low' | 'info'; title: string; detail: string; recommendation: string; url?: string };
type PageResult = {
  url: string; status: number; statusExplanation: string; contentType: string; isHtml: boolean; title: string; description: string; canonical: string;
  robots: string; h1Count: number; h2Count: number; imageCount: number;
  imagesMissingAlt: number; internalLinks: number; externalLinks: number;
  wordCount: number; responseTimeMs: number; bytes: number; issues: AuditIssue[];
};

const MAX_PAGE_BYTES = 10 * 1024 * 1024;
const MAX_TOTAL_BYTES = 50 * 1024 * 1024;
const MAX_PAGES = 10;
const MAX_REDIRECTS = 3;
const PAGE_TIMEOUT_MS = 3000;
const MAX_LINK_CHECKS = 40;

function isPrivateAddress(address: string): boolean {
  const family = net.isIP(address);
  if (family === 4) {
    const p = address.split('.').map(Number);
    if (p.length !== 4) return true;
    const [a,b] = p;
    return a === 0 || a === 10 || a === 127 || a >= 224 ||
      (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) ||
      (a === 192 && b === 0) || (a === 192 && b === 88 && p[2] === 99) ||
      (a === 198 && (b === 18 || b === 19 || (b === 51 && p[2] === 100))) ||
      (a === 203 && b === 0 && p[2] === 113);
  }
  if (family === 6) {
    const value = address.toLowerCase();
    if (value.startsWith('::ffff:')) return isPrivateAddress(value.slice(7));
    // Only globally routable 2000::/3 addresses are accepted.
    if (!/^2[0-9a-f][0-9a-f:]*$/.test(value)) return true;
    if (value.startsWith('2001:db8:') || value.startsWith('2001:10:')) return true;
    return false;
  }
  return true;
}

async function resolvePublicAddress(hostname: string): Promise<{ address: string; family: number }> {
  const family = net.isIP(hostname);
  if (family) {
    if (isPrivateAddress(hostname)) throw new Error('Private or reserved network addresses are not allowed.');
    return { address: hostname, family };
  }
  const host = hostname.toLowerCase().replace(/\.$/, '');
  if (!host || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new Error('Local network hostnames are not allowed.');
  }
  const records = await dns.lookup(host, { all: true, verbatim: true });
  if (!records.length || records.some((record) => isPrivateAddress(record.address))) {
    throw new Error('The hostname resolves to a private or reserved network address.');
  }
  return { address: records[0].address, family: records[0].family };
}

function requestPinned(url: URL, address: { address: string; family: number }, method = 'GET', discardBody = false, timeoutMs = PAGE_TIMEOUT_MS): Promise<SafeResponse> {
  return new Promise((resolve, reject) => {
    const transport = url.protocol === 'https:' ? https : http;
    const started = Date.now();
    const options: http.RequestOptions = {
      protocol: url.protocol,
      hostname: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname + url.search,
      method,
      headers: {
        'User-Agent': 'PRBSolver-SEO-Auditor/1.0 (+https://www.prbsolver.com)',
        Accept: 'text/html,application/xhtml+xml,application/xml,text/plain;q=0.9,*/*;q=0.5',
        'Accept-Encoding': 'identity',
        Connection: 'close',
      },
      agent: false,
      lookup: ((_hostname: string, lookupOptions: any, callback: (...args: any[]) => void) => {
        if (lookupOptions?.all) callback(null, [{ address: address.address, family: address.family }]);
        else callback(null, address.address, address.family);
      }) as any,
      ...(url.protocol === 'https:' && !net.isIP(url.hostname) ? { servername: url.hostname } : {}),
    };
    const request = transport.request(options, (response) => {
      if (discardBody || method === 'HEAD') {
        const result: SafeResponse = { status: response.statusCode || 0, headers: response.headers, body: '', url: url.toString(), bytes: 0, responseTimeMs: Date.now() - started };
        response.resume();
        resolve(result);
        return;
      }
      const chunks: Buffer[] = [];
      let bytes = 0;
      response.on('data', (chunk: Buffer) => {
        bytes += chunk.length;
        if (bytes > MAX_PAGE_BYTES) {
          request.destroy(new Error('Page exceeded the 10 MB per-page limit.'));
          return;
        }
        chunks.push(Buffer.from(chunk));
      });
      response.on('end', () => resolve({
        status: response.statusCode || 0,
        headers: response.headers,
        body: Buffer.concat(chunks).toString('utf8'),
        url: url.toString(),
        bytes,
        responseTimeMs: Date.now() - started,
      }));
    });
    request.setTimeout(timeoutMs, () => request.destroy(new Error('Request timed out.')));
    request.on('error', reject);
    request.end();
  });
}

async function safeFetch(input: string, maxBytes = MAX_PAGE_BYTES, options: { allowCrossOriginRedirect?: boolean; method?: string; discardBody?: boolean; timeoutMs?: number; maxRedirects?: number } = {}): Promise<SafeResponse> {
  let url: URL;
  try { url = new URL(input); } catch { throw new Error('Enter a valid website URL.'); }
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Only HTTP and HTTPS websites are supported.');
  if (url.username || url.password) throw new Error('URLs containing credentials are not allowed.');
  if (!url.hostname || url.hostname.length > 253) throw new Error('Invalid hostname.');
  const allowedOrigin = url.origin;
  const redirectChain: string[] = [];
  const redirectHops: RedirectHop[] = [];
  const visitedUrls = new Set<string>([url.toString()]);
  const redirectLimit = options.maxRedirects ?? MAX_REDIRECTS;
  for (let redirect = 0; redirect <= redirectLimit; redirect++) {
    if (!options.allowCrossOriginRedirect && url.origin !== allowedOrigin) throw new Error('Cross-origin redirects are not allowed.');
    const address = await resolvePublicAddress(url.hostname);
    const response = await requestPinned(url, address, options.method || 'GET', options.discardBody || false, options.timeoutMs || PAGE_TIMEOUT_MS);
    if ([301,302,303,307,308].includes(response.status)) {
      const location = response.headers.location;
      if (!location) return { ...response, redirectChain, redirectHops };
      const nextUrl = new URL(location, url);
      if (!['http:', 'https:'].includes(nextUrl.protocol) || nextUrl.username || nextUrl.password) throw new Error('Unsafe redirect target.');
      const hopType = response.status === 301 || response.status === 308 ? 'permanent' : response.status === 303 ? 'see-other' : 'temporary';
      redirectChain.push(`${url.toString()} [${response.status}] → ${nextUrl.toString()}`);
      redirectHops.push({ from: url.toString(), to: nextUrl.toString(), status: response.status, type: hopType, responseTimeMs: response.responseTimeMs || 0 });
      if (visitedUrls.has(nextUrl.toString())) return { ...response, url: nextUrl.toString(), redirectChain, redirectHops, redirectLoop: true };
      if (redirect === redirectLimit) return { ...response, url: nextUrl.toString(), redirectChain, redirectHops, redirectLimitReached: true };
      visitedUrls.add(nextUrl.toString());
      url = nextUrl;
      continue;
    }
    if (response.bytes > maxBytes) throw new Error('Page exceeded the allowed response size.');
    return { ...response, redirectChain, redirectHops };
  }
  throw new Error('Unable to safely retrieve the requested page.');
}

export function classifyRedirectType(status: number): 'permanent' | 'temporary' | 'see-other' | 'other' | 'none' {
  if (status === 301 || status === 308) return 'permanent';
  if (status === 302 || status === 307) return 'temporary';
  if (status === 303) return 'see-other';
  if (status >= 300 && status < 400) return 'other';
  return 'none';
}

export function classifyLinkStatus(status: number): 'ok' | 'redirect' | 'broken' | 'unreachable' | 'verify' | 'info' {
  if (!Number.isFinite(status) || status <= 0) return 'unreachable';
  if (status === 418) return 'info';
  if ([401, 403, 429].includes(status)) return 'verify';
  if (status >= 400) return 'broken';
  if (status >= 300) return 'redirect';
  return 'ok';
}
export function explainHttpStatus(status: number): string {
  const known: Record<number, string> = {
    200: 'OK — the server returned the requested page or resource.',
    201: 'Created — the request created a new resource.',
    202: 'Accepted — the server accepted the request but has not finished processing it.',
    204: 'No Content — the request succeeded; there is no response body.',
    301: 'Moved Permanently — this URL permanently redirects to another URL.',
    302: 'Found — this URL temporarily redirects to another URL.',
    303: 'See Other — continue at the URL supplied by the server, usually with a GET request.',
    304: 'Not Modified — the browser can reuse its cached copy.',
    307: 'Temporary Redirect — retry at the new URL without changing the request method.',
    308: 'Permanent Redirect — use the new URL permanently without changing the request method.',
    400: 'Bad Request — the server considers the request invalid.',
    401: 'Unauthorized — the resource requires valid authentication.',
    403: 'Forbidden — the server understood the request but refused access; this may be a bot/security rule.',
    404: 'Not Found — the requested page or resource does not exist at this URL.',
    405: 'Method Not Allowed — the server does not support the request method used.',
    408: 'Request Timeout — the server did not receive the request in time.',
    410: 'Gone — the resource has been intentionally removed and is no longer available.',
    418: "I'm a teapot — a playful test response; this endpoint intentionally refuses the request, not a normal website error page.",
    429: 'Too Many Requests — the server or API is rate-limiting requests; retry later.',
    500: 'Internal Server Error — the website server encountered an unexpected problem.',
    501: 'Not Implemented — the server does not support the requested functionality or method.',
    502: 'Bad Gateway — a gateway or proxy received an invalid response from an upstream server.',
    503: 'Service Unavailable — the server is temporarily unable to handle requests, often due to overload or maintenance.',
    504: 'Gateway Timeout — a gateway or proxy did not receive a timely upstream response.',
  };
  if (known[status]) return known[status];
  if (status >= 100 && status < 200) return 'Informational — the request is still being processed.';
  if (status >= 200 && status < 300) return 'Success — the server successfully handled the request.';
  if (status >= 300 && status < 400) return 'Redirect — the requested resource points to another URL.';
  if (status >= 400 && status < 500) return 'Client error — check the URL, access permissions or request.';
  if (status >= 500 && status < 600) return 'Server error — the website or an upstream server failed to handle the request.';
  return 'Unknown or non-standard HTTP status code.';
}

function normalizeScoreIssueUrl(value: string): string {
  try {
    const url = new URL(value);
    url.hash = '';
    url.hostname = url.hostname.toLowerCase().replace(/^www\./, '');
    if ((url.protocol === 'https:' && url.port === '443') || (url.protocol === 'http:' && url.port === '80')) url.port = '';
    if (url.pathname.length > 1) url.pathname = url.pathname.replace(/\/+$/, '');
    return url.toString();
  } catch {
    return value.trim();
  }
}

export function calculateHealthScore(issues: AuditIssue[], pageCount: number, brokenLinkCount: number) {
  const weights: Record<AuditIssue['severity'], number> = { critical: 20, high: 8, medium: 3, low: 0.75, info: 0 };
  const severityRank: Record<AuditIssue['severity'], number> = { info: 0, low: 1, medium: 2, high: 3, critical: 4 };
  // Keep the strongest severity per affected page, then weight each affected page
  // separately. This makes mixed-severity results deterministic and order-independent.
  const pageGroups = new Map<string, Map<string, AuditIssue['severity']>>();
  const siteSeverities = new Map<string, AuditIssue['severity']>();
  for (const issue of issues) {
    if (issue.code.startsWith('broken-link-') || issue.code === 'link-access-restricted' || issue.code === 'link-unreachable') continue;
    if (issue.url) {
      const urls = pageGroups.get(issue.code) || new Map<string, AuditIssue['severity']>();
      const pageKey = normalizeScoreIssueUrl(issue.url);
      const current = urls.get(pageKey);
      if (!current || severityRank[issue.severity] > severityRank[current]) urls.set(pageKey, issue.severity);
      pageGroups.set(issue.code, urls);
    } else {
      const current = siteSeverities.get(issue.code);
      if (!current || severityRank[issue.severity] > severityRank[current]) siteSeverities.set(issue.code, issue.severity);
    }
  }
  const denominator = Math.max(1, Math.floor(Number.isFinite(pageCount) ? pageCount : 1));
  const pagePenalty = [...pageGroups.values()].reduce((sum, pageSeverities) => {
    const weightedPages = [...pageSeverities.values()].reduce((pageSum, severity) => pageSum + weights[severity], 0);
    return sum + weightedPages / denominator;
  }, 0);
  const sitePenalty = [...siteSeverities.values()].reduce((sum, severity) => sum + weights[severity], 0);
  const brokenLinkPenalty = Math.min(15, Math.max(0, Number.isFinite(brokenLinkCount) ? brokenLinkCount : 0) * 1.5);
  const score = Math.max(0, Math.min(100, Math.round(100 - Math.min(100, pagePenalty + sitePenalty + brokenLinkPenalty))));
  return {
    score,
    scoreBreakdown: {
      pagePenalty: Math.round(pagePenalty * 10) / 10,
      sitePenalty: Math.round(sitePenalty * 10) / 10,
      brokenLinkPenalty: Math.round(brokenLinkPenalty * 10) / 10,
      note: 'Page findings are weighted per affected page and severity. Duplicate URLs are normalized before counting. Site-wide findings use the strongest severity once. Confirmed broken links use a separate capped penalty. Unavailable or unverified data is excluded.',
    },
  };
}

export function buildCrawlFailureIssue(message: string, url: string): AuditIssue {
  const redirectBlocked = /cross-origin redirects are not allowed/i.test(message);
  return {
    code: 'crawl-unverified',
    severity: 'info',
    title: redirectBlocked ? 'Page skipped: redirects outside this website' : 'Page could not be fully checked',
    detail: redirectBlocked
      ? 'This URL redirects to a different website. The page crawler stays on the original website for page analysis; the destination is checked separately in link verification.'
      : message + ' The auditor could not complete page analysis, so this is not treated as a confirmed SEO error.',
    recommendation: redirectBlocked
      ? 'Review the redirect destination in the link verification section. No page-level SEO penalty is applied for this crawl restriction.'
      : 'Retry the audit or open this URL in a normal browser. Fix the page only if you confirm that visitors also cannot reach it.',
    url,
  };
}

export function classifyPageStatusSeverity(status: number): 'critical' | 'high' | 'medium' | 'info' {
  if (status === 418) return 'info';
  if (status >= 500) return 'critical';
  if (status === 404 || status === 410) return 'high';
  return 'medium';
}

function decodeEntities(value: string): string {
  return value.replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'");
}
function stripHtml(value: string): string {
  return decodeEntities(value.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ').trim();
}
export function attr(tag: string, name: string): string {
  const match = tag.match(new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return decodeEntities(match ? (match[1] ?? match[2] ?? match[3] ?? '') : '');
}
function metaContent(html: string, name: string): string {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const key = attr(tag, 'name') || attr(tag, 'property');
    if (key.toLowerCase() === name.toLowerCase()) return attr(tag, 'content');
  }
  return '';
}
function addIssue(issues: AuditIssue[], issue: AuditIssue) { issues.push(issue); }

export function isHtmlResponse(contentTypeValue: string, body: string): boolean {
  const contentType = String(contentTypeValue || '').split(';')[0].trim().toLowerCase();
  return contentType ? /^(text\/html|application\/xhtml\+xml)$/.test(contentType) : /<html\b|<!doctype\s+html/i.test(body);
}

function analyzePage(url: string, response: SafeResponse): PageResult {
  const html = response.body;
  const pageIssues: AuditIssue[] = [];
  const contentType = String(response.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  const isHtml = isHtmlResponse(contentType, html);
  if (response.status >= 400) {
    const severity = classifyPageStatusSeverity(response.status);
    addIssue(pageIssues, {
      code: 'http-status',
      severity,
      title: `Page returns HTTP ${response.status}`,
      detail: `HTTP ${response.status} — ${explainHttpStatus(response.status)} This is the response visitors and search crawlers receive at this URL.`,
      recommendation: response.status === 418
        ? 'This is often a deliberate test or custom response. Confirm whether this endpoint is meant to be a public page; if it is only a test endpoint, keep it out of navigation and the sitemap.'
        : response.status === 429
          ? 'The server is rate-limiting requests. Check rate limits and retest later before treating this as a permanent page failure.'
          : response.status === 401 || response.status === 403
            ? 'Check whether this page is intentionally protected. If it should be public to visitors and crawlers, review authentication and access rules.'
            : 'Restore the page, correct the URL, or update links that point to this error response.',
      url,
    });
  }
  if (!isHtml) {
    pageIssues.push({
      code: 'non-html-resource',
      severity: 'info',
      title: 'Non-HTML resource — SEO tags not evaluated',
      detail: `The server returned ${contentType || 'an unspecified content type'}. Title, meta description, headings and viewport checks apply to HTML pages, so they were skipped for this resource.`,
      recommendation: 'No HTML SEO changes are required for a JSON, XML, image or plain-text endpoint. Check its HTTP status and intended purpose instead.',
      url,
    });
    return {
      url, status: response.status, statusExplanation: explainHttpStatus(response.status),
      contentType: contentType || 'unknown', isHtml: false,
      title: 'Non-HTML resource', description: '', canonical: '', robots: '',
      h1Count: 0, h2Count: 0, imageCount: 0, imagesMissingAlt: 0,
      internalLinks: 0, externalLinks: 0, wordCount: 0, responseTimeMs: 0,
      bytes: response.bytes, issues: pageIssues,
    };
  }
  const title = decodeEntities((html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '').replace(/<[^>]+>/g, '').trim());
  const description = metaContent(html, 'description');
  const robots = metaContent(html, 'robots') || metaContent(html, 'googlebot');
  const canonicalTag = (html.match(/<link\b[^>]*>/gi) || []).find((tag) => /\brel\s*=\s*["'][^"']*canonical[^"']*["']/i.test(tag));
  const canonicalHref = canonicalTag ? attr(canonicalTag, 'href') : '';
  let canonical = '';
  try { canonical = canonicalHref ? new URL(canonicalHref, url).toString() : ''; } catch {}
  const h1Count = (html.match(/<h1\b/gi) || []).length;
  const h2Count = (html.match(/<h2\b/gi) || []).length;
  const imageTags = html.match(/<img\b[^>]*>/gi) || [];
  const imagesMissingAlt = imageTags.filter((tag) => attr(tag, 'alt').trim() === '').length;
  const anchors = html.match(/<a\b[^>]*>/gi) || [];
  let internalLinks = 0, externalLinks = 0;
  const wordCount = stripHtml(html).split(/\s+/).filter(Boolean).length;
  const viewport = /<meta\b[^>]*name\s*=\s*["']viewport["']/i.test(html);
  const htmlTag = html.match(/<html\b[^>]*>/i)?.[0] || '';
  const lang = attr(htmlTag, 'lang');
  let base: URL;
  try { base = new URL(url); } catch { base = new URL('https://invalid.local'); }
  for (const tag of anchors) {
    const href = attr(tag, 'href').trim();
    if (!href || href.startsWith('#') || /^(mailto:|tel:|javascript:|data:)/i.test(href)) continue;
    try { new URL(href, base).origin === base.origin ? internalLinks++ : externalLinks++; } catch {}
  }
  const add = (code: string, severity: AuditIssue['severity'], issueTitle: string, detail: string, recommendation: string) =>
    addIssue(pageIssues, { code, severity, title: issueTitle, detail, recommendation, url });

  if (!title) add('missing-title', 'high', 'Missing page title', 'No HTML title tag was found.', 'Add a unique, descriptive title tag.');
  else if (title.length < 20 || title.length > 60) add('title-length', 'low', 'Title length could be improved', `Title contains ${title.length} characters.`, 'Aim for a clear title around 20–60 characters; treat this as a guideline, not a ranking rule.');
  if (!description) add('missing-description', 'high', 'Missing meta description', 'No meta description was found.', 'Add a unique summary that accurately describes this page.');
  else if (description.length < 70 || description.length > 160) add('description-length', 'low', 'Meta description length could be improved', `Description contains ${description.length} characters.`, 'Review the description for a concise, useful search snippet.');
  if (!canonical) add('missing-canonical', 'medium', 'Missing canonical URL', 'No canonical link was found.', 'Add an absolute canonical URL for the preferred page.');
  else if (new URL(canonical).origin !== base.origin) add('external-canonical', 'high', 'Canonical points to another origin', canonical, 'Confirm that cross-domain canonicalization is intentional.');
  if (/noindex/i.test(robots)) add('noindex', 'critical', 'Page blocks search indexing', `Robots meta contains: ${robots}`, 'Remove noindex if this page should appear in search results.');
  if (h1Count === 0) add('missing-h1', 'medium', 'Missing H1 heading', 'No H1 heading was found.', 'Add one clear primary heading that describes the page.');
  if (h1Count > 1) add('multiple-h1', 'low', 'Multiple H1 headings', `Found ${h1Count} H1 headings.`, 'Review heading hierarchy so the primary page topic is clear.');
  if (!viewport) add('missing-viewport', 'high', 'Missing mobile viewport', 'The page does not declare a responsive viewport.', 'Add a width=device-width viewport meta tag.');
  if (!lang) add('missing-lang', 'low', 'Missing document language', 'The HTML element has no lang attribute.', 'Set the correct language on the html element.');
  if (imagesMissingAlt) add('image-alt', 'medium', 'Images missing alternative text', `${imagesMissingAlt} of ${imageTags.length} images have no alt text.`, 'Add meaningful alt text to informative images; use empty alt text for decorative images.');
  if (wordCount < 100) add('thin-content', 'low', 'Very little readable page text', `Approximately ${wordCount} words were detected.`, 'Check whether the page provides enough useful content for its purpose.');
  if (response.headers['x-robots-tag'] && /noindex/i.test(String(response.headers['x-robots-tag']))) {
    add('header-noindex', 'critical', 'HTTP header blocks indexing', String(response.headers['x-robots-tag']), 'Remove the noindex X-Robots-Tag if the page should be indexed.');
  }
  return {
    url, status: response.status, statusExplanation: explainHttpStatus(response.status), contentType: contentType || 'text/html', isHtml: true, title, description, canonical, robots, h1Count, h2Count,
    imageCount: imageTags.length, imagesMissingAlt, internalLinks, externalLinks,
    wordCount, responseTimeMs: 0, bytes: response.bytes, issues: pageIssues,
  };
}

async function getPageSpeed(url: string) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const endpoint = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
    endpoint.searchParams.set('url', url);
    endpoint.searchParams.set('strategy', 'mobile');
    endpoint.searchParams.append('category', 'performance');
    const response = await fetch(endpoint, { signal: controller.signal, headers: { Accept: 'application/json' } });
    if (!response.ok) return { available: false, statusCode: response.status, retryable: response.status === 429 || response.status >= 500, error: response.status === 429 ? 'HTTP 429 — Too Many Requests. Google PageSpeed Insights is rate-limiting this audit right now. This is a measurement-service limit, not an error on your website. Retry later; the technical SEO score does not include unavailable PageSpeed data.' : `HTTP ${response.status} — PageSpeed Insights could not complete the measurement. This does not mean your website returned this status. The technical SEO audit is still valid.` };
    const json: any = await response.json();
    const audits = json?.lighthouseResult?.audits || {};
    const metrics = {
      lcpMs: audits['largest-contentful-paint']?.numericValue ?? null,
      cls: audits['cumulative-layout-shift']?.numericValue ?? null,
      inpMs: audits['interaction-to-next-paint']?.numericValue ?? audits['experimental-interaction-to-next-paint']?.numericValue ?? null,
      fcpMs: audits['first-contentful-paint']?.numericValue ?? null,
      tbtMs: audits['total-blocking-time']?.numericValue ?? null,
    };
    return {
      available: true,
      performanceScore: typeof json?.lighthouseResult?.categories?.performance?.score === 'number'
        ? Math.round(json.lighthouseResult.categories.performance.score * 100) : null,
      metrics,
      source: 'Google PageSpeed Insights · mobile lab data',
    };
  } catch {
    return { available: false, retryable: true, error: 'PageSpeed Insights did not respond before the timeout or could not be reached. This does not mean your website is down; the technical SEO audit is still complete.' };
  } finally { clearTimeout(timer); }
}

export async function runWebsiteSeoAudit(
  inputUrl: string,
  onProgress: (progress: AuditProgress) => void,
): Promise<any> {
  onProgress({ stage: 'validating', message: 'Validating website URL and network destination…', completedPages: 0, totalPages: MAX_PAGES });
  let start: URL;
  try { start = new URL(inputUrl); } catch { throw new Error('Enter a valid website URL, including https:// or http://.'); }
  if (!['http:', 'https:'].includes(start.protocol) || start.username || start.password) throw new Error('Only public HTTP/HTTPS URLs without credentials are supported.');
  // Validate the submitted host before probing robots.txt or sitemap.xml. Those
  // optional checks intentionally swallow network errors, so relying on them
  // alone could turn a private/loopback target into an apparently completed audit.
  await resolvePublicAddress(start.hostname);
  if (!start.pathname || start.pathname === '/') start.pathname = '/';
  const normalizedStart = start.toString();
  const origin = start.origin;

  onProgress({ stage: 'connecting', message: 'Checking robots.txt and sitemap.xml…', completedPages: 0, totalPages: MAX_PAGES, currentUrl: origin });
  const robotsResult = await safeFetch(new URL('/robots.txt', origin).toString()).catch(() => null);
  const robotsText = robotsResult?.body || '';
  const robotsPresent = Boolean(robotsResult && robotsResult.status >= 200 && robotsResult.status < 400);
  const robotsParsed = parseRobotsTxt(robotsText);
  const sitemapAnalysis = await analyzeSitemap(origin, robotsText, safeFetch);
  const sitemapPresent = sitemapAnalysis.files.some((file) => file.status >= 200 && file.status < 300 && file.kind !== 'unknown' && !file.error);
  const sitemapUrl = sitemapAnalysis.files.find((file) => file.status >= 200 && file.status < 300 && file.kind !== 'unknown' && !file.error)?.url || '';
  const sitemapDeclared = /^\s*Sitemap:\s*https?:\/\//im.test(robotsText);
  const startRobotsEvaluation = evaluateRobotsUrl(robotsParsed.groups, normalizedStart, 'PRBSolver-SEO-Auditor');
  const queue = startRobotsEvaluation.allowed ? [normalizedStart] : [];
  const visited = new Set<string>();
  const discoveredLinks = new Map<string, { type: 'internal' | 'external'; sourcePages: Set<string> }>();
  const pages: PageResult[] = [];
  const issues: AuditIssue[] = [];
  let totalBytes = 0;
  let crawlAttempts = 0;
  const maxCrawlAttempts = MAX_PAGES * 4;
  let robotsStatus = robotsResult?.status ?? 0;
  let sitemapStatus = sitemapAnalysis.files[0]?.status ?? 0;

  while (queue.length && pages.length < MAX_PAGES && crawlAttempts < maxCrawlAttempts && totalBytes < MAX_TOTAL_BYTES) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);
    crawlAttempts += 1;
    onProgress({
      stage: 'crawling',
      message: `Checking URL ${crawlAttempts} · HTML pages ${pages.length}/${MAX_PAGES}…`,
      completedPages: pages.length,
      totalPages: MAX_PAGES,
      currentUrl: current,
    });
    const started = Date.now();
    try {
      const response = await safeFetch(current);
      totalBytes += response.bytes;
      if (totalBytes > MAX_TOTAL_BYTES) throw new Error('The 50 MB total crawl limit was reached.');
      if (response.status < 200 || response.status >= 300) {
        if (current === normalizedStart) throw new Error(`The supplied URL returned HTTP ${response.status} — ${explainHttpStatus(response.status)}. Enter a public HTML page that responds successfully.`);
        continue;
      }
      const contentType = String(response.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
      const htmlResponse = isHtmlResponse(contentType, response.body);
      if (!htmlResponse) {
        if (current === normalizedStart) throw new Error(`The supplied URL returned ${contentType || 'a non-HTML response'}, not an HTML page. Enter the URL of a public HTML page to run a website audit.`);
        continue;
      }
      const page = analyzePage(current, response);
      page.responseTimeMs = Date.now() - started;
      pages.push(page);
      for (const issue of page.issues) issues.push(issue);
      if (response.status >= 200 && response.status < 400 && /html/i.test(String(response.headers['content-type'] || 'text/html'))) {
        const hrefs = response.body.match(/<a\b[^>]*>/gi) || [];
        for (const tag of hrefs) {
          const href = attr(tag, 'href').trim();
          if (!href || href.startsWith('#') || /^(mailto:|tel:|javascript:|data:)/i.test(href)) continue;
          try {
            const target = new URL(href, current);
            target.hash = '';
            if (!['http:', 'https:'].includes(target.protocol) || target.username || target.password) continue;
            const targetUrl = target.toString();
            const type = target.origin === origin ? 'internal' : 'external';
            const existing = discoveredLinks.get(targetUrl);
            if (existing) existing.sourcePages.add(current);
            else if (discoveredLinks.size < MAX_LINK_CHECKS) discoveredLinks.set(targetUrl, { type, sourcePages: new Set([current]) });
            if (type === 'internal' && isRobotsAllowed(robotsParsed.groups, targetUrl) && !visited.has(targetUrl) && !queue.includes(targetUrl)) queue.push(targetUrl);
          } catch {}
          if (queue.length >= MAX_PAGES * 3) break;
        }
      }
    } catch (error) {
      issues.push(buildCrawlFailureIssue(
        error instanceof Error ? error.message : 'The page request failed.',
        current,
      ));
    }
  }

  onProgress({ stage: 'analyzing', message: 'Analyzing page-level SEO findings…', completedPages: pages.length, totalPages: pages.length || MAX_PAGES });
  if (!robotsPresent && ![401, 403, 404, 410].includes(robotsStatus)) issues.push({ code: 'robots-unavailable', severity: 'info', title: 'robots.txt rules could not be verified', detail: robotsStatus ? `robots.txt returned HTTP ${robotsStatus} — ${explainHttpStatus(robotsStatus)}` : 'No HTTP response was received for robots.txt; the request may have timed out or been blocked.', recommendation: 'Check that /robots.txt is publicly accessible and returns a plain-text response.' });
  const sitemapBlocked = robotsParsed.groups.some((group) => group.agents.includes('*') && group.rules.some((rule) => rule.type === 'disallow' && rule.path === '/'));
  if (!startRobotsEvaluation.allowed) issues.push({ code: 'robots-start-url-blocked', severity: 'high', title: 'The submitted page is blocked by robots.txt', detail: 'The requested start URL was not fetched because the matching rule is Disallow: ' + (startRobotsEvaluation.matchedRule?.path || '') + ' (line ' + (startRobotsEvaluation.matchedRule?.line || 'unknown') + ').', recommendation: 'If this page should be audited and crawled, update the matching robots.txt rule. The auditor respects robots.txt and will not fetch blocked pages.' });
  const robotsCandidates = [normalizedStart, ...pages.map((page) => page.url), ...discoveredLinks.keys(), ...sitemapAnalysis.urls.map((item) => item.url)];
  const robotsAnalysis = analyzeRobotsTxt(origin, robotsStatus, robotsText, robotsCandidates);
  if (!sitemapPresent) issues.push({ code: 'sitemap-missing', severity: 'high', title: 'XML sitemap missing or invalid', detail: sitemapAnalysis.files.length ? 'Sitemap locations were found, but none returned a valid, complete XML urlset or sitemapindex.' : 'No valid sitemap was found at the locations declared in robots.txt or the common sitemap paths checked.', recommendation: 'Publish a valid XML sitemap and ensure it returns HTTP 200 with a urlset or sitemapindex root element.' });
  if (sitemapPresent && !sitemapDeclared) issues.push({ code: 'sitemap-not-declared', severity: 'low', title: 'Sitemap not referenced in robots.txt', detail: 'No Sitemap directive was found in robots.txt.', recommendation: 'Add a Sitemap: https://www.example.com/sitemap.xml line to robots.txt.' });
  issues.push(...sitemapAnalysis.issues);
  issues.push(...robotsAnalysis.issues);
  if (sitemapBlocked && !robotsAnalysis.issues.some((item) => item.code === 'robots-wildcard-block-all')) issues.push({ code: 'robots-block-all', severity: 'critical', title: 'robots.txt appears to block all crawlers', detail: 'A wildcard user-agent block with Disallow: / was detected.', recommendation: 'Review robots.txt rules immediately; this can prevent crawling of the whole site.' });

  const pageSpeedPromise = pages.length ? getPageSpeed(pages[0].url) : Promise.resolve({ available: false, retryable: false, error: 'PageSpeed was skipped because robots.txt blocked the submitted URL or no crawlable HTML page was found.' });
  onProgress({ stage: 'analyzing', message: `Verifying HTTP status for ${discoveredLinks.size} unique links…`, completedPages: pages.length, totalPages: pages.length || MAX_PAGES });
  const linkEntries = [...discoveredLinks.entries()];
  const linkResults: LinkResult[] = new Array(linkEntries.length);
  let nextLinkIndex = 0;
  const checkWorker = async () => {
    while (true) {
      const index = nextLinkIndex++;
      if (index >= linkEntries.length) return;
      const [linkUrl, meta] = linkEntries[index];
      const started = Date.now();
      if (meta.type === 'internal' && !isRobotsAllowed(robotsParsed.groups, linkUrl)) {
        const evaluation = evaluateRobotsUrl(robotsParsed.groups, linkUrl, 'PRBSolver-SEO-Auditor');
        linkResults[index] = {
          url: linkUrl, finalUrl: linkUrl, status: 0, statusCategory: 'info', statusText: 'Blocked by robots.txt',
          statusExplanation: 'Not requested: robots.txt disallows this path for PRBSolver-SEO-Auditor.',
          type: meta.type, sourcePages: [...meta.sourcePages], redirectCount: 0, redirectType: 'none',
          redirectChain: [], redirectHops: [], redirectLoop: false, redirectLimitReached: false, responseTimeMs: 0,
          error: 'Matched Disallow: ' + (evaluation.matchedRule?.path || '') + ' (line ' + (evaluation.matchedRule?.line || 'unknown') + ').',
        };
        continue;
      }
      try {
        let response = await safeFetch(linkUrl, 0, { allowCrossOriginRedirect: true, method: 'HEAD', discardBody: true, timeoutMs: 1800, maxRedirects: 5 });
        if (response.status === 405 || response.status === 501) {
          response = await safeFetch(linkUrl, 0, { allowCrossOriginRedirect: true, method: 'GET', discardBody: true, timeoutMs: 1800, maxRedirects: 5 });
        }
        const redirectType = classifyRedirectType(response.redirectHops?.[0]?.status || 0);
        linkResults[index] = {
          url: linkUrl, finalUrl: response.url, status: response.status, statusCategory: classifyLinkStatus(response.status),
          statusText: response.status === 418 ? 'Informational test response' : response.status >= 200 && response.status < 300 ? 'OK' : response.status >= 300 && response.status < 400 ? 'Redirect' : response.status >= 400 ? 'HTTP error' : 'Unknown',
          statusExplanation: explainHttpStatus(response.status), type: meta.type, sourcePages: [...meta.sourcePages], redirectCount: response.redirectHops?.length || 0,
          redirectType, redirectChain: response.redirectChain || [], redirectHops: response.redirectHops || [],
          redirectLoop: Boolean(response.redirectLoop), redirectLimitReached: Boolean(response.redirectLimitReached),
          responseTimeMs: Date.now() - started,
          error: response.redirectLoop
            ? 'Redirect loop detected. The destination repeatedly points to a URL already visited in this chain.'
            : response.redirectLimitReached
              ? `Redirect limit reached after ${response.redirectHops?.length || 0} hop(s); the final destination was not verified.`
              : response.status >= 300 && response.status < 400 && !response.headers.location
                ? 'The server returned a redirect status without a Location header.' : undefined,
        };
      } catch (error) {
        linkResults[index] = {
          url: linkUrl, finalUrl: linkUrl, status: 0, statusCategory: 'unreachable', statusText: 'Unreachable', statusExplanation: 'No HTTP status was received. The connection failed, timed out, or was blocked before the server responded.', type: meta.type,
          sourcePages: [...meta.sourcePages], redirectCount: 0, redirectType: 'none', redirectChain: [], redirectHops: [], redirectLoop: false, redirectLimitReached: false, responseTimeMs: Date.now() - started,
          error: error instanceof Error ? error.message : 'Request failed or timed out.',
        };
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(10, linkEntries.length) }, () => checkWorker()));
  const brokenLinks = linkResults.filter((link) => classifyLinkStatus(link.status) === 'broken');
  const verificationLinks = linkResults.filter((link) => classifyLinkStatus(link.status) === 'verify');
  const unreachableLinks = linkResults.filter((link) => classifyLinkStatus(link.status) === 'unreachable');
  const redirectedLinks = linkResults.filter((link) => link.redirectCount > 0 || classifyLinkStatus(link.status) === 'redirect');
  for (const link of linkResults.filter((item) => item.redirectLoop)) {
    issues.push({
      code: 'redirect-loop', severity: 'high',
      title: 'Redirect loop detected',
      detail: `${link.url} enters a redirect loop after ${link.redirectCount} hop(s). The final destination could not be reached. Chain: ${link.redirectChain.join(' | ')}`,
      recommendation: 'Break the loop by updating redirect rules so every URL resolves to one final destination without pointing back to a previously visited URL.',
      url: link.sourcePages[0],
    });
  }
  for (const link of linkResults.filter((item) => item.redirectCount > 1 && !item.redirectLoop)) {
    issues.push({
      code: 'redirect-chain', severity: 'low',
      title: `Redirect chain detected (${link.redirectCount} hops)`,
      detail: `${link.url} passes through ${link.redirectCount} redirects before reaching ${link.finalUrl}. ${link.redirectHops.map((hop) => `HTTP ${hop.status} ${hop.from} → ${hop.to}`).join(' | ')}`,
      recommendation: link.type === 'internal'
        ? 'Update internal links to point directly to the final destination and reduce redirect hops.'
        : 'Where you control the referring page, use the final destination directly. Confirm that the final destination is the intended page.',
      url: link.sourcePages[0],
    });
  }
  for (const link of verificationLinks) {
    issues.push({
      code: 'link-access-restricted', severity: 'low',
      title: `Link needs manual verification (HTTP ${link.status})`,
      detail: `HTTP ${link.status}: ${link.statusExplanation} The auditor cannot confirm whether this destination is broken.`,
      recommendation: 'Open the destination in a normal browser or check it with the site owner before changing or removing the link.',
      url: link.sourcePages[0],
    });
  }
  for (const link of unreachableLinks) {
    issues.push({
      code: 'link-unreachable', severity: 'info',
      title: 'Link could not be verified (no HTTP response)',
      detail: `${link.error || 'No HTTP response was received.'} This is not a confirmed broken link; check it again from a normal browser or another network. URL: ${link.url} · linked from ${link.sourcePages.length} audited page(s).`,
      recommendation: 'Retry the destination and check whether the host blocks automated requests. Only remove the link after confirming that the destination is genuinely unavailable.',
      url: link.sourcePages[0],
    });
  }
  for (const link of brokenLinks) {
    const code = link.status >= 500 ? 'broken-link-server-error' : link.status >= 400 ? 'broken-link-client-error' : 'broken-link-unreachable';
    issues.push({
      code, severity: link.status >= 500 || link.status === 0 ? 'high' : 'medium',
      title: link.status ? `Broken ${link.type} link (HTTP ${link.status})` : `Unreachable ${link.type} link`,
      detail: `HTTP ${link.status || 'N/A'}: ${link.statusExplanation} ${link.url}${link.error ? ` · Check detail: ${link.error}` : ''} · linked from ${link.sourcePages.length} audited page(s).`,
      recommendation: 'Update the destination URL, restore the target page, or remove the dead link. Verify the destination manually if the host blocks automated requests.',
      url: link.sourcePages[0],
    });
  }
  const pageSpeed = await pageSpeedPromise;
  const weights: Record<AuditIssue['severity'], number> = { critical: 20, high: 8, medium: 3, low: 0.75, info: 0 };
  const scoring = calculateHealthScore(issues, pages.length, brokenLinks.length);
  const score = scoring.score;
  const severityCounts = {
    critical: issues.filter((i) => i.severity === 'critical').length,
    high: issues.filter((i) => i.severity === 'high').length,
    medium: issues.filter((i) => i.severity === 'medium').length,
    low: issues.filter((i) => i.severity === 'low').length,
  };
  const result = {
    success: true,
    auditedUrl: normalizedStart,
    auditedAt: new Date().toISOString(),
    score,
    scoreBreakdown: scoring.scoreBreakdown,
    grade: score >= 90 ? 'Excellent' : score >= 75 ? 'Good' : score >= 55 ? 'Needs work' : 'Poor',
    summary: { pagesCrawled: pages.length, totalBytes, robotsPresent, sitemapPresent, sitemapUrl, robotsStatus, sitemapStatus, severityCounts,
      linksChecked: linkResults.length, brokenLinks: brokenLinks.length, verificationRequired: verificationLinks.length, unreachableLinks: unreachableLinks.length, redirectedLinks: redirectedLinks.length,
      internalLinksChecked: linkResults.filter((link) => link.type === 'internal').length,
      externalLinksChecked: linkResults.filter((link) => link.type === 'external').length,
      linkCheckLimit: MAX_LINK_CHECKS, redirectChains: linkResults.filter((link) => link.redirectCount > 1).length, redirectLoops: linkResults.filter((link) => link.redirectLoop).length, permanentRedirects: linkResults.reduce((count, link) => count + link.redirectHops.filter((hop) => hop.type === 'permanent').length, 0), temporaryRedirects: linkResults.reduce((count, link) => count + link.redirectHops.filter((hop) => hop.type === 'temporary' || hop.type === 'see-other').length, 0) },
    sitemapAnalysis,
    robotsAnalysis,
    links: linkResults,
    issues: issues.sort((a,b) => weights[b.severity] - weights[a.severity]),
    pages,
    pageSpeed,
    limits: { maxPages: MAX_PAGES, maxBytesPerPage: MAX_PAGE_BYTES, maxTotalBytes: MAX_TOTAL_BYTES },
    disclaimer: 'This is an automated technical review, not a Google ranking prediction. PageSpeed Insights lab metrics can vary between runs.',
  };
  onProgress({ stage: 'complete', message: `Audit complete: ${pages.length} page(s) checked.`, completedPages: pages.length, totalPages: pages.length });
  return result;
}
