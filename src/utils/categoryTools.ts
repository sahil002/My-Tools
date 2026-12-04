import { ToolItem, CategoryInfo } from '../types';

export function normalizeCategoryValue(value: unknown): string {
  return String(value ?? '')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function toolBelongsToCategory(tool: Pick<ToolItem, 'category' | 'status'>, category: CategoryInfo): boolean {
  if (tool.status === 'inactive') return false;
  const actual = normalizeCategoryValue(tool.category);
  if (!actual) return false;
  const aliases = [category.id, category.slug, category.name].map(normalizeCategoryValue).filter(Boolean);
  return aliases.includes(actual);
}

export function getCategoryToolCount(tools: ToolItem[], category: CategoryInfo, allCategories: CategoryInfo[] = []): number {
  const scope = new Map<string, CategoryInfo>();
  const add = (item: CategoryInfo) => {
    if (scope.has(item.id)) return;
    scope.set(item.id, item);
    allCategories.filter((child) => child.parentCategoryId === item.id).forEach(add);
  };
  add(category);
  return tools.filter((tool) => Array.from(scope.values()).some((item) => toolBelongsToCategory(tool, item))).length;
}
