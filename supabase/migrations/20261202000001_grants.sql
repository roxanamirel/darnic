-- New hosted projects don't auto-grant public tables to API roles; anon stays without access.
grant select, insert, update, delete on organizations, campaigns, beneficiaries, needs to authenticated, service_role;
