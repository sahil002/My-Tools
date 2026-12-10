import type { RegisteredToolModule, ToolModuleManifest } from './moduleTypes';

const modules: RegisteredToolModule[] = [
  {
    manifest: {
      id: 'website-seo-auditor',
      name: 'Website SEO & Health Auditor',
      version: '0.1.0',
      description: 'A modular workspace for technical SEO, website health, and prioritized audit reports.',
      deliveryType: 'modular',
      status: 'development',
      route: '/apps/website-seo-auditor',
      category: 'developer-tools',
      featureKeys: [
        'seo-auditor.basic-audit',
        'seo-auditor.pdf-export',
        'seo-auditor.audit-history',
        'seo-auditor.scheduled-monitoring',
        'seo-auditor.extended-crawl',
        'seo-auditor.competitor-comparison',
        'seo-auditor.white-label-reports',
      ],
      defaultVisibility: 'private',
    },
    load: () => import('../modular/website-seo-auditor/entry'),
  },
];

export function validateModuleManifest(manifest: ToolModuleManifest): string[] {
  const errors: string[] = [];
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(manifest.id)) errors.push('Module id must be a lowercase URL-safe slug.');
  if (!manifest.name.trim()) errors.push('Module name is required.');
  if (!manifest.route.startsWith('/') || manifest.route !== manifest.route.toLowerCase() || manifest.route.includes(' ')) errors.push('Module route must be an absolute lowercase path.');
  if (manifest.deliveryType !== 'modular') errors.push('A code-built module must use modular delivery.');
  if (new Set(manifest.featureKeys).size !== manifest.featureKeys.length) errors.push('Feature keys must be unique.');
  return errors;
}

export function getRegisteredModules(): RegisteredToolModule[] {
  return [...modules];
}

export function getRegisteredModule(id: string): RegisteredToolModule | undefined {
  return modules.find((item) => item.manifest.id === id);
}

export function getRegisteredModuleByRoute(route: string): RegisteredToolModule | undefined {
  return modules.find((item) => item.manifest.route === route);
}
