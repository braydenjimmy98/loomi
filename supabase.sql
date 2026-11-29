-- Run this in Supabase: SQL Editor > New query > paste > Run
create table products(
  id uuid primary key default gen_random_uuid(),
  name text not null, price numeric not null, category text, description text,
  sizes text[] default '{}', colours text[] default '{}', images text[] default '{}',
  is_new boolean default false, sold_out boolean default false, hidden boolean default false,
  sort int default 0, created_at timestamptz default now());
create table settings(key text primary key, value text);
alter table products enable row level security;
alter table settings enable row level security;
create policy "public read products" on products for select using (true);
create policy "public read settings" on settings for select using (true);
create policy "owner insert products" on products for insert to authenticated with check (true);
create policy "owner update products" on products for update to authenticated using (true);
create policy "owner delete products" on products for delete to authenticated using (true);
create policy "owner insert settings" on settings for insert to authenticated with check (true);
create policy "owner update settings" on settings for update to authenticated using (true);
insert into storage.buckets (id,name,public) values ('product-images','product-images',true) on conflict do nothing;
create policy "public read images" on storage.objects for select using (bucket_id='product-images');
create policy "owner upload images" on storage.objects for insert to authenticated with check (bucket_id='product-images');
create policy "owner update images" on storage.objects for update to authenticated using (bucket_id='product-images');
create policy "owner delete images" on storage.objects for delete to authenticated using (bucket_id='product-images');
insert into settings values ('announcement','New pieces just landed'),('hero_title','Loomi'),('hero_sub','Pieces made with care. Order in one message.');
