import type { EntitlementPlan, FeaturePolicy } from './entitlements';

export interface PlatformFeatureDefinition extends FeaturePolicy {
  label: string;
  description: string;
  moduleId: string;
}

export const PLATFORM_FEATURES: PlatformFeatureDefinition[] = [
  {
    key: 'seo-auditor.basic-audit',
    plan: 'free',
    enabled: true,
    defaultEnabled: true,
    label: 'Website SEO audit',
    description: 'Run a technical SEO audit and view page-level findings.',
    moduleId: 'website-seo-auditor',
  },
  {
    key: 'seo-auditor.pdf-export',
    plan: 'free',
    enabled: true,
    defaultEnabled: true,
    label: 'PDF report export',
    description: 'Print or save a branded audit report as PDF.',
    moduleId: 'website-seo-auditor',
  },
  {
    key: 'seo-auditor.page-limit-10',
    plan: 'free',
    enabled: true,
    defaultEnabled: true,
    label: '10-page audit limit',
    description: 'Free plan crawl allowance: up to 10 same-site pages per audit.',
    moduleId: 'website-seo-auditor',
  },
  {
    key: 'seo-auditor.audit-history',
    plan: 'paid',
    enabled: false,
    defaultEnabled: false,
    label: 'Audit history & comparisons',
    description: 'Save previous reports and compare changes over time.',
    moduleId: 'website-seo-auditor',
  },
  {
    key: 'seo-auditor.scheduled-monitoring',
    plan: 'paid',
    enabled: false,
    defaultEnabled: false,
    label: 'Scheduled monitoring',
    description: 'Automatically re-run audits and notify about new issues.',
    moduleId: 'website-seo-auditor',
  },
  {
    key: 'seo-auditor.extended-crawl',
    plan: 'paid',
    enabled: false,
    defaultEnabled: false,
    label: 'Extended crawl capacity',
    description: 'Higher page and crawl budgets for larger websites.',
    moduleId: 'website-seo-auditor',
  },
  {
    key: 'seo-auditor.competitor-comparison',
    plan: 'paid',
    enabled: false,
    defaultEnabled: false,
    label: 'Competitor comparison',
    description: 'Compare selected technical SEO signals across websites.',
    moduleId: 'website-seo-auditor',
  },
  {
    key: 'seo-auditor.white-label-reports',
    plan: 'paid',
    enabled: false,
    defaultEnabled: false,
    label: 'White-label reports',
    description: 'Agency branding and client-ready report identity.',
    moduleId: 'website-seo-auditor',
  },
];

export type PlatformFeatureKey = typeof PLATFORM_FEATURES[number]['key'];
export type PlatformFeaturePlan = EntitlementPlan;

export function createDefaultPlatformFeatureSettings() {
  return {
    schemaVersion: 1,
    globalEnabled: true,
    features: PLATFORM_FEATURES.map((feature) => ({ ...feature })),
    userOverrides: {} as Record<string, Record<string, 'allow' | 'deny'>>,
    auditLog: [] as Array<{
      id: string;
      action: string;
      actor: string;
      target?: string;
      createdAt: string;
    }>,
  };
}
