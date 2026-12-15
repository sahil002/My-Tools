import assert from 'node:assert/strict';
import { calculateHealthScore } from '../api/_lib/seoAudit';

type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';
type FixtureIssue = { code: string; severity: Severity; title: string; detail: string; recommendation: string; url?: string };
type WebsiteFixture = {
  name: string;
  archetype: string;
  pages: number;
  brokenLinks: number;
  issues: FixtureIssue[];
  expectedScore: number;
  rationale: string;
};

const issue = (code: string, severity: Severity, url?: string): FixtureIssue => ({ code, severity, title: code, detail: 'Deterministic validation fixture', recommendation: 'Resolve the fixture finding', ...(url ? { url } : {}) });
const page = (path: string) => 'https://example.test' + path;

// These are stable, synthetic audit profiles. They model common website types and
// intentionally avoid live URLs so scoring tests never depend on third-party uptime.
const websites: WebsiteFixture[] = [
  {
    name: 'Local business brochure site',
    archetype: 'small-business',
    pages: 5,
    brokenLinks: 0,
    issues: [issue('missing-description', 'high', page('/services')), issue('missing-description', 'high', page('/contact'))],
    expectedScore: 97,
    rationale: 'Two of five pages share one high-severity page-level finding: 8 × 2/5 = 3.2 points.',
  },
  {
    name: 'Editorial blog',
    archetype: 'blog',
    pages: 10,
    brokenLinks: 0,
    issues: [issue('short-title', 'medium', page('/blog/a')), issue('short-title', 'medium', page('/blog/b')), issue('short-title', 'medium', page('/blog/c'))],
    expectedScore: 99,
    rationale: 'Three of ten pages have a medium finding: 3 × 3/10 = 0.9 points.',
  },
  {
    name: 'E-commerce catalogue',
    archetype: 'e-commerce',
    pages: 10,
    brokenLinks: 0,
    issues: [issue('thin-product-description', 'high', page('/product/a')), issue('thin-product-description', 'low', page('/product/b')), issue('thin-product-description', 'low', page('/product/c'))],
    expectedScore: 99,
    rationale: 'Mixed severity is weighted per affected page: (8 + 0.75 + 0.75)/10 = 0.95 points.',
  },
  {
    name: 'Documentation portal',
    archetype: 'documentation',
    pages: 10,
    brokenLinks: 0,
    issues: [issue('site-noindex', 'critical')],
    expectedScore: 80,
    rationale: 'A confirmed site-wide critical finding is counted once: 20 points.',
  },
  {
    name: 'Portfolio website',
    archetype: 'portfolio',
    pages: 4,
    brokenLinks: 1,
    issues: [],
    expectedScore: 99,
    rationale: 'One confirmed broken link uses the separate 1.5-point link penalty.',
  },
  {
    name: 'Large content publisher',
    archetype: 'large-content',
    pages: 10,
    brokenLinks: 20,
    issues: [],
    expectedScore: 85,
    rationale: 'The confirmed broken-link penalty is capped at 15 points, even when more than 10 links fail.',
  },
];

for (const fixture of websites) {
  const result = calculateHealthScore(fixture.issues, fixture.pages, fixture.brokenLinks);
  assert.equal(result.score, fixture.expectedScore, fixture.name + ': ' + fixture.rationale);
  assert.ok(result.score >= 0 && result.score <= 100, fixture.name + ': score must stay within 0–100');
  console.log('✓ ' + fixture.archetype.padEnd(16) + ' ' + String(result.score).padStart(3) + '/100 — ' + fixture.name);
}

// Same page reached through www, a fragment, a trailing slash, or default port
// must not be counted as multiple affected pages.
const aliases = [
  issue('missing-description', 'high', 'https://www.example.test/about/'),
  issue('missing-description', 'high', 'https://example.test/about#team'),
  issue('missing-description', 'high', 'https://EXAMPLE.test:443/about'),
];
const aliasResult = calculateHealthScore(aliases, 5, 0);
assert.equal(aliasResult.score, 98, 'Equivalent URL aliases represent one affected page (8/5 = 1.6, rounded score 98)');
assert.equal(aliasResult.scoreBreakdown.pagePenalty, 1.6);

// For one code, each affected page keeps its strongest severity. The result must
// not depend on issue order, and a stronger finding on one page must not escalate
// every other page carrying the same code.
const mixed = [
  issue('content-quality', 'low', page('/one')),
  issue('content-quality', 'high', page('/two')),
  issue('content-quality', 'medium', page('/three')),
  issue('content-quality', 'critical', page('/two#duplicate')),
];
const forward = calculateHealthScore(mixed, 10, 0);
const reverse = calculateHealthScore([...mixed].reverse(), 10, 0);
assert.deepEqual(reverse, forward, 'Mixed-severity scoring is order-independent');
assert.equal(forward.scoreBreakdown.pagePenalty, 2.4, 'Per-page severity: (0.75 + 20 + 3) / 10 = 2.375, rounded to 2.4');
assert.equal(forward.score, 98);

// Site-wide duplicate findings are counted once, using the strongest severity.
const siteWide = [
  issue('robots-block-all', 'low'),
  issue('robots-block-all', 'critical'),
  issue('robots-block-all', 'medium'),
];
assert.equal(calculateHealthScore(siteWide, 10, 0).score, 80);
assert.deepEqual(
  calculateHealthScore(siteWide, 10, 0),
  calculateHealthScore([...siteWide].reverse(), 10, 0),
  'Site-wide scoring is order-independent',
);

// Unverified link responses, informational crawl failures, and unavailable
// external measurements must not lower the SEO score.
const nonConfirmed = [
  issue('link-access-restricted', 'low', page('/')),
  issue('link-unreachable', 'info', page('/')),
  issue('crawl-unverified', 'info', page('/slow')),
  issue('pagespeed-unavailable', 'info'),
];
assert.equal(calculateHealthScore(nonConfirmed, 10, 0).score, 100);

// Confirmed problems cannot improve the score; score bounds and bad numeric
// inputs must remain safe.
const clean = calculateHealthScore([], 10, 0).score;
const withIssue = calculateHealthScore([issue('missing-title', 'critical', page('/'))], 10, 0).score;
assert.ok(withIssue < clean, 'Adding a confirmed critical issue must reduce the score');
assert.equal(calculateHealthScore([], 0, -4).score, 100);
assert.equal(calculateHealthScore([], Number.NaN, Number.NaN).score, 100);
assert.equal(calculateHealthScore(Array.from({ length: 5 }, (_, i) => issue('site-critical-' + i, 'critical')), 10, 0).score, 0);

console.log('SEO score validation passed: ' + websites.length + ' website archetypes + scoring invariants.');
