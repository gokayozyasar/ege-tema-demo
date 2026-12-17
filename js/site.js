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

  /* ---- Tasarım seçici (geçici; css/stiller.css). Karar verilince bu bölüm silinir. ---- */
  var STILLER = [
    { id: '', ad: 'Mevcut', not: 'Şimdiki tasarım', renk: 'linear-gradient(135deg,#f5f3ef 50%,#c9a46a 50%)' },
    { id: 'galeri', ad: 'A · Galeri', not: 'Açık taş, ince çizgi, köşesiz', renk: 'linear-gradient(135deg,#f4f2ee 50%,#151515 50%)' },
    { id: 'isik', ad: 'B · Işık', not: 'Koyu sahne, parlayan desenler', renk: 'radial-gradient(circle,#f6c477 25%,#0b0b0c 70%)' },
    { id: 'desen', ad: 'C · Desen evi', not: 'Petrol yeşili, krem, pirinç', renk: 'linear-gradient(135deg,#13262b 50%,#d7bd8c 50%)' },
    { id: 'modern', ad: 'D · Modern', not: 'Aynı renkler, yeni düzen', renk: 'conic-gradient(#17171a 0 25%,#f5f3ef 0 50%,#c9a46a 0 75%,#ece8e1 0)' }
  ];
  var kGorsel = document.querySelector('.kahraman-gorsel img'), kIlk = kGorsel && [kGorsel.getAttribute('src'), kGorsel.width, kGorsel.height, kGorsel.alt];
  var sim = document.getElementById('simulator'), simYer = sim && document.createComment('simulator');
  if (sim) sim.parentNode.insertBefore(simYer, sim);
  function stilUygula(s) {
    if (s) d.setAttribute('data-stil', s); else d.removeAttribute('data-stil');
    try { localStorage.setItem('stil', s || 'mevcut'); } catch (x) { /* gizli sekme */ }
    // Işık: simülatör kahramanın hemen altına (marka şeridinden sonra) çıkar
    if (sim) {
      var serit = document.querySelector('.markalar');
      if (s === 'isik' && serit) serit.after(sim); else simYer.after(sim);
    }
    liste && liste.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-s') === (s || '')));
    });
    // D · Modern: kahramanda ışıklı Selçuklu Rumi tavan
    if (kGorsel) {
      var m = s === 'modern';
      kGorsel.src = m ? 'img/foto/kahraman-rumi.webp' : kIlk[0];
      kGorsel.width = m ? 1120 : kIlk[1]; kGorsel.height = m ? 1376 : kIlk[2];
      kGorsel.alt = m ? 'Arkadan aydınlatılmış Selçuklu Rumi desenli THEMA asma tavan' : kIlk[3];
    }
    if (etiket) etiket.textContent = (STILLER.filter(function (x) { return x.id === (s || ''); })[0] || STILLER[0]).ad;
  }
  var kap = document.createElement('div'), etiket, liste;
  kap.className = 'stil-sec';
  kap.innerHTML = '<button type="button" aria-expanded="false" aria-controls="stil-liste">Tasarım: <b></b></button>' +
    '<div class="stil-liste" id="stil-liste" hidden><p>Sitenin görünümünü deneyin. Seçim bu tarayıcıda hatırlanır.</p></div>';
  etiket = kap.querySelector('b'); liste = kap.querySelector('.stil-liste');
  STILLER.forEach(function (x) {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('data-s', x.id);
    b.innerHTML = '<i style="background:' + x.renk + '"></i>' + x.ad + '<small>' + x.not + '</small>';
    b.addEventListener('click', function () { stilUygula(x.id); });
    liste.appendChild(b);
  });
  var ac = kap.firstChild;
  ac.addEventListener('click', function () {
    var a = liste.hidden; liste.hidden = !a; ac.setAttribute('aria-expanded', String(a));
  });
  document.addEventListener('click', function (e) { if (!kap.contains(e.target)) { liste.hidden = true; ac.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { liste.hidden = true; ac.setAttribute('aria-expanded', 'false'); } });
  document.body.appendChild(kap);
  stilUygula(d.getAttribute('data-stil') || '');

  /* Yana kayan koleksiyon okları (D · Modern) */
  var kol = document.getElementById('koleksiyon-liste');
  document.querySelectorAll('.kol-ok button').forEach(function (b) {
    b.addEventListener('click', function () {
      var m = kol && kol.querySelector('.model:not([hidden])');
      if (m) kol.scrollBy({ left: (+b.getAttribute('data-yon')) * (m.offsetWidth + 14) * 2, behavior: 'smooth' });
    });
  });
})();
