create policy no_direct_usage_access on private.finance_usage
for all to public using (false) with check (false);
