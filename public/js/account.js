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
