-- Ejecutar en Supabase > SQL Editor si aparece:
-- new row violates row-level security policy

drop policy if exists "Public read service pages" on public.service_pages;
drop policy if exists "Authenticated write service pages" on public.service_pages;
create policy "Public read service pages" on public.service_pages for select to anon, authenticated using (true);
create policy "Authenticated write service pages" on public.service_pages for all to authenticated using (true) with check (true);

drop policy if exists "Public read announcements" on public.announcements;
drop policy if exists "Authenticated write announcements" on public.announcements;
create policy "Public read announcements" on public.announcements for select to anon, authenticated using (true);
create policy "Authenticated write announcements" on public.announcements for all to authenticated using (true) with check (true);

drop policy if exists "Public read activities" on public.activities;
drop policy if exists "Authenticated write activities" on public.activities;
create policy "Public read activities" on public.activities for select to anon, authenticated using (true);
create policy "Authenticated write activities" on public.activities for all to authenticated using (true) with check (true);

drop policy if exists "Public read product categories" on public.product_categories;
drop policy if exists "Authenticated write product categories" on public.product_categories;
create policy "Public read product categories" on public.product_categories for select to anon, authenticated using (true);
create policy "Authenticated write product categories" on public.product_categories for all to authenticated using (true) with check (true);

drop policy if exists "Public read product subcategories" on public.product_subcategories;
drop policy if exists "Authenticated write product subcategories" on public.product_subcategories;
create policy "Public read product subcategories" on public.product_subcategories for select to anon, authenticated using (true);
create policy "Authenticated write product subcategories" on public.product_subcategories for all to authenticated using (true) with check (true);

drop policy if exists "Public read products" on public.products;
drop policy if exists "Authenticated write products" on public.products;
create policy "Public read products" on public.products for select to anon, authenticated using (true);
create policy "Authenticated write products" on public.products for all to authenticated using (true) with check (true);

drop policy if exists "Public read history sections" on public.history_sections;
drop policy if exists "Authenticated write history sections" on public.history_sections;
create policy "Public read history sections" on public.history_sections for select to anon, authenticated using (true);
create policy "Authenticated write history sections" on public.history_sections for all to authenticated using (true) with check (true);

drop policy if exists "Public read maintenance tasks" on public.maintenance_tasks;
drop policy if exists "Authenticated write maintenance tasks" on public.maintenance_tasks;
create policy "Public read maintenance tasks" on public.maintenance_tasks for select to anon, authenticated using (true);
create policy "Authenticated write maintenance tasks" on public.maintenance_tasks for all to authenticated using (true) with check (true);

drop policy if exists "Public read site sections" on public.site_sections;
drop policy if exists "Authenticated write site sections" on public.site_sections;
create policy "Public read site sections" on public.site_sections for select to anon, authenticated using (true);
create policy "Authenticated write site sections" on public.site_sections for all to authenticated using (true) with check (true);

drop policy if exists "Public read site images" on storage.objects;
drop policy if exists "Authenticated upload site images" on storage.objects;
drop policy if exists "Authenticated update site images" on storage.objects;
drop policy if exists "Authenticated delete site images" on storage.objects;

create policy "Public read site images" on storage.objects
for select using (bucket_id = 'site-images');

create policy "Authenticated upload site images" on storage.objects
for insert to authenticated with check (bucket_id = 'site-images');

create policy "Authenticated update site images" on storage.objects
for update to authenticated using (bucket_id = 'site-images') with check (bucket_id = 'site-images');

create policy "Authenticated delete site images" on storage.objects
for delete to authenticated using (bucket_id = 'site-images');
