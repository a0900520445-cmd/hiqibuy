// Hi-Qi 前端:main
async function init() {
  const c = await api('/api/config');
  sb = supabase.createClient(c.url, c.anonKey);
  sb.auth.onAuthStateChange((_, s) => {
    session = s;
    $('who').textContent = s ? s.user.user_metadata.username || s.user.email : '';
    refreshMe();
  });
  session = (await sb.auth.getSession()).data.session;
  $('who').textContent = session ? session.user.user_metadata.username || session.user.email : '';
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
