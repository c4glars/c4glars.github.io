// c4glars.github.io: küçük, bağımlılıksız etkileşimler (v9)
const EN = document.documentElement.lang === 'en';
const T = (tr, en) => (EN ? en : tr);
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)');
const ICON = (n) => `<svg class="icon" aria-hidden="true"><use href="/assets/icons.svg?v=9#i-${n}"/></svg>`;

// GitHub Pages her dil için kök 404.html'i verir: /en/ altındaysa İngilizce olanı göster
if (document.body.hasAttribute('data-404') && !EN && location.pathname.startsWith('/en/')) location.replace('/en/404.html');

// Mobil menü
(() => {
  const btn = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  if (!btn || !nav) return;
  const use = btn.querySelector('use');
  const isOpen = () => btn.getAttribute('aria-expanded') === 'true';
  const set = (open) => {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? T('Menüyü kapat', 'Close menu') : T('Menüyü aç', 'Open menu'));
    use.setAttribute('href', `/assets/icons.svg?v=9#i-${open ? 'x' : 'menu'}`);
  };
  btn.addEventListener('click', () => set(!isOpen()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) { set(false); btn.focus(); } });
  document.addEventListener('pointerdown', (e) => { if (isOpen() && !e.target.closest('.site-head')) set(false); });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  nav.addEventListener('focusout', (e) => { if (isOpen() && e.relatedTarget && !e.relatedTarget.closest('.site-head')) set(false); }); // sekmeyle çıkılınca odaklanan öğeyi örtmesin
  matchMedia('(min-width: 1061px)').addEventListener('change', (m) => { if (m.matches) set(false); });
})();

// Menüde yana açılıp kapanan "Projelerim" grubu (açık başlar)
(() => {
  const t = document.querySelector('.proj-toggle');
  const list = document.getElementById('proj-links');
  if (!t || !list) return;
  t.addEventListener('click', () => {
    const open = t.getAttribute('aria-expanded') !== 'true';
    t.setAttribute('aria-expanded', String(open));
    list.classList.toggle('closed', !open);
    list.inert = !open; // kapalıyken bağlantılara sekmeyle gidilmesin
  });
})();

// Galeri büyütme (yerel <dialog>)
(() => {
  const dlg = document.querySelector('dialog.lightbox');
  if (!dlg) return;
  const img = dlg.querySelector('img');
  const cap = dlg.querySelector('p');
  let opener = null;
  document.querySelectorAll('[data-full]').forEach((b) => {
    b.addEventListener('click', () => {
      if (typeof dlg.showModal !== 'function') { window.open(b.dataset.full, '_blank', 'noopener'); return; } // eski tarayıcı
      opener = b;
      img.src = b.dataset.full;
      img.alt = b.querySelector('img')?.alt || '';
      cap.textContent = b.dataset.caption || '';
      dlg.showModal();
    });
  });
  dlg.querySelector('.close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { img.removeAttribute('src'); opener?.focus(); });
})();

// Bloomguard'ı sayfadan çıkmadan oyna. Telefonda ve küçük pencerede bağlantı oyunu tam ekran sayfasında açar.
(() => {
  const links = document.querySelectorAll('a[data-play]');
  if (!links.length || typeof HTMLDialogElement !== 'function') return;
  const roomy = matchMedia('(min-width: 761px) and (min-height: 600px) and (pointer: fine)');
  let dlg = null;
  const build = (href) => {
    dlg = document.createElement('dialog');
    dlg.className = 'play';
    dlg.setAttribute('aria-label', 'Bloomguard');
    dlg.innerHTML = `<div class="play-frame"><p class="play-wait">${T('Oyun yükleniyor, yaklaşık 11 MB.', 'Loading the game, about 11 MB.')}</p></div>
      <p class="play-side">${T('Pencereyi kapatınca süren bölüm biter, ilerlemen bu tarayıcıda kalır.', 'Closing this window ends the current level. Your progress stays in this browser. If the game opens in Turkish, close the reward pop-up, tap the gear icon and choose English.')} <a href="${href}" target="_blank" rel="noopener">${T('Yeni sekmede aç', 'Open in a new tab')}</a></p>
      <button class="close" type="button" aria-label="${T('Oyunu kapat', 'Close the game')}">${ICON('x')}</button>`;
    document.body.append(dlg);
    dlg.querySelector('.close').addEventListener('click', () => dlg.close());
    dlg.querySelector('.play-side a').addEventListener('click', () => dlg.close());
    // Esc oyuna geri döner (duraklat / devam); oyun henüz açılmadıysa pencereyi kapatır
    dlg.addEventListener('keydown', (k) => {
      const f = dlg.querySelector('iframe');
      const c = k.key === 'Escape' && f?.contentDocument?.querySelector('canvas');
      if (!c) return;
      k.preventDefault(); f.focus(); c.focus();
      for (const t of ['keydown', 'keyup']) c.dispatchEvent(new f.contentWindow.KeyboardEvent(t, { key: 'Escape', code: 'Escape', cancelable: true }));
    });
    dlg.addEventListener('close', () => { dlg.querySelector('iframe')?.remove(); document.dispatchEvent(new Event('oyun-kapandi')); });
  };
  links.forEach((a) => a.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || !roomy.matches || new URL(a.href).origin !== location.origin) return; // başka adresteki kopyada pencere klavyeyi içeride tutar: bağlantı doğrudan açılsın
    e.preventDefault();
    if (!dlg) build(a.href);
    const f = document.createElement('iframe');
    f.src = a.href; f.title = 'Bloomguard'; f.allow = 'autoplay; fullscreen; gamepad';
    // Odak oyundayken Esc, oyunu duraklatır ve odağı kapatma düğmesine getirir (klavyeyle içeride kalınmasın)
    f.addEventListener('load', () => f.contentWindow.addEventListener('keydown', (k) => { if (k.key === 'Escape' && k.isTrusted) dlg.querySelector('.close').focus(); }, true));
    dlg.querySelector('.play-frame').append(f);
    dlg.showModal();
    dlg.querySelector('.close').focus();
    document.dispatchEvent(new Event('oyun-acildi'));
    dlg.addEventListener('close', () => a.focus(), { once: true });
  }));
})();

// Açılıştaki oynanış kaydı: görünürken döner, düğmeyle durur; hareket azaltma ya da veri tasarrufu açıksa kendiliğinden başlamaz
(() => {
  const v = document.querySelector('video[data-loop]');
  const b = document.querySelector('.ph-ctl');
  if (!v || !b) return;
  let wanted = !REDUCE.matches && !navigator.connection?.saveData;
  let seen = false;
  const paint = () => {
    b.innerHTML = ICON(wanted ? 'pause' : 'play');
    b.setAttribute('aria-label', wanted ? T('Oynanış kaydını durdur', 'Pause the gameplay recording') : T('Oynanış kaydını başlat', 'Play the gameplay recording'));
  };
  const sync = () => { if (wanted && seen) v.play().catch((e) => { if (e.name !== 'AbortError') { wanted = false; paint(); } }); else v.pause(); };
  b.hidden = false; paint();
  b.addEventListener('click', () => { wanted = !wanted; paint(); sync(); });
  document.addEventListener('oyun-acildi', () => v.pause());
  document.addEventListener('oyun-kapandi', sync);
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }, { threshold: 0.2 }).observe(v);
  else { seen = true; sync(); }
})();

// Telefondaki Sinyalbot sohbeti: mesajlar sırayla bir kez gelir. JS yoksa ya da hareket azaltma açıksa hepsi zaten görünür.
(() => {
  const roll = document.querySelector('.mini-roll');
  if (!roll || REDUCE.matches || !('IntersectionObserver' in window)) return;
  const msgs = [...roll.querySelectorAll('.mini-m')];
  const rest = (n) => msgs.slice(n).reduce((h, m) => h + m.offsetHeight, 0);
  const show = (n) => { roll.style.transform = n >= msgs.length ? '' : `translateY(${rest(n)}px)`; };
  roll.classList.add('still'); show(1);
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    roll.classList.remove('still');
    msgs.slice(1).forEach((_, i) => setTimeout(() => show(i + 2), 1800 * (i + 1)));
  }, { threshold: 0.4 });
  const img = roll.querySelector('img');
  const start = () => { roll.classList.add('still'); show(1); io.observe(roll.closest('.phone')); };
  if (img && !img.complete) { img.addEventListener('load', start, { once: true }); img.addEventListener('error', start, { once: true }); } else start();
})();

// Proje sayfasında okunan bölümü sayfa içi menüde göster
(() => {
  const links = [...document.querySelectorAll('.toc a')];
  if (!links.length) return;
  const secs = links.map((a) => document.getElementById(a.hash.slice(1)));
  let raf = 0;
  const mark = () => {
    raf = 0;
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let cur = -1;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= 180) cur = i; });
    if (atEnd) cur = links.length - 1;
    links.forEach((a, i) => { if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  addEventListener('scroll', () => { raf ||= requestAnimationFrame(mark); }, { passive: true });
  mark();
})();

// Grafik ipucu (aynı sayılar tabloda da var)
(() => {
  const bars = document.querySelectorAll('.chart [data-tip]');
  if (!bars.length) return;
  const tip = document.createElement('div');
  tip.className = 'chart-tip';
  tip.setAttribute('role', 'tooltip');
  document.body.append(tip);
  const hide = () => { tip.style.display = 'none'; };
  bars.forEach((el) => {
    const show = (x, y) => { tip.textContent = el.dataset.tip; tip.style.display = 'block'; tip.style.left = `${Math.max(8, Math.min(x + 12, innerWidth - 270))}px`; tip.style.top = `${y + 12}px`; };
    el.addEventListener('mousemove', (e) => show(e.clientX, e.clientY));
    el.addEventListener('mouseleave', hide);
  });
  addEventListener('scroll', hide, { passive: true });
})();

// Görünür olunca süzülme (yalnız ana sayfadaki proje blokları)
(() => {
  const items = document.querySelectorAll('[data-reveal]');
  const all = () => items.forEach((e) => e.classList.add('in'));
  if (REDUCE.matches || !('IntersectionObserver' in window)) { all(); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px 10% 0px' });
  items.forEach((e) => io.observe(e));
  setTimeout(() => { if (!document.querySelector('[data-reveal].in') && scrollY > 0) all(); }, 2500); // gözlemci çalışmazsa içerik gizli kalmasın
})();

// İmleç ışığı yalnız fareli cihazlarda
(() => {
  const s = document.querySelector('.spotlight');
  if (!s || REDUCE.matches || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let raf = 0;
  addEventListener('pointermove', (e) => {
    raf ||= requestAnimationFrame(() => { s.style.setProperty('--mx', `${e.clientX}px`); s.style.setProperty('--my', `${e.clientY}px`); s.classList.add('on'); raf = 0; });
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => s.classList.remove('on'));
})();

// Butonlarda tıklama dalgası
document.addEventListener('pointerdown', (e) => {
  if (REDUCE.matches) return;
  const el = e.target.closest('.btn:not(.ph-play), .nav-gh, .lang-switch, .proj-toggle, .nav-toggle');
  if (!el) return;
  const r = el.getBoundingClientRect();
  const d = Math.hypot(r.width, r.height) * 2;
  const s = document.createElement('span');
  s.className = 'ripple';
  s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  el.classList.add('ripple-host');
  el.append(s);
  s.addEventListener('animationend', () => s.remove());
}, { passive: true });

window.siteHazir = true; // js-on.js bunu görmezse sayfayı betiksiz hâline çevirir
