-- Indexes for child tables that are filtered through their parent row.
create index if not exists cooking_logs_dish_idx on public.cooking_logs (dish_id, created_at desc);
