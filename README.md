# Hi-Qi 購物商城

Node.js + Express + Supabase。前端為 `public/index.html`,由 Express 一併提供,所以 Render 只需要一個 Web Service。

## 1. Supabase
1. 建立專案 → SQL Editor → 依序貼上並執行 `supabase/schema.sql`、`supabase/migration_002.sql`、`supabase/migration_003.sql`、`supabase/migration_004.sql`、`supabase/migration_005.sql`、`supabase/migration_006.sql`、`supabase/migration_007.sql`、`supabase/migration_008.sql`、`supabase/migration_009.sql`。
2. Settings > API 複製 URL、anon key、service_role key。
3. 註冊一個帳號後,執行:`update profiles set role='admin' where id='<你的 user id>';`
4. 商品可先在 Table Editor 的 `merchant_products` 新增(merchant_id 留空即自營)。

## 2. 本機
```
cp .env.example .env   # 填入三個 Supabase 值
npm install
npm run dev            # http://localhost:3000
```

## 3. 部署到 Render
1. 把專案推到 GitHub。
2. Render → New → Blueprint → 選該 repo(會讀 `render.yaml`)。
3. 填入 `SUPABASE_URL`、`SUPABASE_ANON_KEY`、`SUPABASE_SERVICE_ROLE_KEY`。
4. 部署完成後 Supabase → Authentication → URL Configuration,把 Site URL 設成你的 Render 網址。

注意:`SUPABASE_SERVICE_ROLE_KEY` 只存在 Render 環境變數,不會送到瀏覽器。
Render 免費方案閒置後會休眠,第一次開啟會慢幾十秒。

## 註冊與驗證信
註冊由後端直接建立帳號(不寄驗證信),避開 Supabase 內建寄信的每小時額度限制。若之後要驗證信箱,請在 Supabase → Authentication → SMTP Settings 設定自己的 SMTP(例如 Resend),再改回由 Supabase 寄信。

## 預計到貨日期
預計到貨日期**只有商家能設定**,系統不會自動產生或更動。買家下單後顯示「商家確認中」,商家在「商家中心 → 訂單」選日期後,買家的訂單頁就會顯示。一張訂單含多個商家的商品時,每個商家各自設定自己那幾件商品的日期。`migration_008.sql` 也會清掉先前系統自動產生的隨機日期。

## 專案結構
```
server.js              Express API(安全標頭、壓縮、限流、Supabase 連線)
supabase/              schema.sql 與 migration_002 ~ 009(依序執行)
public/
  index.html           頁面外殼
  assets/              favicon、預設橫幅、商品預設圖、空狀態插圖
  css/                 base / header / components / home / product / cart / coupons / account / footer / responsive
  js/                  core / router / account / shop / cart / product / campaign / coupons / merchant / admin / main
```
前端以網址 `#` 導覽(上一頁、重新整理、分享連結都正常)。

## 安全
- Service Role Key 只在後端;所有訂單金額、庫存、優惠券、贈品、活動限量都在資料庫交易內計算與鎖定。
- 後端使用 helmet(內容安全政策)、compression、API 限流。
- 內容安全政策目前允許行內事件處理(`onclick`),之後若改成事件委派,可再收緊。

## Google 登入
1. Google Cloud Console → 建立 OAuth 用戶端(網頁應用程式),「已授權的重新導向 URI」填 `https://<你的專案>.supabase.co/auth/v1/callback`。
2. Supabase → Authentication → Providers → Google:開啟並填入 Client ID、Client Secret。
3. Supabase → Authentication → URL Configuration:Site URL 填你的 Render 網址,Redirect URLs 加入 `https://<你的網址>/`(本機測試再加 `http://localhost:3000/`)。
同一個信箱先用密碼註冊、之後用 Google 登入時,Supabase 會自動合併成同一個帳號。

## 會員功能
會員中心(`#account`)可修改暱稱、查看自己的評論與贈品領取紀錄;「我的訂單」「我的收藏」「商家中心」在同一個登入狀態下使用。管理員後台可查看全部訂單、會員、商家、商品與評論。
