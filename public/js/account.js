// Hi-Qi 前端:account
const ORDER_FLOW = ['訂單成立', '訂單處理中', '商品準備中', '已出貨', '已到貨', '已完成'];
function orderCard(x) {
  const step = ORDER_FLOW.indexOf(x.status);
  const gifts =
    x.order_gifts && x.order_gifts.length
      ? `<dt>贈品</dt><dd>${x.order_gifts.map((g) => esc(g.name)).join('、')}</dd>`
      : '';
  return `<div class="panel order">
    <div class="oh"><div><b>${x.order_no}</b><div class="mut">${fmtDate(x.created_at)}</div></div><span class="badge${x.status === '已取消' ? ' off' : ''}">${x.status}</span></div>
    ${x.status === '已取消' ? '' : `<ol class="steps">${ORDER_FLOW.map((s, i) => `<li class="${i <= step ? 'done' : ''}"><i></i><span>${s}</span></li>`).join('')}</ol>`}
    <div class="oitems">${x.order_items.map((i) => `<div class="oi"><span>${esc(i.name)} <span class="mut">× ${i.qty}</span></span><span>${money(i.price * i.qty)}</span></div>`).join('')}</div>
    <dl class="ometa"><dt>到貨地點</dt><dd>${esc(x.pickup_locations.name)}</dd><dt>預計到貨</dt><dd>${etaText(x.order_items).replace('預計到貨:', '')}</dd>${gifts}</dl>
    <div class="otot">訂單金額 <b class="price">${money(x.total)}</b></div>
  </div>`;
}
async function loadOrders() {
  try {
    if (!session) throw new Error('請先登入');
    const o = await api('/api/orders');
    $('orders').innerHTML =
      '<h3>我的訂單</h3>' + (o.map(orderCard).join('') || emptyBox('還沒有訂單', '去逛逛商品'));
  } catch (e) {
    $('orders').innerHTML = '';
    toast(e.message);
  }
}
async function loadFavs() {
  try {
    if (!session) throw new Error('請先登入');
    const f = await api('/api/favorites');
    $('favs').innerHTML = f.length
      ? `<h3>我的收藏</h3><div class="grid">${f.map((p) => card(p, true)).join('')}</div>`
      : '<p class="mut">還沒有收藏商品</p>';
  } catch (e) {
    $('favs').innerHTML = '';
    toast(e.message);
  }
}
async function refreshMe() {
  isAdmin = false;
  if (session) {
    try {
      isAdmin = (await api('/api/me')).role === 'admin';
    } catch (e) {}
  }
  $('adminBtn').hidden = !isAdmin;
}

// Google 登入(Supabase OAuth,PKCE)。登入後會回到網站首頁。
async function googleLogin() {
  sessionStorage.setItem('hq_back', location.hash);
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: location.origin + '/' },
  });
  if (error) {
    sessionStorage.removeItem('hq_back');
    toast(
      /not enabled|Unsupported provider/i.test(error.message)
        ? 'Google 登入尚未在 Supabase 啟用'
        : error.message,
    );
  }
}

async function signUp() {
  try {
    await api('/api/register', {
      method: 'POST',
      body: { username: $('u').value, email: $('e').value, password: $('p').value, confirm: $('p2').value },
    });
    const { error } = await sb.auth.signInWithPassword({ email: $('e').value, password: $('p').value });
    if (error) throw error;
    toast('註冊成功,已自動登入');
    show('shop');
  } catch (e) {
    toast(e.message);
  }
}
async function signIn() {
  const { error } = await sb.auth.signInWithPassword({ email: $('e').value, password: $('p').value });
  toast(error ? (/Invalid login/i.test(error.message) ? '電子郵件或密碼錯誤' : error.message) : '登入成功');
  if (!error) show('shop');
}
async function signOut() {
  await sb.auth.signOut();
  toast('已登出');
  show('shop');
}

// 頂端的登入狀態:顯示暱稱、登入 / 登出按鈕
function paintAuth() {
  $('who').textContent = session ? userName(session.user) : '';
  $('authBtn').textContent = session ? '登出' : '登入／註冊';
}
const authClick = () => (session ? signOut() : authOpen());
const meClick = () => (session ? show('account') : authOpen());

// 會員中心:個人資料、我的評論、贈品領取紀錄
async function loadAccount() {
  try {
    if (!session) throw new Error('請先登入');
    const [me, rv, gf] = await Promise.all([
      api('/api/account'),
      api('/api/account/reviews'),
      api('/api/account/gifts'),
    ]);
    const role = { member: '一般會員', merchant: '商家', admin: '管理員' }[me.role] || me.role;
    $('account').innerHTML = `<h3>會員中心</h3>
 <div class="panel"><h4>個人資料</h4><div class="ff">
  <label class="fld span2">暱稱(評論時顯示)<input id="an" maxlength="30" value="${esc(me.username)}"></label>
  <label class="fld">身分<input value="${role}" disabled></label>
  <label class="fld span2">電子郵件<input value="${esc(me.email || '')}" disabled></label></div>
  <div style="margin-top:14px"><button onclick="saveAccount()">儲存資料</button></div></div>
 <div class="panel"><h4>我的評論(${rv.length})</h4>${
   rv
     .map(
       (r) =>
         `<div class="arow"><a class="lnk" onclick="detail('${r.product_id}')">${esc((r.merchant_products && r.merchant_products.name) || '商品')}</a>・<span class="price">${stars(r.rating)}</span> <span class="mut">${tw(r.created_at)}</span><button class="lnk" style="float:right" onclick="delMyReview('${r.id}')">刪除</button><br>${esc(r.content)}</div>`,
     )
     .join('') || '<p class="mut">還沒有評論</p>'
 }</div>
 <div class="panel"><h4>贈品領取紀錄(${gf.length})</h4>${
   gf
     .map(
       (g) =>
         `<div class="arow">${esc(g.name)}<span class="mut">・訂單 ${esc(g.orders.order_no)}・${tw(g.created_at)}</span></div>`,
     )
     .join('') || '<p class="mut">還沒有領取過贈品</p>'
 }</div>`;
  } catch (e) {
    $('account').innerHTML = '';
    toast(e.message);
  }
}
async function saveAccount() {
  try {
    const username = $('an').value.trim();
    await api('/api/account', { method: 'PUT', body: { username } });
    await sb.auth.updateUser({ data: { username } });
    toast('資料已更新');
  } catch (e) {
    toast(e.message);
  }
}
async function delMyReview(id) {
  try {
    await api('/api/reviews/' + id, { method: 'DELETE' });
    toast('評論已刪除');
    loadAccount();
  } catch (e) {
    toast(e.message);
  }
}
