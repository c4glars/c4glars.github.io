// caglars.pages.dev — küçük, bağımlılıksız etkileşimler
(() => {
  // Mobil menü
  const btn = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  if (btn && nav) {
    const use = btn.querySelector('use');
    const set = (open) => {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      const en = document.documentElement.lang === 'en';
      btn.setAttribute('aria-label', open ? (en ? 'Close menu' : 'Menüyü kapat') : (en ? 'Open menu' : 'Menüyü aç'));
      if (use) use.setAttribute('href', open ? '/assets/icons.svg?v=4#i-x' : '/assets/icons.svg?v=4#i-menu');
    };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); }
    });
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    window.matchMedia('(min-width: 1181px)').addEventListener('change', (m) => { if (m.matches) set(false); });
  }

  // Galeri büyütme (yerel <dialog>, klavye ve Esc destekli)
  const dlg = document.querySelector('dialog.lightbox');
  if (dlg) {
    const img = dlg.querySelector('img');
    const cap = dlg.querySelector('p');
    let opener = null;
    document.querySelectorAll('[data-full]').forEach((b) => {
      b.addEventListener('click', () => {
        if (typeof dlg.showModal !== "function") { window.open(b.dataset.full, "_blank", "noopener"); return; }  // eski tarayıcı: görseli yeni sekmede aç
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
  }

  // Ağır animasyon/videoyu yalnız tıklanınca yükle
  document.querySelectorAll('[data-load]').forEach((b) => {
    b.addEventListener('click', () => {
      const im = new Image();
      im.src = b.dataset.load;
      im.alt = b.dataset.alt || '';
      im.width = 360; im.height = 640;
      const box = b.parentElement;
      box.replaceChildren(im);
      box.setAttribute('aria-live', 'polite');
    }, { once: true });
  });

  // Grafik ipucu (fare ve klavye odağı)
  const tip = document.createElement('div');
  tip.className = 'chart-tip';
  tip.setAttribute('role', 'tooltip');
  document.body.append(tip);
  document.querySelectorAll('.chart [data-tip]').forEach((el) => {
    const show = (x, y) => { tip.textContent = el.dataset.tip; tip.style.display = 'block'; tip.style.left = Math.min(x + 12, innerWidth - 270) + 'px'; tip.style.top = (y + 12) + 'px'; };
    el.addEventListener('mousemove', (e) => show(e.clientX, e.clientY));
    el.addEventListener('mouseleave', () => { tip.style.display = 'none'; });
    el.addEventListener('focus', () => { const r = el.getBoundingClientRect(); show(r.left, r.bottom); });
    el.addEventListener('blur', () => { tip.style.display = 'none'; });
  });
})();

// v2: görünür olunca süzülme + imleç ışığı
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Proje sayfalarında bölümleri ve liste öğelerini otomatik işaretle
  document.querySelectorAll('.p-section, .shot, .timeline li, .flow li, .status-list li, .facts > div, .chart').forEach((el) => {
    if (el.hasAttribute('data-reveal')) return;
    el.setAttribute('data-reveal', '');
    const sibs = [...el.parentElement.children].filter((c) => c.tagName === el.tagName);
    if (sibs.length > 1) el.style.setProperty('--d', String(Math.min(sibs.indexOf(el), 6)));
  });
  const items = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) { items.forEach((e) => e.classList.add('in')); }
  else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const t = en.target;
        t.classList.add('in'); io.unobserve(t);
        // Süzülme bitince işareti kaldır: kartların kendi hover hareketi geri gelsin
        const done = (ev) => { if (ev.target !== t || ev.propertyName !== 'opacity') return; t.removeAttribute('data-reveal'); t.classList.remove('in'); t.removeEventListener('transitionend', done); };
        t.addEventListener('transitionend', done);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach((e) => io.observe(e));
    // Güvenlik: gözlemci bir sebeple hiç çalışmazsa (arka plan sekmesi, eski tarayıcı) içerik gizli kalmasın
    setTimeout(() => {
      document.querySelectorAll('[data-reveal]:not(.in)').forEach((e) => {
        if (e.getBoundingClientRect().top < innerHeight * 1.2) { e.classList.add('in'); io.unobserve(e); }
      });
    }, 1800);
  }
  // İmleç ışığı yalnız fareli cihazlarda
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let s = document.querySelector('.spotlight');
    if (!s) { s = document.createElement('div'); s.className = 'spotlight'; s.setAttribute('aria-hidden', 'true'); document.body.prepend(s); }
    let raf = 0;
    addEventListener('pointermove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => { s.style.setProperty('--mx', e.clientX + 'px'); s.style.setProperty('--my', e.clientY + 'px'); s.classList.add('on'); raf = 0; });
    }, { passive: true });
    document.addEventListener('pointerleave', () => s.classList.remove('on'));
  }
})();

// v4: menüde yana açılıp kapanan "Projelerim" grubu (her açılışta açık başlar)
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

// v8: butonlarda tıklama dalgası
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.btn, .nav-gh, .lang-switch, .proj-toggle, .nav-toggle');
    if (!el) return;
    const r = el.getBoundingClientRect();
    const d = Math.hypot(r.width, r.height) * 2;
    const s = document.createElement('span');
    s.className = 'ripple';
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    el.classList.add('ripple-host');
    el.appendChild(s);
    s.addEventListener('animationend', () => s.remove());
  }, { passive: true });
})();
