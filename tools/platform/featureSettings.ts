import { PLATFORM_FEATURES, createDefaultPlatformFeatureSettings } from './featureCatalog.js';

export type FeatureOverride = 'allow' | 'deny';

export interface PlatformFeatureSettings {
  schemaVersion: number;
  globalEnabled: boolean;
  features: Array<{
    key: string;
    plan: 'free' | 'paid';
    enabled: boolean;
    defaultEnabled: boolean;
    label: string;
    description: string;
    moduleId: string;
  }>;
  userOverrides: Record<string, Record<string, FeatureOverride>>;
  auditLog: Array<{ id: string; action: string; actor: string; target?: string; createdAt: string }>;
}

export function normalizePlatformFeatureSettings(value: unknown): PlatformFeatureSettings {
  const defaults = createDefaultPlatformFeatureSettings();
  if (!value || typeof value !== 'object' || Array.isArray(value)) return defaults;
  const raw = value as Partial<PlatformFeatureSettings>;
  const rawFeatures = new Map((Array.isArray(raw.features) ? raw.features : []).map((item) => [item.key, item]));
  const features = PLATFORM_FEATURES.map((definition) => {
    const stored = rawFeatures.get(definition.key);
    return {
      ...definition,
      enabled: definition.plan === 'paid' ? Boolean(stored?.enabled) : stored?.enabled !== false,
    };
  });
  const userOverrides: PlatformFeatureSettings['userOverrides'] = {};
  if (raw.userOverrides && typeof raw.userOverrides === 'object') {
    for (const [email, overrides] of Object.entries(raw.userOverrides)) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !overrides || typeof overrides !== 'object') continue;
      const allowed: Record<string, FeatureOverride> = {};
      for (const [key, mode] of Object.entries(overrides)) {
        if (PLATFORM_FEATURES.some((feature) => feature.key === key) && (mode === 'allow' || mode === 'deny')) allowed[key] = mode;
      }
      if (Object.keys(allowed).length) userOverrides[email.toLowerCase()] = allowed;
    }
  }
  return {
    schemaVersion: 1,
    globalEnabled: raw.globalEnabled !== false,
    features,
    userOverrides,
    auditLog: Array.isArray(raw.auditLog) ? raw.auditLog.slice(0, 200).filter((item) => item && typeof item.id === 'string') : [],
  };
}
