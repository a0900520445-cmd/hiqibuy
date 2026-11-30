// Hi-Qi 前端:main
async function init() {
  const c = await api('/api/config');
  sb = supabase.createClient(c.url, c.anonKey, { auth: { flowType: 'pkce' } });
  sb.auth.onAuthStateChange((_, s) => {
    session = s;
    $('who').textContent = s ? userName(s.user) : '';
    refreshMe();
  });
  session = (await sb.auth.getSession()).data.session;
  $('who').textContent = session ? userName(session.user) : '';
  const back = sessionStorage.getItem('hq_back'); // 從 Google 登入頁回來:回到登入前的頁面
  if (back !== null && session) {
    sessionStorage.removeItem('hq_back');
    location.hash = back === '#authBox' ? '' : back;
  }
  const pk = await api('/api/pickups');
  pk.forEach((p) => $('pickup').add(new Option(p.name, p.id)));
  load();
  updateCount();
  refreshMe();
  loadCampaign();
  loadSite();
  api('/api/categories').then((c) => {
    c.forEach((x) => $('fc').add(new Option(x.name, x.id)));
    $('catnav').innerHTML =
      '<a class="on" onclick="pickCat(\'\',this)">全部商品</a>' +
      c.map((x) => `<a onclick="pickCat('${x.id}',this)">${esc(x.name)}</a>`).join('');
  });
}
drawSite();
init();
route();
