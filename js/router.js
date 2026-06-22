/* HelpTrack — Router */
const ROUTES = {
  '/':           {page:'landing',   nav:true},
  '/login':      {page:'login',     nav:true},
  '/register':   {page:'register',  nav:true},
  '/laporan':    {page:'laporan',   nav:true,  auth:'pelapor'},
  '/cek-laporan':{page:'cek-laporan',nav:true},
  '/peta':       {page:'peta',      nav:true},
  '/forgot-password': {page:'forgot-password', nav:true},
  '/bencana':    {page:'detail',    nav:true},
  '/admin':      {page:'admin',     nav:false, auth:'admin'},
  '/admin/review':{page:'admin-review',nav:false,auth:'admin'},
  '/donatur':    {page:'donatur',   nav:false, auth:'donatur'},
  '/relawan':    {page:'relawan',   nav:false, auth:'relawan'},
  '/relawan/lokasi':{page:'relawan-lokasi',nav:false,auth:'relawan'},
  '/relawan/lokasi/:id':{page:'relawan-lokasi',nav:false,auth:'relawan'}
};
const PAGE_RENDERERS = {};

const router = {
  current: null,
  params: {},
  navigate(path) { window.location.hash = '#' + path; },
  init() {
    window.addEventListener('hashchange', () => this.resolve());
    this.resolve();
  },
  resolve() {
    let hash = (window.location.hash.replace('#','') || '/').split('?')[0];
    let matched = null, params = {};
    for (const [pattern, config] of Object.entries(ROUTES)) {
      const pParts = pattern.split('/'); const hParts = hash.split('/');
      if (pParts.length !== hParts.length) continue;
      let ok = true, p = {};
      for (let i=0;i<pParts.length;i++) {
        if (pParts[i].startsWith(':')) { p[pParts[i].slice(1)] = hParts[i]; }
        else if (pParts[i] !== hParts[i]) { ok = false; break; }
      }
      if (ok) { matched = {...config, pattern}; params = p; break; }
    }
    // Try prefix match for nested routes
    if (!matched) {
      const base = '/'+hash.split('/')[1];
      const sub = ROUTES[base];
      if (sub) { matched = {...sub, pattern:base}; params = {id: hash.split('/')[2]}; }
    }
    if (!matched) matched = ROUTES['/'];
    if (matched.auth) {
      if (!isLoggedIn()) { this.navigate('/login'); return; }
      if (matched.auth !== true && !hasRole(matched.auth)) {
        showToast('Akses tidak diizinkan','error'); this.navigate('/'); return;
      }
    }
    this.current = matched; this.params = params;
    this.render(matched, params);
  },
  render(route, params) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const pg = document.getElementById('page-'+route.page);
    if (pg) pg.classList.add('active');
    const nav = document.getElementById('global-nav');
    if (nav) nav.style.display = route.nav===false ? 'none' : '';
    document.getElementById('mobile-nav')?.classList.remove('open');
    renderNavAuth();
    window.scrollTo(0,0);
    const renderer = PAGE_RENDERERS[route.page];
    if (renderer) Promise.resolve(renderer(params)).catch(console.error);
  }
};
function registerPage(name, fn) { PAGE_RENDERERS[name] = fn; }
window.router = router; window.registerPage = registerPage;
