-- One Google account = one NGO: organizations.id is the auth user id, so every row's org_id defaults to auth.uid().

create type campaign_status as enum ('draft', 'published', 'closed');
create type need_category as enum (
  'clothes', 'shoes', 'construction_materials', 'kitchen', 'furniture',
  'appliances', 'school_supplies', 'hygiene', 'food', 'toys', 'other'
);
create type age_group as enum ('child', 'adult');
create type need_status as enum ('open', 'taken', 'shipped');

create table organizations (
  id uuid primary key default auth.uid() references auth.users on delete cascade,
  name text not null,
  cif text not null unique check (cif ~ '^[0-9]{2,10}$'),
  registry_number text not null,
  county text not null,
  city text not null,
  address text not null,
  email text not null,
  phone text,
  created_at timestamptz not null default now()
);

create table campaigns (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null default auth.uid() references organizations on delete cascade,
  slug text not null unique,
  title text not null,
  description text,
  shipping_address text not null,
  status campaign_status not null default 'draft',
  created_at timestamptz not null default now(),
  unique (id, org_id)
);
create index campaigns_org_idx on campaigns (org_id);
create index campaigns_published_idx on campaigns (created_at desc) where status = 'published';

create table beneficiaries (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null default auth.uid(),
  campaign_id uuid not null,
  alias text not null,
  story text,
  created_at timestamptz not null default now(),
  foreign key (campaign_id, org_id) references campaigns (id, org_id) on delete cascade,
  unique (id, org_id)
);
create index beneficiaries_campaign_idx on beneficiaries (campaign_id);

create table needs (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null default auth.uid(),
  beneficiary_id uuid not null,
  category need_category not null,
  item text not null,
  age_group age_group,
  size text,
  quantity int not null default 1 check (quantity > 0),
  status need_status not null default 'open',
  token_hash text unique,
  taken_at timestamptz,
  shipped_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (beneficiary_id, org_id) references beneficiaries (id, org_id) on delete cascade,
  check (category not in ('clothes', 'shoes') or (age_group is not null and size is not null)),
  check ((status = 'open') = (token_hash is null))
);
create index needs_beneficiary_idx on needs (beneficiary_id);

-- Anon has no policies: public pages and donor actions go through the server with the secret key.
alter table organizations enable row level security;
alter table campaigns enable row level security;
alter table beneficiaries enable row level security;
alter table needs enable row level security;

create policy owner on organizations for all to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy owner on campaigns for all to authenticated
  using (org_id = (select auth.uid())) with check (org_id = (select auth.uid()));
create policy owner on beneficiaries for all to authenticated
  using (org_id = (select auth.uid())) with check (org_id = (select auth.uid()));
create policy owner on needs for all to authenticated
  using (org_id = (select auth.uid())) with check (org_id = (select auth.uid()));
