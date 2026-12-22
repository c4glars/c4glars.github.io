document.documentElement.classList.add('js');
addEventListener('load', () => { if (!window.siteHazir) document.documentElement.classList.remove('js'); }); // site.js yüklenemezse içerik gizli kalmasın
