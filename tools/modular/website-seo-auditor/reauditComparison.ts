export type ReauditIssue = { code: string; severity: string; title: string; detail?: string; recommendation?: string; url?: string };
export type ReauditSummary = { pagesCrawled: number; linksChecked: number; brokenLinks: number; verificationRequired: number; unreachableLinks: number; redirectedLinks: number };
export type ReauditSnapshot = { siteKey: string; auditedUrl: string; auditedAt: string; score: number; issues: ReauditIssue[]; summary: ReauditSummary };
export type ReauditComparison = { previous: ReauditSnapshot; current: ReauditSnapshot; scoreDelta: number; fixed: ReauditIssue[]; newlyDetected: ReauditIssue[]; remaining: ReauditIssue[]; severityImproved: ReauditIssue[]; severityWorsened: ReauditIssue[]; metrics: ReauditSummary };
export const REAUDIT_SESSION_KEY = 'prbsolver:seo-auditor:reaudit:v1';
const MAX_STORED_SITES = 10;
const severityRank: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };

export function getReauditSiteKey(value: string): string {
  try { return new URL(value).hostname.toLowerCase().replace(/^www\./, '').replace(/\.$/, ''); }
  catch { return value.trim().toLowerCase().replace(/^https?:\/\//, '').split(/[/?#]/)[0].replace(/^www\./, ''); }
}
function issueKey(issue: ReauditIssue): string {
  let location = 'sitewide:' + issue.title.trim().toLowerCase();
  if (issue.url) {
    try {
      const parsed = new URL(issue.url); parsed.hash = ''; parsed.search = '';
      location = parsed.hostname.toLowerCase().replace(/^www\./, '') + parsed.pathname.replace(/\/$/, '');
    } catch { location = issue.url.trim().toLowerCase().split('#')[0].split('?')[0].replace(/\/$/, ''); }
  }
  return issue.code.trim().toLowerCase() + '|' + location;
}
export function compareReaudit(previous: ReauditSnapshot, current: ReauditSnapshot): ReauditComparison {
  if (previous.siteKey !== current.siteKey) throw new Error('Re-audit comparison requires the same website.');
  const previousByKey = new Map(previous.issues.map(issue => [issueKey(issue), issue]));
  const currentByKey = new Map(current.issues.map(issue => [issueKey(issue), issue]));
  const fixed = previous.issues.filter(issue => !currentByKey.has(issueKey(issue)));
  const newlyDetected = current.issues.filter(issue => !previousByKey.has(issueKey(issue)));
  const remaining = current.issues.filter(issue => previousByKey.has(issueKey(issue)));
  const severityImproved = remaining.filter(issue => severityRank[issue.severity] > severityRank[previousByKey.get(issueKey(issue))?.severity || issue.severity]);
  const severityWorsened = remaining.filter(issue => severityRank[issue.severity] < severityRank[previousByKey.get(issueKey(issue))?.severity || issue.severity]);
  const metrics = {
    pagesCrawled: current.summary.pagesCrawled - previous.summary.pagesCrawled,
    linksChecked: current.summary.linksChecked - previous.summary.linksChecked,
    brokenLinks: current.summary.brokenLinks - previous.summary.brokenLinks,
    verificationRequired: current.summary.verificationRequired - previous.summary.verificationRequired,
    unreachableLinks: current.summary.unreachableLinks - previous.summary.unreachableLinks,
    redirectedLinks: current.summary.redirectedLinks - previous.summary.redirectedLinks,
  };
  return { previous, current, scoreDelta: current.score - previous.score, fixed, newlyDetected, remaining, severityImproved, severityWorsened, metrics };
}
export function readReauditSnapshot(storage: Pick<Storage, 'getItem'>, siteKey: string): ReauditSnapshot | null {
  try {
    const raw = storage.getItem(REAUDIT_SESSION_KEY); if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, ReauditSnapshot>; const snapshot = parsed[siteKey];
    return snapshot && snapshot.siteKey === siteKey && Array.isArray(snapshot.issues) ? snapshot : null;
  } catch { return null; }
}
export function writeReauditSnapshot(storage: Pick<Storage, 'getItem' | 'setItem'>, snapshot: ReauditSnapshot): void {
  try {
    const raw = storage.getItem(REAUDIT_SESSION_KEY); const parsed = raw ? JSON.parse(raw) as Record<string, ReauditSnapshot> : {};
    storage.setItem(REAUDIT_SESSION_KEY, JSON.stringify(Object.fromEntries(Object.entries({ ...parsed, [snapshot.siteKey]: snapshot }).slice(-MAX_STORED_SITES))));
  } catch { /* Keep audit success independent of browser storage availability. */ }
}
