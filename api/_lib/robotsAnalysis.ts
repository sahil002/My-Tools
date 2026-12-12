export type RobotsRule = { type: 'allow' | 'disallow'; path: string; line: number; specificity: number };
export type RobotsGroup = { agents: string[]; rules: RobotsRule[]; crawlDelay: number | null; lineStart: number };
export type RobotsIssue = { code: string; severity: 'critical' | 'high' | 'medium' | 'low' | 'info'; title: string; detail: string; recommendation: string; line?: number };
export type RobotsEvaluation = { url: string; path: string; agent: string; allowed: boolean; matchedRule: RobotsRule | null; reason: string };
const MAX_ROBOTS_BYTES = 512 * 1024;
const MAX_ROBOTS_RULES = 1000;
const MAX_EVALUATIONS = 100;

function specificity(path: string): number { return [...path].filter((char) => char !== '*').length; }
function ruleRegex(path: string): RegExp {
  const anchored = path.endsWith('$');
  const source = (anchored ? path.slice(0, -1) : path).split('*')
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*');
  return new RegExp('^' + source + (anchored ? String.fromCharCode(36) : ''));
}
function matchingGroups(groups: RobotsGroup[], agent: string): RobotsGroup[] {
  const token = agent.toLowerCase();
  const matches = groups.map((group) => ({
    group,
    score: group.agents.filter((name) => name !== '*' && token.includes(name)).reduce((max, name) => Math.max(max, name.length), 0),
  })).filter((item) => item.score > 0);
  if (matches.length) {
    const best = Math.max(...matches.map((item) => item.score));
    return matches.filter((item) => item.score === best).map((item) => item.group);
  }
  return groups.filter((group) => group.agents.includes('*'));
}
export function parseRobotsTxt(text: string) {
  const groups: RobotsGroup[] = [];
  const sitemapDirectives: string[] = [];
  const issues: RobotsIssue[] = [];
  let current: RobotsGroup | null = null;
  let sawRule = false;
  let duplicateRules = 0, invalidDirectives = 0, crawlDelayDirectives = 0, wildcardRules = 0;
  const lines = text.slice(0, MAX_ROBOTS_BYTES).split(/\r?\n/);
  const truncated = text.length > MAX_ROBOTS_BYTES;
  for (let index = 0; index < lines.length; index++) {
    const raw = lines[index].replace(/#.*$/, '').trim();
    if (!raw) continue;
    const colon = raw.indexOf(':');
    if (colon < 1) {
      invalidDirectives++;
      issues.push({ code: 'robots-invalid-line', severity: 'low', title: 'Unrecognized robots.txt line', detail: 'Line ' + (index + 1) + ' has no valid directive separator.', recommendation: 'Use Directive: value syntax and remove malformed lines.', line: index + 1 });
      continue;
    }
    const name = raw.slice(0, colon).trim().toLowerCase();
    const value = raw.slice(colon + 1).trim();
    if (name === 'sitemap') {
      try {
        const url = new URL(value);
        if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('invalid');
        sitemapDirectives.push(url.toString());
      } catch {
        invalidDirectives++;
        issues.push({ code: 'robots-invalid-sitemap', severity: 'medium', title: 'Invalid Sitemap directive', detail: 'Line ' + (index + 1) + ' contains an invalid sitemap URL: ' + value, recommendation: 'Use an absolute HTTP or HTTPS URL for each Sitemap directive.', line: index + 1 });
      }
      continue;
    }
    if (name === 'user-agent') {
      if (!value || !/^[a-z0-9._*-]+$/i.test(value)) {
        invalidDirectives++;
        issues.push({ code: 'robots-invalid-user-agent', severity: 'medium', title: 'Invalid User-agent value', detail: 'Line ' + (index + 1) + ' contains an empty or malformed agent token.', recommendation: 'Use a crawler product token such as * or Googlebot.', line: index + 1 });
        current = null; sawRule = false; continue;
      }
      if (!current || sawRule) {
        current = { agents: [], rules: [], crawlDelay: null, lineStart: index + 1 };
        groups.push(current); sawRule = false;
      }
      if (!current.agents.includes(value.toLowerCase())) current.agents.push(value.toLowerCase());
      continue;
    }
    if (!current) {
      if (['allow', 'disallow', 'crawl-delay'].includes(name)) {
        invalidDirectives++;
        issues.push({ code: 'robots-directive-without-agent', severity: 'medium', title: 'Directive appears before User-agent', detail: 'Line ' + (index + 1) + ' is ignored because no User-agent group was declared.', recommendation: 'Add a User-agent line before crawl rules.', line: index + 1 });
      }
      continue;
    }
    if (name === 'allow' || name === 'disallow') {
      sawRule = true;
      if (!value) continue;
      if (!value.startsWith('/')) {
        invalidDirectives++;
        issues.push({ code: 'robots-invalid-path-rule', severity: 'medium', title: 'Invalid crawl rule path', detail: 'Line ' + (index + 1) + ' must start with /: ' + value, recommendation: 'Use a path beginning with /, for example Disallow: /private/.', line: index + 1 });
        continue;
      }
      const rule = { type: name as 'allow' | 'disallow', path: value, line: index + 1, specificity: specificity(value) };
      if (value.includes('*')) wildcardRules++;
      if (current.rules.some((item) => item.type === rule.type && item.path === rule.path)) duplicateRules++;
      current.rules.push(rule);
      if (groups.reduce((sum, group) => sum + group.rules.length, 0) >= MAX_ROBOTS_RULES) break;
      continue;
    }
    if (name === 'crawl-delay') {
      sawRule = true;
      const delay = Number(value);
      if (!value || !Number.isFinite(delay) || delay < 0 || delay > 86400) {
        invalidDirectives++;
        issues.push({ code: 'robots-invalid-crawl-delay', severity: 'low', title: 'Invalid Crawl-delay value', detail: 'Line ' + (index + 1) + ' must be between 0 and 86400 seconds.', recommendation: 'Use a non-negative delay in seconds or remove the directive.', line: index + 1 });
      } else { current.crawlDelay = delay; crawlDelayDirectives++; }
      continue;
    }
    if (['host', 'clean-param', 'request-rate', 'visit-time'].includes(name)) {
      issues.push({ code: 'robots-extension-directive', severity: 'info', title: 'Non-standard robots.txt directive', detail: 'Line ' + (index + 1) + ' uses ' + name + ', which may not be supported by major search engines.', recommendation: 'Use standard Allow, Disallow and Sitemap directives for portable crawl rules.', line: index + 1 });
    } else {
      invalidDirectives++;
      issues.push({ code: 'robots-unknown-directive', severity: 'low', title: 'Unknown robots.txt directive', detail: 'Line ' + (index + 1) + ' uses the unrecognized directive ' + name + '.', recommendation: 'Remove unsupported directives or verify crawler-specific support.', line: index + 1 });
    }
  }
  if (!groups.length && text.trim()) issues.push({ code: 'robots-no-user-agent', severity: 'high', title: 'No valid User-agent groups found', detail: 'No usable User-agent declaration was found.', recommendation: 'Add a User-agent: * group and place crawl rules beneath it.' });
  if (duplicateRules) issues.push({ code: 'robots-duplicate-rules', severity: 'low', title: 'Duplicate crawl rules', detail: duplicateRules + ' identical Allow or Disallow rule(s) were repeated.', recommendation: 'Remove duplicate rules to keep robots.txt maintainable.' });
  if (truncated) issues.push({ code: 'robots-file-truncated', severity: 'high', title: 'robots.txt exceeds the 512 KB analysis limit', detail: 'Only the first 512 KB was parsed.', recommendation: 'Reduce the file size and keep active crawl rules near the beginning.' });
  return { groups, sitemapDirectives, issues, duplicateRules, invalidDirectives, crawlDelayDirectives, wildcardRules, truncated };
}
export function evaluateRobotsUrl(groups: RobotsGroup[], inputUrl: string, agent: string): RobotsEvaluation {
  const parsed = new URL(inputUrl);
  const path = parsed.pathname + parsed.search;
  const rules = matchingGroups(groups, agent).flatMap((group) => group.rules).filter((rule) => ruleRegex(rule.path).test(path));
  rules.sort((a, b) => b.specificity - a.specificity || (a.type === 'allow' ? -1 : 1));
  const matchedRule = rules[0] || null;
  return { url: inputUrl, path, agent, allowed: !matchedRule || matchedRule.type === 'allow', matchedRule,
    reason: !matchedRule ? 'No matching rule; crawling is allowed by default.' : matchedRule.type === 'allow' ? 'The most specific matching Allow rule takes precedence.' : 'The most specific matching Disallow rule blocks this path.' };
}
export function isRobotsAllowed(groups: RobotsGroup[], url: string, agent = 'PRBSolver-SEO-Auditor'): boolean {
  return evaluateRobotsUrl(groups, url, agent).allowed;
}
export function analyzeRobotsTxt(origin: string, status: number, text: string, candidateUrls: string[] = []) {
  const parsed = parseRobotsTxt(text);
  const agents = ['PRBSolver-SEO-Auditor', 'Googlebot', 'Bingbot'];
  const urls = [...new Set(candidateUrls)].slice(0, MAX_EVALUATIONS);
  const evaluations = urls.flatMap((url) => agents.map((agent) => evaluateRobotsUrl(parsed.groups, url, agent)));
  const own = evaluations.filter((item) => item.agent === agents[0]);
  const available = status >= 200 && status < 400;
  const issues = [...parsed.issues];
  if (status === 404 || status === 410) issues.push({ code: 'robots-file-not-found', severity: 'medium', title: 'robots.txt was not found', detail: 'The endpoint returned HTTP ' + status + '. A missing robots.txt file generally means no crawl restrictions are published.', recommendation: 'Publish robots.txt at the site root if you need explicit crawl guidance.' });
  else if (status === 401 || status === 403) issues.push({ code: 'robots-file-restricted', severity: 'high', title: 'robots.txt is not publicly accessible', detail: 'The endpoint returned HTTP ' + status + '.', recommendation: 'Allow public access to /robots.txt without authentication or bot challenges.' });
  else if (!available && status !== 0) issues.push({ code: 'robots-http-error', severity: 'high', title: 'robots.txt returned HTTP ' + status, detail: 'The robots.txt request did not return a successful response.', recommendation: 'Make /robots.txt publicly accessible and return HTTP 200.' });
  if (parsed.groups.some((group) => group.agents.includes('*') && group.rules.some((rule) => rule.type === 'disallow' && rule.path === '/'))) {
    issues.push({ code: 'robots-wildcard-block-all', severity: 'critical', title: 'Wildcard rule blocks the entire website', detail: 'User-agent: * contains Disallow: /. A more specific Allow rule can override a narrower path match.', recommendation: 'Remove Disallow: / or add carefully scoped Allow rules if the site should be crawlable.' });
  }
  if (own.some((item) => !item.allowed)) {
    const blocked = own.filter((item) => !item.allowed);
    issues.push({ code: 'robots-important-paths-blocked', severity: 'high', title: 'Important URLs are blocked by robots.txt', detail: blocked.length + ' of ' + own.length + ' checked URL(s) are disallowed for PRBSolver-SEO-Auditor.', recommendation: 'Review the matching Disallow rule if these pages should be crawled; avoid blocking important content or assets unintentionally.' });
  }
  if (parsed.sitemapDirectives.length > 1 && new Set(parsed.sitemapDirectives).size !== parsed.sitemapDirectives.length) {
    issues.push({ code: 'robots-duplicate-sitemap', severity: 'low', title: 'Duplicate Sitemap directives', detail: 'The same sitemap URL is declared more than once.', recommendation: 'Keep each Sitemap directive only once.' });
  }
  if (parsed.sitemapDirectives.some((url) => new URL(url).origin !== origin)) {
    issues.push({ code: 'robots-cross-origin-sitemap', severity: 'medium', title: 'Sitemap directive points to another origin', detail: 'A Sitemap directive uses a different origin from the audited website.', recommendation: 'Use a sitemap URL on the audited origin or verify cross-site sitemap ownership.' });
  }
  if (parsed.crawlDelayDirectives) issues.push({ code: 'robots-crawl-delay', severity: 'info', title: 'Crawl-delay directive detected', detail: 'Crawl-delay appears in ' + parsed.crawlDelayDirectives + ' group(s). Google does not support this directive; other crawlers may interpret it differently.', recommendation: 'Use server-side rate limiting or Search Console controls rather than relying on Crawl-delay for Googlebot.' });
  return {
    summary: { status, available, groups: parsed.groups.length, userAgents: new Set(parsed.groups.flatMap((group) => group.agents)).size,
      allowRules: parsed.groups.reduce((sum, group) => sum + group.rules.filter((rule) => rule.type === 'allow').length, 0),
      disallowRules: parsed.groups.reduce((sum, group) => sum + group.rules.filter((rule) => rule.type === 'disallow').length, 0),
      blockedUrls: own.filter((item) => !item.allowed).length, allowedUrls: own.filter((item) => item.allowed).length,
      sitemapDirectives: parsed.sitemapDirectives.length, crawlDelayDirectives: parsed.crawlDelayDirectives,
      duplicateRules: parsed.duplicateRules, invalidDirectives: parsed.invalidDirectives, wildcardRules: parsed.wildcardRules,
      analysisTruncated: parsed.truncated },
    groups: parsed.groups, sitemapDirectives: parsed.sitemapDirectives, evaluations, issues, userAgentsChecked: agents,
  };
}
 : ''));
}
function matchingGroups(groups: RobotsGroup[], agent: string): RobotsGroup[] {
  const token = agent.toLowerCase();
  const matches = groups.map((group) => ({
    group,
    score: group.agents.filter((name) => name !== '*' && token.includes(name)).reduce((max, name) => Math.max(max, name.length), 0),
  })).filter((item) => item.score > 0);
  if (matches.length) {
    const best = Math.max(...matches.map((item) => item.score));
    return matches.filter((item) => item.score === best).map((item) => item.group);
  }
  return groups.filter((group) => group.agents.includes('*'));
}
export function parseRobotsTxt(text: string) {
  const groups: RobotsGroup[] = [];
  const sitemapDirectives: string[] = [];
  const issues: RobotsIssue[] = [];
  let current: RobotsGroup | null = null;
  let sawRule = false;
  let duplicateRules = 0, invalidDirectives = 0, crawlDelayDirectives = 0, wildcardRules = 0;
  const lines = text.slice(0, MAX_ROBOTS_BYTES).split(/\r?\n/);
  const truncated = text.length > MAX_ROBOTS_BYTES;
  for (let index = 0; index < lines.length; index++) {
    const raw = lines[index].replace(/#.*$/, '').trim();
    if (!raw) continue;
    const colon = raw.indexOf(':');
    if (colon < 1) {
      invalidDirectives++;
      issues.push({ code: 'robots-invalid-line', severity: 'low', title: 'Unrecognized robots.txt line', detail: 'Line ' + (index + 1) + ' has no valid directive separator.', recommendation: 'Use Directive: value syntax and remove malformed lines.', line: index + 1 });
      continue;
    }
    const name = raw.slice(0, colon).trim().toLowerCase();
    const value = raw.slice(colon + 1).trim();
    if (name === 'sitemap') {
      try {
        const url = new URL(value);
        if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('invalid');
        sitemapDirectives.push(url.toString());
      } catch {
        invalidDirectives++;
        issues.push({ code: 'robots-invalid-sitemap', severity: 'medium', title: 'Invalid Sitemap directive', detail: 'Line ' + (index + 1) + ' contains an invalid sitemap URL: ' + value, recommendation: 'Use an absolute HTTP or HTTPS URL for each Sitemap directive.', line: index + 1 });
      }
      continue;
    }
    if (name === 'user-agent') {
      if (!value || !/^[a-z0-9._*-]+$/i.test(value)) {
        invalidDirectives++;
        issues.push({ code: 'robots-invalid-user-agent', severity: 'medium', title: 'Invalid User-agent value', detail: 'Line ' + (index + 1) + ' contains an empty or malformed agent token.', recommendation: 'Use a crawler product token such as * or Googlebot.', line: index + 1 });
        current = null; sawRule = false; continue;
      }
      if (!current || sawRule) {
        current = { agents: [], rules: [], crawlDelay: null, lineStart: index + 1 };
        groups.push(current); sawRule = false;
      }
      if (!current.agents.includes(value.toLowerCase())) current.agents.push(value.toLowerCase());
      continue;
    }
    if (!current) {
      if (['allow', 'disallow', 'crawl-delay'].includes(name)) {
        invalidDirectives++;
        issues.push({ code: 'robots-directive-without-agent', severity: 'medium', title: 'Directive appears before User-agent', detail: 'Line ' + (index + 1) + ' is ignored because no User-agent group was declared.', recommendation: 'Add a User-agent line before crawl rules.', line: index + 1 });
      }
      continue;
    }
    if (name === 'allow' || name === 'disallow') {
      sawRule = true;
      if (!value) continue;
      if (!value.startsWith('/')) {
        invalidDirectives++;
        issues.push({ code: 'robots-invalid-path-rule', severity: 'medium', title: 'Invalid crawl rule path', detail: 'Line ' + (index + 1) + ' must start with /: ' + value, recommendation: 'Use a path beginning with /, for example Disallow: /private/.', line: index + 1 });
        continue;
      }
      const rule = { type: name as 'allow' | 'disallow', path: value, line: index + 1, specificity: specificity(value) };
      if (value.includes('*')) wildcardRules++;
      if (current.rules.some((item) => item.type === rule.type && item.path === rule.path)) duplicateRules++;
      current.rules.push(rule);
      if (groups.reduce((sum, group) => sum + group.rules.length, 0) >= MAX_ROBOTS_RULES) break;
      continue;
    }
    if (name === 'crawl-delay') {
      sawRule = true;
      const delay = Number(value);
      if (!value || !Number.isFinite(delay) || delay < 0 || delay > 86400) {
        invalidDirectives++;
        issues.push({ code: 'robots-invalid-crawl-delay', severity: 'low', title: 'Invalid Crawl-delay value', detail: 'Line ' + (index + 1) + ' must be between 0 and 86400 seconds.', recommendation: 'Use a non-negative delay in seconds or remove the directive.', line: index + 1 });
      } else { current.crawlDelay = delay; crawlDelayDirectives++; }
      continue;
    }
    if (['host', 'clean-param', 'request-rate', 'visit-time'].includes(name)) {
      issues.push({ code: 'robots-extension-directive', severity: 'info', title: 'Non-standard robots.txt directive', detail: 'Line ' + (index + 1) + ' uses ' + name + ', which may not be supported by major search engines.', recommendation: 'Use standard Allow, Disallow and Sitemap directives for portable crawl rules.', line: index + 1 });
    } else {
      invalidDirectives++;
      issues.push({ code: 'robots-unknown-directive', severity: 'low', title: 'Unknown robots.txt directive', detail: 'Line ' + (index + 1) + ' uses the unrecognized directive ' + name + '.', recommendation: 'Remove unsupported directives or verify crawler-specific support.', line: index + 1 });
    }
  }
  if (!groups.length) issues.push({ code: 'robots-no-user-agent', severity: 'high', title: 'No valid User-agent groups found', detail: 'No usable User-agent declaration was found.', recommendation: 'Add a User-agent: * group and place crawl rules beneath it.' });
  if (duplicateRules) issues.push({ code: 'robots-duplicate-rules', severity: 'low', title: 'Duplicate crawl rules', detail: duplicateRules + ' identical Allow or Disallow rule(s) were repeated.', recommendation: 'Remove duplicate rules to keep robots.txt maintainable.' });
  if (truncated) issues.push({ code: 'robots-file-truncated', severity: 'high', title: 'robots.txt exceeds the 512 KB analysis limit', detail: 'Only the first 512 KB was parsed.', recommendation: 'Reduce the file size and keep active crawl rules near the beginning.' });
  return { groups, sitemapDirectives, issues, duplicateRules, invalidDirectives, crawlDelayDirectives, wildcardRules, truncated };
}
export function evaluateRobotsUrl(groups: RobotsGroup[], inputUrl: string, agent: string): RobotsEvaluation {
  const parsed = new URL(inputUrl);
  const path = parsed.pathname + parsed.search;
  const rules = matchingGroups(groups, agent).flatMap((group) => group.rules).filter((rule) => ruleRegex(rule.path).test(path));
  rules.sort((a, b) => b.specificity - a.specificity || (a.type === 'allow' ? -1 : 1));
  const matchedRule = rules[0] || null;
  return { url: inputUrl, path, agent, allowed: !matchedRule || matchedRule.type === 'allow', matchedRule,
    reason: !matchedRule ? 'No matching rule; crawling is allowed by default.' : matchedRule.type === 'allow' ? 'The most specific matching Allow rule takes precedence.' : 'The most specific matching Disallow rule blocks this path.' };
}
export function isRobotsAllowed(groups: RobotsGroup[], url: string, agent = 'PRBSolver-SEO-Auditor'): boolean {
  return evaluateRobotsUrl(groups, url, agent).allowed;
}
export function analyzeRobotsTxt(origin: string, status: number, text: string, candidateUrls: string[] = []) {
  const parsed = parseRobotsTxt(text);
  const agents = ['PRBSolver-SEO-Auditor', 'Googlebot', 'Bingbot'];
  const urls = [...new Set(candidateUrls)].slice(0, MAX_EVALUATIONS);
  const evaluations = urls.flatMap((url) => agents.map((agent) => evaluateRobotsUrl(parsed.groups, url, agent)));
  const own = evaluations.filter((item) => item.agent === agents[0]);
  const available = status >= 200 && status < 400;
  const issues = [...parsed.issues];
  if (status === 404 || status === 410) issues.push({ code: 'robots-file-not-found', severity: 'medium', title: 'robots.txt was not found', detail: 'The endpoint returned HTTP ' + status + '. A missing robots.txt file generally means no crawl restrictions are published.', recommendation: 'Publish robots.txt at the site root if you need explicit crawl guidance.' });
  else if (status === 401 || status === 403) issues.push({ code: 'robots-file-restricted', severity: 'high', title: 'robots.txt is not publicly accessible', detail: 'The endpoint returned HTTP ' + status + '.', recommendation: 'Allow public access to /robots.txt without authentication or bot challenges.' });
  else if (!available && status !== 0) issues.push({ code: 'robots-http-error', severity: 'high', title: 'robots.txt returned HTTP ' + status, detail: 'The robots.txt request did not return a successful response.', recommendation: 'Make /robots.txt publicly accessible and return HTTP 200.' });
  if (parsed.groups.some((group) => group.agents.includes('*') && group.rules.some((rule) => rule.type === 'disallow' && rule.path === '/'))) {
    issues.push({ code: 'robots-wildcard-block-all', severity: 'critical', title: 'Wildcard rule blocks the entire website', detail: 'User-agent: * contains Disallow: /. A more specific Allow rule can override a narrower path match.', recommendation: 'Remove Disallow: / or add carefully scoped Allow rules if the site should be crawlable.' });
  }
  if (own.some((item) => !item.allowed)) {
    const blocked = own.filter((item) => !item.allowed);
    issues.push({ code: 'robots-important-paths-blocked', severity: 'high', title: 'Important URLs are blocked by robots.txt', detail: blocked.length + ' of ' + own.length + ' checked URL(s) are disallowed for PRBSolver-SEO-Auditor.', recommendation: 'Review the matching Disallow rule if these pages should be crawled; avoid blocking important content or assets unintentionally.' });
  }
  if (parsed.sitemapDirectives.length > 1 && new Set(parsed.sitemapDirectives).size !== parsed.sitemapDirectives.length) {
    issues.push({ code: 'robots-duplicate-sitemap', severity: 'low', title: 'Duplicate Sitemap directives', detail: 'The same sitemap URL is declared more than once.', recommendation: 'Keep each Sitemap directive only once.' });
  }
  if (parsed.sitemapDirectives.some((url) => new URL(url).origin !== origin)) {
    issues.push({ code: 'robots-cross-origin-sitemap', severity: 'medium', title: 'Sitemap directive points to another origin', detail: 'A Sitemap directive uses a different origin from the audited website.', recommendation: 'Use a sitemap URL on the audited origin or verify cross-site sitemap ownership.' });
  }
  if (parsed.crawlDelayDirectives) issues.push({ code: 'robots-crawl-delay', severity: 'info', title: 'Crawl-delay directive detected', detail: 'Crawl-delay appears in ' + parsed.crawlDelayDirectives + ' group(s). Google does not support this directive; other crawlers may interpret it differently.', recommendation: 'Use server-side rate limiting or Search Console controls rather than relying on Crawl-delay for Googlebot.' });
  return {
    summary: { status, available, groups: parsed.groups.length, userAgents: new Set(parsed.groups.flatMap((group) => group.agents)).size,
      allowRules: parsed.groups.reduce((sum, group) => sum + group.rules.filter((rule) => rule.type === 'allow').length, 0),
      disallowRules: parsed.groups.reduce((sum, group) => sum + group.rules.filter((rule) => rule.type === 'disallow').length, 0),
      blockedUrls: own.filter((item) => !item.allowed).length, allowedUrls: own.filter((item) => item.allowed).length,
      sitemapDirectives: parsed.sitemapDirectives.length, crawlDelayDirectives: parsed.crawlDelayDirectives,
      duplicateRules: parsed.duplicateRules, invalidDirectives: parsed.invalidDirectives, wildcardRules: parsed.wildcardRules,
      analysisTruncated: parsed.truncated },
    groups: parsed.groups, sitemapDirectives: parsed.sitemapDirectives, evaluations, issues, userAgentsChecked: agents,
  };
}
