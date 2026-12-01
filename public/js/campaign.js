// Hi-Qi 前端:campaign
async function loadCampaign() {
  try {
    CAMP = await api('/api/campaign');
    const a = CAMP.active,
      u = CAMP.upcoming,
      bs = 'background:#fff;color:var(--red);margin-top:8px';
    $('camp').innerHTML = a
      ? `<div class="campbar"><b>${esc(a.name)}</b><span>${esc(a.banner_text || '')}</span><span>活動倒數:<span data-end="${a.ends_at}"></span></span><button onclick="show('campaign')" style="${bs}">前往活動專區</button> <button onclick="show('coupons')" style="${bs}">優惠券中心</button></div>`
      : u
        ? `<div class="box mut" style="margin:8px 0 0">下一檔:${esc(u.name)},開始倒數 <span data-end="${u.starts_at}"></span> <button onclick="show('coupons')">優惠券中心</button></div>`
        : '';
  } catch (e) {}
}
function showCampaign() {
  const a = CAMP && CAMP.active;
  if (!a) {
    $('campaign').innerHTML = '<p class="mut">目前沒有進行中的活動</p>';
    return;
  }
  const rules = [
    a.discount_percent ? `全站 ${(100 - a.discount_percent) / 10} 折` : '',
    a.threshold_min ? `滿 ${money(a.threshold_min)} 折 ${money(a.threshold_off)}` : '',
    a.free_ship_min ? `滿 ${money(a.free_ship_min)} 免運` : '',
    a.gift_name
      ? `滿 ${money(a.gift_min)} 贈 ${a.gift_name}${a.gift_stock != null ? `(限量 ${a.gift_stock} 份)` : ''}`
      : '',
    a.allow_coupon ? '可與優惠券併用' : '不可與優惠券併用',
  ].filter(Boolean);
  $('campaign').innerHTML =
    `<div class="box" style="background:var(--red);color:#fff"><h2 style="margin:0">${esc(a.name)}</h2>${esc(a.banner_text || '')}<br>倒數:<span data-end="${a.ends_at}"></span><br>${fmtDate(a.starts_at)} ~ ${fmtDate(a.ends_at)}</div>
 <div class="box"><b>活動優惠</b><br>${rules.map(esc).join('<br>')}<br><button onclick="show('coupons')">領取活動優惠券</button></div>
 ${a.content ? `<div class="box" style="white-space:pre-wrap">${esc(a.content)}</div>` : ''}
 ${(CAMP.featured || []).length ? `<h3>限時優惠商品</h3><div class="grid">${CAMP.featured.map((p) => card(p, true)).join('')}</div>` : ''}<h3>熱銷排行榜</h3><div class="grid">${CAMP.top.map((p, i) => card(p, true, i + 1)).join('') || '<p class="mut">尚無商品</p>'}</div>`;
}
