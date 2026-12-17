-- PRBSolver Services CMS, portfolio and customer inbox
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 120),
  title text not null check (length(trim(title)) between 1 and 140),
  short_description text not null default '',
  description text not null default '',
  image_url text,
  icon text not null default 'Layers',
  tags jsonb not null default '[]'::jsonb,
  deliverables jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists services_public_order_idx on public.services(is_published, sort_order, title);
create table if not exists public.service_projects (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 180),
  project_type text not null default 'Concept',
  description text not null default '',
  image_url text,
  gallery_urls jsonb not null default '[]'::jsonb,
  timeline jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists service_projects_service_order_idx on public.service_projects(service_id, is_published, sort_order);
create table if not exists public.service_inquiries (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_email text not null,
  company_name text,
  service_id uuid references public.services(id) on delete set null,
  service_slug text,
  subject text not null default 'Project enquiry',
  brief text not null,
  budget_range text,
  preferred_timeline text,
  status text not null default 'new' check (status in ('new','in_review','quoted','in_progress','completed','closed','spam')),
  internal_notes text not null default '',
  access_token_hash text not null unique,
  unread_by_admin boolean not null default true,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists service_inquiries_status_recent_idx on public.service_inquiries(status, last_message_at desc);
create index if not exists service_inquiries_email_idx on public.service_inquiries(customer_email);
create table if not exists public.service_messages (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.service_inquiries(id) on delete cascade,
  sender_type text not null check (sender_type in ('customer','admin')),
  sender_name text not null,
  body text not null check (length(trim(body)) between 1 and 10000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists service_messages_thread_idx on public.service_messages(inquiry_id, created_at);
alter table public.services enable row level security;
alter table public.service_projects enable row level security;
alter table public.service_inquiries enable row level security;
alter table public.service_messages enable row level security;
revoke all on public.services, public.service_projects, public.service_inquiries, public.service_messages from public, anon, authenticated;
grant all on public.services, public.service_projects, public.service_inquiries, public.service_messages to service_role;
drop policy if exists "service role services access" on public.services;
drop policy if exists "service role projects access" on public.service_projects;
drop policy if exists "service role inquiries access" on public.service_inquiries;
drop policy if exists "service role messages access" on public.service_messages;
create policy "service role services access" on public.services for all to service_role using (true) with check (true);
create policy "service role projects access" on public.service_projects for all to service_role using (true) with check (true);
create policy "service role inquiries access" on public.service_inquiries for all to service_role using (true) with check (true);
create policy "service role messages access" on public.service_messages for all to service_role using (true) with check (true);
insert into public.services (slug,title,short_description,description,image_url,icon,tags,deliverables,is_published,is_featured,sort_order)
values
('website-development','Website Development','Distinctive, responsive websites that turn first impressions into real enquiries.','From focused landing pages to complete business websites, we plan and build digital experiences that are clear, fast and ready to grow.','/images/services/website-development.svg','MonitorSmartphone','["Business websites","Landing pages","E-commerce experiences"]','["Business and company websites","Landing pages and conversion-focused pages","Responsive layouts for mobile, tablet and desktop","Content structure and on-page SEO foundations"]',true,true,1),
('saas-development','SaaS & Web Apps','Turn a product idea into a polished, practical web application.','We help shape and build web-based products, customer portals and internal platforms with thoughtful workflows, clear interfaces and maintainable foundations.','/images/services/saas-development.svg','Code2','["SaaS MVPs","Dashboards","Custom workflows"]','["SaaS MVPs and custom web applications","Dashboards, admin panels and user workflows","Database and API integrations","Deployment and launch support"]',true,true,2),
('ugc-ad-creatives','UGC Ad Creatives','Social-first creative concepts that make your product easier to notice.','Create clear, platform-ready ad creative concepts that show the product, communicate the benefit and give your campaigns fresh angles to test.','/images/services/ugc-ad-creatives.svg','Video','["Creative concepts","Short-form video","Ad variations"]','["UGC-style short video concepts","Hooks, scripts and creative direction","Vertical edits for Reels and TikTok","Ad variations for creative testing"]',true,true,3),
('meta-ads-management','Meta Ads Management','Structured Facebook and Instagram campaigns built around measurable goals.','Plan, launch and improve Meta campaigns with a focus on clear objectives, relevant audiences, useful creative tests and ongoing performance review.','/images/services/meta-ads-management.svg','Megaphone','["Campaign setup","Audience strategy","Optimization"]','["Campaign and account setup review","Audience and campaign structure","Creative testing plan","Performance monitoring and optimization"]',true,true,4),
('seo-website-optimization','SEO & Website Optimization','Stronger technical foundations, better discoverability and smoother experiences.','Find and prioritize technical website issues, strengthen on-page foundations and improve the experience visitors get when they land on your site.','/images/services/seo-optimization.svg','Search','["Technical SEO","Site audits","Performance"]','["Technical SEO and indexability review","Metadata, headings and internal-link review","Performance and mobile usability recommendations","Actionable issue prioritization"]',true,true,5)
on conflict (slug) do nothing;