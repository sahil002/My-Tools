import React from 'react';
import type { ReauditComparison } from './reauditComparison';

export default function ReauditComparisonPanel({ comparison }: { comparison: ReauditComparison }) {
  const signed = (value: number) => (value > 0 ? '+' : '') + value;
  const scoreTone = comparison.scoreDelta > 0 ? 'text-emerald-600' : comparison.scoreDelta < 0 ? 'text-red-600' : 'text-[#1E1035]';
  return (
    <section className="rounded-2xl border border-[#DDD6FE] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="rounded-full bg-[#F5F3FF] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#6D28D9]">Re-audit comparison</span>
          <h2 className="mt-3 text-lg font-bold text-[#1E1035]">Changes since your previous audit</h2>
          <p className="mt-1 text-xs text-[#6D6582]">Compared with the previous successful audit of this website in this browser tab.</p>
          <p className="mt-1 text-[10px] text-[#9D95B3]">Previous: {new Date(comparison.previous.auditedAt).toLocaleString()} · Current: {new Date(comparison.current.auditedAt).toLocaleString()}</p>
        </div>
        <div className="rounded-xl bg-[#F5F3FF] px-4 py-2 text-right">
          <p className="text-[10px] text-[#6D6582]">Score change</p>
          <p className={"text-2xl font-bold tabular-nums " + scoreTone}>{signed(comparison.scoreDelta)} pts</p>
          <p className="text-[10px] text-[#6D6582]">{comparison.previous.score} → {comparison.current.score}/100</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Metric label="Issues fixed" value={comparison.fixed.length} tone="good" />
        <Metric label="New issues" value={comparison.newlyDetected.length} tone="bad" />
        <Metric label="Still present" value={comparison.remaining.length} />
        <Metric label="Severity improved" value={comparison.severityImproved.length} tone="good" />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[#EDE9FE] p-4">
          <h3 className="text-xs font-semibold text-[#1E1035]">Issue changes</h3>
          <p className="mt-2 text-xs text-[#6D6582]">{comparison.fixed.length} fixed · {comparison.newlyDetected.length} newly detected · {comparison.remaining.length} still present · {comparison.severityWorsened.length} severity worsened</p>
          {comparison.fixed.slice(0, 5).map((issue, index) => <p key={'fixed-' + index} className="mt-2 text-[11px] text-emerald-700">✓ Fixed: {issue.title}</p>)}
          {comparison.newlyDetected.slice(0, 5).map((issue, index) => <p key={'new-' + index} className="mt-2 text-[11px] text-red-700">+ New: {issue.title}</p>)}
          {comparison.severityImproved.slice(0, 3).map((issue, index) => <p key={'improved-' + index} className="mt-2 text-[11px] text-emerald-700">↓ Severity improved: {issue.title}</p>)}
          {!comparison.fixed.length && !comparison.newlyDetected.length && !comparison.severityImproved.length && <p className="mt-2 text-[11px] text-[#6D6582]">No issue types were added, removed or downgraded in severity.</p>}
        </div>
        <div className="rounded-xl border border-[#EDE9FE] p-4">
          <h3 className="text-xs font-semibold text-[#1E1035]">Audit coverage changes</h3>
          <div className="mt-2 space-y-1 text-[11px] text-[#6D6582]">
            <p>Pages crawled: {signed(comparison.metrics.pagesCrawled)}</p>
            <p>Links checked: {signed(comparison.metrics.linksChecked)}</p>
            <p>Broken links: {signed(comparison.metrics.brokenLinks)}</p>
            <p>Needs verification: {signed(comparison.metrics.verificationRequired)}</p>
            <p>Unreachable links: {signed(comparison.metrics.unreachableLinks)}</p>
            <p>Redirects: {signed(comparison.metrics.redirectedLinks)}</p>
          </div>
          <p className="mt-3 text-[10px] leading-4 text-[#9D95B3]">A negative broken-link delta means fewer broken links. Coverage deltas show how many more or fewer pages and links were checked.</p>
        </div>
      </div>
      <p className="mt-3 text-[10px] leading-4 text-[#9D95B3]">Findings are matched by issue code and affected URL. The latest compact baseline is stored in this browser tab's session storage only; it is not sent to PRBSolver servers and is cleared when the tab session ends.</p>
    </section>
  );
}

function Metric({ label, value, tone }: { label: string; value: number; tone?: 'good' | 'bad' }) {
  const color = tone === 'good' ? 'text-emerald-600' : tone === 'bad' ? 'text-red-600' : 'text-[#1E1035]';
  return <div className="rounded-xl bg-[#FAF9FE] p-3"><p className="text-[10px] text-[#6D6582]">{label}</p><p className={"mt-1 text-2xl font-bold " + color}>{value}</p></div>;
}
