-- Campaigns of an NGO stay hidden until an admin sets verified = true (Supabase Table Editor).
alter table organizations add column verified boolean not null default false;

revoke insert, update on organizations from authenticated;
grant insert (id, name, cif, registry_number, county, city, address, email, phone),
  update (id, name, cif, registry_number, county, city, address, email, phone) on organizations to authenticated;

-- Changing the CIF or name clears verification, so a verified NGO can't turn into another one.
create function unverify_on_identity_change() returns trigger language plpgsql as $$
begin
  if (new.cif, new.name) is distinct from (old.cif, old.name) then
    new.verified := false;
  end if;
  return new;
end $$;

create trigger organizations_unverify before update on organizations
  for each row execute function unverify_on_identity_change();

-- A taken need that was never shipped goes back to open after 7 days.
create extension if not exists pg_cron;

select cron.schedule('release-stale-needs', '0 * * * *', $$
  update public.needs set status = 'open', token_hash = null, taken_at = null
  where status = 'taken' and taken_at < now() - interval '7 days'
$$);
