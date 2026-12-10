export type EntitlementPlan = 'free' | 'paid';
export type EntitlementOverride = 'allow' | 'deny' | null;

export interface FeaturePolicy {
  key: string;
  plan: EntitlementPlan;
  enabled: boolean;
  defaultEnabled: boolean;
}

export interface FeatureAccessContext {
  feature: FeaturePolicy;
  globalKillSwitchEnabled: boolean;
  planEntitled: boolean;
  userOverride?: EntitlementOverride;
}

/**
 * Pure policy evaluation. Call only after a trusted server has authenticated
 * the user and loaded feature/plan/override values from authoritative storage.
 * Global disable always wins; explicit deny wins over plan entitlement;
 * paid features should be seeded with enabled/defaultEnabled=false.
 */
export function canAccessFeature(context: FeatureAccessContext): boolean {
  const { feature, globalKillSwitchEnabled, planEntitled, userOverride } = context;
  if (!globalKillSwitchEnabled || !feature.enabled) return false;
  if (userOverride === 'deny') return false;
  if (userOverride === 'allow') return true;
  return planEntitled && (feature.plan === 'free' || feature.plan === 'paid');
}

export function isPaidFeatureDefaultEnabled(): false {
  return false;
}
