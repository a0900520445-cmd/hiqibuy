// Hi-Qi 前端:admin
const AF = {
  coupons: [
    ['code', '代碼'],
    ['name', '名稱'],
    ['type', '類型', 'select', ['amount', 'percent', 'free_shipping']],
    ['value', '金額 / 折掉%', 'number'],
    ['min_spend', '最低消費', 'number'],
    ['starts_at', '開始(台灣時間)', 'dt'],
    ['ends_at', '結束(台灣時間)', 'dt'],
    ['max_uses', '使用上限', 'number'],
    ['claim_limit', '發放數量', 'number'],
    ['claim_required', '需先領取', 'bool'],
    ['active', '啟用', 'bool'],
  ],
  campaigns: [
    ['name', '名稱'],
    ['starts_at', '開始(台灣時間)', 'dt'],
    ['ends_at', '結束(台灣時間)', 'dt'],
    ['discount_percent', '全站折掉%', 'number'],
    ['threshold_min', '滿額門檻', 'number'],
    ['threshold_off', '滿額折抵', 'number'],
    ['free_ship_min', '免運門檻', 'number'],
    ['gift_name', '滿額贈品名稱'],
    ['gift_min', '贈品門檻(NT$)', 'number'],
    ['gift_stock', '贈品數量(空白=不限)', 'number'],
    ['allow_coupon', '可併用優惠券', 'bool'],
    ['banner_text', 'Banner 文字'],
    ['content', '活動內容'],
    ['active', '啟用', 'bool'],
  ],
};
function afField(r, [k, label, t, opts]) {
  const id = `af_${r.id || 'new'}_${k}`,
    v = r[k];
  const inner =
    t === 'bool'
      ? `<input type="checkbox" id="${id}" ${(v === undefined ? ['active', 'allow_coupon'].includes(k) : v) ? 'checked' : ''}>`
      : t === 'select'
        ? `<select id="${id}">${opts.map((o) => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('')}</select>`
        : `<input id="${id}" type="${t === 'dt' ? 'datetime-local' : t === 'number' ? 'number' : 'text'}" value="${esc(t === 'dt' && v ? toLocal(v) : (v ?? ''))}" style="width:${t === 'number' ? 100 : 150}px">`;
  return `<label class="fld">${label}${inner}</label>`;
}
async function loadAdmin(k) {
  AK = k || AK;
  if (!AF[AK]) return loadAdminView();
  try {
    const rows = await api('/api/admin/' + AK);
    $('admin').innerHTML = `<h3>後台管理</h3><div class="tabs">${adminTabs()}</div>
 <p class="mut">時間請填台灣時間。type 選 free_shipping 就是免運券;percent 填「折掉幾 %」(10 = 9 折)。</p>
 ${[{}, ...rows].map((r) => `<div class="panel"><b>${r.id ? esc(r.name || r.title) : '新增'}</b><div class="ff4">${AF[AK].map((f) => afField(r, f)).join('')}</div><button onclick="adminSave('${r.id || ''}')">${r.id ? '儲存' : '建立'}</button> ${r.id ? `<button onclick="adminDel('${r.id}')" style="background:#888">刪除</button>` : ''}${AK === 'campaigns' && r.id ? ` <button class="btn-o" onclick="campProducts('${r.id}')">活動商品</button><div id="cp_${r.id}"></div>` : ''}</div>`).join('')}`;
  } catch (e) {
    $('admin').innerHTML = '';
    toast(e.message);
  }
}
async function adminSave(id) {
  try {
    const body = {};
    AF[AK].forEach(([k, , t]) => {
      const el = $(`af_${id || 'new'}_${k}`);
      body[k] =
        t === 'bool'
          ? el.checked
          : t === 'dt'
            ? el.value
              ? new Date(el.value + ':00+08:00').toISOString()
              : null
            : el.value;
    });
    await api('/api/admin/' + AK + (id ? '/' + id : ''), { method: id ? 'PUT' : 'POST', body });
    toast(id ? '已儲存' : '已建立');
    loadAdmin();
    loadCampaign();
  } catch (e) {
    toast(e.message);
  }
}
async function adminDel(id) {
  if (!confirm('確定刪除?')) return;
  try {
    await api('/api/admin/' + AK + '/' + id, { method: 'DELETE' });
    toast('已刪除');
    loadAdmin();
  } catch (e) {
    toast(e.message);
  }
}
AF.announcements = [
  ['title', '標題'],
  ['body', '內容'],
  ['active', '啟用', 'bool'],
];
AF.banners = [
  ['title', '標題'],
  ['image_url', '圖片網址'],
  ['sort_order', '排序', 'number'],
  ['active', '啟用', 'bool'],
];
AF.product_categories = [['name', '分類名稱']];
const ADMIN_TABS = [
  ['coupons', '優惠券/免運券'],
  ['campaigns', '節慶活動'],
  ['announcements', '公告'],
  ['banners', 'Banner'],
  ['product_categories', '商品分類'],
  ['members', '會員'],
  ['merchants', '商家'],
  ['aproducts', '商品'],
  ['areviews', '評論'],
  ['aorders', '訂單'],
];
const adminTabs = () =>
  ADMIN_TABS.map(
    ([k, l]) =>
      `<button onclick="loadAdmin('${k}')" style="${AK === k ? '' : 'background:#888'}">${l}</button>`,
  ).join(' ');
const AMAP = {
  members: 'members',
  merchants: 'merchants',
  aproducts: 'products',
  areviews: 'reviews',
  aorders: 'orders',
};
async function loadAdminView() {
  try {
    const r = await api('/api/admin/' + AMAP[AK]),
      D = (t) => new Date(t).toLocaleDateString('zh-TW', { timeZone: 'Asia/Taipei' });
    let b = '';
    if (AK === 'members')
      b = r
        .map(
          (m) =>
            `<div class="arow">${esc(m.username)}・${esc(m.email)}・${D(m.created_at)} <select onchange="adminRole('${m.id}',this.value)">${['member', 'merchant', 'admin'].map((x) => `<option ${x === m.role ? 'selected' : ''}>${x}</option>`).join('')}</select></div>`,
        )
        .join('');
    if (AK === 'merchants')
      b = r
        .map(
          (m) =>
            `<div class="arow"><b>${esc(m.name)}</b>・${esc((m.profiles && m.profiles.username) || '')}・${esc(m.contact || '')}・${m.suspended ? '<b class="price">已停權</b>' : '營業中'} <button onclick="adminSuspend('${m.id}',${!m.suspended})" style="background:#888">${m.suspended ? '解除停權' : '停權(商品全部下架)'}</button></div>`,
        )
        .join('');
    if (AK === 'aproducts')
      b = r
        .map(
          (p) =>
            `<div class="arow">${esc(p.name)}・${esc((p.merchants && p.merchants.name) || 'Hi-Qi 自營')}・${money(p.price)}・庫存 ${p.stock}・已售 ${p.sold}・${p.status === 'active' ? '上架中' : '已下架'} <button onclick="adminProd('${p.id}','${p.status === 'active' ? 'hidden' : 'active'}')" style="background:#888">${p.status === 'active' ? '下架' : '重新上架'}</button></div>`,
        )
        .join('');
    if (AK === 'aorders')
      b = r
        .map(
          (o) =>
            `<div class="arow"><b>${o.order_no}</b>・${esc(o.username)}・<span class="badge">${o.status}</span>・${money(o.total)}・${esc((o.pickup_locations && o.pickup_locations.name) || '')}・<span class="mut">${D(o.created_at)}</span><br><span class="mut">${o.order_items.map((i) => `${esc(i.name)} × ${i.qty}`).join('、')}</span></div>`,
        )
        .join('');
    if (AK === 'areviews')
      b = r
        .map(
          (v) =>
            `<div class="arow">${esc(v.product || '')}・${esc(v.username)}・<span class="price">${stars(v.rating)}</span><button onclick="adminRev('${v.id}')" style="float:right;background:#888">刪除</button><br>${esc(v.content)}</div>`,
        )
        .join('');
    $('admin').innerHTML =
      `<h3>後台管理</h3><div class="tabs">${adminTabs()}</div><div class="panel">${b || '<p class="mut">沒有資料</p>'}</div>`;
  } catch (e) {
    $('admin').innerHTML = '';
    toast(e.message);
  }
}
async function adminRole(id, role) {
  try {
    await api('/api/admin/members/' + id + '/role', { method: 'PUT', body: { role } });
    toast('已更新身分');
  } catch (e) {
    toast(e.message);
    loadAdmin();
  }
}
async function adminSuspend(id, f) {
  try {
    await api('/api/admin/merchants/' + id + '/suspend', { method: 'PUT', body: { suspended: f } });
    toast(f ? '已停權並下架該商家商品' : '已解除停權');
    loadAdmin();
  } catch (e) {
    toast(e.message);
  }
}
async function adminProd(id, status) {
  try {
    await api('/api/admin/products/' + id + '/status', { method: 'PUT', body: { status } });
    toast('已更新');
    loadAdmin();
    load();
  } catch (e) {
    toast(e.message);
  }
}
async function adminRev(id) {
  if (!confirm('確定刪除這則評論?')) return;
  try {
    await api('/api/admin/reviews/' + id, { method: 'DELETE' });
    toast('已刪除');
    loadAdmin();
  } catch (e) {
    toast(e.message);
  }
}
async function campProducts(cid) {
  const box = $('cp_' + cid);
  try {
    const [list, all] = await Promise.all([
      api(`/api/admin/campaigns/${cid}/products`),
      api('/api/admin/products'),
    ]);
    box.innerHTML = `<div style="margin-top:14px;border-top:1px solid var(--line);padding-top:10px"><b>活動商品(專屬折扣 / 限量)</b>
 ${list.map((x) => `<div class="arow">${esc(x.name)}・折掉 ${x.discount_percent}%・${x.limit_qty != null ? `限量 ${x.limit_qty}(已售 ${x.sold_count})` : '不限量'} <button class="lnk" onclick="cpDel('${cid}','${x.product_id}')">移除</button></div>`).join('') || '<p class="mut">尚未加入活動商品</p>'}
 <div class="ff4"><label class="fld">商品<select id="cps_${cid}">${all.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label><label class="fld">折掉 %<input id="cpd_${cid}" type="number" min="1" max="90" value="10"></label><label class="fld">活動價限量(空白=不限)<input id="cpl_${cid}" type="number" min="1"></label></div>
 <button onclick="cpAdd('${cid}')">加入 / 更新活動商品</button></div>`;
  } catch (e) {
    toast(e.message);
  }
}
async function cpAdd(cid) {
  try {
    await api(`/api/admin/campaigns/${cid}/products`, {
      method: 'POST',
      body: {
        product_id: $('cps_' + cid).value,
        discount_percent: $('cpd_' + cid).value,
        limit_qty: $('cpl_' + cid).value,
      },
    });
    toast('已更新活動商品');
    campProducts(cid);
  } catch (e) {
    toast(e.message);
  }
}
async function cpDel(cid, pid) {
  try {
    await api(`/api/admin/campaigns/${cid}/products/${pid}`, { method: 'DELETE' });
    toast('已移除');
    campProducts(cid);
  } catch (e) {
    toast(e.message);
  }
}
