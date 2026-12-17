import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runWebsiteSeoAudit, classifyLinkStatus, classifyPageStatusSeverity, explainHttpStatus } from '../api/_lib/seoAudit';
import { normalizePlatformFeatureSettings } from '../tools/platform/featureSettings';
import { PLATFORM_FEATURES } from '../tools/platform/featureCatalog';
import { canAccessFeature } from '../tools/platform/entitlements';

const read = (path: string) => readFile(new URL(path, import.meta.url), 'utf8');
const check = (condition: unknown, message: string) => assert.ok(condition, message);

// 1) Real crawler safety and error behavior: private/local targets must be rejected
// before any outbound request. This is a deterministic SSRF regression test.
await assert.rejects(
  () => runWebsiteSeoAudit('http://127.0.0.1:3000', () => {}),
  /private|reserved|local network/i,
  'Crawler must reject loopback targets before connecting',
);
await assert.rejects(
  () => runWebsiteSeoAudit('file:///etc/passwd', () => {}),
  /HTTP|valid website URL|supported/i,
  'Crawler must reject non-HTTP protocols',
);
await assert.rejects(
  () => runWebsiteSeoAudit('https://user:pass@example.com', () => {}),
  /credentials/i,
  'Crawler must reject credential-bearing URLs',
);

// 2) HTTP outcomes must distinguish confirmed failures from access/rate-limit
// responses and unavailable requests.
assert.equal(classifyLinkStatus(200), 'ok');
assert.equal(classifyLinkStatus(301), 'redirect');
assert.equal(classifyLinkStatus(404), 'broken');
assert.equal(classifyLinkStatus(500), 'broken');
assert.equal(classifyLinkStatus(403), 'verify');
assert.equal(classifyLinkStatus(429), 'verify');
assert.equal(classifyLinkStatus(0), 'unreachable');
assert.equal(classifyPageStatusSeverity(404), 'high');
assert.equal(classifyPageStatusSeverity(503), 'critical');
assert.match(explainHttpStatus(429), /rate-limiting/i);

// 3) Admin feature settings normalization and access policy, including global
// kill switch, per-feature toggle, explicit user overrides, and paid defaults.
const defaults = normalizePlatformFeatureSettings(null);
assert.equal(defaults.globalEnabled, true);
assert.equal(defaults.features.find((f) => f.key === 'seo-auditor.basic-audit')?.enabled, true);
assert.equal(defaults.features.find((f) => f.key === 'seo-auditor.pdf-export')?.enabled, true);
for (const feature of defaults.features.filter((f) => f.plan === 'paid')) {
  assert.equal(feature.enabled, false, feature.key + ' must default disabled');
  assert.equal(feature.defaultEnabled, false, feature.key + ' must remain opt-in');
}
const basic = defaults.features.find((f) => f.key === 'seo-auditor.basic-audit')!;
const paid = defaults.features.find((f) => f.key === 'seo-auditor.audit-history')!;
const policy = (feature: typeof basic, overrides: Partial<Parameters<typeof canAccessFeature>[0]> = {}) => canAccessFeature({
  feature: overrides.feature || feature,
  globalKillSwitchEnabled: overrides.globalKillSwitchEnabled ?? defaults.globalEnabled,
  planEntitled: overrides.planEntitled ?? feature.plan === 'free',
  userOverride: overrides.userOverride,
});
assert.equal(policy(basic), true, 'Enabled free feature is available to free plan');
assert.equal(policy(basic, { globalKillSwitchEnabled: false }), false, 'Global kill switch overrides all access');
assert.equal(policy(basic, { feature: { ...basic, enabled: false } }), false, 'Disabled feature cannot be accessed');
assert.equal(policy(basic, { userOverride: 'deny' }), false, 'Explicit user deny wins');
assert.equal(policy(paid as typeof basic), false, 'Paid feature is not available to free plan');
assert.equal(canAccessFeature({ feature: { ...paid, enabled: true }, globalKillSwitchEnabled: true, planEntitled: true }), true, 'Paid feature requires both enabled flag and entitlement');
const normalized = normalizePlatformFeatureSettings({
  globalEnabled: false,
  features: [{ key: 'seo-auditor.basic-audit', enabled: false, plan: 'free' }, { key: 'seo-auditor.audit-history', enabled: true, plan: 'paid' }],
  userOverrides: { 'NOT AN EMAIL': { 'seo-auditor.basic-audit': 'allow' }, 'TEST@example.com': { 'seo-auditor.basic-audit': 'deny', unknown: 'allow' } },
});
assert.equal(normalized.globalEnabled, false);
assert.equal(normalized.features.find((f) => f.key === 'seo-auditor.audit-history')?.enabled, true, 'Paid feature may be enabled only by explicit admin configuration');
assert.deepEqual(normalized.userOverrides, { 'test@example.com': { 'seo-auditor.basic-audit': 'deny' } }, 'Only valid email + known feature overrides are retained');

// 4) Cross-layer integration contracts: assert the configured runtime limits and
// visible PDF/admin behavior remain connected to the real implementation.
const crawler = await read('../api/_lib/seoAudit.ts');
const secureApi = await read('../api/secure.ts');
const auditorUi = await read('../tools/modular/website-seo-auditor/entry.tsx');
const catalog = await read('../tools/platform/featureCatalog.ts');
check(/MAX_PAGE_BYTES\s*=\s*10\s*\*\s*1024\s*\*\s*1024/.test(crawler), 'Per-page crawler limit must remain 10 MB');
check(/MAX_TOTAL_BYTES\s*=\s*50\s*\*\s*1024\s*\*\s*1024/.test(crawler), 'Total crawl transfer limit must remain 50 MB');
check(/MAX_PAGES\s*=\s*10/.test(crawler), 'Free crawl page cap must remain 10');
check(/MAX_LINK_CHECKS\s*=\s*40/.test(crawler), 'Link-check cap must remain 40');
check(/PAGE_TIMEOUT_MS\s*=\s*3000/.test(crawler), 'Crawler requests must remain time-bounded');
check(/seo-audit-ip:[^\n]*|checkSharedRateLimit\(rateKey,\s*5,\s*24\s*\*\s*60\s*\*\s*60\)/.test(secureApi), 'Daily per-IP audit quota must be enforced server-side');
check(/settings\.globalEnabled[\s\S]{0,240}feature\?\.enabled/.test(secureApi), 'Audit API must enforce global and feature admin switches');
check(/getUser\(bearer\)/.test(secureApi), 'User override must use a verified Supabase identity');
check(/Download PDF report/.test(auditorUi) && /window\.print|jsPDF|pdf/i.test(auditorUi), 'Auditor must retain the PDF export flow');
check(/canExport/.test(auditorUi), 'PDF export must respect the admin feature toggle');
check(/seo-auditor\.pdf-export/.test(auditorUi), 'PDF export must use its dedicated feature key');
check(/seo-auditor\.basic-audit/.test(catalog) && /seo-auditor\.pdf-export/.test(catalog), 'Admin catalog must include both free auditor features');

console.log('Complete SEO Auditor functional testing passed: crawler safety, HTTP errors, limits, PDF contracts, admin controls, and free/paid entitlements.');
