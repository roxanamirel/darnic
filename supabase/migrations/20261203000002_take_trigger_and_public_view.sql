-- Callers only set status; the columns that belong to each state follow here.
create function set_take_columns() returns trigger language plpgsql as $$
begin
  if new.status = old.status then
    return new;
  end if;
  case new.status
    when 'open' then
      new.token_hash := null;
      new.taker_hash := null;
      new.taken_at := null;
    when 'taken' then
      new.taken_at := now();
    when 'shipped' then
      new.taker_hash := null;
      new.shipped_at := now();
  end case;
  return new;
end $$;

create trigger needs_take_columns before update of status on needs
  for each row execute function set_take_columns();

select cron.schedule('release-stale-needs', '0 * * * *', $$
  update public.needs set status = 'open'
  where status = 'taken' and taken_at < now() - interval '7 days'
$$);

-- The one place that decides what donors can see.
create view public_campaigns with (security_invoker = true) as
select c.id, c.org_id, c.slug, c.title, c.description, c.shipping_address, c.created_at,
  o.name as org_name, o.city as org_city, o.county as org_county,
  counts.needs_total, counts.needs_covered
from campaigns c
join organizations o on o.id = c.org_id
cross join lateral (
  select count(*)::int as needs_total, (count(*) filter (where n.status <> 'open'))::int as needs_covered
  from beneficiaries b join needs n on n.beneficiary_id = b.id
  where b.campaign_id = c.id
) counts
where c.status = 'published' and o.verified;

create view public_counties with (security_invoker = true) as
select distinct org_county as county from public_campaigns;

revoke all on public_campaigns, public_counties from anon, authenticated;
grant select on public_campaigns, public_counties to service_role;

alter table organizations add constraint organizations_county check (county in (
  'Alba', 'Arad', 'Argeș', 'Bacău', 'Bihor', 'Bistrița-Năsăud', 'Botoșani', 'Brăila', 'Brașov', 'București',
  'Buzău', 'Călărași', 'Caraș-Severin', 'Cluj', 'Constanța', 'Covasna', 'Dâmbovița', 'Dolj', 'Galați', 'Giurgiu',
  'Gorj', 'Harghita', 'Hunedoara', 'Ialomița', 'Iași', 'Ilfov', 'Maramureș', 'Mehedinți', 'Mureș', 'Neamț',
  'Olt', 'Prahova', 'Sălaj', 'Satu Mare', 'Sibiu', 'Suceava', 'Teleorman', 'Timiș', 'Tulcea', 'Vâlcea',
  'Vaslui', 'Vrancea'
));
