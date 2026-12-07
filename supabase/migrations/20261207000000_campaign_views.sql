-- One row per visitor per day; visitor is a keyed hash of day + IP + user agent, so it can't be linked across days.
create table campaign_views (
  campaign_id uuid not null references campaigns on delete cascade,
  day date not null default current_date,
  visitor text not null,
  source text not null check (source in ('whatsapp', 'facebook', 'messenger', 'google', 'other')),
  primary key (campaign_id, day, visitor)
);

alter table campaign_views enable row level security;

create policy owner on campaign_views for select to authenticated
  using (exists (select 1 from campaigns c where c.id = campaign_id and c.org_id = (select auth.uid())));

grant select on campaign_views to authenticated;
grant select, insert on campaign_views to service_role;
