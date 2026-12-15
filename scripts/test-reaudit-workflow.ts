import assert from 'node:assert/strict';
import { compareReaudit, getReauditSiteKey, readReauditSnapshot, writeReauditSnapshot, type ReauditSnapshot } from '../tools/modular/website-seo-auditor/reauditComparison';

const baseline: ReauditSnapshot = {
  siteKey: 'example.com', auditedUrl: 'https://www.example.com/', auditedAt: '2026-12-12T10:00:00.000Z', score: 70,
  issues: [
    { code: 'missing-title', severity: 'high', title: 'Missing title', url: 'https://www.example.com/about' },
    { code: 'meta-description', severity: 'high', title: 'Description too short', url: 'https://www.example.com/contact' },
    { code: 'slow-page', severity: 'high', title: 'Slow page', url: 'https://www.example.com/' },
  ],
  summary: { pagesCrawled: 10, linksChecked: 20, brokenLinks: 3, verificationRequired: 2, unreachableLinks: 1, redirectedLinks: 4 },
};
const next: ReauditSnapshot = {
  ...baseline, auditedAt: '2026-12-12T11:00:00.000Z', score: 86,
  issues: [
    { code: 'meta-description', severity: 'low', title: 'Description too short', url: 'https://example.com/contact#top' },
    { code: 'new-canonical', severity: 'medium', title: 'Canonical mismatch', url: 'https://example.com/pricing' },
  ],
  summary: { pagesCrawled: 10, linksChecked: 24, brokenLinks: 0, verificationRequired: 1, unreachableLinks: 0, redirectedLinks: 2 },
};
const comparison = compareReaudit(baseline, next);
assert.equal(getReauditSiteKey('https://www.example.com/'), 'example.com');
assert.equal(comparison.scoreDelta, 16);
assert.equal(comparison.fixed.length, 2);
assert.equal(comparison.newlyDetected.length, 1);
assert.equal(comparison.remaining.length, 1);
assert.equal(comparison.severityImproved.length, 1);
assert.equal(comparison.metrics.brokenLinks, -3);
assert.equal(comparison.metrics.linksChecked, 4);
assert.throws(() => compareReaudit(baseline, { ...next, siteKey: 'different.com' }), /same website/);

const storageData = new Map<string, string>();
const fakeStorage = {
  getItem: (key: string) => storageData.get(key) ?? null,
  setItem: (key: string, value: string) => { storageData.set(key, value); },
};
writeReauditSnapshot(fakeStorage, baseline);
assert.deepEqual(readReauditSnapshot(fakeStorage, 'example.com'), baseline);
assert.equal(readReauditSnapshot(fakeStorage, 'missing.com'), null);
console.log('SEO Auditor re-audit comparison tests passed.');
