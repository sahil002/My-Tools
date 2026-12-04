import { ToolItem, CategoryInfo } from '../types';

export function normalizeCategoryValue(value: unknown): string {
  return String(value ?? '')
    .normalize('NFKD')
    .replace(/[\\u0300-\\u036f]/g, '')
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

export function getCategoryToolCount(tools: ToolItem[], category: CategoryInfo): number {
  return tools.filter((tool) => toolBelongsToCategory(tool, category)).length;
}
