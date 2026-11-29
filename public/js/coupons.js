// Hi-Qi 前端:coupons
const ben = (c) =>
  c.type === 'amount'
    ? `折抵 ${money(c.value)}`
    : c.type === 'percent'
      ? `${(100 - c.value) / 10} 折`
      : '免運費';
const CF = {
  coupons_avail: (c) => ['available', 'upcoming', 'soldout'].includes(c.status),
  coupons_claimed: (c) => c.status === 'claimed',
  coupons_soon: (c) => c.soon,
  coupons_used: (c) => c.status === 'used',
  coupons_expired: (c) => c.status === 'expired',
};
const CL = {
  coupons_avail: '可領取',
  coupons_claimed: '已領取',
  coupons_soon: '即將到期',
  coupons_used: '已使用',
  coupons_expired: '已過期',
};
async function loadCoupons() {
  try {
    CC = await api('/api/coupon-center');
    renderCoupons();
  } catch (e) {
    toast(e.message);
  }
}
function renderCoupons() {
  const list = CC.filter(CF[CTAB]);
  const act = (c) =>
    ({
      available: `<button onclick="claim('${c.id}')">領取</button>`,
      claimed: `已領取 <button onclick="useCode('${c.code}')">去使用</button>`,
      used: '已使用',
      expired: '已過期',
      upcoming: '尚未開始',
      soldout: '已領完',
    })[c.status];
  $('coupons').innerHTML =
    `<h3>優惠券中心</h3>${!session ? '<p class="mut">登入後才能領取與查看自己的優惠券</p>' : ''}<div class="tabs">${Object.keys(
      CL,
    )
      .map(
        (k) =>
          `<button onclick="CTAB='${k}';renderCoupons()" style="${k === CTAB ? '' : 'background:#888'}">${CL[k]}(${CC.filter(CF[k]).length})</button>`,
      )
      .join(' ')}</div>
 <div class="tks">${list.map((c) => `<div class="ticket ${c.status === 'used' || c.status === 'expired' ? 'off' : ''}"><div class="tl"><b>${ben(c)}</b><span>${c.min_spend ? `低消 ${money(c.min_spend)}` : '無低消'}</span></div><div class="tr"><div>${esc(c.name)}</div><div class="mut">${fmtD(c.starts_at)} ~ ${fmtD(c.ends_at)}</div><div class="code">${esc(c.code)}</div></div><div class="ta">${act(c)}</div></div>`).join('') || '<p class="mut">這個分類目前沒有優惠券</p>'}</div>`;
}
async function claim(id) {
  try {
    if (!session) throw new Error('請先登入');
    await api('/api/coupons/' + id + '/claim', { method: 'POST' });
    toast('領取成功');
    loadCoupons();
  } catch (e) {
    toast(e.message);
  }
}
function useCode(code) {
  appliedCode = code;
  $('code').value = code;
  show('cart');
}
