alter table campaigns add column theme text not null default 'plain'
  check (theme in ('plain', 'christmas', 'winter', 'easter', 'school'));

update campaigns set theme = 'christmas' where title ~* 'crăciun|craciun|christmas';

create or replace view public_campaigns with (security_invoker = true) as
select c.id, c.org_id, c.slug, c.title, c.description, c.shipping_address, c.created_at,
  o.name as org_name, o.city as org_city, o.county as org_county,
  counts.needs_total, counts.needs_covered, c.theme
from campaigns c
join organizations o on o.id = c.org_id
cross join lateral (
  select count(*)::int as needs_total, (count(*) filter (where n.status <> 'open'))::int as needs_covered
  from beneficiaries b join needs n on n.beneficiary_id = b.id
  where b.campaign_id = c.id
) counts
where c.status = 'published' and o.verified;
