-- 在 migration_007.sql 之後執行。預計到貨日期改由商家設定,系統不再自動產生或更動。

alter table orders alter column eta_date drop not null;
alter table order_items add column if not exists eta_date date;   -- 每個商家各自設定自己那幾件商品的預計到貨日

-- 建立訂單時一律清空日期:不管下單函式怎麼寫,系統都不會自動填入
create or replace function clear_order_eta() returns trigger language plpgsql as $$
begin new.eta_date := null; return new; end $$;
create trigger trg_no_auto_eta before insert on orders for each row execute function clear_order_eta();

-- 清掉先前系統自動產生的隨機日期,改由商家重新確認
update orders set eta_date = null where eta_date is not null;
-- order_items.eta_date 沒有任何前端寫入權限(RLS 無 update policy),只有商家透過後端 API 才能修改。
