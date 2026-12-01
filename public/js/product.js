// Hi-Qi 前端:product
let cur = null;
const detail = (id) => {
  location.hash = 'product/' + id;
};
async function loadDetail(id, soft) {
  if (!soft) {
    rvImgs = [];
    render('detail');
    $('detail').innerHTML = '<div class="panel sk" style="height:460px"></div>';
  }
  try {
    cur = await api('/api/products/' + id);
    renderDetail();
  } catch (e) {
    $('detail').innerHTML =
      '<div class="panel"><p class="mut">找不到這個商品,可能已經下架。</p><button onclick="show(\'shop\')">回到首頁</button></div>';
  }
}
function renderDetail() {
  const p = cur;
  $('detail').innerHTML = `<button onclick="show('shop')" style="background:#888">← 返回商品列表</button>
 <div class="box" style="display:flex;gap:16px;flex-wrap:wrap"><div style="flex:1;min-width:240px;max-width:420px"><div id="gmain" style="aspect-ratio:1;background:#eee center/cover url('${esc(gal(p)[0] || '')}')"></div><div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap">${
   gal(p).length > 1
     ? gal(p)
         .map(
           (u) =>
             `<div data-u="${esc(u)}" onclick="gsel(this)" style="width:56px;height:56px;cursor:pointer;background:#eee center/cover url('${esc(u)}')"></div>`,
         )
         .join('')
     : ''
 }</div></div>
 <div style="flex:1;min-width:240px"><h2 style="margin-top:0">${esc(p.name)}</h2>
 <div class="mut">${p.reviews.length ? `${stars(p.avg)} ${p.avg}(${p.reviews.length} 則評論)` : '尚無評價'}・已售 ${p.sold}</div>
 <div class="pband">${p.promo && !p.promo.soldout ? `<span class="price">${money(p.promo.price)}</span><s class="mut">${money(p.price)}</s> <span class="badge">${esc(p.promo.name)}・-${p.promo.percent}%</span>${p.promo.left != null ? ` <span class="mut">活動價限量剩 ${p.promo.left} 件</span>` : ''}` : `<span class="price">${money(p.price)}</span>${p.original_price ? `<s class="mut">${money(p.original_price)}</s>` : ''}${p.promo && p.promo.soldout ? ' <span class="badge off">活動價已搶完</span>' : ''}`}</div>
 ${merchantCard(p.merchants)}<p class="mut">${p.product_categories ? `分類:${esc(p.product_categories.name)}・` : ''}庫存:${p.stock}</p>
 <p>${esc(p.description || '')}</p>
 ${p.gift ? `<p>🎁 本商品附贈:<b>${esc(p.gift.name)}</b>${p.gift.image_url ? ` <img src="${esc(p.gift.image_url)}" alt="" style="height:40px;vertical-align:middle">` : ''}${p.gift.min_qty > 1 ? `(購買滿 ${p.gift.min_qty} 件)` : ''}${p.gift.sold_out ? ' <b class="price">贈品已送完</b>' : ''}</p>` : ''}
 ${
   p.stock
     ? `${
         p.product_variants && p.product_variants.length
           ? `規格:<select id="dv"><option value="">請選擇</option>${[...p.product_variants]
               .sort((a, b) => a.sort_order - b.sort_order)
               .map(
                 (v) =>
                   `<option value="${v.id}" ${v.stock ? '' : 'disabled'}>${esc(v.name)}${v.stock ? `(庫存 ${v.stock})` : '(售完)'}</option>`,
               )
               .join('')}</select><br>`
           : ''
       }數量:<input id="dq" type="number" min="1" max="${p.stock}" value="1" style="width:70px"><br>
 <button class="btn-o" onclick="addQty(false)">加入購物車</button> <button onclick="addQty(true)">立即購買</button>`
     : '<b>已售完</b>'
 }
 <button onclick="toggleFav()" style="background:${p.fav ? '#888' : 'var(--red)'}">${p.fav ? '取消收藏' : '收藏商品'}</button></div></div>
 <h3>商品評論</h3>
 ${
   session
     ? `<div class="box"><select id="rr">${[5, 4, 3, 2, 1].map((n) => `<option value="${n}">${'★'.repeat(n)}</option>`).join('')}</select>
 <textarea id="rc" rows="3" maxlength="500" placeholder="分享你的使用心得(最多 500 字)" style="width:100%;margin-top:8px"></textarea>
 <div class="rpick" id="rph">${reviewThumbs()}</div>
 <div style="margin-top:10px"><button onclick="postReview()">送出評論</button> <span class="mut">同一商品重複送出會更新你原本的評論</span></div></div>`
     : '<p class="mut">登入後才能留言</p>'
 }
 ${p.reviews.map(reviewHtml).join('') || '<p class="mut">還沒有評論,成為第一個留言的人吧</p>'}`;
}
let rvImgs = [];
const merchantCard = (m) => {
  const n = (m && m.name) || 'Hi-Qi 自營';
  return `<div class="mcard">${m && m.logo_url ? `<img class="mlogo" src="${esc(m.logo_url)}" alt="">` : `<span class="mlogo">${esc(n.slice(0, 1))}</span>`}<div><b>${esc(n)}</b>${m && m.intro ? `<div class="mut">${esc(m.intro)}</div>` : ''}</div></div>`;
};
const tw = (d) => new Date(d).toLocaleDateString('zh-TW', { timeZone: 'Asia/Taipei' });
function reviewThumbs() {
  return (
    rvImgs
      .map(
        (u, i) =>
          `<span class="th"><img src="${esc(u)}" alt=""><button class="x" onclick="rvRemove(${i})" aria-label="移除照片">×</button></span>`,
      )
      .join('') +
    (rvImgs.length < 3
      ? '<label class="addph">＋ 加照片<input type="file" accept="image/*" hidden onchange="rvAdd(this)"></label>'
      : '')
  );
}
async function rvAdd(inp) {
  const f = inp.files[0];
  if (!f) return;
  try {
    rvImgs.push(await uploadImage(f));
    $('rph').innerHTML = reviewThumbs();
  } catch (e) {
    toast(e.message);
  }
  inp.value = '';
}
function rvRemove(i) {
  rvImgs.splice(i, 1);
  $('rph').innerHTML = reviewThumbs();
}
function reviewHtml(r) {
  return `<div class="box"><div class="rhead"><b>${esc(r.username)}</b> <span class="price">${stars(r.rating)}</span> <span class="mut">${tw(r.created_at)}</span>${r.mine ? `<button class="lnk" onclick="delReview('${r.id}')" style="margin-left:auto">刪除</button>` : ''}</div>
 <div>${esc(r.content)}</div>
 ${r.images && r.images.length ? `<div class="rphotos">${r.images.map((u) => `<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="評論照片" loading="lazy"></a>`).join('')}</div>` : ''}
 <div class="replies">${r.replies
   .map(
     (x) =>
       `<div class="reply"><b>${esc(x.username)}</b>${x.merchant ? ' <span class="mbadge">商家</span>' : ''} <span class="mut">${tw(x.created_at)}</span>${x.mine ? ` <button class="lnk" onclick="delReply('${x.id}')">刪除</button>` : ''}<div>${esc(x.content)}</div></div>`,
   )
   .join('')}
 ${session ? `<div class="rform"><input id="rp_${r.id}" maxlength="500" placeholder="回覆這則評論" onkeydown="if(event.key==='Enter')postReply('${r.id}')"><button class="btn-o" onclick="postReply('${r.id}')">回覆</button></div>` : ''}</div></div>`;
}
async function postReply(rid) {
  try {
    await api('/api/reviews/' + rid + '/replies', {
      method: 'POST',
      body: { content: $('rp_' + rid).value },
    });
    toast('已送出回覆');
    loadDetail(cur.id, true);
  } catch (e) {
    toast(e.message);
  }
}
async function delReply(id) {
  try {
    await api('/api/replies/' + id, { method: 'DELETE' });
    toast('回覆已刪除');
    loadDetail(cur.id, true);
  } catch (e) {
    toast(e.message);
  }
}
function addQty(buy) {
  const p = cur,
    q = Math.max(1, parseInt($('dq').value) || 1);
  let vid = null,
    vname = '',
    max = p.stock;
  if (p.product_variants && p.product_variants.length) {
    vid = $('dv').value;
    if (!vid) return toast('請先選擇規格');
    const v = p.product_variants.find((x) => x.id === vid);
    vname = v.name;
    max = v.stock;
  }
  const i = cart.find((c) => c.product_id === p.id && (c.variant_id || null) === vid),
    have = buy || !i ? 0 : i.qty;
  if (have + q > max) return toast(`數量不能超過庫存(${max}),購物車已有 ${have} 件`);
  if (!products.find((x) => x.id === p.id)) products.push(p);
  if (buy) return buyNow({ product_id: p.id, variant_id: vid, vname, qty: q, max });
  i ? (i.qty += q) : cart.push({ product_id: p.id, variant_id: vid, vname, qty: q, max });
  save();
  toast('已加入購物車');
}
async function toggleFav() {
  try {
    if (!session) throw new Error('請先登入');
    await api('/api/favorites/' + cur.id, { method: cur.fav ? 'DELETE' : 'POST' });
    cur.fav = !cur.fav;
    renderDetail();
    toast(cur.fav ? '已加入收藏' : '已取消收藏');
  } catch (e) {
    toast(e.message);
  }
}
async function postReview() {
  try {
    const r = await api('/api/products/' + cur.id + '/reviews', {
      method: 'POST',
      body: { rating: $('rr').value, content: $('rc').value, images: rvImgs },
    });
    rvImgs = [];
    toast(r.updated ? '評論已更新' : '評論已送出');
    loadDetail(cur.id, true);
  } catch (e) {
    toast(e.message);
  }
}
async function delReview(id) {
  try {
    await api('/api/reviews/' + id, { method: 'DELETE' });
    toast('評論已刪除');
    loadDetail(cur.id, true);
  } catch (e) {
    toast(e.message);
  }
}
const gal = (p) => [
  ...new Set(
    [
      p.image_url,
      ...[...(p.product_images || [])].sort((a, b) => a.sort_order - b.sort_order).map((x) => x.url),
    ].filter(Boolean),
  ),
];
function gsel(el) {
  $('gmain').style.backgroundImage = 'url("' + el.dataset.u.replace(/"/g, '%22') + '")';
}
