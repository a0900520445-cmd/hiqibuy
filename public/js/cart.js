// Hi-Qi 前端:cart
function add(id) {
  const i = cart.find((c) => c.product_id === id && !c.variant_id);
  i ? i.qty++ : cart.push({ product_id: id, variant_id: null, qty: 1 });
  save();
  toast('已加入購物車');
}
function save() {
  localStorage.setItem('hq_cart', JSON.stringify(cart));
  quote = null;
  updateCount();
}
function updateCount() {
  const e = $('cn');
  e.textContent = cart.reduce((s, c) => s + c.qty, 0);
  e.classList.remove('bump');
  void e.offsetWidth;
  e.classList.add('bump');
}
const src = () => direct || cart;
function removeItem(c) {
  if (direct) direct = direct.filter((x) => x !== c);
  cart = cart.filter((x) => x !== c);
  save();
}
function buyNow(item) {
  direct = [item];
  show('checkout');
}
function setQty(i, v) {
  const c = src()[i];
  c.qty = Math.min(c.max || 1e9, Math.max(1, +v || 1));
  save();
  renderCart();
}
function del(i) {
  src().splice(i, 1);
  save();
  if (direct && !direct.length) {
    direct = null;
    show('shop');
  } else renderCart();
}
async function renderCart() {
  $('ctitle').textContent = direct ? '立即購買結帳' : '購物車';
  for (const c of [...src()]) {
    if (!products.find((x) => x.id === c.product_id)) {
      try {
        products.push(await api('/api/products/' + c.product_id));
      } catch (e) {
        removeItem(c);
      }
    }
  }
  $('items').innerHTML =
    src()
      .map((c, i) => {
        const p = products.find((x) => x.id === c.product_id);
        return p
          ? `<div class="crow"><div class="cimg" style="background-image:url('${esc(p.image_url || PH)}')"></div><div class="cinfo"><div class="nm">${esc(p.name)}${c.vname ? `(${esc(c.vname)})` : ''}</div><div class="mut">單價 ${money(p.price)}</div></div><input type="number" min="1" max="${c.max || p.stock}" value="${c.qty}" style="width:70px" onchange="setQty(${i},this.value)"><div class="csub price">${money(p.price * c.qty)}</div><button class="lnk" onclick="del(${i})">刪除</button></div>`
          : '';
      })
      .join('') ||
    '<div class="empty"><img src="/assets/empty.svg" alt=""><div>購物車是空的,去逛逛商品吧</div><button style="margin-top:14px" onclick="show(\'shop\')">去逛逛</button></div>';
  if (!src().length) {
    $('sum').innerHTML = '';
    return;
  }
  try {
    quote = await api('/api/quote', { method: 'POST', body: { items: src(), code: appliedCode } });
  } catch (e) {
    toast(e.message);
    if (appliedCode) {
      appliedCode = '';
      $('code').value = '';
      return renderCart();
    }
    return;
  }
  const q = quote;
  $('sum').innerHTML =
    `<div class="sl"><span>商品總額</span><span>${money(q.subtotal)}</span></div>${q.campaign_name ? `<div class="sl"><span>${esc(q.campaign_name)}</span><span>-${money(q.campaign_discount)}</span></div>` : ''}${q.coupon_name ? `<div class="sl"><span>優惠券「${esc(q.coupon_name)}」</span><span>-${money(q.coupon_discount)}</span></div>` : ''}<div class="sl"><span>運費</span><span>${q.shipping ? money(q.shipping) : 'NT$0(免運)'}</span></div>${(q.gifts || []).map((g) => `<div class="gift">贈品:${esc(g.name)}${g.available ? '' : '(贈品已送完)'}</div>`).join('')}<div class="sl tot"><span>最終付款金額</span><b>${money(q.total)}</b></div>`;
}
async function apply() {
  if (!session) {
    toast('請先登入');
    return;
  }
  appliedCode = $('code').value.trim();
  if (!appliedCode) return;
  await renderCart();
  if (appliedCode) toast('已套用優惠券');
}
function rm() {
  appliedCode = '';
  $('code').value = '';
  renderCart();
}
async function checkout() {
  try {
    if (!session) throw new Error('請先登入');
    if (!$('pickup').value) throw new Error('請選擇到貨地點');
    await api('/api/orders', {
      method: 'POST',
      body: { items: src(), pickup_id: $('pickup').value, code: appliedCode },
    });
    if (direct) {
      direct = null;
    } else {
      cart = [];
      save();
    }
    rm();
    toast('訂單已成立');
    load();
    show('orders');
  } catch (e) {
    toast(e.message);
  }
}
