/* Ege Tema Yapı · ortak betik (bütün sayfalar). Çerez yok, dış servis yok.
   Tema, <head> içindeki küçük betikle (tema-betik) sayfa çizilmeden seçilir: İzmir'de güneş doğunca gündüz,
   batınca gece. Düğmeyle seçilen tema bir sonraki doğuş/batışa kadar hatırlanır (Özyaşar Sigorta ile aynı). */
(function () {
  'use strict';

  /* ---- İşletme bilgileri (Google İşletme kaydıyla aynı; 2026-12-17) ---- */
  var ISLETME = window.ISLETME = {
    tel: '905320550353',
    // 0=Pazar … 6=Cumartesi; [açılış, kapanış] dakika (Türkiye saati)
    saatler: { 1: [450, 1110], 2: [450, 1110], 3: [450, 1110], 4: [450, 1110], 5: [450, 1110], 6: [450, 900] }
  };

  window.waLink = function (mesaj) {
    return 'https://wa.me/' + ISLETME.tel + (mesaj ? '?text=' + encodeURIComponent(mesaj) : '');
  };

  var d = document.documentElement;

  /* Hazır mesajlı WhatsApp bağlantıları: <a data-wa="mesaj"> */
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = window.waLink(a.getAttribute('data-wa')); a.target = '_blank'; a.rel = 'noopener';
  });

  /* ---- Tema düğmesi ---- */
  function temaUygula(t) {
    d.setAttribute('data-tema', t);
    d.style.colorScheme = t === 'gunduz' ? 'light' : 'dark';
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = t === 'gunduz' ? '#f4f6f9' : '#0b0d10';
    document.querySelectorAll('.tema-dugme').forEach(function (b) {
      var y = t === 'gunduz' ? 'Gece moduna geç' : 'Gündüz moduna geç';
      b.setAttribute('aria-label', y); b.title = y;
    });
  }
  temaUygula(d.getAttribute('data-tema') || 'gece');
  document.querySelectorAll('.tema-dugme').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = d.getAttribute('data-tema') === 'gunduz' ? 'gece' : 'gunduz';
      temaUygula(t);
      try {
        var bitis = window.egeGunes ? window.egeGunes(Date.now()).sonraki : Date.now() + 432e5;
        localStorage.setItem('tema', JSON.stringify({ t: t, bitis: bitis }));
      } catch (x) { /* gizli sekme: yalnız bu sayfada geçerli */ }
    });
  });

  /* ---- Üst menü: kaydırınca arka plan ---- */
  var ust = document.querySelector('.ust');
  function ustGuncelle() {
    if (!ust) return;
    var mmAcik = mm && !mm.hasAttribute('hidden');
    ust.classList.toggle('dolu', window.scrollY > 30 || ust.hasAttribute('data-hep-dolu') || mmAcik);
  }
  var md = document.querySelector('.menu-dugme'), mm = document.getElementById('mobil-menu');
  ustGuncelle();
  window.addEventListener('scroll', ustGuncelle, { passive: true });
  if (md && mm) {
    md.addEventListener('click', function () {
      var acik = mm.hasAttribute('hidden');
      mm.toggleAttribute('hidden', !acik);
      md.setAttribute('aria-expanded', acik);
      ustGuncelle();
    });
    mm.addEventListener('click', function (e) {
      if (e.target.closest('a')) { mm.setAttribute('hidden', ''); md.setAttribute('aria-expanded', 'false'); ustGuncelle(); }
    });
  }

  /* ---- Üst menü sığdırma: sığmayan başlıklar sondan gizlenir, o zaman hamburger görünür (içinde hepsi var) ---- */
  var menu = document.querySelector('.menu'), ustIc = document.querySelector('.ust-ic');
  function menuSigdir() {
    if (!menu || !ustIc || !ust) return;
    var ogeler = [].slice.call(menu.children);
    ogeler.forEach(function (e) { e.classList.remove('sigmaz'); });
    ust.classList.remove('menu-eksik');
    if (getComputedStyle(menu).display === 'none') return;
    function tasiyor() { return ustIc.scrollWidth > ustIc.clientWidth + 1; }
    if (!tasiyor()) return;
    ust.classList.add('menu-eksik');
    for (var i = ogeler.length - 1; i >= 0 && tasiyor(); i--) ogeler[i].classList.add('sigmaz');
  }
  var sigdirBekle;
  window.addEventListener('resize', function () { cancelAnimationFrame(sigdirBekle); sigdirBekle = requestAnimationFrame(menuSigdir); });
  menuSigdir();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(menuSigdir);

  /* ---- Ürün açılır menüleri (masaüstü): tıklayınca aç/kapa, dışarı tıklayınca ve Esc ile kapan ---- */
  var acilirlar = document.querySelectorAll('.acilir>button');
  function acilirKapat(haric) {
    acilirlar.forEach(function (b) { if (b !== haric) b.setAttribute('aria-expanded', 'false'); });
  }
  acilirlar.forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      acilirKapat(b);
      b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') === 'true' ? 'false' : 'true');
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.acilir')) acilirKapat(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') acilirKapat(); });

  /* ---- Belirme animasyonu ---- */
  var belirler = document.querySelectorAll('.belir');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (gs) {
      gs.forEach(function (g) { if (g.isIntersecting) { g.target.classList.add('gorundu'); io.unobserve(g.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    belirler.forEach(function (b) { io.observe(b); });
  } else belirler.forEach(function (b) { b.classList.add('gorundu'); });

  /* ---- Açık / kapalı durumu (menü rozeti ve adres satırları) ---- */
  try {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    var gun = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
    var dk = (+o.hour % 24) * 60 + (+o.minute);
    var s = ISLETME.saatler[gun];
    var acik = !!s && dk >= s[0] && dk < s[1];
    document.querySelectorAll('[data-durum]').forEach(function (e) {
      e.textContent = acik ? 'Şu an açık' : 'Şu an kapalı';
      e.className = 'durum ' + (acik ? 'acik' : 'kapali-d');
      e.hidden = false;
    });
    document.querySelectorAll('.acik-rozet').forEach(function (e) {
      e.textContent = acik ? 'Açık' : 'Kapalı';
      e.classList.add(acik ? 'acik' : 'kapali-d');
      e.title = acik ? 'Şu an açığız' : 'Şu an kapalıyız';
      e.hidden = false;
    });
  } catch (x) { /* eski tarayıcı: durum gösterilmez */ }

  /* ---- Yıl ---- */
  document.querySelectorAll('[data-yil]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
})();
