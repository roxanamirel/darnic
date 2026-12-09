-- 'new' means the NGO accepts only new items; 'used' means used items in good condition are fine too.
create type need_condition as enum ('new', 'used');
alter table needs add column condition need_condition not null default 'new';
