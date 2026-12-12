import assert from 'node:assert/strict';
import { attr, calculateHealthScore, classifyLinkStatus, explainHttpStatus } from '../api/_lib/seoAudit';

assert.equal(attr('<meta name="description" content="A useful page">', 'name'), 'description');
assert.equal(attr('<meta name="description" content="A useful page">', 'content'), 'A useful page');
assert.equal(attr("<a href='/tools' title='Tools'>", 'href'), '/tools');
assert.equal(attr('<img alt=logo src=/logo.svg>', 'alt'), 'logo');
assert.equal(attr('<meta NAME="robots" CONTENT="noindex">', 'content'), 'noindex');
assert.equal(attr('<meta name="robots">', 'content'), '');
assert.equal(attr('<meta data-name="robots">', 'name'), '');

assert.equal(classifyLinkStatus(200), 'ok');
assert.equal(classifyLinkStatus(204), 'ok');
assert.equal(classifyLinkStatus(301), 'redirect');
assert.equal(classifyLinkStatus(399), 'redirect');
assert.equal(classifyLinkStatus(404), 'broken');
assert.equal(classifyLinkStatus(403), 'verify');
assert.equal(classifyLinkStatus(429), 'verify');
assert.equal(classifyLinkStatus(503), 'broken');
assert.equal(classifyLinkStatus(0), 'unreachable');

assert.match(explainHttpStatus(404), /Not Found/);
assert.match(explainHttpStatus(418), /I'm a teapot/);
assert.match(explainHttpStatus(429), /rate-limiting/);
assert.match(explainHttpStatus(503), /Service Unavailable/);
assert.equal(classifyPageStatusSeverity(418), 'medium');
assert.equal(classifyPageStatusSeverity(429), 'medium');
assert.equal(classifyPageStatusSeverity(404), 'high');
assert.equal(classifyPageStatusSeverity(410), 'high');
assert.equal(classifyPageStatusSeverity(503), 'critical');

const repeatedPageIssues = Array.from({ length: 10 }, (_, index) => ({
  code: 'missing-description', severity: 'high' as const, title: 'Missing description',
  detail: 'No description', recommendation: 'Add one', url: 'https://example.com/page-' + index,
}));
const repeatedScore = calculateHealthScore(repeatedPageIssues, 10, 0);
assert.equal(repeatedScore.score, 92, 'Repeated page-level issue is weighted once by full page coverage');

const oneBrokenLink = calculateHealthScore([{
  code: 'broken-link-client-error', severity: 'medium' as const, title: 'Broken link',
  detail: 'HTTP 404', recommendation: 'Fix', url: 'https://example.com/',
}], 1, 1);
assert.equal(oneBrokenLink.score, 99, 'Broken link penalty is not deducted a second time as a page issue');

const severeScore = calculateHealthScore(Array.from({ length: 100 }, (_, index) => ({
  code: 'noindex', severity: 'critical' as const, title: 'Noindex',
  detail: 'Blocked', recommendation: 'Remove', url: 'https://example.com/' + index,
})), 100, 100);
assert.ok(severeScore.score >= 10 && severeScore.score <= 100, 'Health score remains within its defined 10–100 range');
assert.match(explainHttpStatus(418), /test response/);
assert.match(explainHttpStatus(429), /rate-limiting/);

const repeatedPageIssues = Array.from({ length: 10 }, (_, index) => ({
  code: 'missing-description', severity: 'high' as const, title: 'Missing description',
  detail: 'No description', recommendation: 'Add one', url: 'https://example.com/page-' + index,
}));
const repeatedScore = calculateHealthScore(repeatedPageIssues, 10, 0);
assert.equal(repeatedScore.score, 92, 'Repeated page-level issue is weighted once by full page coverage');

const oneBrokenLink = calculateHealthScore([{
  code: 'broken-link-client-error', severity: 'medium' as const, title: 'Broken link',
  detail: 'HTTP 404', recommendation: 'Fix', url: 'https://example.com/',
}], 1, 1);
assert.equal(oneBrokenLink.score, 99, 'Broken link penalty is capped and not deducted a second time as a page issue');

const severeScore = calculateHealthScore(Array.from({ length: 100 }, (_, index) => ({
  code: 'noindex', severity: 'critical' as const, title: 'Noindex',
  detail: 'Blocked', recommendation: 'Remove', url: 'https://example.com/' + index,
})), 100, 100);
assert.ok(severeScore.score >= 10 && severeScore.score <= 100, 'Health score remains within its defined 10–100 range');

console.log('SEO auditor HTML parsing and link-status classification tests passed.');
