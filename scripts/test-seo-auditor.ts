import assert from 'node:assert/strict';
import { analyzeSitemap } from '../api/_lib/sitemapAnalysis';
import { analyzeRobotsTxt, evaluateRobotsUrl, isRobotsAllowed, parseRobotsTxt } from '../api/_lib/robotsAnalysis';
import {
  attr,
  buildCrawlFailureIssue,
  calculateHealthScore,
  classifyLinkStatus,
  classifyRedirectType,
  classifyPageStatusSeverity,
  explainHttpStatus,
  isHtmlResponse,
} from '../api/_lib/seoAudit';

assert.equal(attr('<meta name="description" content="A useful page">', 'name'), 'description');
assert.equal(attr('<meta name="description" content="A useful page">', 'content'), 'A useful page');
assert.equal(attr("<a href='/tools' title='Tools'>", 'href'), '/tools');
assert.equal(attr('<img alt=logo src=/logo.svg>', 'alt'), 'logo');
assert.equal(attr('<meta NAME="robots" CONTENT="noindex">', 'content'), 'noindex');
assert.equal(attr('<meta name="robots">', 'content'), '');
assert.equal(attr('<meta data-name="robots">', 'name'), '');

assert.equal(isHtmlResponse('text/html; charset=utf-8', '<html><head></head></html>'), true);
assert.equal(isHtmlResponse('application/xhtml+xml', '<html></html>'), true);
assert.equal(isHtmlResponse('application/json', '{"ok":true}'), false);
assert.equal(isHtmlResponse('text/plain', 'plain text'), false);
assert.equal(isHtmlResponse('', '<!doctype html><html></html>'), true);

assert.equal(classifyLinkStatus(200), 'ok');
assert.equal(classifyLinkStatus(204), 'ok');
assert.equal(classifyLinkStatus(301), 'redirect');
assert.equal(classifyLinkStatus(399), 'redirect');
assert.equal(classifyLinkStatus(404), 'broken');
assert.equal(classifyLinkStatus(418), 'info', 'HTTP 418 is an informational/custom response, not a broken link');
assert.equal(classifyLinkStatus(403), 'verify');
assert.equal(classifyLinkStatus(429), 'verify');
assert.equal(classifyLinkStatus(503), 'broken');
assert.equal(classifyLinkStatus(0), 'unreachable');
assert.equal(classifyLinkStatus(302), 'redirect', 'An unresolved redirect remains a redirect, not a broken link');

assert.equal(classifyRedirectType(301), 'permanent');
assert.equal(classifyRedirectType(308), 'permanent');
assert.equal(classifyRedirectType(302), 'temporary');
assert.equal(classifyRedirectType(307), 'temporary');
assert.equal(classifyRedirectType(303), 'see-other');
assert.equal(classifyRedirectType(300), 'other');
assert.equal(classifyRedirectType(200), 'none');

assert.match(explainHttpStatus(404), /Not Found/);
assert.match(explainHttpStatus(418), /I'm a teapot/);
assert.match(explainHttpStatus(429), /rate-limiting/);
assert.match(explainHttpStatus(503), /Service Unavailable/);
assert.equal(classifyPageStatusSeverity(418), 'info');
assert.equal(classifyPageStatusSeverity(429), 'medium');
assert.equal(classifyPageStatusSeverity(404), 'high');
assert.equal(classifyPageStatusSeverity(410), 'high');
assert.equal(classifyPageStatusSeverity(503), 'critical');

const crossOriginCrawl = buildCrawlFailureIssue('Cross-origin redirects are not allowed.', 'https://example.com/out');
assert.equal(crossOriginCrawl.severity, 'info', 'Cross-origin crawl redirects are informational, not high-severity SEO errors');
assert.match(crossOriginCrawl.title, /redirects outside this website/);
assert.match(crossOriginCrawl.recommendation, /No page-level SEO penalty/);
const timedOutCrawl = buildCrawlFailureIssue('Request timed out.', 'https://example.com/slow');
assert.equal(timedOutCrawl.severity, 'info', 'Crawl timeouts are unverified, not confirmed SEO errors');
assert.match(timedOutCrawl.detail, /not treated as a confirmed SEO error/);

const repeatedPageIssues = Array.from({ length: 10 }, (_, index) => ({
  code: 'missing-description',
  severity: 'high' as const,
  title: 'Missing description',
  detail: 'No description',
  recommendation: 'Add one',
  url: 'https://example.com/page-' + index,
}));
const repeatedScore = calculateHealthScore(repeatedPageIssues, 10, 0);
assert.equal(repeatedScore.score, 92, 'Repeated page-level issue is weighted once by full page coverage');

const oneBrokenLink = calculateHealthScore([{
  code: 'broken-link-client-error',
  severity: 'medium' as const,
  title: 'Broken link',
  detail: 'HTTP 404',
  recommendation: 'Fix',
  url: 'https://example.com/',
}], 1, 1);
assert.equal(oneBrokenLink.score, 99, 'Broken link penalty is not deducted a second time as a page issue');

const accessRestrictedLink = calculateHealthScore([{
  code: 'link-access-restricted',
  severity: 'low' as const,
  title: 'Needs verification',
  detail: 'HTTP 403',
  recommendation: 'Check manually',
  url: 'https://example.com/',
}], 1, 0);
assert.equal(accessRestrictedLink.score, 100, 'Unconfirmed 401/403/429 link responses do not reduce health score');

const noResponseLink = calculateHealthScore([{
  code: 'link-unreachable', severity: 'info' as const, title: 'Link could not be verified',
  detail: 'Request timed out', recommendation: 'Retry manually', url: 'https://example.com/',
}], 1, 0);
assert.equal(noResponseLink.score, 100, 'A timeout or redirect-limit response is unverified, not a confirmed broken-link penalty');

const severeScore = calculateHealthScore(Array.from({ length: 100 }, (_, index) => ({
  code: 'noindex',
  severity: 'critical' as const,
  title: 'Noindex',
  detail: 'Blocked',
  recommendation: 'Remove',
  url: 'https://example.com/' + index,
})), 100, 100);
assert.ok(severeScore.score >= 0 && severeScore.score <= 100, 'Health score remains within its defined 0–100 range');


const sitemapFixtures = new Map<string, { status: number; body: string; contentType?: string; redirectHops?: Array<{ status: number; from: string; to: string }> }>();
sitemapFixtures.set('https://example.com/sitemap.xml', {
  status: 200, contentType: 'application/xml',
  body: '<?xml version="1.0"?><sitemapindex><sitemap><loc>https://example.com/pages.xml</loc></sitemap><sitemap><loc>https://example.com/blog.xml</loc></sitemap></sitemapindex>',
});
sitemapFixtures.set('https://example.com/pages.xml', {
  status: 200, contentType: 'application/xml',
  body: '<urlset><url><loc>https://example.com/ok</loc><lastmod>2026-12-01</lastmod></url><url><loc>https://example.com/gone</loc><lastmod>not-a-date</lastmod></url><url><loc>https://example.com/redirect</loc></url><url><loc>https://example.com/ok</loc></url><url><loc>https://other.example/path</loc></url><url><lastmod>2026-01-01</lastmod></url></urlset>',
});
sitemapFixtures.set('https://example.com/blog.xml', {
  status: 200, contentType: 'application/xml',
  body: '<urlset><url><loc>https://example.com/blog/post</loc></url></urlset>',
});
const sitemapResult = await analyzeSitemap('https://example.com', 'Sitemap: https://example.com/sitemap.xml', async (url, _maxBytes, options) => {
  if (options?.method === 'HEAD' || options?.method === 'GET') {
    if (url.endsWith('/ok') || url.endsWith('/blog/post')) return { status: 200, headers: {}, body: '', url, bytes: 0 };
    if (url.endsWith('/gone')) return { status: 404, headers: {}, body: '', url, bytes: 0 };
    if (url.endsWith('/redirect')) return { status: 200, headers: {}, body: '', url: 'https://example.com/final', bytes: 0, redirectHops: [{ status: 301, from: url, to: 'https://example.com/final' }] };
  }
  const fixture = sitemapFixtures.get(url);
  if (!fixture) throw new Error('Unexpected fixture URL: ' + url);
  return { status: fixture.status, headers: { 'content-type': fixture.contentType || 'application/xml' }, body: fixture.body, url, bytes: fixture.body.length, redirectHops: fixture.redirectHops };
});
assert.equal(sitemapResult.summary.sitemapFiles, 3, 'Sitemap index and its child sitemap files are all inspected');
assert.equal(sitemapResult.summary.sitemapIndexCount, 1);
assert.equal(sitemapResult.summary.urlsetCount, 2);
assert.equal(sitemapResult.summary.totalUrls, 5, 'Valid same-origin URL entries include the duplicate entry');
assert.equal(sitemapResult.summary.uniqueUrls, 4, 'Unique same-origin URLs are counted separately');
assert.equal(sitemapResult.summary.duplicateUrls, 1, 'Duplicate loc entries are detected');
assert.equal(sitemapResult.summary.crossOriginUrls, 1, 'Cross-origin URL entries are reported and excluded');
assert.equal(sitemapResult.summary.invalidLocs, 1, 'Missing loc entries are reported');
assert.equal(sitemapResult.summary.invalidLastmod, 1, 'Malformed lastmod values are detected');
assert.equal(sitemapResult.summary.brokenUrls, 1, 'HTTP 404 sitemap URLs are counted as broken');
assert.equal(sitemapResult.summary.redirectedUrls, 1, 'Redirected sitemap URLs are counted');
assert.equal(sitemapResult.summary.urlsChecked, 4);
assert.ok(sitemapResult.issues.some((issue) => issue.code === 'sitemap-duplicate-urls'));
assert.ok(sitemapResult.issues.some((issue) => issue.code === 'sitemap-broken-urls'));

const malformedSitemap = await analyzeSitemap('https://example.com', '', async (url) => ({
  status: 200, headers: { 'content-type': 'text/html' }, body: '<html>not xml</html>', url, bytes: 20,
}));
assert.equal(malformedSitemap.files[0]?.kind, 'unknown');
assert.ok(malformedSitemap.issues.some((issue) => issue.code === 'sitemap-invalid-xml-root'));


const robotsFixture = [
  'User-agent: *',
  'Disallow: /private/',
  'Disallow: /*.pdf$',
  'Allow: /private/public-report.pdf$',
  'Crawl-delay: 3',
  'Sitemap: https://example.com/sitemap.xml',
  '',
  'User-agent: Googlebot',
  'Disallow: /google-only/',
  'Allow: /google-only/public/',
  '',
].join('\n');
const parsedRobots = parseRobotsTxt(robotsFixture);
assert.equal(parsedRobots.groups.length, 2, 'Consecutive directives are grouped under their user-agent');
assert.equal(parsedRobots.sitemapDirectives[0], 'https://example.com/sitemap.xml');
assert.equal(parsedRobots.crawlDelayDirectives, 1);
assert.equal(parsedRobots.wildcardRules, 1);
assert.equal(isRobotsAllowed(parsedRobots.groups, 'https://example.com/private/secret'), false);
assert.equal(isRobotsAllowed(parsedRobots.groups, 'https://example.com/public/'), true, 'Unmatched paths are allowed by default');
assert.equal(isRobotsAllowed(parsedRobots.groups, 'https://example.com/private/public-report.pdf'), true, 'A more specific Allow rule wins a same-prefix Disallow');
assert.equal(isRobotsAllowed(parsedRobots.groups, 'https://example.com/files/guide.pdf'), false, 'Wildcard and end-anchor patterns are applied');
assert.equal(isRobotsAllowed(parsedRobots.groups, 'https://example.com/google-only/page', 'Googlebot'), false, 'Googlebot-specific groups override wildcard groups');
assert.equal(isRobotsAllowed(parsedRobots.groups, 'https://example.com/google-only/page', 'Bingbot'), true, 'Other crawlers fall back to wildcard rules');
const googleAllowed = evaluateRobotsUrl(parsedRobots.groups, 'https://example.com/google-only/public/page', 'Googlebot');
assert.equal(googleAllowed.allowed, true, 'Specific Allow can override a broader Disallow');
assert.equal(googleAllowed.matchedRule?.type, 'allow');
const robotsReport = analyzeRobotsTxt('https://example.com', 200, robotsFixture, [
  'https://example.com/private/secret',
  'https://example.com/public/',
  'https://example.com/google-only/page',
]);
assert.equal(robotsReport.summary.blockedUrls, 1);
assert.equal(robotsReport.summary.allowedUrls, 2);
assert.equal(robotsReport.summary.sitemapDirectives, 1);
assert.ok(robotsReport.issues.some((issue) => issue.code === 'robots-crawl-delay'));
assert.ok(robotsReport.evaluations.some((item) => item.agent === 'Googlebot' && !item.allowed));
const malformedRobots = parseRobotsTxt(['Disallow: /orphan', 'User-agent: *', 'Disallow: private', 'Unknown-Directive: value', 'Disallow: /dup', 'Disallow: /dup'].join('\n'));
assert.ok(malformedRobots.issues.some((issue) => issue.code === 'robots-directive-without-agent'));
assert.ok(malformedRobots.issues.some((issue) => issue.code === 'robots-invalid-path-rule'));
assert.ok(malformedRobots.issues.some((issue) => issue.code === 'robots-unknown-directive'));
assert.equal(malformedRobots.duplicateRules, 1);
const blockAllRobots = analyzeRobotsTxt('https://example.com', 200, ['User-agent: *', 'Disallow: /'].join('\n'), ['https://example.com/']);
assert.ok(blockAllRobots.issues.some((issue) => issue.code === 'robots-wildcard-block-all'));
assert.equal(blockAllRobots.summary.blockedUrls, 1);
const wildcardBlockAll = analyzeRobotsTxt('https://example.com', 200, ['User-agent: *', 'Disallow: /*'].join('\\n'), ['https://example.com/deep/path']);
assert.ok(wildcardBlockAll.issues.some((issue) => issue.code === 'robots-wildcard-block-all'));
assert.equal(wildcardBlockAll.summary.blockedUrls, 1);
const missingRobots = analyzeRobotsTxt('https://example.com', 404, '', ['https://example.com/']);
assert.ok(missingRobots.issues.some((issue) => issue.code === 'robots-file-not-found'));
assert.equal(missingRobots.summary.allowedUrls, 1, 'No robots rules means paths are allowed by default');

console.log('SEO auditor HTML, HTTP, robots.txt and sitemap tests passed.');
