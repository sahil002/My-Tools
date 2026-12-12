import assert from 'node:assert/strict';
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

console.log('SEO auditor HTML parsing, HTTP status and health-score tests passed.');
