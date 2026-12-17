import type { IncomingMessage, ServerResponse } from 'http';
import { getAuthenticatedAdminFromRequest, parseJsonBody, sendJson } from '../_lib/adminAuthServer.js';
import { getSupabaseServerClient } from '../_lib/supabaseServer.js';
import { triggerPublicContentRebuild } from '../_lib/deployHook.js';

const allowedStatuses = ['new','in_review','quoted','in_progress','completed','closed','spam'];
const clean = (v: unknown, max = 10000) => String(v ?? '').trim().slice(0, max);
const asArray = (v: unknown) => Array.isArray(v) ? v : [];
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    const admin = getAuthenticatedAdminFromRequest(req);
    if (!admin) return sendJson(res, 401, { success: false, error: 'Authentication required.' });
    const db = getSupabaseServerClient(true);
    if (!db) return sendJson(res, 503, { success: false, error: 'Secure service database is not configured.' });
    if (req.method === 'GET') {
      const [services, projects, inquiries] = await Promise.all([
        db.from('services').select('*').order('sort_order').order('title'),
        db.from('service_projects').select('*').order('sort_order').order('created_at', { ascending: false }),
        db.from('service_inquiries').select('id,customer_name,customer_email,company_name,service_id,service_slug,subject,brief,budget_range,preferred_timeline,status,internal_notes,unread_by_admin,last_message_at,created_at').order('last_message_at', { ascending: false }).limit(500),
      ]);
      if (services.error) throw services.error; if (projects.error) throw projects.error; if (inquiries.error) throw inquiries.error;
      return sendJson(res, 200, { success: true, services: services.data, projects: projects.data, inquiries: inquiries.data });
    }
    if (req.method !== 'POST') return sendJson(res, 405, { success: false, error: 'Method not allowed.' });
    const body = await parseJsonBody<any>(req);
    const action = clean(body?.action, 40);
    if (action === 'save-service') {
      const slug = clean(body.slug, 120).toLowerCase();
      const title = clean(body.title, 140);
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !title) return sendJson(res, 400, { success: false, error: 'Valid URL slug and service title are required.' });
      const record = { slug, title, short_description: clean(body.short_description, 300), description: clean(body.description, 5000), image_url: clean(body.image_url, 1000) || null, icon: clean(body.icon, 60) || 'Layers', tags: asArray(body.tags), deliverables: asArray(body.deliverables), is_published: body.is_published !== false, is_featured: Boolean(body.is_featured), sort_order: Math.max(0, Number(body.sort_order || 0)), seo_title: clean(body.seo_title, 180) || null, seo_description: clean(body.seo_description, 320) || null, updated_at: new Date().toISOString() };
      const query = body.id ? db.from('services').update(record).eq('id', clean(body.id, 80)) : db.from('services').insert(record);
      const { error } = await query; if (error) throw error;
      await triggerPublicContentRebuild(req, 'service-content-updated');
      return sendJson(res, 200, { success: true });
    }
    if (action === 'delete-service') {
      const { error } = await db.from('services').delete().eq('id', clean(body.id, 80)); if (error) throw error;
      await triggerPublicContentRebuild(req, 'service-deleted');
      return sendJson(res, 200, { success: true });
    }
    if (action === 'save-project') {
      const record = { service_id: clean(body.service_id, 80), title: clean(body.title, 180), project_type: clean(body.project_type, 80) || 'Project', description: clean(body.description, 5000), image_url: clean(body.image_url, 1000) || null, gallery_urls: asArray(body.gallery_urls), timeline: asArray(body.timeline), is_published: body.is_published !== false, sort_order: Math.max(0, Number(body.sort_order || 0)), updated_at: new Date().toISOString() };
      if (!record.service_id || !record.title) return sendJson(res, 400, { success: false, error: 'Service and project title are required.' });
      const query = body.id ? db.from('service_projects').update(record).eq('id', clean(body.id, 80)) : db.from('service_projects').insert(record);
      const { error } = await query; if (error) throw error;
      await triggerPublicContentRebuild(req, 'service-project-updated');
      return sendJson(res, 200, { success: true });
    }
    if (action === 'delete-project') {
      const { error } = await db.from('service_projects').delete().eq('id', clean(body.id, 80)); if (error) throw error;
      await triggerPublicContentRebuild(req, 'service-project-deleted');
      return sendJson(res, 200, { success: true });
    }
    if (action === 'update-inquiry') {
      const id = clean(body.id, 80), status = clean(body.status, 30);
      if (!allowedStatuses.includes(status)) return sendJson(res, 400, { success: false, error: 'Invalid inquiry status.' });
      const { error } = await db.from('service_inquiries').update({ status, internal_notes: clean(body.internal_notes, 10000), unread_by_admin: false, updated_at: new Date().toISOString() }).eq('id', id);
      if (error) throw error; return sendJson(res, 200, { success: true });
    }
    if (action === 'get-messages') {
      const id = clean(body.inquiry_id, 80);
      const { data: inquiry, error: inquiryError } = await db.from('service_inquiries').select('id').eq('id', id).maybeSingle();
      if (inquiryError) throw inquiryError; if (!inquiry) return sendJson(res, 404, { success: false, error: 'Inquiry not found.' });
      const { data, error } = await db.from('service_messages').select('*').eq('inquiry_id', id).order('created_at');
      if (error) throw error;
      await db.from('service_messages').update({ read_at: new Date().toISOString() }).eq('inquiry_id', id).eq('sender_type', 'customer').is('read_at', null);
      await db.from('service_inquiries').update({ unread_by_admin: false }).eq('id', id);
      return sendJson(res, 200, { success: true, messages: data });
    }
    if (action === 'reply') {
      const id = clean(body.inquiry_id, 80), message = clean(body.message, 10000);
      if (!id || !message) return sendJson(res, 400, { success: false, error: 'Inquiry and message are required.' });
      const { error } = await db.from('service_messages').insert({ inquiry_id: id, sender_type: 'admin', sender_name: admin.email, body: message });
      if (error) throw error;
      await db.from('service_inquiries').update({ last_message_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq('id', id);
      return sendJson(res, 201, { success: true });
    }
    return sendJson(res, 400, { success: false, error: 'Unknown admin action.' });
  } catch (error: any) { return sendJson(res, 500, { success: false, error: error?.message || 'Service administration failed.' }); }
}