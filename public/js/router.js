// Hi-Qi 前端:router
const render = (s) => {
  window.scrollTo(0, 0);
  [
    'shop',
    'cart',
    'orders',
    'merchant',
    'detail',
    'favs',
    'coupons',
    'campaign',
    'admin',
    'account',
    'authBox',
  ].forEach((i) => ($(i).hidden = i !== s));
  if (s === 'cart') renderCart();
  if (s === 'orders') loadOrders();
  if (s === 'merchant') loadMerchant();
  if (s === 'favs') loadFavs();
  if (s === 'account') loadAccount();
  if (s === 'coupons') loadCoupons();
  if (s === 'campaign') loadCampaign().then(showCampaign);
  if (s === 'admin') loadAdmin();
};
const authOpen = () => show('authBox');
const ROUTES = [
  'shop',
  'cart',
  'orders',
  'merchant',
  'favs',
  'coupons',
  'campaign',
  'admin',
  'account',
  'authBox',
];
function route() {
  const t = decodeURIComponent(location.hash.slice(1)) || 'shop';
  if (t !== 'checkout' && direct) direct = null;
  if (t === 'checkout') {
    if (!direct) return show('cart');
    return render('cart');
  }
  if (t.startsWith('product/')) return loadDetail(t.slice(8));
  render(ROUTES.includes(t) ? t : 'shop');
}
const show = (s) => {
  if ((location.hash.slice(1) || 'shop') === s) route();
  else location.hash = s === 'shop' ? '' : s;
};
window.addEventListener('hashchange', route);
