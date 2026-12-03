-- The NGO confirms arrival; a need left at shipped for long points to a donor who never sent it.
alter type need_status add value 'received';
alter table needs add column received_at timestamptz;

create or replace function set_take_columns() returns trigger language plpgsql as $$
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
    when 'received' then
      new.received_at := now();
  end case;
  return new;
end $$;
