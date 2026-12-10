import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from '../context/RouterContext';
import { SEOHelmet } from '../components/SEOHelmet';
import { AdminSidebar } from '../components/admin/AdminSidebar';
import { AdminTopNav } from '../components/admin/AdminTopNav';
import { getActiveAdminSession, AdminSession, getAdminLoginRoute, logoutAdmin } from '../services/adminAuth';
import { AlertTriangle, Check, Clock3, Loader2, LockKeyhole, Power, RefreshCw, ShieldCheck, UserRoundPlus, X } from 'lucide-react';
import type { PlatformFeatureSettings } from '../../tools/platform/featureSettings';

type PlanTab = 'free' | 'paid';
const API = '/api/secure?route=admin-features';

export function AdminFeaturesView() {
  const { navigate } = useRouter();
  const [session, setSession] = useState<AdminSession | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tab, setTab] = useState<PlanTab>('free');
  const [settings, setSettings] = useState<PlatformFeatureSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [email, setEmail] = useState('');
  const [featureKey, setFeatureKey] = useState('seo-auditor.basic-audit');
  const [override, setOverride] = useState<'allow' | 'deny'>('allow');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const active = await getActiveAdminSession(true);
      if (!active) { navigate(getAdminLoginRoute()); return; }
      setSession(active);
      const response = await fetch(API, { credentials: 'same-origin', cache: 'no-store' });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.success) throw new Error(data?.error || 'Unable to load feature settings.');
      setSettings(data.settings);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load feature settings.');
    } finally { setLoading(false); }
  }, [navigate]);

  useEffect(() => { void load(); }, [load]);

  const save = async (action: string, payload: Record<string, unknown> = {}) => {
    setSaving(action); setError(''); setNotice('');
    try {
      const response = await fetch(API, {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...payload }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.success) throw new Error(data?.error || 'Unable to save feature settings.');
      setSettings(data.settings);
      setNotice('Feature settings saved.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to save feature settings.');
    } finally { setSaving(''); }
  };

  const visibleFeatures = useMemo(() => (settings?.features || []).filter((item) => item.plan === tab), [settings, tab]);
  const handleLogout = async () => { await logoutAdmin(); navigate(getAdminLoginRoute()); };

  if (loading && !settings) return <div className="min-h-screen grid place-items-center text-sm text-[#6D6582]">Loading feature controls…</div>;
  if (!session) return null;

  return (
    <div className="flex min-h-screen bg-[#FAF9FE] text-[#1E1035] font-sans">
      <SEOHelmet title="Feature Access Control | PRBSolver Admin" description="Manage free and paid modular product features." noindex />
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} adminEmail={session.user.email} />
      <div className="flex-1 min-w-0 flex flex-col">
        <AdminTopNav onToggleSidebar={() => setSidebarOpen(true)} pageTitle="Feature Access Control" onLogout={handleLogout} />
        <main className="w-full max-w-[1500px] mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
          <header className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#7C3AED]">Platform controls</p>
              <h1 className="mt-1 text-2xl font-bold">Free & Paid Features</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6D6582]">Manage feature availability centrally. Paid capabilities stay disabled until you explicitly enable them and activate a supported plan.</p>
            </div>
            <button onClick={() => void load()} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#EDE9FE] bg-white px-4 py-2.5 text-sm font-semibold hover:bg-[#F5F3FF]"><RefreshCw className="h-4 w-4"/> Refresh</button>
          </header>

          {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
          {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</div>}

          <section className="rounded-2xl border border-[#EDE9FE] bg-white p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#F5F3FF] text-[#7C3AED]"><Power className="h-5 w-5"/></span>
                <div><h2 className="font-semibold">Global feature kill switch</h2><p className="mt-1 text-sm text-[#6D6582]">Turn off all modular product features immediately without deleting their settings.</p></div>
              </div>
              <button disabled={!settings || Boolean(saving)} onClick={() => void save('global', { enabled: !settings?.globalEnabled })} className={`rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50 ${settings?.globalEnabled ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                {saving === 'global' ? <Loader2 className="inline h-4 w-4 animate-spin"/> : settings?.globalEnabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
            {!settings?.globalEnabled && <p className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">All modular product features are currently blocked by the global switch.</p>}
          </section>

          <section className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setTab('free')} className={`rounded-xl px-4 py-2.5 text-sm font-semibold border ${tab === 'free' ? 'bg-[#7C3AED] text-white border-[#7C3AED]' : 'bg-white text-[#6D6582] border-[#EDE9FE]'}`}>Free Features</button>
              <button onClick={() => setTab('paid')} className={`rounded-xl px-4 py-2.5 text-sm font-semibold border ${tab === 'paid' ? 'bg-[#7C3AED] text-white border-[#7C3AED]' : 'bg-white text-[#6D6582] border-[#EDE9FE]'}`}>Paid Features</button>
            </div>
            <div className="grid gap-3 lg:grid-cols-2">
              {visibleFeatures.map((feature) => (
                <article key={feature.key} className="rounded-2xl border border-[#EDE9FE] bg-white p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{feature.label}</h3>{feature.plan === 'paid' && <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-700">Paid · locked by default</span>}</div>
                      <p className="mt-1 text-sm leading-6 text-[#6D6582]">{feature.description}</p>
                      <p className="mt-2 text-[11px] text-[#9D95B3]">{feature.key}</p>
                    </div>
                    <button disabled={Boolean(saving) || (feature.plan === 'paid' && !settings?.globalEnabled)} onClick={() => void save('feature', { featureKey: feature.key, enabled: !feature.enabled })} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold border disabled:opacity-40 ${feature.enabled ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-[#FAF9FE] text-[#6D6582] border-[#EDE9FE]'}`}>
                      {saving === feature.key ? <Loader2 className="h-4 w-4 animate-spin"/> : feature.enabled ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {tab === 'paid' && <p className="text-xs text-[#6D6582]">Paid features are only switches. Billing, subscriptions and verified plan assignment are not active yet, so enabling a switch alone will not grant paid access to visitors.</p>}
          </section>

          <section className="rounded-2xl border border-[#EDE9FE] bg-white p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#F5F3FF] text-[#7C3AED]"><UserRoundPlus className="h-5 w-5"/></span><div><h2 className="font-semibold">User-specific feature overrides</h2><p className="mt-1 text-sm text-[#6D6582]">Store an allow/deny override against an account email. It is enforced only when that email is verified by a connected Supabase Auth session; this website currently has no customer sign-in.</p></div></div>
            <div className="grid gap-3 md:grid-cols-4">
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="user@example.com" className="rounded-xl border border-[#EDE9FE] bg-white px-3 py-2.5 text-sm md:col-span-1"/>
              <select value={featureKey} onChange={(e) => setFeatureKey(e.target.value)} className="rounded-xl border border-[#EDE9FE] bg-white px-3 py-2.5 text-sm md:col-span-2">{(settings?.features || []).map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}</select>
              <select value={override} onChange={(e) => setOverride(e.target.value as 'allow' | 'deny')} className="rounded-xl border border-[#EDE9FE] bg-white px-3 py-2.5 text-sm"><option value="allow">Allow</option><option value="deny">Deny</option></select>
            </div>
            <button disabled={!email.includes('@') || Boolean(saving)} onClick={() => { void save('override', { email: email.trim().toLowerCase(), featureKey, override }); setEmail(''); }} className="rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-40">Save user override</button>
            <div className="divide-y divide-[#EDE9FE]">
              {Object.entries(settings?.userOverrides || {}).flatMap(([user, entries]) => Object.entries(entries).map(([key, value]) => ({user,key,value}))).map((item) => (
                <div key={item.user + item.key} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <div><span className="font-medium">{item.user}</span><span className="mx-2 text-[#9D95B3]">·</span><span className="text-[#6D6582]">{settings?.features.find((f) => f.key === item.key)?.label || item.key}</span><span className="ml-2 text-xs text-[#6D6582]">({item.value})</span></div>
                  <button onClick={() => void save('remove-override', { email: item.user, featureKey: item.key })} className="rounded-lg border border-[#EDE9FE] p-2 text-[#6D6582] hover:text-red-600" aria-label="Remove override"><X className="h-4 w-4"/></button>
                </div>
              ))}
              {!Object.keys(settings?.userOverrides || {}).length && <p className="py-3 text-sm text-[#9D95B3]">No user overrides have been configured.</p>}
            </div>
          </section>

          <section className="rounded-2xl border border-[#EDE9FE] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-[#7C3AED]"/><h2 className="font-semibold">Recent admin changes</h2></div>
            <div className="mt-3 divide-y divide-[#EDE9FE]">
              {(settings?.auditLog || []).slice(0, 20).map((item) => <div key={item.id} className="py-2.5 text-xs"><span className="font-semibold">{item.action}</span><span className="mx-2 text-[#9D95B3]">·</span>{item.target || 'Platform settings'}<span className="block mt-1 text-[#9D95B3]">{item.actor} · {new Date(item.createdAt).toLocaleString()}</span></div>)}
              {!settings?.auditLog.length && <p className="py-3 text-sm text-[#9D95B3]">No changes recorded yet.</p>}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
