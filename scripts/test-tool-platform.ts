import assert from 'node:assert/strict';
import { canAccessFeature } from '../tools/platform/entitlements';
import { createDefaultPlatformFeatureSettings, PLATFORM_FEATURES } from '../tools/platform/featureCatalog';
import { normalizePlatformFeatureSettings } from '../tools/platform/featureSettings';

const defaults = createDefaultPlatformFeatureSettings();
assert.equal(defaults.globalEnabled, true);
assert.ok(defaults.features.filter((feature) => feature.plan === 'free').every((feature) => feature.enabled));
assert.ok(defaults.features.filter((feature) => feature.plan === 'paid').every((feature) => !feature.enabled));
assert.equal(defaults.auditLog.length, 0);

const free = PLATFORM_FEATURES.find((feature) => feature.key === 'seo-auditor.basic-audit')!;
assert.equal(canAccessFeature({ feature: free, globalKillSwitchEnabled: true, planEntitled: true }), true);
assert.equal(canAccessFeature({ feature: free, globalKillSwitchEnabled: false, planEntitled: true }), false);
assert.equal(canAccessFeature({ feature: { ...free, enabled: false }, globalKillSwitchEnabled: true, planEntitled: true }), false);
assert.equal(canAccessFeature({ feature: free, globalKillSwitchEnabled: true, planEntitled: true, userOverride: 'deny' }), false);

const paid = PLATFORM_FEATURES.find((feature) => feature.plan === 'paid')!;
assert.equal(canAccessFeature({ feature: { ...paid, enabled: true }, globalKillSwitchEnabled: true, planEntitled: false }), false);
assert.equal(canAccessFeature({ feature: { ...paid, enabled: true }, globalKillSwitchEnabled: true, planEntitled: true }), true);
assert.equal(canAccessFeature({ feature: { ...paid, enabled: true }, globalKillSwitchEnabled: true, planEntitled: false, userOverride: 'allow' }), true);

const normalized = normalizePlatformFeatureSettings({
  globalEnabled: false,
  features: [{ key: 'seo-auditor.basic-audit', enabled: false }, { key: paid.key, enabled: true }],
  userOverrides: { 'bad-email': { [free.key]: 'allow' }, 'owner@example.com': { [free.key]: 'deny', unknown: 'allow' } },
});
assert.equal(normalized.globalEnabled, false);
assert.equal(normalized.features.find((feature) => feature.key === free.key)?.enabled, false);
assert.equal(normalized.features.find((feature) => feature.key === paid.key)?.enabled, true);
assert.deepEqual(normalized.userOverrides, { 'owner@example.com': { [free.key]: 'deny' } });
console.log('Platform entitlement and feature settings tests passed.');
