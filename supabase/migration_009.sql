-- 在 migration_008.sql 之後執行。Google 登入暱稱、評論照片與回覆、活動滿額贈品。

-- 1) 註冊(含 Google 登入)時自動建立 profile;Google 帳號使用 Google 名稱當暱稱
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles(id, username) values (
    new.id,
    left(coalesce(nullif(new.raw_user_meta_data->>'username', ''), nullif(new.raw_user_meta_data->>'full_name', ''),
                  nullif(new.raw_user_meta_data->>'name', ''), split_part(new.email, '@', 1)), 30));
  return new;
end $$;

-- 2) 評論照片(最多 3 張)與評論回覆
alter table product_reviews add column if not exists images text[] not null default '{}';
alter table product_reviews add constraint product_reviews_images_max check (cardinality(images) <= 3);
create table review_replies (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references product_reviews(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 500),
  created_at timestamptz default now());
create index on review_replies(review_id);
alter table review_replies enable row level security;
create policy rr_read on review_replies for select using (true);
create policy rr_ins on review_replies for insert with check (user_id = auth.uid());
create policy rr_del on review_replies for delete using (user_id = auth.uid() or is_admin());

-- 3) 活動滿額贈品:管理員在節慶活動設定「贈品名稱、門檻、數量」,符合條件的訂單自動獲得
alter table campaigns
  add column if not exists gift_name text,
  add column if not exists gift_min int not null default 0,
  add column if not exists gift_stock int check (gift_stock is null or gift_stock >= 0); -- null = 不限量

create or replace function grant_campaign_gift() returns trigger language plpgsql security definer set search_path = public as $$
declare c campaigns%rowtype;
begin
  if new.campaign_id is null then return null; end if;
  select * into c from campaigns where id = new.campaign_id for update;   -- 鎖定活動列,贈品不會超發
  if not found or coalesce(c.gift_name, '') = '' or new.subtotal < c.gift_min then return null; end if;
  if c.gift_stock is not null and c.gift_stock <= 0 then return null; end if;
  if c.gift_stock is not null then update campaigns set gift_stock = gift_stock - 1 where id = c.id; end if;
  insert into order_gifts(order_id, gift_id, name) values (new.id, null, c.gift_name);
  return null;
end $$;
create trigger trg_campaign_gift after insert on orders for each row execute function grant_campaign_gift();
