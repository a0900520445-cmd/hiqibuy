// Hi-Qi 前端:merchant
let mps = [];
async function loadMerchant() {
  const box = $('merchant');
  try {
    if (!session) throw new Error('請先登入');
    const m = await api('/api/merchant/me');
    if (!m) {
      box.innerHTML = `<div class="panel" style="max-width:520px"><h3>商家入駐 Hi-Qi</h3><div class="ff" style="grid-template-columns:1fr"><label class="fld">商家名稱<input id="mn"></label><label class="fld">商家介紹<textarea id="mi" rows="3"></textarea></label><label class="fld">聯絡資訊(電話或 Email)<input id="mc"></label><label class="fld">商家 Logo<span class="inl"><input id="ml" placeholder="圖片網址,或按右側上傳"><input type="file" accept="image/*" onchange="upImg(this,'ml')"></span></label></div><button class="big" onclick="mReg()">申請入駐</button></div>`;
      return;
    }
    const [cats, ps, os] = await Promise.all([
      api('/api/categories'),
      api('/api/merchant/products'),
      api('/api/merchant/orders'),
    ]);
    mps = ps;
    const amt = os.reduce((s, x) => s + x.price * x.qty, 0),
      qty = os.reduce((s, x) => s + x.qty, 0),
      n = new Set(os.map((x) => x.orders.id)).size;
    const ST = ['訂單成立', '訂單處理中', '商品準備中', '已出貨', '已到貨', '已完成', '已取消'];
    const seen = new Set();
    box.innerHTML = `<h3 style="margin:4px 0 0">${esc(m.name)}</h3><span class="mut">商家管理中心</span>
<div class="stats"><div><span>訂單數</span><b>${n}</b></div><div><span>銷售數量</span><b>${qty}</b></div><div><span>銷售總額</span><b class="price">${money(amt)}</b></div><div><span>商品數</span><b>${ps.length}</b></div><div><span>商品瀏覽數</span><b>${ps.reduce((s, p) => s + (p.views || 0), 0)}</b></div><div><span>商品評價</span><b>${(() => {
      const rc = ps.reduce((s, p) => s + (p.rating_count || 0), 0),
        ra = ps.reduce((s, p) => s + (p.rating_avg || 0) * (p.rating_count || 0), 0);
      return rc ? (ra / rc).toFixed(1) + ' ★ (' + rc + ')' : '尚無評價';
    })()}</b></div></div>
<div class="panel"><h4>商店設定</h4><div class="ff"><label class="fld span2">商家名稱<input id="sn" value="${esc(m.name)}"></label><label class="fld">聯絡資訊<input id="sc" value="${esc(m.contact || '')}"></label><label class="fld span3">商家介紹<textarea id="si" rows="2">${esc(m.intro || '')}</textarea></label><label class="fld span2">商家 Logo<span class="inl"><input id="sl" value="${esc(m.logo_url || '')}" placeholder="圖片網址,或按右側上傳"><input type="file" accept="image/*" onchange="upImg(this,'sl')"></span></label></div><div style="margin-top:14px"><button onclick="mProfile()">儲存商店資料</button></div></div>
<div class="panel"><h4 id="mft">新增商品</h4><input type="hidden" id="pid">
 <div class="ff"><label class="fld span2">商品名稱<input id="pn"></label><label class="fld">分類<select id="pc"><option value="">選擇分類</option>${cats.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
 <label class="fld">價格(NT$)<input id="pp" type="number" min="0"></label><label class="fld">原價(選填)<input id="po" type="number" min="0"></label><label class="fld">庫存(有規格時自動加總)<input id="pk" type="number" min="0"></label>
 <label class="fld">狀態<select id="pt"><option value="active">上架</option><option value="hidden">下架</option></select></label>
 <label class="fld span2">商品主圖<span class="inl"><input id="pi" placeholder="圖片網址,或按右側選擇檔案上傳"><input type="file" accept="image/*" onchange="upImg(this,'pi')"></span></label>
 <label class="fld span3">更多商品圖片(每行一個網址,最多 6 張)<textarea id="pim" rows="2"></textarea><input type="file" accept="image/*" onchange="upImg(this,'pim')"></label>
 <label class="fld span3">商品介紹<textarea id="pd" rows="3"></textarea></label>
 <label class="fld span3">商品規格(選填,格式「名稱:庫存」,以逗號分隔)<input id="pv" placeholder="紅色/M:10, 黑色/L:5"></label></div>
 <h4 style="margin-top:18px">贈品(選填,名稱留空表示不送)</h4>
 <div class="ff"><label class="fld span2">贈品名稱<input id="gn"></label><label class="fld">購買滿幾件才送<input id="gm" type="number" min="1" value="1"></label>
 <label class="fld">贈品數量(空白 = 不限量)<input id="gs" type="number" min="0"></label><label class="fld span2">贈品圖片<span class="inl"><input id="gi" placeholder="圖片網址,或上傳"><input type="file" accept="image/*" onchange="upImg(this,'gi')"></span></label></div>
 <div style="margin-top:16px"><button onclick="mSave()">儲存商品</button> <button onclick="loadMerchant()" style="background:#888">清除表單</button></div></div>
<div class="panel"><h4>我的商品(${ps.length})</h4>${ps.map((p) => `<div class="prow"><div class="cimg" style="background-image:url('${esc(p.image_url || PH)}')"></div><div class="cinfo"><div>${esc(p.name)}</div><div class="mut">${money(p.price)}・庫存 ${p.stock}・已售 ${p.sold}・瀏覽 ${p.views || 0}</div></div><span class="badge ${p.status === 'active' ? '' : 'off'}">${p.status === 'active' ? '上架中' : '已下架'}</span><button class="btn-o" onclick="mEdit('${p.id}')">編輯</button><button class="lnk" onclick="mDel('${p.id}')">刪除</button></div>`).join('') || '<p class="mut">尚未上架商品</p>'}</div>
<div class="panel"><h4>訂單</h4>${
      os
        .filter((x) => !seen.has(x.orders.id) && seen.add(x.orders.id))
        .map(
          (x) =>
            `<div class="prow"><div class="cinfo"><b>${x.orders.order_no}</b> <span class="mut">${esc(x.orders.pickup_locations.name)}・預計到貨 <input type="date" value="${x.eta_date || ''}" min="${todayTW()}" onchange="mEta('${x.orders.id}',this.value)"></span><div>${os
              .filter((y) => y.orders.id === x.orders.id)
              .map((y) => `${esc(y.name)} × ${y.qty}`)
              .join(
                '、',
              )}</div></div><select onchange="mOrd('${x.orders.id}',this.value)">${ST.map((s) => `<option ${s === x.orders.status ? 'selected' : ''}>${s}</option>`).join('')}</select></div>`,
        )
        .join('') || '<p class="mut">尚無訂單</p>'
    }</div>`;
  } catch (e) {
    box.innerHTML = '';
    toast(e.message);
  }
}
async function mReg() {
  try {
    await api('/api/merchant/register', {
      method: 'POST',
      body: { name: $('mn').value, intro: $('mi').value, contact: $('mc').value, logo_url: $('ml').value },
    });
    toast('入駐成功');
    loadMerchant();
  } catch (e) {
    toast(e.message);
  }
}
async function mSave() {
  try {
    const id = $('pid').value,
      body = {
        name: $('pn').value,
        price: $('pp').value,
        original_price: $('po').value,
        stock: $('pk').value,
        image_url: $('pi').value,
        category_id: $('pc').value,
        status: $('pt').value,
        description: $('pd').value,
        gift_name: $('gn').value,
        gift_image: $('gi').value,
        gift_stock: $('gs').value,
        gift_min_qty: $('gm').value,
        variants: $('pv').value,
        images: $('pim').value,
      };
    await api('/api/merchant/products' + (id ? '/' + id : ''), { method: id ? 'PUT' : 'POST', body });
    toast(id ? '商品已更新' : '商品已新增');
    loadMerchant();
    load();
  } catch (e) {
    toast(e.message);
  }
}
function mEdit(id) {
  const p = mps.find((x) => x.id === id);
  $('pid').value = id;
  $('pn').value = p.name;
  $('pp').value = p.price;
  $('po').value = p.original_price || '';
  $('pk').value = p.stock;
  $('pi').value = p.image_url || '';
  $('pc').value = p.category_id || '';
  $('pt').value = p.status;
  $('pd').value = p.description || '';
  const g = p.product_gifts && p.product_gifts[0] && p.product_gifts[0].gifts;
  $('gn').value = g ? g.name : '';
  $('gi').value = g ? g.image_url || '' : '';
  $('gs').value = g && g.stock !== null ? g.stock : '';
  $('gm').value = g ? g.min_qty : 1;
  $('pv').value = [...(p.product_variants || [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((v) => v.name + ':' + v.stock)
    .join(', ');
  $('pim').value = [...(p.product_images || [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((x) => x.url)
    .join('\n');
  $('mft').textContent = '編輯商品';
  window.scrollTo(0, 0);
}
async function mDel(id) {
  if (!confirm('確定刪除這個商品?')) return;
  try {
    const r = await api('/api/merchant/products/' + id, { method: 'DELETE' });
    toast(r.hidden ? '此商品已有訂單,已改為下架' : '已刪除');
    loadMerchant();
    load();
  } catch (e) {
    toast(e.message);
  }
}
async function mOrd(id, status) {
  try {
    await api('/api/merchant/orders/' + id + '/status', { method: 'PUT', body: { status } });
    toast('訂單狀態已更新');
  } catch (e) {
    toast(e.message);
  }
}
async function upImg(inp, target) {
  const f = inp.files[0];
  if (!f) return;
  try {
    const url = await uploadImage(f);
    $(target).value = (target === 'pim' && $(target).value ? $(target).value + '\n' : '') + url;
    toast('圖片上傳完成');
  } catch (e) {
    toast(e.message);
  }
  inp.value = '';
}
async function mProfile() {
  try {
    await api('/api/merchant/profile', {
      method: 'PUT',
      body: { name: $('sn').value, intro: $('si').value, contact: $('sc').value, logo_url: $('sl').value },
    });
    toast('商店資料已更新');
    loadMerchant();
  } catch (e) {
    toast(e.message);
  }
}
async function mEta(id, date) {
  try {
    await api('/api/merchant/orders/' + id + '/eta', { method: 'PUT', body: { date } });
    toast(date ? '已更新預計到貨日' : '已清除預計到貨日');
  } catch (e) {
    toast(e.message);
    loadMerchant();
  }
}
