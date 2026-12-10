import { readdir, readFile, access } from 'node:fs/promises';
import path from 'node:path';

type ModuleManifest = {
  id?: string;
  name?: string;
  version?: string;
  description?: string;
  deliveryType?: string;
  status?: string;
  route?: string;
  category?: string;
  featureKeys?: string[];
  defaultVisibility?: string;
};

const modulesRoot = path.resolve(process.cwd(), 'tools/modular');
const entries = await readdir(modulesRoot, { withFileTypes: true });
const errors: string[] = [];
const ids = new Set<string>();
const routes = new Set<string>();

for (const entry of entries.filter((item) => item.isDirectory())) {
  const moduleDir = path.join(modulesRoot, entry.name);
  const manifestPath = path.join(moduleDir, 'module.json');
  try {
    const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as ModuleManifest;
    const required: Array<keyof ModuleManifest> = [
      'id', 'name', 'version', 'description', 'deliveryType',
      'status', 'route', 'category', 'featureKeys', 'defaultVisibility',
    ];
    for (const key of required) {
      if (manifest[key] === undefined || manifest[key] === null || manifest[key] === '') {
        errors.push(`${entry.name}: missing manifest field "${key}".`);
      }
    }
    if (manifest.id !== entry.name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(manifest.id || '')) {
      errors.push(`${entry.name}: module id must match its folder name and be a URL-safe slug.`);
    }
    if (manifest.deliveryType !== 'modular') errors.push(`${entry.name}: deliveryType must be "modular".`);
    if (!['development', 'active', 'disabled'].includes(manifest.status || '')) {
      errors.push(`${entry.name}: invalid module status.`);
    }
    if (manifest.route !== `/apps/${manifest.id}`) errors.push(`${entry.name}: route must be /apps/<module-id>.`);
    if (!Array.isArray(manifest.featureKeys) || manifest.featureKeys.some((key) => typeof key !== 'string' || !key.trim())) {
      errors.push(`${entry.name}: featureKeys must be an array of non-empty strings.`);
    } else if (new Set(manifest.featureKeys).size !== manifest.featureKeys.length) {
      errors.push(`${entry.name}: featureKeys must be unique.`);
    }
    if (ids.has(manifest.id || '')) errors.push(`${entry.name}: duplicate module id.`);
    if (routes.has(manifest.route || '')) errors.push(`${entry.name}: duplicate module route.`);
    ids.add(manifest.id || '');
    routes.add(manifest.route || '');
    for (const requiredFile of ['README.md', 'entry.tsx']) {
      try { await access(path.join(moduleDir, requiredFile)); }
      catch { errors.push(`${entry.name}: required file "${requiredFile}" is missing.`); }
    }
  } catch (error) {
    errors.push(`${entry.name}: unable to read module manifest (${error instanceof Error ? error.message : String(error)}).`);
  }
}

if (errors.length) {
  console.error('Tool module validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Validated ${entries.filter((item) => item.isDirectory()).length} modular tool module(s).`);
}
