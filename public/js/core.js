// Hi-Qi 前端:core
const PH = '/assets/placeholder.svg';
const todayTW = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Taipei' });
const etaFmt = (d) =>
  new Date(d + 'T00:00:00').toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' });
// 預計到貨日期完全由商家設定;商家還沒設定前顯示「商家確認中」
function etaText(items) {
  const ds = [...new Set(items.map((i) => i.eta_date || ''))];
  if (ds.length === 1) return ds[0] ? `預計到貨:${etaFmt(ds[0])}` : '預計到貨:商家確認中';
  return (
    '預計到貨:' +
    items.map((i) => `${esc(i.name)} ${i.eta_date ? etaFmt(i.eta_date) : '商家確認中'}`).join('、')
  );
}

let sb,
  session,
  cart = JSON.parse(localStorage.getItem('hq_cart') || '[]'),
  products = [],
  quote = null;
const $ = (id) => document.getElementById(id),
  money = (n) => 'NT$' + Number(n).toLocaleString('zh-TW');
const esc = (t) =>
  String(t ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const toast = (m) => {
  const t = $('toast');
  t.textContent = m;
  t.style.display = 'block';
  setTimeout(() => (t.style.display = 'none'), 2600);
};
let pend = 0;
const api = async (url, opt = {}) => {
  pend++;
  $('prog').style.opacity = 1;
  try {
    const r = await fetch(url, {
      ...opt,
      headers: {
        'Content-Type': 'application/json',
        ...(session ? { Authorization: 'Bearer ' + session.access_token } : {}),
      },
      body: opt.body && JSON.stringify(opt.body),
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || '發生錯誤');
    return j;
  } finally {
    if (--pend <= 0) {
      pend = 0;
      setTimeout(() => {
        if (!pend) $('prog').style.opacity = 0;
      }, 250);
    }
  }
};
const stars = (n) => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n));
let direct = null,
  appliedCode = '',
  CAMP = null,
  CTAB = 'coupons_avail',
  CC = [],
  AK = 'coupons',
  isAdmin = false;
const fmtD = (i) => new Date(i).toLocaleDateString('zh-TW', { timeZone: 'Asia/Taipei' });
const fmtDate = (i) => new Date(i).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', hour12: false });
const toLocal = (i) =>
  new Date(i).toLocaleString('sv-SE', { timeZone: 'Asia/Taipei' }).slice(0, 16).replace(' ', 'T');
const fmtCd = (ms) => {
  if (ms <= 0) return '已結束';
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 86400)}天 ${Math.floor((s % 86400) / 3600)}時 ${Math.floor((s % 3600) / 60)}分 ${s % 60}秒`;
};
setInterval(
  () =>
    document.querySelectorAll('[data-end]').forEach((e) => {
      e.textContent = fmtCd(new Date(e.dataset.end) - Date.now());
    }),
  1000,
);
const skel = (n) =>
  Array.from(
    { length: n },
    () =>
      '<div class="card sk"><div class="img"></div><div class="cb"><div class="l1"></div><div class="l2"></div></div></div>',
  ).join('');
const emptyBox = (text, btn) =>
  `<div class="empty panel"><img src="/assets/empty.svg" alt=""><div>${text}</div><button style="margin-top:14px" onclick="show('shop')">${btn}</button></div>`;
