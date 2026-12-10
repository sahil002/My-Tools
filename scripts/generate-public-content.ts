import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const url = process.env.VITE_SUPABASE_URL?.trim();
const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || process.env.VITE_SUPABASE_ANON_KEY?.trim();
const out = path.resolve(process.cwd(), 'src/generated/publicContent.ts');
const jsonOut = path.resolve(process.cwd(), 'src/generated/publicContent.json');

const safe = (value: unknown) => JSON.stringify(value ?? []).replace(/</g, '\\u003c');
const writeContent = (categories: unknown[], tools: unknown[], guides: unknown[]) => {
  const content = [
    '// Generated at build time from published Supabase records. Do not edit manually.',
    `export const PUBLIC_CATEGORIES = ${safe(categories)} as any[];`,
    `export const PUBLIC_TOOLS = ${safe(tools)} as any[];`,
    `export const PUBLIC_GUIDES = ${safe(guides)} as any[];`,
    '',
  ].join('\\n');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, content, 'utf8');
  fs.writeFileSync(jsonOut, JSON.stringify({ categories, tools, guides }), 'utf8');
};

if (!url && !key) {
  // GitHub's untrusted PR checks do not receive deployment secrets. Keep the
  // build/type checks runnable with an empty generated manifest; Vercel builds
  // still fetch the real published content because their environment is configured.
  writeContent([], [], []);
  console.warn('[public-content] Supabase build variables are absent; generated an empty CI manifest.');
} else if (!url || !key) {
  throw new Error('[public-content] Configure VITE_SUPABASE_URL and either SUPABASE_SERVICE_ROLE_KEY or VITE_SUPABASE_ANON_KEY together.');
} else {
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const [cats, tools, guides] = await Promise.all([
    db.from('categories').select('id,slug,name,description,icon,parent_category_id,is_visible,seo_title,seo_description,tool_count,faq,updated_at').eq('is_visible', true),
    db.from('tools').select('id,slug,name,description,category,icon,is_active,is_featured,tags,usage_count,favorite_count,created_at,updated_at,long_description,seo_title,seo_description,thumbnail_url,is_custom').eq('is_active', true),
    db.from('guides').select('slug,title,description,category,author,published_date,updated_date,reading_time,quick_answer,formula,content_html,sections,practical_examples,common_mistakes,related_tools,related_guides,faq,target_keyword,seo_score,is_draft,created_at,updated_at').eq('is_draft', false),
  ]);

  for (const [name, result] of [['categories', cats], ['tools', tools], ['guides', guides]] as const) {
    if (result.error) throw new Error(`[public-content] Failed to fetch published ${name}: ${result.error.message}`);
  }

  const categories = cats.data ?? [];
  const activeTools = tools.data ?? [];
  const publishedGuides = guides.data ?? [];
  writeContent(categories, activeTools, publishedGuides);
  console.log(`[public-content] Generated ${categories.length} categories, ${activeTools.length} tools and ${publishedGuides.length} guides.`);
}
