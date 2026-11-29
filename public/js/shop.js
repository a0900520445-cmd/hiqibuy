// Hi-Qi 前端:shop
async function load() {
  const L = $('list');
  if (!products.length) L.innerHTML = skel(12);
  L.classList.add('busy');
  try {
    products = await api(
      '/api/products?' +
        new URLSearchParams({
          q: $('q').value,
          category: $('fc').value,
          sort: $('fs').value,
          min: $('fmin').value,
          max: $('fmax').value,
          instock: $('fi').checked ? '1' : '',
          gift: $('fg').checked ? '1' : '',
          min_rating: $('fr').value,
        }),
    );
    $('list').innerHTML = products.length
      ? products.map((p) => card(p)).join('')
      : '<p class="mut" style="padding:40px;text-align:center;grid-column:1/-1">目前沒有符合的商品</p>';
  } catch (e) {
    toast(e.message);
  } finally {
    L.classList.remove('busy');
  }
}
let SITE = { banners: [], announcements: [] },
  bi = 0;
async function loadSite() {
  try {
    SITE = await api('/api/site');
    bi = 0;
    drawSite();
  } catch (e) {}
}
function drawSite() {
  const n = SITE.banners.length,
    b = n ? SITE.banners[bi % n] : null;
  $('site').innerHTML =
    `<div class="hero" style="${b && b.image_url ? `background-image:url('${esc(b.image_url)}')` : ''}"><div class="hin"><div class="ht">${esc(b ? b.title : 'Hi-Qi 購物商城')}</div><div class="hs">${b ? '' : '商品、優惠、活動一次看'}</div></div>${n > 1 ? `<div class="dots">${SITE.banners.map((_, i) => `<i class="${i === bi % n ? 'on' : ''}"></i>`).join('')}</div>` : ''}</div>
 <div class="quick"><a onclick="show('coupons')"><i>券</i><div><b>優惠券中心</b><span>領券再下單更划算</span></div></a><a onclick="show('campaign')"><i>慶</i><div><b>購物節活動</b><span>限時優惠專區</span></div></a><a onclick="show('merchant')"><i>店</i><div><b>商家入駐</b><span>開店賣商品</span></div></a><a onclick="show('orders')"><i>單</i><div><b>我的訂單</b><span>查看出貨與到貨</span></div></a></div>
 ${SITE.announcements.length ? `<div class="annc"><span class="atag">公告</span>${SITE.announcements.map((a) => esc(a.title)).join('　・　')}</div>` : ''}`;
}
setInterval(() => {
  if (SITE.banners.length > 1) {
    bi++;
    drawSite();
  }
}, 5000);
const card = (p, only, rank) => {
  const pp = p.promo && !p.promo.soldout ? p.promo : null,
    price = pp ? pp.price : p.price,
    was = pp ? p.price : p.original_price;
  const tag = pp
    ? `-${pp.percent}%`
    : p.original_price && p.original_price > p.price
      ? `-${Math.round((1 - p.price / p.original_price) * 100)}%`
      : '';
  return `<div class="card"><a class="img" onclick="detail('${p.id}')" style="background-image:url('${esc(p.image_url || PH)}')">${tag ? `<span class="tag">${tag}</span>` : ''}${rank ? `<span class="rank">TOP ${rank}</span>` : pp ? `<span class="rank">活動價</span>` : ''}${p.stock ? '' : '<span class="soldout">已售完</span>'}</a>
 <div class="cb"><div class="nm" onclick="detail('${p.id}')">${esc(p.name)}</div><div class="pr"><span class="cur">NT$</span><b>${Number(price).toLocaleString('zh-TW')}</b>${was ? `<s>${money(was)}</s>` : ''}</div>
 <div class="meta"><span>${pp && pp.left != null ? `限量剩 ${pp.left} 件` : p.merchants !== undefined ? esc((p.merchants && p.merchants.name) || 'Hi-Qi 自營') : ''}</span><span>${p.rating_count ? `★ ${p.rating_avg}・` : ''}${p.sold != null ? '已售 ' + p.sold : ''}</span></div>
 <div class="acts">${only || p.has_variants ? `<button class="${p.has_variants || only ? 'btn-o' : ''}" onclick="detail('${p.id}')">${p.has_variants ? '選擇規格' : '查看商品'}</button>` : p.stock ? `<button class="btn-o" onclick="add('${p.id}')">加入購物車</button><button onclick="buyNow({product_id:'${p.id}',variant_id:null,qty:1})">立即購買</button>` : `<button disabled>已售完</button>`}</div></div></div>`;
};
function pickCat(id, el) {
  $('fc').value = id;
  document.querySelectorAll('#catnav a').forEach((a) => a.classList.toggle('on', a === el));
  show('shop');
  load();
}
function setSort(v, el) {
  $('fs').value = v;
  document.querySelectorAll('#chips button').forEach((b) => b.classList.toggle('on', b === el));
  load();
}
let dtm;
const inShop = () => (location.hash.slice(1) || 'shop') === 'shop';
function searchGo() {
  if (!inShop()) show('shop');
  load();
}
function debLoad() {
  clearTimeout(dtm);
  dtm = setTimeout(searchGo, 350);
}
