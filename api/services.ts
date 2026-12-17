import crypto from 'crypto';
import type { IncomingMessage, ServerResponse } from 'http';
import { getSupabaseServerClient } from './_lib/supabaseServer.js';
import { getAuthenticatedAdminFromRequest, parseJsonBody, sendJson } from './_lib/adminAuthServer.js';

const hash = (value: string) => crypto.createHash('sha256').update(value).digest('hex');
const clean = (v: unknown, max = 10000) => String(v ?? '').trim().slice(0, max);
const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const dbError = (res: ServerResponse, error: any) => sendJson(res, 500, { success: false, error: error?.message || 'Service request could not be completed.' });

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    const db = getSupabaseServerClient(true);
    if (!db) return sendJson(res, 503, { success: false, error: 'Service database is not configured.' });
    const url = new URL(req.url || '/', 'https://prbsolver.com');
    if (req.method === 'GET' && url.searchParams.get('action') === 'list') {
      const { data, error } = await db.from('services').select('id,slug,title,short_description,description,image_url,icon,tags,deliverables,is_featured,sort_order').eq('is_published', true).order('sort_order').order('title');
      if (error) throw error;
      const ids = (data || []).map((s: any) => s.id);
      const { data: projects, error: projectError } = ids.length ? await db.from('service_projects').select('id,service_id,title,project_type,description,image_url,gallery_urls,timeline,sort_order').in('service_id', ids).eq('is_published', true).order('sort_order') : { data: [], error: null };
      if (projectError) throw projectError;
      return sendJson(res, 200, { success: true, items: (data || []).map((s: any) => ({ ...s, projects: (projects || []).filter((p: any) => p.service_id === s.id) })) });
    }
    if (req.method === 'POST') {
      const body = await parseJsonBody<any>(req);
      if (body?.action === 'submit') {
        const name = clean(body.name, 120), email = clean(body.email, 254).toLowerCase(), brief = clean(body.brief, 10000);
        if (name.length < 2 || !validEmail(email) || brief.length < 10) return sendJson(res, 400, { success: false, error: 'Please provide your name, valid email and a project brief (at least 10 characters).' });
        const token = crypto.randomBytes(32).toString('base64url');
        const slug = clean(body.serviceSlug, 120);
        const { data: service } = slug ? await db.from('services').select('id,slug,title').eq('slug', slug).maybeSingle() : { data: null };
        const { data: inquiry, error } = await db.from('service_inquiries').insert({
          customer_name: name, customer_email: email, company_name: clean(body.company, 160) || null,
          service_id: service?.id || null, service_slug: service?.slug || slug || null,
          subject: clean(body.subject, 180) || (service?.title ? service.title + ' enquiry' : 'Project enquiry'),
          brief, budget_range: clean(body.budget, 120) || null, preferred_timeline: clean(body.timeline, 120) || null,
          access_token_hash: hash(token), status: 'new', unread_by_admin: true,
        }).select('id,subject,created_at').single();
        if (error) throw error;
        const { error: msgError } = await db.from('service_messages').insert({ inquiry_id: inquiry.id, sender_type: 'customer', sender_name: name, body: brief });
        if (msgError) throw msgError;
        return sendJson(res, 201, { success: true, inquiry: { id: inquiry.id, subject: inquiry.subject, created_at: inquiry.created_at }, accessToken: token });
      }
      if (body?.action === 'customer-message') {
        const token = clean(body.accessToken, 200);
        const message = clean(body.message, 10000);
        if (token.length < 30 || message.length < 1) return sendJson(res, 400, { success: false, error: 'Valid conversation token and message are required.' });
        const { data: inquiry, error } = await db.from('service_inquiries').select('id,customer_name,status').eq('access_token_hash', hash(token)).maybeSingle();
        if (error) throw error;
        if (!inquiry) return sendJson(res, 404, { success: false, error: 'Conversation not found. Check your private conversation link.' });
        const { error: insertError } = await db.from('service_messages').insert({ inquiry_id: inquiry.id, sender_type: 'customer', sender_name: inquiry.customer_name, body: message });
        if (insertError) throw insertError;
        await db.from('service_inquiries').update({ last_message_at: new Date().toISOString(), unread_by_admin: true, updated_at: new Date().toISOString() }).eq('id', inquiry.id);
        return sendJson(res, 201, { success: true });
      }
    }
    if (req.method === 'GET' && url.searchParams.get('action') === 'conversation') {
      const token = clean(url.searchParams.get('token'), 200);
      if (token.length < 30) return sendJson(res, 400, { success: false, error: 'Conversation token is required.' });
      const { data: inquiry, error } = await db.from('service_inquiries').select('id,customer_name,subject,status,created_at').eq('access_token_hash', hash(token)).maybeSingle();
      if (error) throw error;
      if (!inquiry) return sendJson(res, 404, { success: false, error: 'Conversation not found.' });
      const { data: messages, error: msgError } = await db.from('service_messages').select('id,sender_type,sender_name,body,created_at').eq('inquiry_id', inquiry.id).order('created_at');
      if (msgError) throw msgError;
      await db.from('service_messages').update({ read_at: new Date().toISOString() }).eq('inquiry_id', inquiry.id).eq('sender_type', 'admin').is('read_at', null);
      return sendJson(res, 200, { success: true, inquiry, messages });
    }
    return sendJson(res, 405, { success: false, error: 'Method or action not supported.' });
  } catch (error) { return dbError(res, error); }
}