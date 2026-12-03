-- Salted hash of the taker's IP, kept only while the need is taken; caps open takes per IP.
alter table needs add column taker_hash text;
create index needs_taker_idx on needs (taker_hash) where status = 'taken';

alter table organizations add constraint organizations_lengths check (
  char_length(name) <= 200 and char_length(registry_number) <= 50 and char_length(county) <= 50
  and char_length(city) <= 100 and char_length(address) <= 300 and char_length(email) <= 254
  and char_length(phone) <= 30
);
alter table campaigns add constraint campaigns_lengths check (
  char_length(slug) <= 100 and char_length(title) <= 150 and char_length(description) <= 5000
  and char_length(shipping_address) <= 300
);
alter table beneficiaries add constraint beneficiaries_lengths check (
  char_length(alias) <= 100 and char_length(story) <= 3000
);
alter table needs add constraint needs_lengths check (
  char_length(item) <= 150 and char_length(size) <= 30 and quantity <= 1000
);

select cron.schedule('release-stale-needs', '0 * * * *', $$
  update public.needs set status = 'open', token_hash = null, taker_hash = null, taken_at = null
  where status = 'taken' and taken_at < now() - interval '7 days'
$$);
