import React, { useEffect, useMemo, useState } from 'react';
import { SEOHelmet } from '../../../src/components/SEOHelmet';
import ReauditComparisonPanel from './ReauditComparisonPanel';
import { compareReaudit, getReauditSiteKey, readReauditSnapshot, writeReauditSnapshot, type ReauditComparison, type ReauditSnapshot } from './reauditComparison';
import { Activity, AlertCircle, AlertTriangle, ArrowUpRight, CheckCircle2, Clock3, Download, ExternalLink, FileSearch, Globe2, Loader2, LockKeyhole, RefreshCw, ShieldCheck, Zap } from 'lucide-react';

type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';
type AuditIssue = { code: string; severity: Severity; title: string; detail: string; recommendation: string; url?: string };
type RedirectHop = { from: string; to: string; status: number; type: 'permanent' | 'temporary' | 'see-other' | 'other'; responseTimeMs: number };
type AuditLink = { url: string; finalUrl: string; status: number; statusText: string; statusExplanation: string; statusCategory: 'ok' | 'redirect' | 'broken' | 'unreachable' | 'verify' | 'info'; type: 'internal' | 'external'; sourcePages: string[]; redirectCount: number; redirectType: 'permanent' | 'temporary' | 'see-other' | 'other' | 'none'; redirectChain: string[]; redirectHops: RedirectHop[]; redirectLoop: boolean; redirectLimitReached: boolean; responseTimeMs: number; error?: string };
type AuditPage = {
  url: string; status: number; statusExplanation: string; contentType: string; isHtml: boolean; title: string; description: string; canonical: string;
  robots: string; h1Count: number; h2Count: number; imageCount: number;
  imagesMissingAlt: number; internalLinks: number; externalLinks: number;
  wordCount: number; responseTimeMs: number; bytes: number; issues: AuditIssue[];
};
type AuditResult = {
  success: boolean; auditedUrl: string; auditedAt: string; score: number; grade: string;
  scoreBreakdown?: { pagePenalty: number; sitePenalty: number; brokenLinkPenalty: number; note: string };
  summary: { pagesCrawled: number; totalBytes: number; robotsPresent: boolean; sitemapPresent: boolean; robotsStatus: number; sitemapStatus: number; sitemapUrl?: string; severityCounts: Record<string, number>; linksChecked: number; brokenLinks: number; verificationRequired: number; unreachableLinks: number; redirectedLinks: number; redirectChains: number; redirectLoops: number; permanentRedirects: number; temporaryRedirects: number; internalLinksChecked: number; externalLinksChecked: number; linkCheckLimit: number };
  issues: AuditIssue[]; pages: AuditPage[]; links: AuditLink[]; sitemapAnalysis?: any; robotsAnalysis?: any;
  pageSpeed: { available: boolean; statusCode?: number; retryable?: boolean; performanceScore?: number | null; metrics?: { lcpMs: number | null; cls: number | null; inpMs: number | null; fcpMs: number | null; tbtMs: number | null }; source?: string; error?: string };
  disclaimer: string;
};
type Progress = { stage: string; message: string; completedPages: number; totalPages: number; currentUrl?: string };
type FeatureState = { key: string; enabled: boolean; plan: 'free' | 'paid' };

const API = '/api/secure?route=seo-audit';
const FEATURES_API = '/api/secure?route=public-feature-access';
const severityStyles: Record<Severity, string> = {
  critical: 'bg-red-50 text-red-700 border-red-200',
  high: 'bg-orange-50 text-orange-700 border-orange-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  low: 'bg-blue-50 text-blue-700 border-blue-200',
  info: 'bg-slate-50 text-slate-700 border-slate-200',
};

function safeText(value: unknown): string {
  return String(value ?? '').replace(/[^\x20-\x7E]/g, ' ').replace(/\\s+/g, ' ').trim();
}
function pdfEscape(value: string): string {
  return safeText(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}
function createReportPdf(result: AuditResult, comparison?: ReauditComparison | null): Blob {
  const lines = [
    'PRBSOLVER - WEBSITE SEO & HEALTH AUDIT',
    'Website: ' + result.auditedUrl,
    'Audited: ' + new Date(result.auditedAt).toLocaleString(),
    'SEO Health Score: ' + result.score + '/100 (' + result.grade + ')',
    ...(comparison ? ['', 'RE-AUDIT COMPARISON', 'Previous score: ' + comparison.previous.score + '/100 | Current score: ' + comparison.current.score + '/100 | Change: ' + (comparison.scoreDelta > 0 ? '+' : '') + comparison.scoreDelta, 'Issues fixed: ' + comparison.fixed.length + ' | New issues: ' + comparison.newlyDetected.length + ' | Still present: ' + comparison.remaining.length, 'Severity improved: ' + comparison.severityImproved.length + ' | Severity worsened: ' + comparison.severityWorsened.length, ...comparison.fixed.slice(0, 12).map((issue) => 'FIXED: ' + issue.title + (issue.url ? ' — ' + issue.url : '')), ...comparison.newlyDetected.slice(0, 12).map((issue) => 'NEW: ' + issue.title + (issue.url ? ' — ' + issue.url : ''))] : []),
    ...(result.scoreBreakdown ? ['Score deductions — page findings: ' + result.scoreBreakdown.pagePenalty + ' | site-wide: ' + result.scoreBreakdown.sitePenalty + ' | broken links: ' + result.scoreBreakdown.brokenLinkPenalty, 'Scoring: ' + result.scoreBreakdown.note] : []),
    '',
    'SUMMARY',
    'Pages crawled: ' + result.summary.pagesCrawled,
    'Links checked: ' + result.summary.linksChecked + ' | Confirmed broken: ' + result.summary.brokenLinks + ' | Needs manual verification: ' + result.summary.verificationRequired + ' | No response: ' + result.summary.unreachableLinks + ' | Redirected: ' + result.summary.redirectedLinks,
    'Internal links: ' + result.summary.internalLinksChecked + ' | External links: ' + result.summary.externalLinksChecked,
    ...result.links.filter((link) => link.statusCategory === 'broken').slice(0, 35).flatMap((link) => ['BROKEN HTTP ' + (link.status || 'N/A') + ' | ' + link.statusText, '   Meaning: ' + link.statusExplanation, '   URL: ' + link.url, '   Source: ' + link.sourcePages[0]]),
    ...result.links.filter((link) => link.statusCategory === 'verify').slice(0, 20).flatMap((link) => ['MANUAL VERIFICATION HTTP ' + link.status, '   Meaning: ' + link.statusExplanation, '   URL: ' + link.url, '   Source: ' + link.sourcePages[0]]),
    ...result.links.filter((link) => link.statusCategory === 'unreachable').slice(0, 20).flatMap((link) => ['UNVERIFIED — NO HTTP RESPONSE', '   Detail: ' + (link.error || link.statusExplanation), '   URL: ' + link.url, '   Source: ' + link.sourcePages[0]]),
    ...result.links.filter((link) => link.statusCategory === 'info').slice(0, 20).flatMap((link) => ['INFORMATIONAL HTTP ' + link.status, '   Meaning: ' + link.statusExplanation, '   URL: ' + link.url, '   Source: ' + link.sourcePages[0]]),
    'REDIRECT ANALYSIS',
    'Redirected URLs: ' + result.summary.redirectedLinks + ' | Chains (2+ hops): ' + result.summary.redirectChains + ' | Loops: ' + result.summary.redirectLoops,
    'Permanent redirect hops: ' + result.summary.permanentRedirects + ' | Temporary redirect hops: ' + result.summary.temporaryRedirects,
    ...result.links.filter((link) => link.redirectCount > 0 || link.redirectLoop || link.redirectLimitReached).slice(0, 35).flatMap((link) => [
      'REDIRECT ' + link.redirectType.toUpperCase() + ' | ' + link.redirectCount + ' hop(s) | ' + link.url,
      ...link.redirectHops.map((hop, index) => '   ' + (index + 1) + '. HTTP ' + hop.status + ' (' + hop.type + ') ' + hop.from + ' -> ' + hop.to + ' | ' + hop.responseTimeMs + ' ms'),
      '   Final destination: ' + link.finalUrl + ' | ' + (link.redirectLoop || link.redirectLimitReached ? 'HTTP status not verified' : 'HTTP ' + link.status),
      '   ' + (link.redirectLoop ? 'REDIRECT LOOP' : link.redirectLimitReached ? 'REDIRECT LIMIT REACHED — final destination unverified' : 'Final destination status: ' + link.statusText),
      '   Source page: ' + link.sourcePages[0],
    ]),
    'Robots.txt: ' + (result.summary.robotsPresent ? 'Found' : 'Missing') + ' | HTTP ' + (result.summary.robotsStatus || 'N/A'),
    'XML sitemap: ' + (result.summary.sitemapPresent ? 'Found' : 'Missing') + ' | HTTP ' + (result.summary.sitemapStatus || 'N/A'),
    ...(result.robotsAnalysis ? [
      '',
      'ADVANCED ROBOTS.TXT ANALYSIS',
      'HTTP status: ' + (result.robotsAnalysis.summary.status || 'N/A') + ' | Groups: ' + result.robotsAnalysis.summary.groups + ' | User agents: ' + result.robotsAnalysis.summary.userAgents,
      'Allow rules: ' + result.robotsAnalysis.summary.allowRules + ' | Disallow rules: ' + result.robotsAnalysis.summary.disallowRules,
      'Checked URLs blocked: ' + result.robotsAnalysis.summary.blockedUrls + ' | Allowed: ' + result.robotsAnalysis.summary.allowedUrls,
      'Sitemap directives: ' + result.robotsAnalysis.summary.sitemapDirectives + ' | Crawl-delay directives: ' + result.robotsAnalysis.summary.crawlDelayDirectives,
      ...result.robotsAnalysis.groups.flatMap((group: any) => ['USER-AGENT: ' + group.agents.join(', '), ...group.rules.map((rule: any) => '  ' + rule.type.toUpperCase() + ': ' + rule.path + ' (line ' + rule.line + ')'), ...(group.crawlDelay == null ? [] : ['  CRAWL-DELAY: ' + group.crawlDelay + ' seconds'])]),
      ...result.robotsAnalysis.evaluations.filter((item: any) => item.agent === 'PRBSolver-SEO-Auditor').map((item: any) => (item.allowed ? 'ALLOWED ' : 'BLOCKED ') + item.path + (item.matchedRule ? ' by ' + item.matchedRule.type + ': ' + item.matchedRule.path : '')),
    ] : []),
    ...(result.sitemapAnalysis ? [
      '',
      'ADVANCED SITEMAP ANALYSIS',
      'Sitemap files: ' + result.sitemapAnalysis.summary.sitemapFiles + ' | Index files: ' + result.sitemapAnalysis.summary.sitemapIndexCount + ' | URL sets: ' + result.sitemapAnalysis.summary.urlsetCount,
      'URLs discovered: ' + result.sitemapAnalysis.summary.totalUrls + ' | Unique: ' + result.sitemapAnalysis.summary.uniqueUrls + ' | Checked: ' + result.sitemapAnalysis.summary.urlsChecked,
      'Duplicates: ' + result.sitemapAnalysis.summary.duplicateUrls + ' | Invalid loc: ' + result.sitemapAnalysis.summary.invalidLocs + ' | Cross-origin: ' + result.sitemapAnalysis.summary.crossOriginUrls + ' | Invalid lastmod: ' + result.sitemapAnalysis.summary.invalidLastmod,
      'URL results — broken: ' + result.sitemapAnalysis.summary.brokenUrls + ' | Redirected: ' + result.sitemapAnalysis.summary.redirectedUrls + ' | Unverified: ' + result.sitemapAnalysis.summary.unreachableUrls,
      ...result.sitemapAnalysis.files.map((file: any) => 'SITEMAP ' + file.kind + ' | HTTP ' + (file.status || 'N/A') + ' | ' + file.urlCount + ' entries | ' + file.url + (file.error ? ' | ' + file.error : '')),
      ...result.sitemapAnalysis.urls.map((item: any) => 'URL ' + item.statusCategory.toUpperCase() + ' | HTTP ' + (item.status || 'N/A') + ' | ' + item.url + (item.finalUrl !== item.url ? ' -> ' + item.finalUrl : '') + (item.lastmod ? ' | lastmod ' + item.lastmod : '')),
      'Analysis truncated: ' + (result.sitemapAnalysis.summary.truncated ? 'Yes' : 'No'),
    ] : []),
    'Critical: ' + result.summary.severityCounts.critical + ' | High: ' + result.summary.severityCounts.high +
      ' | Medium: ' + result.summary.severityCounts.medium + ' | Low: ' + result.summary.severityCounts.low,
    '',
    'MOBILE PERFORMANCE',
    result.pageSpeed.available
      ? 'PageSpeed score: ' + (result.pageSpeed.performanceScore ?? 'N/A') + '/100'
      : (result.pageSpeed.error || 'PageSpeed metrics unavailable'),
    'PageSpeed API status: ' + (result.pageSpeed.statusCode ? 'HTTP ' + result.pageSpeed.statusCode : 'No HTTP status received'),
    'LCP: ' + (result.pageSpeed.metrics?.lcpMs == null ? 'N/A' : Math.round(result.pageSpeed.metrics.lcpMs) + ' ms'),
    'CLS: ' + (result.pageSpeed.metrics?.cls == null ? 'N/A' : result.pageSpeed.metrics.cls.toFixed(3)),
    'INP: ' + (result.pageSpeed.metrics?.inpMs == null ? 'N/A' : Math.round(result.pageSpeed.metrics.inpMs) + ' ms'),
    '',
    'PRIORITIZED ISSUES',
    ...result.issues.slice(0, 55).flatMap((issue, index) => [
      (index + 1) + '. [' + issue.severity.toUpperCase() + '] ' + issue.title,
      '   Code: ' + issue.code,
      '   ' + issue.detail,
      '   Fix: ' + issue.recommendation,
      issue.url ? '   Page: ' + issue.url : '',
      '',
    ]),
    'PAGE-BY-PAGE SUMMARY',
    ...result.pages.map((page) => 'HTTP ' + page.status + ' — ' + page.statusExplanation + ' | ' + page.title + ' | ' + page.contentType + ' | ' + page.url +
      ' | H1: ' + page.h1Count + ' | Images missing alt: ' + page.imagesMissingAlt +
      ' | Issues: ' + page.issues.length),
    '',
    'Note: Automated technical review, not a Google ranking prediction. PageSpeed lab data can vary.',
    'Generated by PRBSolver - https://www.prbsolver.com',
  ].filter((line) => line !== undefined);
  const pageLines: string[][] = [];
  for (let i = 0; i < lines.length; i += 48) pageLines.push(lines.slice(i, i + 48));
  const objects: string[] = [];
  const pageIds = pageLines.map((_, i) => 4 + i * 2);
  objects.push('<< /Type /Catalog /Pages 2 0 R >>');
  objects.push('<< /Type /Pages /Kids [' + pageIds.map((id) => id + ' 0 R').join(' ') + '] /Count ' + pageIds.length + ' >>');
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  pageLines.forEach((page, index) => {
    const pageId = pageIds[index];
    const contentId = pageId + 1;
    const stream = [
      'BT',
      '/F1 9 Tf',
      '48 790 Td',
      ...page.map((line, lineIndex) => (lineIndex === 0 ? '' : '0 -14 Td') + '(' + pdfEscape(line).slice(0, 160) + ') Tj'),
      'ET',
    ].filter(Boolean).join('\n');
    objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ' + contentId + ' 0 R >>');
    objects.push('<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream');
  });
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += (index + 1) + ' 0 obj\n' + object + '\nendobj\n';
  });
  const xref = pdf.length;
  pdf += 'xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  pdf += 'trailer\n<< /Size ' + (objects.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
  return new Blob([pdf], { type: 'application/pdf' });
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1024 / 1024).toFixed(1) + ' MB';
}
function formatMs(value: number | null | undefined): string {
  return value == null ? 'N/A' : value < 1000 ? Math.round(value) + ' ms' : (value / 1000).toFixed(2) + ' s';
}

export default function WebsiteSeoAuditorModule() {
  const [url, setUrl] = useState('');
  const [progress, setProgress] = useState<Progress | null>(null);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [reauditComparison, setReauditComparison] = useState<ReauditComparison | null>(null);
  const [error, setError] = useState('');
  const [running, setRunning] = useState(false);
  const [features, setFeatures] = useState<FeatureState[]>([]);
  const [featuresLoaded, setFeaturesLoaded] = useState(false);
  const [featureLoadError, setFeatureLoadError] = useState('');
  const [linkFilter, setLinkFilter] = useState<'all' | 'broken' | 'verify' | 'unreachable' | 'redirect' | 'ok' | 'info'>('all');

  useEffect(() => {
    let active = true;
    fetch(FEATURES_API, { cache: 'no-store' })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data?.success) throw new Error(data?.error || 'Feature settings unavailable.');
        if (active) setFeatures(data.features || []);
      })
      .catch((loadError) => {
        if (active) {
          setFeatures([]);
          setFeatureLoadError(loadError instanceof Error ? loadError.message : 'Feature availability could not be verified.');
        }
      })
      .finally(() => { if (active) setFeaturesLoaded(true); });
    return () => { active = false; };
  }, []);

  const enabled = (key: string) => features.find((feature) => feature.key === key)?.enabled === true;
  const canAudit = featuresLoaded && enabled('seo-auditor.basic-audit');
  const canExport = enabled('seo-auditor.pdf-export');
  const issueCounts = result?.summary.severityCounts;
  const issueGroups = useMemo(() => {
    if (!result) return [];
    const groups = new Map<string, { issue: AuditIssue; urls: string[]; count: number }>();
    for (const issue of result.issues) {
      const key = issue.code + '|' + issue.severity;
      const current = groups.get(key);
      if (current) {
        current.count += 1;
        if (issue.url && !current.urls.includes(issue.url)) current.urls.push(issue.url);
      } else {
        groups.set(key, { issue, urls: issue.url ? [issue.url] : [], count: 1 });
      }
    }
    return Array.from(groups.values()).sort((a, b) => {
      const order: Record<Severity, number> = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
      return order[a.issue.severity] - order[b.issue.severity] || a.issue.title.localeCompare(b.issue.title);
    });
  }, [result]);

  const highPriorityCount = (issueCounts?.critical || 0) + (issueCounts?.high || 0);
  const lowPriorityCount = issueCounts?.low || 0;
  const manualCheckCount = result?.summary.verificationRequired || 0;
  const unverifiedLinkCount = result?.summary.unreachableLinks || 0;
  const redirectCount = result?.summary.redirectedLinks || 0;
  const informationalLinkCount = result?.links.filter((link) => link.statusCategory === 'info').length || 0;

  const visibleLinks = useMemo(() => {
    if (!result || linkFilter === 'all') return result?.links || [];
    if (linkFilter === 'redirect') return result.links.filter((link) => link.statusCategory === 'redirect' || link.redirectCount > 0);
    if (linkFilter === 'unreachable') return result.links.filter((link) => link.statusCategory === 'unreachable');
    return result.links.filter((link) => link.statusCategory === linkFilter);
  }, [result, linkFilter]);

  const runAudit = async (event?: React.FormEvent, targetOverride?: string) => {
    event?.preventDefault();
    const auditTarget = (targetOverride ?? url).trim();
    if (!auditTarget) { setError('Please enter a website URL.'); return; }
    setError('');
    setProgress({ stage: 'validating', message: 'Preparing secure website check…', completedPages: 0, totalPages: 10 });
    setRunning(true);
    let receivedResult: AuditResult | null = null;
    try {
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
        body: JSON.stringify({ url: auditTarget }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || (response.status === 429 ? 'Daily free audit limit reached.' : 'Audit could not start.'));
      }
      if (!response.body) throw new Error('Your browser does not support the live audit stream.');
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';
        for (const raw of events) {
          const line = raw.split('\n').find((item) => item.startsWith('data: '));
          if (!line) continue;
          const eventData = JSON.parse(line.slice(6));
          if (eventData.type === 'progress') setProgress(eventData);
          if (eventData.type === 'result') {
            receivedResult = eventData.result as AuditResult;
            setProgress({
              stage: 'complete',
              message: 'Scan complete. Preparing your SEO intelligence report…',
              completedPages: receivedResult.summary.pagesCrawled,
              totalPages: receivedResult.summary.pagesCrawled,
            });
          }
          if (eventData.type === 'error') throw new Error(eventData.error || 'Audit failed.');
        }
      }
      if (!receivedResult) {
        throw new Error('The audit connection ended before a report was returned. Please try again.');
      }
      await new Promise((resolve) => window.setTimeout(resolve, 650));
      const siteKey = getReauditSiteKey(receivedResult.auditedUrl || auditTarget);
      const currentSnapshot: ReauditSnapshot = {
        siteKey,
        auditedUrl: receivedResult.auditedUrl,
        auditedAt: receivedResult.auditedAt,
        score: receivedResult.score,
        issues: receivedResult.issues.map((issue) => ({ code: issue.code, severity: issue.severity, title: issue.title, detail: issue.detail, recommendation: issue.recommendation, url: issue.url })),
        summary: { pagesCrawled: receivedResult.summary.pagesCrawled, linksChecked: receivedResult.summary.linksChecked, brokenLinks: receivedResult.summary.brokenLinks, verificationRequired: receivedResult.summary.verificationRequired, unreachableLinks: receivedResult.summary.unreachableLinks, redirectedLinks: receivedResult.summary.redirectedLinks },
      };
      try {
        const storage = window.sessionStorage;
        const previousSnapshot = readReauditSnapshot(storage, siteKey);
        setReauditComparison(previousSnapshot ? compareReaudit(previousSnapshot, currentSnapshot) : null);
        writeReauditSnapshot(storage, currentSnapshot);
      } catch {
        setReauditComparison(null);
      }
      setResult(receivedResult);
      setUrl(receivedResult.auditedUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Audit failed. Please try again.');
    } finally {
      setRunning(false);
    }
  };

  const rerunAudit = () => {
    if (!result || running || !canAudit) return;
    void runAudit(undefined, result.auditedUrl);
  };

  const downloadPdf = () => {
    if (!result || !canExport) return;
    const blob = createReportPdf(result, reauditComparison);
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = 'prbsolver-seo-audit-' + new Date(result.auditedAt).toISOString().slice(0, 10) + '.pdf';
    anchor.click();
    URL.revokeObjectURL(objectUrl);
  };

  const scoreColor = result?.score == null ? 'text-[#7C3AED]' : result.score >= 80 ? 'text-emerald-600' : result.score >= 55 ? 'text-amber-600' : 'text-red-600';

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SEOHelmet title="Website SEO & Health Auditor | PRBSolver" description="Audit technical SEO, page health, sitemap, robots.txt and mobile performance." canonicalPath="/apps/website-seo-auditor" noindex />
      <style>{`
        @keyframes audit-orbit { to { transform: rotate(360deg); } }
        @keyframes audit-orbit-reverse { to { transform: rotate(-360deg); } }
        @keyframes audit-scan { 0% { transform: rotate(0deg); opacity:.25 } 50% { opacity:.85 } 100% { transform: rotate(360deg); opacity:.25 } }
        @keyframes audit-pulse { 0%,100% { transform:scale(.88); opacity:.55 } 50% { transform:scale(1.16); opacity:1 } }
        @keyframes audit-enter { from { opacity:0; transform:translateY(18px) scale(.985) } to { opacity:1; transform:translateY(0) scale(1) } }
        @keyframes audit-progress-glow { 0% { filter:brightness(.9) } 50% { filter:brightness(1.35) } 100% { filter:brightness(.9) } }
        .audit-grid { background-image:linear-gradient(rgba(196,181,253,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(196,181,253,.08) 1px,transparent 1px);background-size:42px 42px;mask-image:radial-gradient(ellipse at center,#000 10%,transparent 75%) }
        .audit-orb-one { animation:audit-pulse 7s ease-in-out infinite }
        .audit-orb-two { animation:audit-pulse 9s ease-in-out infinite reverse }
        .audit-orbit-a { animation:audit-orbit 18s linear infinite }
        .audit-orbit-b { animation:audit-orbit-reverse 24s linear infinite }
        .audit-orbit-c { animation:audit-orbit 12s linear infinite }
        .audit-scan-beam { background:conic-gradient(from 0deg,transparent 0deg,rgba(196,181,253,.02) 250deg,rgba(196,181,253,.28) 330deg,transparent 360deg);animation:audit-scan 4s linear infinite }
        .audit-node { animation:audit-pulse 2.4s ease-in-out infinite }
        .audit-node-delay { animation-delay:.7s }
        .audit-node-delay-two { animation-delay:1.3s }
        .audit-progress-fill { animation:audit-progress-glow 2s ease-in-out infinite }
        .audit-result-enter { animation:audit-enter .65s cubic-bezier(.2,.8,.2,1) both }
        .audit-score-ring { transition:stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1);animation:audit-enter .8s ease-out both }
        @media(prefers-reduced-motion:reduce){.audit-orb-one,.audit-orb-two,.audit-orbit-a,.audit-orbit-b,.audit-orbit-c,.audit-scan-beam,.audit-node,.audit-progress-fill,.audit-result-enter,.audit-score-ring{animation:none!important;transition:none!important}}
      `}</style>
      <header className="rounded-2xl border border-[#EDE9FE] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#7C3AED]"><span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4"/> PRBSolver Website Auditor</span><span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] text-emerald-700">Free beta</span></div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#1E1035] sm:text-3xl">Website SEO &amp; Health Auditor</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-[#6D6582]">Find technical SEO problems, inspect page-level issues, check your sitemap and robots.txt, and get mobile performance insights with prioritized fixes.</p>
        <form onSubmit={runAudit} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="seo-audit-url">Website URL</label>
          <div className="relative flex-1"><Globe2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9D95B3]"/><input id="seo-audit-url" type="url" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com" className="h-12 w-full rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] pl-10 pr-3 text-sm outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/10" disabled={running}/></div>
          <button type="submit" disabled={running || !canAudit} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-50">{running ? <><Loader2 className="h-4 w-4 animate-spin"/> Auditing…</> : <><FileSearch className="h-4 w-4"/> Run free audit</>}</button>
        </form>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#9D95B3]"><span>Up to 10 pages per audit</span><span>Up to 40 unique links checked</span><span>10 MB per page</span><span>50 MB total</span><span>5 audits per IP / day</span></div>
        {!featuresLoaded && <p className="mt-3 text-xs text-[#9D95B3]">Checking feature availability…</p>}
        {featuresLoaded && !canAudit && !featureLoadError && <p className="mt-3 flex items-center gap-2 text-xs text-amber-700"><AlertTriangle className="h-4 w-4"/> Audits are currently disabled by the platform administrator.</p>}
        {featuresLoaded && featureLoadError && <p role="status" className="mt-3 flex items-center gap-2 text-xs text-amber-700"><AlertTriangle className="h-4 w-4"/> Feature availability could not be checked. Please refresh and try again.</p>}
      </header>

      {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0"/>{error}</div>}

      {running && progress && <section className="audit-scan-overlay fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#17102B]/95 px-4 py-8 text-white backdrop-blur-xl" aria-live="polite" aria-label="Website audit in progress">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="audit-grid absolute inset-0 opacity-20"/>
          <div className="audit-orb audit-orb-one absolute left-[12%] top-[12%] h-64 w-64 rounded-full bg-violet-500/30 blur-[90px]"/>
          <div className="audit-orb audit-orb-two absolute bottom-[8%] right-[10%] h-72 w-72 rounded-full bg-indigo-400/20 blur-[100px]"/>
        </div>
        <div className="relative z-10 mx-auto w-full max-w-4xl">
          <div className="mb-8 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold tracking-wide"><span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10"><ShieldCheck className="h-5 w-5 text-violet-200"/></span><span>PRBSOLVER <span className="font-normal text-white/50">/ AUDIT ENGINE</span></span></div>
            <span className="rounded-full border border-violet-200/20 bg-violet-300/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-100">Live scan</span>
          </div>
          <div className="grid items-center gap-8 rounded-[2rem] border border-white/10 bg-white/[0.06] p-5 shadow-2xl shadow-black/20 sm:p-9 lg:grid-cols-[1fr_1.1fr]">
            <div className="relative mx-auto flex aspect-square w-full max-w-[310px] items-center justify-center">
              <div className="audit-orbit audit-orbit-a absolute inset-[4%] rounded-full border border-violet-200/20"/>
              <div className="audit-orbit audit-orbit-b absolute inset-[14%] rounded-full border border-dashed border-indigo-200/25"/>
              <div className="audit-orbit audit-orbit-c absolute inset-[25%] rounded-full border border-violet-100/20"/>
              <div className="audit-scan-beam absolute inset-[4%] rounded-full"/>
              <span className="audit-node absolute left-[8%] top-[29%] h-2.5 w-2.5 rounded-full bg-violet-200 shadow-[0_0_18px_5px_rgba(196,181,253,.65)]"/>
              <span className="audit-node audit-node-delay absolute right-[13%] top-[20%] h-2 w-2 rounded-full bg-cyan-200 shadow-[0_0_16px_4px_rgba(165,243,252,.55)]"/>
              <span className="audit-node audit-node-delay-two absolute bottom-[15%] right-[25%] h-2.5 w-2.5 rounded-full bg-fuchsia-200 shadow-[0_0_18px_5px_rgba(240,171,252,.55)]"/>
              <div className="relative flex h-[43%] w-[43%] flex-col items-center justify-center rounded-[2rem] border border-white/20 bg-gradient-to-br from-violet-400/25 to-indigo-500/20 shadow-[0_0_70px_rgba(139,92,246,.28)]">
                <Globe2 className="h-10 w-10 text-violet-100"/>
                <span className="mt-2 text-[9px] font-bold uppercase tracking-[0.22em] text-white/55">Analyzing</span>
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-violet-200">Deep technical inspection</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Your site is under the microscope.</h2>
              <p className="mt-3 text-sm leading-6 text-white/60">{progress.message}</p>
              <div className="mt-6 flex items-center justify-between text-xs"><span className="font-semibold text-white/80">Audit progress</span><span className="font-mono text-violet-100">{Math.round(Math.min(100, Math.max(3, progress.totalPages ? progress.completedPages / progress.totalPages * 100 : 3)))}%</span></div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"><div className="audit-progress-fill h-full rounded-full bg-gradient-to-r from-violet-300 via-fuchsia-300 to-cyan-200" style={{ width: Math.max(3, progress.totalPages ? progress.completedPages / progress.totalPages * 100 : 3) + '%' }}/></div>
              <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">{[{key:'validating',label:'Validate',icon:ShieldCheck},{key:'connecting',label:'Discover',icon:Globe2},{key:'crawling',label:'Crawl',icon:Activity},{key:'analyzing',label:'Analyze',icon:FileSearch}].map((step,index) => { const stages=['validating','connecting','crawling','analyzing','complete']; const active=stages.indexOf(progress.stage)>=index; const StepIcon=step.icon; return <div key={step.key} className={`rounded-xl border p-3 transition-all ${active ? 'border-violet-200/30 bg-violet-300/15 text-violet-100' : 'border-white/10 bg-white/[0.03] text-white/35'}`}><StepIcon className="mb-2 h-4 w-4"/><p className="text-[10px] font-semibold">{step.label}</p></div>; })}</div>
              <div className="mt-5 flex items-start gap-2 rounded-xl border border-white/10 bg-black/10 p-3"><LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-emerald-200"/><p className="min-w-0 text-[10px] leading-5 text-white/50">Secure scan in progress · {progress.currentUrl ? <span className="break-all text-white/75">{progress.currentUrl}</span> : 'Preparing website connection'}</p></div>
            </div>
          </div>
          <p className="mt-5 text-center text-[10px] tracking-wide text-white/35">Checking pages, metadata, crawl signals, link health and mobile performance. Please keep this tab open.</p>
        </div>
      </section>}

      {reauditComparison && <ReauditComparisonPanel comparison={reauditComparison} />}
      {result && <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DDD6FE] bg-white p-4"><div><p className="text-sm font-semibold text-[#1E1035]">Verify your fixes with a fresh audit</p><p className="mt-1 text-xs text-[#6D6582]">Run the same website again. Your last successful result is kept if this run fails.</p></div><button type="button" onClick={rerunAudit} disabled={running || !canAudit} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-50"><RefreshCw className="h-4 w-4"/> {running ? 'Re-audit running…' : 'Re-audit website'}</button></div>}
      {result && <div className="audit-result-enter space-y-5">
        <section className="overflow-hidden rounded-2xl border border-[#DDD6FE] bg-white">
          <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#F5F3FF] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#6D28D9]">Audit complete</span><span className="text-xs text-[#9D95B3]">{new Date(result.auditedAt).toLocaleString()}</span></div>
              <h2 className="mt-3 text-lg font-bold text-[#1E1035]">Your website audit at a glance</h2>
              <p className="mt-1 max-w-2xl break-all text-xs text-[#6D6582]">{result.auditedUrl}</p>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6D6582]">{result.score >= 90 && highPriorityCount === 0 && result.issues.length === 0 ? 'Excellent result. No technical issues were detected in the pages and links checked.' : result.score >= 80 && highPriorityCount === 0 ? `Your website is in good technical shape. ${lowPriorityCount ? `${lowPriorityCount} low-priority recommendation(s) remain.` : 'No high-priority issues were found.'}` : result.score >= 55 ? 'Your website has some issues worth addressing. Start with the critical and high-priority findings below.' : 'Several important issues were detected. Work through the highest-priority findings first, then run the audit again.'}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
                <span className="rounded-lg bg-red-50 px-2.5 py-1.5 font-semibold text-red-700">{highPriorityCount} high priority</span>
                <span className="rounded-lg bg-amber-50 px-2.5 py-1.5 font-semibold text-amber-800">{manualCheckCount} manual checks</span>
                <span className="rounded-lg bg-slate-50 px-2.5 py-1.5 font-semibold text-slate-700">{unverifiedLinkCount} unverified links</span>
                <span className="rounded-lg bg-[#F5F3FF] px-2.5 py-1.5 font-semibold text-[#6D28D9]">{redirectCount} redirects found</span>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-4 rounded-2xl bg-[#FAF9FE] p-4 sm:min-w-[190px] sm:flex-col sm:gap-2">
              <div className="relative flex h-28 w-28 items-center justify-center"><svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-label={`Health score ${result.score} out of 100`}><circle cx="50" cy="50" r="43" fill="none" stroke="#EDE9FE" strokeWidth="8"/><circle className="audit-score-ring" cx="50" cy="50" r="43" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeDasharray="270.18" strokeDashoffset={270.18 * (1 - result.score / 100)} /></svg><div className={`absolute text-3xl font-bold tabular-nums ${scoreColor}`}>{result.score}<span className="block text-center text-[9px] font-semibold uppercase tracking-wider text-[#9D95B3]">/ 100</span></div></div>
              <div className="sm:text-center"><p className="text-sm font-bold text-[#1E1035]">{result.grade}</p><p className="text-[10px] text-[#6D6582]">Technical health / 100</p></div>
            </div>
          </div>
          <div className="grid gap-px border-t border-[#EDE9FE] bg-[#EDE9FE] sm:grid-cols-3">
            <div className="bg-white px-5 py-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-[#9D95B3]">What to do first</p><p className="mt-1 text-xs font-semibold text-[#1E1035]">{highPriorityCount > 0 ? 'Fix critical and high-priority issues' : lowPriorityCount > 0 ? `Review ${lowPriorityCount} low-priority recommendation(s)` : 'No fixes needed from this audit'}</p></div>
            <div className="bg-white px-5 py-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-[#9D95B3]">What needs checking</p><p className="mt-1 text-xs font-semibold text-[#1E1035]">{manualCheckCount + unverifiedLinkCount > 0 ? `Check ${manualCheckCount + unverifiedLinkCount} link(s) manually` : 'No links need manual verification'}</p></div>
            <div className="bg-white px-5 py-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-[#9D95B3]">Informational only</p><p className="mt-1 text-xs font-semibold text-[#1E1035]">{redirectCount + informationalLinkCount > 0 ? `Review ${redirectCount} redirect(s) and ${informationalLinkCount} informational response(s)` : 'No redirects or informational responses'}</p></div>
          </div>
        </section>
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <article className="rounded-2xl border border-[#EDE9FE] bg-white p-5"><p className="text-xs text-[#6D6582]">Website health score</p><div className={`mt-2 text-4xl font-bold tabular-nums ${scoreColor}`}>{result.score}<span className="text-base text-[#9D95B3]">/100</span></div><p className="mt-1 text-xs text-[#6D6582]">{result.grade}</p><details className="mt-2 text-[10px] leading-4 text-[#6D6582]"><summary className="cursor-pointer font-semibold text-[#7C3AED]">How is this score calculated?</summary><p className="mt-2">Page findings: −{result.scoreBreakdown?.pagePenalty ?? "—"} · Site-wide findings: −{result.scoreBreakdown?.sitePenalty ?? "—"} · Broken links: −{result.scoreBreakdown?.brokenLinkPenalty ?? "—"}.</p><p className="mt-1">{result.scoreBreakdown?.note || "Findings are weighted by severity and page coverage. Unavailable PageSpeed data is excluded."}</p></details></article>
          <article className="rounded-2xl border border-[#EDE9FE] bg-white p-5"><p className="text-xs text-[#6D6582]">Pages crawled</p><div className="mt-2 text-4xl font-bold tabular-nums">{result.summary.pagesCrawled}</div><p className="mt-1 text-xs text-[#6D6582]">Maximum 10 in free beta</p></article>
          <article className="rounded-2xl border border-[#EDE9FE] bg-white p-5"><p className="text-xs text-[#6D6582]">Critical &amp; high issues</p><div className="mt-2 text-4xl font-bold tabular-nums text-red-600">{(issueCounts?.critical || 0) + (issueCounts?.high || 0)}</div><p className="mt-1 text-xs text-[#6D6582]">Prioritize these first</p></article>
          <article className="rounded-2xl border border-[#EDE9FE] bg-white p-5"><p className="text-xs text-[#6D6582]">Mobile PageSpeed</p><div className="mt-2 text-4xl font-bold tabular-nums">{result.pageSpeed.performanceScore ?? '—'}<span className="text-base text-[#9D95B3]">{result.pageSpeed.performanceScore == null ? '' : '/100'}</span></div><p className="mt-1 text-xs text-[#6D6582]">{result.pageSpeed.available ? 'Google PageSpeed Insights · mobile lab data' : result.pageSpeed.statusCode === 429 ? 'Temporarily rate-limited · not included in score' : result.pageSpeed.statusCode ? `Measurement unavailable · HTTP ${result.pageSpeed.statusCode}` : 'Measurement unavailable · not included in score'}</p></article>
        </section>

        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <article className="rounded-2xl border border-[#EDE9FE] bg-white p-5"><p className="text-xs text-[#6D6582]">Links verified</p><div className="mt-2 text-3xl font-bold tabular-nums text-[#1E1035]">{result.summary.linksChecked}</div><p className="mt-1 text-xs text-[#6D6582]">Unique links · max {result.summary.linkCheckLimit}</p></article>
          <article className="rounded-2xl border border-[#EDE9FE] bg-white p-5"><p className="text-xs text-[#6D6582]">Confirmed broken links</p><div className={`mt-2 text-3xl font-bold tabular-nums ${result.summary.brokenLinks ? 'text-red-600' : 'text-emerald-600'}`}>{result.summary.brokenLinks}</div><p className="mt-1 text-xs text-[#6D6582]">Only confirmed 4xx/5xx errors are counted here</p></article>
          <article className="rounded-2xl border border-[#EDE9FE] bg-white p-5"><p className="text-xs text-[#6D6582]">Redirects found</p><div className="mt-2 text-3xl font-bold tabular-nums text-amber-600">{result.summary.redirectedLinks}</div><p className="mt-1 text-xs text-[#6D6582]">URLs that point to another destination</p></article>
          <article className="rounded-2xl border border-[#EDE9FE] bg-white p-5"><p className="text-xs text-[#6D6582]">Link coverage</p><div className="mt-2 text-3xl font-bold tabular-nums text-[#1E1035]">{result.summary.internalLinksChecked}<span className="text-sm text-[#9D95B3]"> / {result.summary.externalLinksChecked}</span></div><p className="mt-1 text-xs text-[#6D6582]">Internal / external links</p></article>
        </section>

        <section className="rounded-2xl border border-[#EDE9FE] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">Link health</h2><p className="mt-1 text-xs text-[#6D6582]">Every result is grouped by what it means, so you can decide what needs action.</p></div><span className="rounded-full border border-[#DDD6FE] bg-[#F5F3FF] px-3 py-1 text-[10px] font-semibold text-[#6D28D9]">{result.summary.linksChecked} of up to {result.summary.linkCheckLimit} checked</span></div>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter link results">{[{key:'all',label:'All links',count:result.links.length},{key:'broken',label:'Confirmed broken',count:result.summary.brokenLinks},{key:'verify',label:'Manual check',count:result.summary.verificationRequired},{key:'unreachable',label:'Unverified',count:result.summary.unreachableLinks},{key:'redirect',label:'Redirects',count:result.summary.redirectedLinks},{key:'ok',label:'Working',count:result.links.filter((link)=>link.statusCategory==='ok').length},{key:'info',label:'Informational',count:result.links.filter((link)=>link.statusCategory==='info').length}].map((item)=> <button key={item.key} type="button" onClick={()=>setLinkFilter(item.key as typeof linkFilter)} aria-pressed={linkFilter===item.key} className={`rounded-lg border px-3 py-2 text-[11px] font-semibold transition-colors ${linkFilter===item.key ? 'border-[#7C3AED] bg-[#F5F3FF] text-[#6D28D9]' : 'border-[#EDE9FE] bg-white text-[#6D6582] hover:bg-[#FAF9FE]'}`}>{item.label} <span className="ml-1 tabular-nums opacity-70">{item.count}</span></button>)}</div>
          <p className="mt-3 text-[11px] text-[#6D6582]">Showing {visibleLinks.length} result(s). Redirects and access restrictions are not automatically broken links; no-response results are unverified.</p>
          <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[850px] text-left text-xs"><thead><tr className="border-b border-[#EDE9FE] text-[#6D6582]"><th className="px-3 py-3 font-semibold">Destination</th><th className="px-3 py-3 font-semibold">Type</th><th className="px-3 py-3 font-semibold">HTTP</th><th className="px-3 py-3 font-semibold">Redirects</th><th className="px-3 py-3 font-semibold">Response</th><th className="px-3 py-3 font-semibold">Found on</th></tr></thead><tbody>{visibleLinks.map((link) => <tr key={link.url} className="border-b border-[#F5F3FF] align-top"><td className="max-w-[340px] px-3 py-3"><a href={link.url} target="_blank" rel="noreferrer" className="break-all font-medium text-[#7C3AED] hover:underline">{link.url}</a>{link.error && <p className="mt-1 break-words text-[10px] text-amber-700">{link.error}</p>}<details className="mt-2"><summary className="cursor-pointer text-[10px] font-semibold text-[#6D6582]">View link details &amp; redirect chain</summary><ul className="mt-1 list-disc space-y-1 pl-4 text-[10px] text-[#6D6582]">{link.sourcePages.map((source) => <li key={source} className="break-all">Source: {source}</li>)}</ul><ol className="mt-1 list-decimal space-y-1 pl-4 text-[10px] text-[#6D6582]">{link.redirectChain.map((hop, i) => <li key={i} className="break-all">{hop}</li>)}<li className="break-all">Final: {link.finalUrl}</li></ol></details></td><td className="px-3 py-3 capitalize">{link.type}</td><td className="px-3 py-3"><span className={`rounded-full border px-2 py-1 font-bold ${link.statusCategory === 'verify' || link.statusCategory === 'unreachable' ? 'border-amber-200 bg-amber-50 text-amber-700' : link.statusCategory === 'info' ? 'border-slate-200 bg-slate-50 text-slate-700' : link.statusCategory === 'broken' ? 'border-red-200 bg-red-50 text-red-700' : link.statusCategory === 'redirect' || link.redirectCount ? 'border-amber-200 bg-amber-50 text-amber-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>{link.status ? `HTTP ${link.status}` : '—'} {link.statusText}</span><p className="mt-2 max-w-[240px] leading-4 text-[10px] text-[#6D6582]">{link.statusExplanation}</p></td><td className="px-3 py-3 tabular-nums">{link.redirectCount}</td><td className="px-3 py-3 tabular-nums">{formatMs(link.responseTimeMs)}</td><td className="px-3 py-3">{link.sourcePages.length} page(s)</td></tr>)}</tbody></table></div>
          {!result.links.length && <p className="mt-4 rounded-xl bg-[#FAF9FE] p-4 text-sm text-[#6D6582]">No eligible HTTP links were found in the audited pages.</p>}
          {result.links.length >= result.summary.linkCheckLimit && <p className="mt-3 text-[10px] text-[#9D95B3]">The free beta checked the first {result.summary.linkCheckLimit} unique links discovered. Additional links may remain unchecked.</p>}
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <div className="rounded-xl bg-red-50 p-3"><p className="text-xs font-bold text-red-800">Confirmed broken</p><p className="mt-1 text-[11px] leading-4 text-red-900">The server returned a confirmed 4xx/5xx error. Review the URL and repair or remove it.</p></div>
            <div className="rounded-xl bg-amber-50 p-3"><p className="text-xs font-bold text-amber-800">Manual / unverified</p><p className="mt-1 text-[11px] leading-4 text-amber-900">Access restrictions, timeouts or network blocks mean the auditor cannot confirm the destination. Check it in a browser.</p></div>
            <div className="rounded-xl bg-[#F5F3FF] p-3"><p className="text-xs font-bold text-[#6D28D9]">Redirect / information</p><p className="mt-1 text-[11px] leading-4 text-[#51406F]">The URL points elsewhere or returned an informational response. Review the final destination; it is not automatically broken.</p></div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#EDE9FE] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="font-semibold">Redirect analysis</h2><p className="mt-1 text-xs text-[#6D6582]">Inspect every redirect hop, response type and the final destination.</p></div>
            <span className="rounded-full border border-[#DDD6FE] bg-[#F5F3FF] px-3 py-1 text-[10px] font-semibold text-[#6D28D9]">{redirectCount} redirected URL(s)</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-[11px] text-[#6D6582]">Permanent</p><p className="mt-1 text-2xl font-bold tabular-nums text-[#1E1035]">{result.summary.permanentRedirects}</p><p className="text-[10px] text-[#9D95B3]">301 / 308</p></div>
            <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-[11px] text-[#6D6582]">Temporary</p><p className="mt-1 text-2xl font-bold tabular-nums text-[#1E1035]">{result.summary.temporaryRedirects}</p><p className="text-[10px] text-[#9D95B3]">302 / 303 / 307</p></div>
            <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-[11px] text-[#6D6582]">Multi-hop chains</p><p className="mt-1 text-2xl font-bold tabular-nums text-amber-600">{result.summary.redirectChains}</p><p className="text-[10px] text-[#9D95B3]">2 or more hops</p></div>
            <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-[11px] text-[#6D6582]">Redirect loops</p><p className="mt-1 text-2xl font-bold tabular-nums text-red-600">{result.summary.redirectLoops}</p><p className="text-[10px] text-[#9D95B3]">Repeated destinations</p></div>
          </div>
          <div className="mt-4 space-y-3">
            {result.links.filter((link) => link.redirectCount > 0 || link.redirectLoop || link.redirectLimitReached).map((link) => <article key={link.url} className="rounded-xl border border-[#EDE9FE] p-4">
              <div className="flex flex-wrap items-center gap-2"><span className="rounded-md bg-[#F5F3FF] px-2 py-1 text-[10px] font-bold uppercase text-[#6D28D9]">{link.redirectType === 'none' ? 'Redirect' : link.redirectType}</span><span className="text-[10px] text-[#6D6582]">{link.redirectCount} hop(s) · {link.type} link</span>{link.redirectLoop && <span className="rounded-md bg-red-50 px-2 py-1 text-[10px] font-bold text-red-700">Loop detected</span>}{link.redirectLimitReached && <span className="rounded-md bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">Limit reached</span>}</div>
              <p className="mt-2 break-all text-xs font-semibold text-[#1E1035]">{link.url}</p>
              <ol className="mt-3 space-y-2 border-l-2 border-[#DDD6FE] pl-4">
                {link.redirectHops.map((hop, index) => <li key={index} className="relative text-[11px] leading-5 text-[#6D6582]"><span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-[#7C3AED]"></span><span className="font-bold text-[#1E1035]">Hop {index + 1} · HTTP {hop.status}</span><span className="ml-2 rounded bg-[#F5F3FF] px-1.5 py-0.5 text-[9px] font-semibold uppercase text-[#6D28D9]">{hop.type}</span><p className="mt-1 break-all">{hop.from}</p><p className="break-all text-[#7C3AED]">↓ {hop.to}</p><p className="text-[10px] text-[#9D95B3]">{hop.responseTimeMs} ms</p></li>)}
                <li className="relative text-[11px] leading-5"><span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-emerald-500"></span><span className="font-bold text-[#1E1035]">{link.redirectLoop || link.redirectLimitReached ? 'Next destination · Not verified' : 'Final destination · HTTP ' + (link.status || 'N/A')}</span><p className="mt-1 break-all text-[#7C3AED]">{link.finalUrl}</p><p className="text-[10px] text-[#6D6582]">{link.redirectLoop || link.redirectLimitReached ? 'The chain did not reach a verified final response.' : link.statusExplanation}</p></li>
              </ol>
              {link.error && <p className="mt-3 rounded-lg bg-amber-50 p-2 text-[10px] leading-4 text-amber-800">{link.error}</p>}
              <p className="mt-2 text-[10px] text-[#9D95B3]">Found on {link.sourcePages.length} page(s) · Total check time {formatMs(link.responseTimeMs)}</p>
            </article>)}
            {!result.summary.redirectedLinks && <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">No redirects were found in the checked links.</p>}
          </div>
        </section>

        <section className="rounded-2xl border border-[#EDE9FE] bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div><h2 className="font-semibold">Advanced Sitemap Analysis</h2><p className="mt-1 text-xs text-[#6D6582]">XML structure, sitemap index files, URL quality, duplicate entries and live HTTP checks.</p></div>
            <span className="rounded-full border border-[#DDD6FE] bg-[#F5F3FF] px-3 py-1 text-[10px] font-semibold text-[#6D28D9]">{result.sitemapAnalysis?.summary?.sitemapFiles || 0} sitemap file(s)</span>
          </div>
          {result.sitemapAnalysis ? <>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-[10px] text-[#6D6582]">URLs found</p><p className="mt-1 text-xl font-bold tabular-nums text-[#1E1035]">{result.sitemapAnalysis.summary.totalUrls}</p></div>
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-[10px] text-[#6D6582]">Duplicates</p><p className={`mt-1 text-xl font-bold tabular-nums ${result.sitemapAnalysis.summary.duplicateUrls ? 'text-amber-600' : 'text-[#1E1035]'}`}>{result.sitemapAnalysis.summary.duplicateUrls}</p></div>
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-[10px] text-[#6D6582]">Broken URLs</p><p className={`mt-1 text-xl font-bold tabular-nums ${result.sitemapAnalysis.summary.brokenUrls ? 'text-red-600' : 'text-[#1E1035]'}`}>{result.sitemapAnalysis.summary.brokenUrls}</p></div>
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-[10px] text-[#6D6582]">Redirected</p><p className="mt-1 text-xl font-bold tabular-nums text-[#1E1035]">{result.sitemapAnalysis.summary.redirectedUrls}</p></div>
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-[10px] text-[#6D6582]">Invalid lastmod</p><p className="mt-1 text-xl font-bold tabular-nums text-[#1E1035]">{result.sitemapAnalysis.summary.invalidLastmod}</p></div>
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-[10px] text-[#6D6582]">Checked</p><p className="mt-1 text-xl font-bold tabular-nums text-[#1E1035]">{result.sitemapAnalysis.summary.urlsChecked}/{result.sitemapAnalysis.summary.totalUrls}</p></div>
            </div>
            <div className="mt-5">
              <h3 className="text-xs font-semibold text-[#1E1035]">Sitemap structure</h3>
              <div className="mt-2 overflow-x-auto"><table className="w-full min-w-[650px] text-left text-xs"><thead><tr className="border-b border-[#EDE9FE] text-[#6D6582]"><th className="px-3 py-2">Sitemap file</th><th className="px-3 py-2">Structure</th><th className="px-3 py-2">HTTP</th><th className="px-3 py-2">Entries</th><th className="px-3 py-2">Size</th></tr></thead><tbody>{result.sitemapAnalysis.files.map((file: any) => <tr key={file.url} className="border-b border-[#F5F3FF] align-top"><td className="max-w-[380px] px-3 py-3"><a href={file.url} target="_blank" rel="noreferrer" className="break-all text-[#7C3AED] hover:underline">{file.url}</a>{file.error && <p className="mt-1 text-[10px] text-red-600">{file.error}</p>}</td><td className="px-3 py-3 capitalize">{file.kind}</td><td className="px-3 py-3 tabular-nums">{file.status || 'N/A'}</td><td className="px-3 py-3 tabular-nums">{file.urlCount}</td><td className="px-3 py-3 tabular-nums">{formatBytes(file.bytes)}</td></tr>)}</tbody></table></div>
              {!result.sitemapAnalysis.files.length && <p className="mt-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">No sitemap file could be retrieved from the declared or standard sitemap locations.</p>}
            </div>
            <div className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-xs font-semibold text-[#1E1035]">Sitemap URL checks</h3><span className="text-[10px] text-[#9D95B3]">Up to 40 URLs checked per free audit</span></div>
              <div className="mt-2 overflow-x-auto"><table className="w-full min-w-[760px] text-left text-xs"><thead><tr className="border-b border-[#EDE9FE] text-[#6D6582]"><th className="px-3 py-2">URL</th><th className="px-3 py-2">HTTP result</th><th className="px-3 py-2">Redirects</th><th className="px-3 py-2">Last modified</th></tr></thead><tbody>{result.sitemapAnalysis.urls.map((item: any) => <tr key={item.url} className="border-b border-[#F5F3FF] align-top"><td className="max-w-[430px] px-3 py-3"><a href={item.url} target="_blank" rel="noreferrer" className="break-all text-[#7C3AED] hover:underline">{item.url}</a>{item.error && <p className="mt-1 break-all text-[10px] text-amber-700">{item.error}</p>}</td><td className="px-3 py-3"><span className={`font-semibold ${item.statusCategory === 'broken' ? 'text-red-600' : item.statusCategory === 'ok' ? 'text-emerald-700' : 'text-amber-700'}`}>{item.status ? 'HTTP ' + item.status : 'Unverified'} · {item.statusCategory}</span></td><td className="px-3 py-3 tabular-nums">{item.redirectCount}</td><td className="px-3 py-3">{item.lastmod || 'Not supplied'}</td></tr>)}</tbody></table></div>
              {!result.sitemapAnalysis.urls.length && <p className="mt-2 rounded-lg bg-[#FAF9FE] p-3 text-xs text-[#6D6582]">No sitemap URLs were available for live status checks.</p>}
            </div>
            {result.sitemapAnalysis.summary.truncated && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-[11px] leading-5 text-amber-800">This sitemap is larger than the free audit safety limits. The report shows the inspected portion only; it does not claim a complete scan.</p>}
          </> : <p className="mt-3 text-xs text-[#6D6582]">Advanced sitemap details were not returned by this audit.</p>}
        </section>

        <section className="rounded-2xl border border-[#EDE9FE] bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div><h2 className="font-semibold">Advanced robots.txt Analysis</h2><p className="mt-1 text-xs text-[#6D6582]">User-agent groups, Allow/Disallow rules, wildcard matching, blocked paths and sitemap directives.</p></div>
            <span className="rounded-full border border-[#DDD6FE] bg-[#F5F3FF] px-3 py-1 text-[10px] font-semibold text-[#6D28D9]">{result.robotsAnalysis?.summary?.groups || 0} rule group(s)</span>
          </div>
          {result.robotsAnalysis ? <>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-[10px] text-[#6D6582]">HTTP status</p><p className="mt-1 text-lg font-bold text-[#1E1035]">{result.robotsAnalysis.summary.status || 'N/A'}</p></div>
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-[10px] text-[#6D6582]">User-agent groups</p><p className="mt-1 text-lg font-bold text-[#1E1035]">{result.robotsAnalysis.summary.groups}</p></div>
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-[10px] text-[#6D6582]">Allow rules</p><p className="mt-1 text-lg font-bold text-emerald-700">{result.robotsAnalysis.summary.allowRules}</p></div>
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-[10px] text-[#6D6582]">Disallow rules</p><p className="mt-1 text-lg font-bold text-red-600">{result.robotsAnalysis.summary.disallowRules}</p></div>
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-[10px] text-[#6D6582]">Blocked URLs</p><p className="mt-1 text-lg font-bold text-amber-700">{result.robotsAnalysis.summary.blockedUrls}</p></div>
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-[10px] text-[#6D6582]">Sitemap lines</p><p className="mt-1 text-lg font-bold text-[#1E1035]">{result.robotsAnalysis.summary.sitemapDirectives}</p></div>
            </div>
            <div className="mt-5">
              <h3 className="text-xs font-semibold text-[#1E1035]">Parsed crawl rules</h3>
              <div className="mt-2 space-y-3">
                {result.robotsAnalysis.groups.map((group: any, index: number) => <article key={group.lineStart + '-' + index} className="rounded-xl border border-[#EDE9FE] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-semibold text-[#1E1035]">User-agent: {group.agents.join(', ')}</p><span className="text-[10px] text-[#9D95B3]">Starts at line {group.lineStart}</span></div>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {group.rules.map((rule: any) => <div key={rule.line + '-' + rule.type + '-' + rule.path} className="flex min-w-0 items-start gap-2 rounded-lg bg-[#FAF9FE] p-2">
                      <span className={rule.type === 'allow' ? 'rounded bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700' : 'rounded bg-red-50 px-2 py-1 text-[10px] font-bold text-red-700'}>{rule.type.toUpperCase()}</span>
                      <code className="break-all text-[11px] text-[#1E1035]">{rule.path}</code><span className="ml-auto shrink-0 text-[10px] text-[#9D95B3]">L{rule.line}</span>
                    </div>)}
                    {!group.rules.length && <p className="text-[11px] text-[#6D6582]">No path rules in this group.</p>}
                  </div>
                  {group.crawlDelay != null && <p className="mt-2 text-[10px] text-[#6D6582]">Crawl-delay: {group.crawlDelay} second(s) · Googlebot does not support this directive.</p>}
                </article>)}
                {!result.robotsAnalysis.groups.length && <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">No valid user-agent groups were parsed from robots.txt.</p>}
              </div>
            </div>
            <div className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-xs font-semibold text-[#1E1035]">Important URL access checks</h3><span className="text-[10px] text-[#9D95B3]">Compared for PRBSolver crawler, Googlebot and Bingbot</span></div>
              <div className="mt-2 overflow-x-auto"><table className="w-full min-w-[780px] text-left text-xs"><thead><tr className="border-b border-[#EDE9FE] text-[#6D6582]"><th className="px-3 py-2">Path</th><th className="px-3 py-2">Crawler</th><th className="px-3 py-2">Access</th><th className="px-3 py-2">Matched rule</th><th className="px-3 py-2">Reason</th></tr></thead><tbody>{result.robotsAnalysis.evaluations.map((item: any, index: number) => <tr key={item.url + '-' + item.agent + '-' + index} className="border-b border-[#F5F3FF] align-top"><td className="max-w-[300px] break-all px-3 py-3">{item.path}</td><td className="px-3 py-3">{item.agent}</td><td className="px-3 py-3"><span className={item.allowed ? 'font-semibold text-emerald-700' : 'font-semibold text-red-600'}>{item.allowed ? 'Allowed' : 'Blocked'}</span></td><td className="max-w-[220px] break-all px-3 py-3">{item.matchedRule ? item.matchedRule.type.toUpperCase() + ': ' + item.matchedRule.path + ' · L' + item.matchedRule.line : 'No matching rule'}</td><td className="max-w-[260px] whitespace-normal px-3 py-3 text-[10px] text-[#6D6582]">{item.reason}</td></tr>)}</tbody></table></div>
              {!result.robotsAnalysis.evaluations.length && <p className="mt-2 rounded-lg bg-[#FAF9FE] p-3 text-xs text-[#6D6582]">No candidate URLs were available for rule matching.</p>}
            </div>
            {result.robotsAnalysis.sitemapDirectives.length > 0 && <div className="mt-4 rounded-xl bg-[#FAF9FE] p-3"><h3 className="text-xs font-semibold text-[#1E1035]">Sitemap directives</h3><ul className="mt-2 space-y-1">{result.robotsAnalysis.sitemapDirectives.map((item: string) => <li key={item} className="break-all text-[11px] text-[#7C3AED]">{item}</li>)}</ul></div>}
            {result.robotsAnalysis.summary.analysisTruncated && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-[11px] text-amber-800">Only the first 512 KB was analyzed. Remaining directives were not inspected.</p>}
          </> : <p className="mt-3 text-xs text-[#6D6582]">Robots.txt analysis was not returned by this audit.</p>}
        </section>

        <section className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
          <article className="rounded-2xl border border-[#EDE9FE] bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3"><h2 className="font-semibold">Technical checks</h2><CheckCircle2 className="h-5 w-5 text-[#7C3AED]"/></div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-xs text-[#6D6582]">robots.txt</p><p className={`mt-1 text-sm font-semibold ${result.summary.robotsPresent ? 'text-emerald-700' : 'text-red-600'}`}>{result.summary.robotsPresent ? 'Available' : 'Missing'}</p><p className="mt-1 text-[10px] text-[#6D6582]">{result.summary.robotsStatus ? 'HTTP ' + result.summary.robotsStatus : 'No response received'}</p></div>
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-xs text-[#6D6582]">XML sitemap</p><p className={`mt-1 text-sm font-semibold ${result.summary.sitemapPresent ? 'text-emerald-700' : 'text-red-600'}`}>{result.summary.sitemapPresent ? 'Available' : 'Missing'}</p><p className="mt-1 text-[10px] text-[#6D6582]">{result.summary.sitemapStatus ? 'Response: HTTP ' + result.summary.sitemapStatus : 'No valid sitemap response'}</p></div>
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-xs text-[#6D6582]">Total transferred</p><p className="mt-1 text-sm font-semibold">{formatBytes(result.summary.totalBytes)}</p></div>
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-xs text-[#6D6582]">Audited at</p><p className="mt-1 text-sm font-semibold">{new Date(result.auditedAt).toLocaleTimeString()}</p></div>
            </div>
          </article>
          <article className="rounded-2xl border border-[#EDE9FE] bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3"><h2 className="font-semibold">Mobile performance signals</h2><Zap className="h-5 w-5 text-[#7C3AED]"/></div>
            {result.pageSpeed.available ? <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-xs text-[#6D6582]">LCP</p><p className="mt-1 text-lg font-semibold">{formatMs(result.pageSpeed.metrics?.lcpMs)}</p></div>
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-xs text-[#6D6582]">INP</p><p className="mt-1 text-lg font-semibold">{formatMs(result.pageSpeed.metrics?.inpMs)}</p></div>
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-xs text-[#6D6582]">CLS</p><p className="mt-1 text-lg font-semibold">{result.pageSpeed.metrics?.cls == null ? 'N/A' : result.pageSpeed.metrics.cls.toFixed(3)}</p></div>
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-xs text-[#6D6582]">FCP</p><p className="mt-1 text-lg font-semibold">{formatMs(result.pageSpeed.metrics?.fcpMs)}</p></div>
              <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-xs text-[#6D6582]">TBT</p><p className="mt-1 text-lg font-semibold">{formatMs(result.pageSpeed.metrics?.tbtMs)}</p></div>
            </div> : <p className="mt-4 text-sm text-[#6D6582]">{result.pageSpeed.error || 'PageSpeed Insights did not return lab metrics.'}</p>}
            <p className="mt-3 text-[10px] text-[#9D95B3]">Lighthouse lab measurements; these are not field Core Web Vitals from real visitors. A PageSpeed HTTP error (for example, 429 Too Many Requests) comes from Google's measurement API, not your website. Unavailable measurements do not reduce the SEO health score.</p>
          </article>
        </section>

        <section className="rounded-2xl border border-[#EDE9FE] bg-white p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"><div><h2 className="font-semibold">Prioritized recommendations</h2><p className="mt-1 text-xs text-[#6D6582]">{result.issues.length} findings across {result.pages.length} checked HTML page(s) · {issueGroups.length} grouped issue types · sorted by priority</p></div><button onClick={downloadPdf} disabled={!canExport} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] px-4 py-2.5 text-xs font-semibold text-[#6D28D9] disabled:opacity-40"><Download className="h-4 w-4"/> Download PDF report</button></div>
          {!canExport && <p className="mt-2 text-xs text-[#9D95B3]">PDF export is currently disabled by the administrator.</p>}
          <div className="mt-4 space-y-3">
            {issueGroups.map(({ issue, urls, count }) => <article key={issue.code + issue.severity} className="rounded-xl border border-[#EDE9FE] p-4">
              <div className="flex flex-wrap items-center gap-2"><span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${severityStyles[issue.severity]}`}>{issue.severity}</span><h3 className="text-sm font-semibold">{issue.title}</h3><span className="ml-auto rounded-full bg-[#F5F3FF] px-2.5 py-1 text-[10px] font-semibold text-[#6D28D9]">{count} occurrence(s) · {urls.length} page(s)</span></div>
              <div className="mt-2 flex flex-wrap items-center gap-2"><code className="rounded bg-[#F5F3FF] px-2 py-1 text-[10px] text-[#6D28D9]">{issue.code}</code></div><p className="mt-2 text-xs leading-5 text-[#6D6582]">{issue.detail}</p>
              <p className="mt-2 text-xs leading-5 text-[#1E1035]"><strong>Recommended fix:</strong> {issue.recommendation}</p>
              {urls.length > 0 && <details className="mt-3 rounded-lg bg-[#FAF9FE] p-3"><summary className="cursor-pointer text-[11px] font-semibold text-[#6D28D9]">View affected page(s) ({urls.length})</summary><ul className="mt-2 space-y-2">{urls.map((url) => <li key={url}><a href={url} target="_blank" rel="noreferrer" className="inline-flex items-start gap-1 break-all text-[11px] text-[#7C3AED] hover:underline">{url}<ExternalLink className="mt-0.5 h-3 w-3 shrink-0"/></a></li>)}</ul></details>}
            </article>)}
            {!result.issues.length && <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">No technical issues were detected in the checked pages.</p>}
          </div>
        </section>

        <section className="rounded-2xl border border-[#EDE9FE] bg-white p-5 sm:p-6">
          <h2 className="font-semibold">HTTP status code guide</h2>
          <p className="mt-1 text-xs leading-5 text-[#6D6582]">Each HTTP code is the response returned by the server for that exact page or link. It tells you what a visitor, browser or search crawler received.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-emerald-50 p-3"><p className="text-sm font-bold text-emerald-800">2xx · Success</p><p className="mt-1 text-[11px] leading-4 text-emerald-900">The request worked. 200 OK means the page or resource was served successfully.</p></div>
            <div className="rounded-xl bg-amber-50 p-3"><p className="text-sm font-bold text-amber-800">3xx · Redirect</p><p className="mt-1 text-[11px] leading-4 text-amber-900">The URL points elsewhere. 301 is a permanent move; 302 is temporary.</p></div>
            <div className="rounded-xl bg-orange-50 p-3"><p className="text-sm font-bold text-orange-800">4xx · Request / access</p><p className="mt-1 text-[11px] leading-4 text-orange-900">The URL or access was rejected. 404 means not found; 403 means forbidden; 429 means rate limited.</p></div>
            <div className="rounded-xl bg-red-50 p-3"><p className="text-sm font-bold text-red-800">5xx · Server error</p><p className="mt-1 text-[11px] leading-4 text-red-900">The website or upstream server failed. 500 is an internal error; 503 means temporarily unavailable.</p></div>
          </div>
          <p className="mt-3 text-[10px] leading-4 text-[#9D95B3]">Not every 4xx is a confirmed broken page: 401/403 may be intentional access control, 429 may be temporary rate limiting, and 418 is often a custom/test response. Check the explanation beside each result.</p>
        </section>
        <section className="rounded-2xl border border-[#EDE9FE] bg-white p-5 sm:p-6">
          <h2 className="font-semibold">Page-by-page results</h2>
          <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[760px] text-left text-xs">
            <thead><tr className="border-b border-[#EDE9FE] text-[#6D6582]"><th className="px-3 py-3 font-semibold">Page</th><th className="px-3 py-3 font-semibold">HTTP</th><th className="px-3 py-3 font-semibold">Content type</th><th className="px-3 py-3 font-semibold">H1</th><th className="px-3 py-3 font-semibold">Images missing alt</th><th className="px-3 py-3 font-semibold">Load time</th><th className="px-3 py-3 font-semibold">Issues</th></tr></thead>
            <tbody>{result.pages.map((page) => <tr key={page.url} className="border-b border-[#F5F3FF] align-top"><td className="max-w-[360px] px-3 py-3"><p className="font-semibold text-[#1E1035]">{page.title || 'Untitled page'}</p><a href={page.url} target="_blank" rel="noreferrer" className="mt-1 block break-all text-[#7C3AED] hover:underline">{page.url}</a></td><td className="px-3 py-3 tabular-nums"><span className={`font-semibold ${page.status >= 400 ? 'text-red-600' : 'text-[#1E1035]'}`}>HTTP {page.status}</span><p className="mt-1 max-w-[230px] whitespace-normal text-[10px] leading-4 text-[#6D6582]">{page.statusExplanation}</p></td><td className="px-3 py-3 text-[10px] text-[#6D6582]">{page.contentType}</td><td className="px-3 py-3 tabular-nums">{page.isHtml ? page.h1Count : 'N/A'}</td><td className="px-3 py-3 tabular-nums">{page.imagesMissingAlt}/{page.imageCount}</td><td className="px-3 py-3 tabular-nums">{formatMs(page.responseTimeMs)}</td><td className="px-3 py-3 tabular-nums">{page.issues.length}</td></tr>)}</tbody>
          </table></div>
        </section>
        <p className="text-[11px] leading-5 text-[#9D95B3]">{result.disclaimer}</p>
      </div>}

      <section className="grid gap-3 sm:grid-cols-2">
        <article className="rounded-2xl border border-[#EDE9FE] bg-white p-5"><h2 className="font-semibold">Free plan</h2><p className="mt-2 text-sm leading-6 text-[#6D6582]">10 pages per audit, up to 40 actual HTTP link checks, technical SEO, mobile PageSpeed lab signals, page-by-page findings and PDF export. Five audits per IP per day during beta.</p></article>
        <article className="rounded-2xl border border-[#EDE9FE] bg-white p-5"><div className="flex items-center gap-2"><LockKeyhole className="h-4 w-4 text-[#7C3AED]"/><h2 className="font-semibold">Advanced features coming later</h2></div><p className="mt-2 text-sm leading-6 text-[#6D6582]">Audit history, scheduled monitoring, extended crawl capacity, competitor comparison and white-label reports are reserved for a future paid tier. Billing is not active and these features remain locked.</p></article>
      </section>
    </div>
  );
}
