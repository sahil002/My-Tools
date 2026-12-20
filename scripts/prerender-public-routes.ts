import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const templatePath = path.join(distDir, 'index.html');
if (!fs.existsSync(templatePath)) throw new Error('dist/index.html is missing. Run vite build first.');

const publicContentPath = path.join(root, 'src/generated/publicContent.json');
if (!fs.existsSync(publicContentPath)) throw new Error('Published Supabase content manifest is missing.');
const publicContent = JSON.parse(fs.readFileSync(publicContentPath, 'utf8')) as { categories: any[]; tools: any[]; guides: any[] };
const hasSupabaseBuildContent = Boolean(
  process.env.VITE_SUPABASE_URL?.trim() &&
  (process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || process.env.VITE_SUPABASE_ANON_KEY?.trim()),
);

const normalizeRouteSegment = (value: unknown): string => String(value ?? '')
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .trim()
  .replace(/&/g, 'and')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

const publishedTools = (publicContent.tools || []).filter((row) => row?.slug && row.is_active !== false);
const publishedCategories = publicContent.categories || [];

// Resolve category references in all formats used by the admin/database:
// category UUID, slug, display name, or explicit category_slug/category_id.
const resolveToolCategorySlug = (tool: any): string => {
  const references = [
    tool.category_slug, tool.categorySlug, tool.category_id, tool.categoryId,
    tool.category, tool.category_name, tool.categoryName,
  ].filter((value) => value !== undefined && value !== null && String(value).trim());

  for (const reference of references) {
    const raw = String(reference).trim().toLowerCase();
    const normalized = normalizeRouteSegment(reference);
    const category = publishedCategories.find((item) => {
      const identifiers = [item.id, item.slug, item.name]
        .filter((value) => value !== undefined && value !== null)
        .map((value) => String(value).trim().toLowerCase());
      return identifiers.includes(raw) || identifiers.some((value) => normalizeRouteSegment(value) === normalized);
    });
    if (category) return normalizeRouteSegment(category.slug || category.name);
  }

  // A readable category label may still be present even when its category
  // record is absent from the generated manifest. Preserve its intended URL.
  const readableReference = references.find((value) => !/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(String(value)));
  return normalizeRouteSegment(readableReference);
};

const toolRouteEntries = publishedTools.map((tool) => {
  const slug = normalizeRouteSegment(tool.slug);
  const categorySlug = resolveToolCategorySlug(tool);
  return { slug, route: categorySlug ? `/${categorySlug}/${slug}` : `/${slug}` };
});

const dynamicRoutes = [
  ...publishedCategories.filter((row) => row?.slug && row.is_visible !== false).map((row) => `/category/${row.slug}`),
  ...toolRouteEntries.map((entry) => entry.route),
  ...(publicContent.guides || []).filter((row) => row?.slug && row.is_draft !== true && row.slug !== 'compound-interest-calculator-best-7-steps-to-grow-your-money-in-2026').map((row) => `/guides/${row.slug}`),
];

const routes = [
  '/', '/tools', '/website-seo-auditor', '/services',
  '/services/website-development', '/services/saas-development',
  '/services/ugc-ad-creatives', '/services/meta-ads-management',
  '/services/seo-optimization', '/services/automation-integrations',
  '/category', '/categories', '/guides',
  '/guides/compound-interest-calculator-formula-and-examples',
  '/request-a-tool', '/about', '/contact', '/privacy-policy',
  '/terms', '/cookie-policy', '/sitemap',
  ...dynamicRoutes,
];
const uniqueRoutes = [...new Set(routes)];

const server = await createServer({
  configFile: path.join(root, 'vite.config.ts'),
  mode: 'production',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false },
  logLevel: 'error',
});

try {
  const { renderPublicRoute } = await server.ssrLoadModule('/src/entry-server.tsx');
  const template = fs.readFileSync(templatePath, 'utf8');
  let renderedCount = 0;

  for (const route of uniqueRoutes) {
    const markup = renderPublicRoute(route);
    if (!markup || !markup.trim()) throw new Error(`SSR returned empty markup for ${route}`);

    const headPattern = /<title\b[^>]*>[\s\S]*?<\/title>|<(?:meta|link)\b[^>]*data-prb-head="true"[^>]*>|<script\b[^>]*data-prb-head="true"[^>]*>[\s\S]*?<\/script>/g;
    const headTags = [...markup.matchAll(headPattern)].map((match) => match[0].replace(/\sdata-prb-head="true"/, ''));
    const bodyMarkup = markup.replace(headPattern, '');
    // Every route in this list is intentionally public and indexable. Catch
    // route/data regressions here instead of shipping a prerendered 404/noindex
    // document that Google can discover but can never index.
    const robotsTag = markup.match(/<meta\b(?=[^>]*\bname=["']robots["'])([^>]*)>/i)?.[0] || '';
    if (!robotsTag || /\bnoindex\b/i.test(robotsTag) || !/\bindex\b/i.test(robotsTag)) {
      throw new Error(`Public route ${route} rendered without index,follow robots metadata: ${robotsTag || 'robots tag missing'}`);
    }

    const canonicalTag = markup.match(/<link\b(?=[^>]*\brel=["']canonical["'])([^>]*)>/i)?.[0] || '';
    const canonicalRoute = route === '/categories' ? '/category' : route;
    const expectedCanonical = `https://www.prbsolver.com${canonicalRoute === '/' ? '' : canonicalRoute}`;
    if (!canonicalTag || !canonicalTag.includes(expectedCanonical)) {
      throw new Error(`Public route ${route} has a missing or incorrect canonical URL.`);
    }

    const categoryRoute = (publicContent.categories || []).find((row) => `/category/${row.slug}` === route && row.is_visible !== false);
    if (categoryRoute && (bodyMarkup.includes('Category Not Found') || !bodyMarkup.includes('<h1'))) {
      throw new Error(`Published category ${route} did not render its public category content.`);
    }

    if (route === '/category' || route === '/categories') {
      const visibleMainCategories = (publicContent.categories || []).filter((row) => row?.slug && row.is_visible !== false && !row.parent_category_id);
      if (!bodyMarkup.includes('<h1')) {
        throw new Error('The /categories directory has no H1 in server-rendered HTML.');
      }
      // GitHub PR builds intentionally run without Supabase secrets and therefore
      // use an empty CI-only manifest. Keep structural SSR checks active there,
      // but validate published category records and links whenever real build
      // content is configured (including every Vercel deployment).
      if (hasSupabaseBuildContent && visibleMainCategories.length === 0) {
        throw new Error('The /categories directory has no visible main categories.');
      }
      if (hasSupabaseBuildContent) {
        for (const category of visibleMainCategories) {
          if (!bodyMarkup.includes(`href="/category/${category.slug}"`)) {
            throw new Error(`The /categories directory is missing an internal link for published category ${category.slug}.`);
          }
        }
      }
    }

    const routeTool = toolRouteEntries.find((entry) => entry.route === route);
    if (routeTool && (bodyMarkup.includes('Tool Not Found') || !bodyMarkup.includes('<h1'))) {
      throw new Error(`Published tool ${route} (${routeTool.slug}) did not render its public tool content.`);
    }


    if (!bodyMarkup.includes('id="main-content"') && route !== '/guides/compound-interest-calculator-formula-and-examples') {
      // Some pages intentionally render without the shared main wrapper (e.g. legal or auth shells).
      if (!bodyMarkup.includes('<h1')) throw new Error(`SSR produced no meaningful page content for ${route}`);
    }
    if (route.startsWith('/guides/')) {
      const slug = route.split('/')[2];
      const guide = (publicContent.guides || []).find((row) => String(row.slug || '').toLowerCase() === slug);
      const expectedTitle = guide?.title || (slug === 'compound-interest-calculator-formula-and-examples' ? 'Compound Interest Calculator' : '');
      if (!expectedTitle || !bodyMarkup.includes(String(expectedTitle).split(':')[0])) {
        throw new Error(`Guide content was not server-rendered for ${route}`);
      }
    }

    let html = template
      .replace(/<title>[\s\S]*?<\/title>/, '')
      .replace(/<meta name="description"[^>]*>/, '')
      .replace(/<meta name="robots"[^>]*>/, '')
      .replace(/<script>\s*\(function \(\) \{[\s\S]*?\}\)\(\);\s*<\/script>/, '')
      .replace(/<meta property="og:(?:type|title|description|url)"[^>]*>/g, '')
      .replace(/<meta name="twitter:(?:card|title|description)"[^>]*>/g, '')
      .replace('<div id="root"></div>', `<div id="root">${bodyMarkup}</div>`);

    html = html.replace('</head>', `${headTags.join('\n')}\n</head>`);
    const outputDir = route === '/' ? distDir : path.join(distDir, route.replace(/^\//, ''));
    fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(path.join(outputDir, 'index.html'), html, 'utf8');
    renderedCount += 1;
    console.log(`[prerender] ${route}`);
  }
  console.log(`[prerender] Successfully generated ${renderedCount} public HTML routes, including ${dynamicRoutes.length} Supabase routes.`);
} finally {
  await server.close();
}
