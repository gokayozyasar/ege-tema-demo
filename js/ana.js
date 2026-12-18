/* Ana sayfa: koleksiyon, tavan simülatörü, metraj hesaplayıcı, teklif formu */
(function () {
  'use strict';
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };
  var sayi = function (n, b) { return n.toLocaleString('tr-TR', { minimumFractionDigits: b || 0, maximumFractionDigits: b || 0 }); };
  // Tam adres: CSS değişkenindeki göreli url() stil dosyasına göre çözülür
  var desenUrl = function (d) { return 'url("' + new URL('img/desen/' + d + '.png', document.baseURI).href + '")'; };

  /* ---------------- Kahraman: en çok satanlar tam ekran slayt + dolma çubuğu ---------------- */
  // İlk slayt dışındakiler data-src ile gelir; sayfa yüklendikten sonra indirilir (ilk açılışta 1,3 MB daha az)
  var kYukle = function () { $$('#kahraman-gorsel img[data-src]').forEach(function (i) { i.src = i.getAttribute('data-src'); i.removeAttribute('data-src'); }); };
  if (document.readyState === 'complete') setTimeout(kYukle, 300); else window.addEventListener('load', function () { setTimeout(kYukle, 300); });
  var kSlaytlar = $$('#kahraman-gorsel img'), kEtiket = $('#kahraman-etiket'), kSayac = $('#kahraman-sayac');
  // Çubuklar görsellerden üretilir; tek görsel varsa sayaç gizli kalır
  var kCubukKutu = $('#kahraman-sayac .ks-cubuklar');
  if (kSayac && kCubukKutu && kSlaytlar.length > 1) {
    kSlaytlar.forEach(function (img, i) {
      var et = img.getAttribute('data-etiket') || '', b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(i === 0));
      b.title = et; b.setAttribute('aria-label', (i + 1) + '. görsel: ' + et); b.innerHTML = '<i></i>';
      kCubukKutu.appendChild(b);
      img.setAttribute('data-etiket', String(i + 1).padStart(2, '0') + '/' + String(kSlaytlar.length).padStart(2, '0') + ' · ' + et);
    });
    if (kEtiket) kEtiket.textContent = kSlaytlar[0].getAttribute('data-etiket');
    kSayac.hidden = false;
  }
  var kCubuklar = $$('#kahraman-sayac .ks-cubuklar button');
  var kSira = 0;
  if (kSlaytlar.length > 1 && kCubuklar.length === kSlaytlar.length) {
    var kSure = 4800, kGecen = 0, kSon = performance.now(), kDur = false, kTemizle = 0;
    // Sıradaki 2 görseli önden yükle (14 görseli aynı anda çekmeden sıfır bekleme)
    var kOndenYukle = function (indeks) {
      for (var k = 1; k <= 2; k++) {
        var s = kSlaytlar[(indeks + k) % kSlaytlar.length];
        if (s && s.loading !== 'eager') s.loading = 'eager';
      }
    };
    if (document.readyState === 'complete') setTimeout(function () { kOndenYukle(0); }, 120);
    else window.addEventListener('load', function () { setTimeout(function () { kOndenYukle(0); }, 120); }, { once: true });

    var kDolumYaz = function (oran) {
      var aktifI = $('i', kCubuklar[kSira]);
      if (aktifI) aktifI.style.setProperty('--dolum', oran.toFixed(4));
    };
    var kGec = function (yeni) {
      yeni = (yeni + kSlaytlar.length) % kSlaytlar.length;
      if (yeni === kSira) { kGecen = 0; kDolumYaz(0); return; }
      var eski = kSira;
      kSira = yeni; kGecen = 0;
      kOndenYukle(yeni);
      clearTimeout(kTemizle);
      kSlaytlar.forEach(function (img, i) {
        if (i !== eski && i !== yeni) img.classList.remove('aktif', 'onceki', 'ilk');
      });
      var eskiImg = kSlaytlar[eski], yeniImg = kSlaytlar[yeni];
      yeniImg.loading = 'eager';
      yeniImg.classList.remove('onceki', 'ilk');
      void yeniImg.offsetWidth;
      eskiImg.classList.remove('aktif', 'ilk');
      eskiImg.classList.add('onceki');
      yeniImg.classList.add('aktif');
      kTemizle = setTimeout(function () { eskiImg.classList.remove('onceki'); }, 1250);

      kCubuklar.forEach(function (b, i) {
        b.setAttribute('aria-selected', String(i === yeni));
        var cubukI = $('i', b);
        if (cubukI) cubukI.style.setProperty('--dolum', '0');
      });
      if (kEtiket) {
        kEtiket.classList.add('degis');
        setTimeout(function () {
          kEtiket.textContent = yeniImg.getAttribute('data-etiket') || '';
          kEtiket.classList.remove('degis');
        }, 140);
      }
    };
    kCubuklar.forEach(function (b, i) {
      b.addEventListener('click', function () { kSon = performance.now(); kGec(i); });
    });
    if (kSayac) {
      kSayac.addEventListener('mouseenter', function () { kDur = true; });
      kSayac.addEventListener('mouseleave', function () { kDur = false; kSon = performance.now(); });
      kSayac.addEventListener('focusin', function () { kDur = true; });
      kSayac.addEventListener('focusout', function () { kDur = false; kSon = performance.now(); });
    }
    document.addEventListener('visibilitychange', function () { kSon = performance.now(); });
    var kDongu = function (simdi) {
      var fark = Math.min(200, Math.max(0, simdi - kSon));
      kSon = simdi;
      if (!kDur && !document.hidden) {
        kGecen += fark;
        if (kGecen >= kSure) kGec(kSira + 1);
        else kDolumYaz(kGecen / kSure);
      }
      requestAnimationFrame(kDongu);
    };
    requestAnimationFrame(kDongu);
  }

  /* ---------------- Yorum şeritleri (Özyaşar düzeni) ---------------- */
  var YORUMLAR = window.YORUMLAR || [];
  if (YORUMLAR.length) {
    var RENK = ['#3b8beb', '#e2463a', '#22a55b', '#a855f7', '#e9a23b', '#0ea5a4', '#db2777', '#64748b'];
    var kacis = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var kart = function (y, i) {
      return '<article class="yorum-kart"><div class="ust-satir"><span class="yildizlar" role="img" aria-label="5 yıldız">' +
        new Array(6).join('<svg width="16" height="16" aria-hidden="true"><use href="#i-yildiz"/></svg>') +
        '</span><svg class="g" width="16" height="16" aria-hidden="true"><use href="#i-g"/></svg></div>' +
        '<p>“' + kacis(y.metin) + '”</p><div class="kisi"><span class="avatar" style="--a:' + RENK[i % RENK.length] + '">' +
        kacis(y.ad.charAt(0)) + '</span><span><b>' + kacis(y.ad) + '</b><small>Google yorumu</small></span></div></article>';
    };
    // İki şerit: yorumlar sırayla ikiye bölünür; kesintisiz kayması için her şerit iki kez yazılır
    $$('.akis').forEach(function (s, n) {
      var parca = YORUMLAR.filter(function (_, i) { return i % 2 === n; });
      if (!parca.length) parca = YORUMLAR;
      var html = parca.map(function (y, i) { return kart(y, i * 2 + n); }).join('');
      s.innerHTML = html + html.replace(/<article class="yorum-kart"/g, '<article class="yorum-kart" aria-hidden="true"');
      s.style.setProperty('--sure', Math.max(40, parca.length * 9) + 's');
      s.parentNode.hidden = false;
    });
  }

  /* ---------------- Koleksiyon ---------------- */
  var modeller = $$('.model');
  modeller.forEach(function (m) {
    var d = m.getAttribute('data-desen');
    if (d) m.style.setProperty('--m', desenUrl(d));
  });
  $$('.filtre button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.filtre button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      var s = b.getAttribute('data-suz');
      modeller.forEach(function (m) { m.hidden = s !== 'hepsi' && m.getAttribute('data-olcu') !== s; });
    });
  });

  /* Görsel büyütme */
  var buyut = $('#buyut'), buyutImg = $('#buyut img');
  function kapat() { buyut.hidden = true; document.body.style.overflow = ''; }
  $$('.model-gorsel').forEach(function (b) {
    b.addEventListener('click', function () {
      var img = $('img', b);
      buyutImg.src = img.src; buyutImg.alt = img.alt;
      buyut.hidden = false; document.body.style.overflow = 'hidden';
      $('button', buyut).focus();
    });
  });
  buyut.addEventListener('click', function (e) { if (e.target !== buyutImg) kapat(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !buyut.hidden) kapat(); });

  /* ---------------- Simülatör ---------------- */
  var DESENLER = modeller.filter(function (m) { return m.getAttribute('data-desen'); }).map(function (m) {
    return { id: m.getAttribute('data-desen'), ad: m.getAttribute('data-ad'), olcu: m.getAttribute('data-olcu') };
  });
  var sahne = $('#sim-sahne'), secim = { desen: DESENLER[0], renk: 'Siyah', isik: 'Sıcak', renkKod: 'siyah', isikKod: 'sicak' };
  var desenKutu = $('#desen-sec');
  DESENLER.forEach(function (d, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-pressed', i === 0);
    b.setAttribute('aria-label', d.ad + ' ' + d.olcu + '×' + d.olcu);
    b.title = d.ad + ' · ' + d.olcu + '×' + d.olcu;
    b.style.setProperty('--m', desenUrl(d.id));
    b.innerHTML = '<i></i>';
    b.addEventListener('click', function () { desenSec(d); });
    desenKutu.appendChild(b);
  });
  function olcuYazi(o) { return o === '30' ? '30×30 Clip-in' : '60×60 T24'; }
  function desenSec(d) {
    secim.desen = d;
    $$('button', desenKutu).forEach(function (b, i) { b.setAttribute('aria-pressed', DESENLER[i] === d); });
    sahne.style.setProperty('--m', desenUrl(d.id));
    sahne.setAttribute('data-olcu', d.olcu); // 60×60: görünür T24 profili, 30×30: ince clip-in derzi
    $('#sim-ad').innerHTML = d.ad + '<small>' + d.olcu + '×' + d.olcu + ' cm · ' + (d.olcu === '30' ? 'Clip-in' : 'T24') + ' sistem</small>';
    $('#sim-etiket-ad').textContent = d.ad;
    $('#sim-etiket-olcu').textContent = olcuYazi(d.olcu);
    simWa(); simFoto();
  }
  $$('#renk-sec button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#renk-sec button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      sahne.style.setProperty('--renk', b.getAttribute('data-renk'));
      sahne.classList.toggle('acik-panel', b.hasAttribute('data-acik'));
      secim.renk = b.textContent.trim(); secim.renkKod = b.getAttribute('data-kod'); simWa(); simFoto();
    });
  });
  $$('#isik-sec button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#isik-sec button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      var i = b.getAttribute('data-isik');
      sahne.classList.toggle('kapali', i === 'kapali');
      if (i !== 'kapali') { sahne.style.setProperty('--isik', i); sahne.style.setProperty('--isik2', b.getAttribute('data-isik2')); }
      secim.isik = b.textContent.trim(); secim.isikKod = b.getAttribute('data-kod'); simWa(); simFoto();
    });
  });
  /* Simülatör: hazır fotoğraf (en gerçekçi). Her desen için Gemini'nin ürettiği BEYAZ panelli fotoğraf img/sim/<desen>-beyaz.webp;
     python araclar/sim_maske_uret.py ondan delik (-isik.png) ve panel (-panel.png) maskelerini çıkarır. Panel rengi ve ışık rengi
     bu maskelerle boyanır (css "Simülatör hazır fotoğraf kipi"). Desen adı SIM_FOTO listesine eklenir; listede olmayan desende çizilen tavan. */
  var SIM_FOTO = ['damla-30', 'selcuklu-lale-30', 'selcuklu-lale-60', 'selcuklu-rumi-60', 'anadolu-gunesi-30', 'anadolu-gunesi-60', 'lotus-30', 'lalezar-30', 'yonca-30', 'yonca-60', 'zenit-30', 'akustik-60', 'duz-petek-60'];
  var simKatman = $('#sim-katman'), simFotoSira = 0;
  var simUrl = function (ad) { return new URL('img/sim/' + ad, document.baseURI).href; };
  // Görseli indirip çözer; çözülmeden gösterilen maske bir an boş (beyaz panel) görünüyordu
  var simCoz = function (u) {
    var im = new Image(); im.src = u;
    return (im.decode ? im.decode() : new Promise(function (r) { im.onload = im.onerror = r; })).catch(function () {});
  };
  function simKatmanKur(k, d) {
    k.setAttribute('data-desen', d);
    k.style.setProperty('--m-panel', 'url("' + simUrl(d + '-panel.png') + '")');
    k.style.setProperty('--m-isik', 'url("' + simUrl(d + '-isik.png') + '")');
    k.querySelector('.sim-hazir').src = simUrl(d + '-beyaz.webp');
  }
  // Fotoğraf ve maskeler (~800 KB) simülatöre yaklaşınca indirilir; ilk açılışı yavaşlatmasın
  var simGorundu = !('IntersectionObserver' in window);
  if (!simGorundu && sahne) new IntersectionObserver(function (g, o) {
    if (g.some(function (x) { return x.isIntersecting; })) { o.disconnect(); simGorundu = true; simFoto(); }
  }, { rootMargin: '900px 0px' }).observe(sahne);
  function simFoto() {
    if (!simKatman || !sahne || !simGorundu) return;
    sahne.setAttribute('data-foto-renk', secim.renkKod);
    sahne.setAttribute('data-foto-isik', secim.isikKod);
    var d = secim.desen.id, fotolu = sahne.classList.contains('fotolu');
    if (SIM_FOTO.indexOf(d) < 0) { sahne.classList.remove('fotolu'); simFotoSira++; return; }
    if (fotolu && simKatman.getAttribute('data-desen') === d) return;
    var sira = ++simFotoSira;
    Promise.all([simCoz(simUrl(d + '-beyaz.webp')), simCoz(simUrl(d + '-panel.png')), simCoz(simUrl(d + '-isik.png'))]).then(function () {
      if (sira !== simFotoSira) return;
      if (!sahne.classList.contains('fotolu')) { simKatmanKur(simKatman, d); sahne.classList.add('fotolu'); return; }
      // Yeni deseni eskisinin üstünde hazırla, çözülünce yumuşakça bindir, sonra eskisini kaldır
      var eski = simKatman, yeni = eski.cloneNode(true);
      yeni.removeAttribute('id'); yeni.classList.add('yeni');
      simKatmanKur(yeni, d);
      var img = yeni.querySelector('.sim-hazir');
      var goster = function () {
        if (sira !== simFotoSira) return;
        eski.after(yeni); simKatman = yeni;
        requestAnimationFrame(function () { requestAnimationFrame(function () { yeni.classList.remove('yeni'); }); });
        setTimeout(function () { if (eski !== simKatman) eski.remove(); }, 500);
      };
      (img.decode ? img.decode() : Promise.resolve()).then(goster, goster);
    });
  }
  /* Simülatör: tavanımızı fotoğraftaki gri göbeğin dört köşesine perspektifle oturt (css "Tavan simülatörü" notu) */
  var simAlan = $('#sim-alan');
  var GOBEK = [[318, 118], [1681, 118], [1314, 482], [684, 482]], FOTO_W = 2000, FOTO_H = 1125, ALAN_W = 1400, ALAN_H = 1470;
  function simYerlestir() {
    var W = sahne.clientWidth, H = sahne.clientHeight;
    if (!W || !H) return;
    var s = Math.max(W / FOTO_W, H / FOTO_H), ox = (W - FOTO_W * s) / 2, oy = (H - FOTO_H * s) * 0.3;
    var mx = (GOBEK[0][0] + GOBEK[1][0]) / 2, my = (GOBEK[0][1] + GOBEK[2][1]) / 2;
    var q = GOBEK.map(function (p) { // kenarda gri çizgi kalmasın diye 2 px dışa taşır
      var dx = p[0] - mx, dy = p[1] - my, l = Math.sqrt(dx * dx + dy * dy) || 1;
      return [ox + (p[0] + dx / l * 2) * s, oy + (p[1] + dy / l * 2) * s];
    });
    var x0 = q[0][0], y0 = q[0][1], x1 = q[1][0], y1 = q[1][1], x2 = q[2][0], y2 = q[2][1], x3 = q[3][0], y3 = q[3][1];
    var dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    var den = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / den, h = (dx1 * dy3 - dx3 * dy1) / den;
    var a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
    simAlan.style.transform = 'matrix3d(' + [a / ALAN_W, d / ALAN_W, 0, g / ALAN_W, b / ALAN_H, e / ALAN_H, 0, h / ALAN_H, 0, 0, 1, 0, x0, y0, 0, 1].join(',') + ')';
    simAlan.classList.add('hazir');
  }
  if (simAlan) {
    simYerlestir();
    if (window.ResizeObserver) new ResizeObserver(simYerlestir).observe(sahne); else window.addEventListener('resize', simYerlestir);
  }
  function simWa() {
    var a = $('#sim-wa');
    a.href = waLink('Merhaba, sitenizdeki simülatörde şu tavanı beğendim: ' + secim.desen.ad + ' ' + olcuYazi(secim.desen.olcu) +
      ', ' + secim.renk.toLowerCase() + ' panel, ' + secim.isik.toLowerCase() + ' arka ışık. Fiyat ve stok bilgisi alabilir miyim?');
    a.target = '_blank'; a.rel = 'noopener';
  }
  // Koleksiyondan "Tavanında dene"
  $$('.model-dene').forEach(function (b) {
    b.addEventListener('click', function () {
      var m = b.closest('.model');
      if (b.hasAttribute('data-sor')) {
        window.open(waLink('Merhaba, ' + m.getAttribute('data-ad') + ' ' + olcuYazi(m.getAttribute('data-olcu')) + ' panel hakkında bilgi almak istiyorum.'), '_blank', 'noopener');
        return;
      }
      var d = DESENLER.filter(function (x) { return x.id === m.getAttribute('data-desen'); })[0];
      desenSec(d);
      $('#simulator').scrollIntoView({ behavior: 'smooth' });
    });
  });
  desenSec(DESENLER[0]);
  // Kahramandaki "Tavanını online dene" düğmesi o an ekranda görünen deseni ve panel rengini simülatöre taşır
  var kDene = $('#kahraman-dene');
  if (kDene && kSlaytlar.length) {
    kDene.addEventListener('click', function () {
      var aktifSlayt = kSlaytlar[kSira];
      var dId = aktifSlayt && aktifSlayt.getAttribute('data-desen');
      var hedef = dId && DESENLER.filter(function (x) { return x.id === dId; })[0];
      if (hedef) desenSec(hedef);
      var acikMi = aktifSlayt && aktifSlayt.hasAttribute('data-acik');
      var renkBtn = $('#renk-sec button' + (acikMi ? '[data-acik]' : ':not([data-acik])'));
      if (renkBtn) renkBtn.click();
    });
  }

  /* ---------------- Metraj hesaplayıcı ----------------
     Katsayılar firmanın "EGE TEMA YAPI HESAPLAMA SİSTEMİ.xlsx" dosyasından (TAŞIYICI SİSTEM ANALİZLİ HESAP sayfası, 2026-12-18):
     profil için m² başına metre (adet = m² × katsayı / boy), aksesuar için m² başına adet. Paket içi adetler HESAPLAMA sayfasından.
     Fire sabit %3 (Burak Bey, 2026-12-18), yalnız panele eklenir; profil ve aksesuar Excel'deki gibi m² üzerinden. */
  var PANEL = {
    t24: DESENLER.filter(function (d) { return d.olcu === '60'; }).map(function (d) { return { ad: 'THEMA ' + d.ad + ' 60×60', paket: 18 }; })
      .concat([{ ad: 'Karopan 60×60', paket: 10 }, { ad: 'PVC 60×60', paket: 20 }, { ad: 'Metal lay-in 60×60' }]),
    clip: DESENLER.filter(function (d) { return d.olcu === '30'; }).map(function (d) { return { ad: 'THEMA ' + d.ad + ' 30×30', paket: 54 }; })
      .concat([{ ad: 'THEMA Düz Petek 30×30', paket: 54 }, { ad: 'Egemat 30×30 Clip-in', paket: 62 }, { ad: 'Favori 30×30 Clip-in', paket: 60 }]),
    clip60: [{ ad: 'Favori 60×60 Clip-in', paket: 24 }, { ad: 'Metal Clip-in 60×60 (diğer)' }]
  };
  var SISTEM = {
    t24: { panelM2: 0.36, ad: '60×60 panel', kalem: [
      ['T24 ana taşıyıcı 3,60 m', 0.83, 3.6, 25], ['T24 tali taşıyıcı 1,20 m', 1.66, 1.2, 50], ['T24 tali taşıyıcı 0,60 m', 0.83, 0.6, 75],
      ['L köşe profili 3 m', 0.5, 3, 50], ['Askı teli', 0.7], ['Çiftli yay', 0.7], ['Çelik dübel', 0.7]] },
    clip: { panelM2: 0.09, ad: '30×30 panel', kalem: [
      ['Clip-in taşıyıcı (omega) 3 m', 3.5, 3, 24], ['Clip-in C köşe profili 3 m', 0.5, 3, 24], ['Clip-in ekleme parçası', 0.3],
      ['Clip-in askı maşası', 0.5], ['Clip-in birleştirme klipsi', 2], ['Clip-in kenar takozu', 1.5], ['Askı teli 50 cm', 0.5], ['Çelik dübel', 0.5]] },
    clip60: { panelM2: 0.36, ad: '60×60 panel', kalem: [
      ['Clip-in taşıyıcı (omega) 3 m', 2.5, 3, 24], ['Clip-in C köşe profili 3 m', 0.5, 3, 24], ['Clip-in ekleme parçası', 0.45],
      ['Clip-in askı maşası', 0.7], ['Clip-in birleştirme klipsi', 1.39], ['Clip-in kenar takozu', 1.5], ['Askı teli 50 cm', 0.7], ['Çelik dübel', 0.7]] }
  };
  var hEn = $('#h-en'), hBoy = $('#h-boy'), hM2 = $('#h-m2'), hSis = $('#h-sistem'), hDes = $('#h-desen'), hFire = $('#h-fire');
  var sonList = [];
  function panelDoldur() {
    var once = hDes.value;
    hDes.innerHTML = PANEL[hSis.value].map(function (p) { return '<option>' + p.ad + '</option>'; }).join('');
    if ([].some.call(hDes.options, function (o) { return o.value === once; })) hDes.value = once;
  }
  var sayiOku = function (e) { return Math.max(0, parseFloat(String(e.value).replace(',', '.')) || 0); };
  // "12 adet = 1 kutu + 0" gibi; Excel'deki kutu/adet ayrımı
  function kutuYazi(adet, paket, birim) {
    if (!paket || adet < paket) return '';
    var k = Math.floor(adet / paket), r = adet - k * paket;
    return k + ' ' + birim + (r ? ' + ' + r + ' adet' : '') + ' (' + birim + ' içi ' + paket + ')';
  }
  function hesapla() {
    var en = sayiOku(hEn), boy = sayiOku(hBoy), m2 = sayiOku(hM2);
    var alan = m2 > 0 ? m2 : en * boy;
    hEn.disabled = hBoy.disabled = m2 > 0;
    var f = 1 + parseFloat(hFire.value), sis = SISTEM[hSis.value];
    var p = PANEL[hSis.value][hDes.selectedIndex] || {};
    var panel = Math.ceil(alan * f / sis.panelM2);
    sonList = [[hDes.value, panel, kutuYazi(panel, p.paket, 'paket') || sis.ad + ' · %3 fire dahil']];
    sis.kalem.forEach(function (k) {
      var adet = Math.ceil(alan * k[1] / (k[2] || 1) - 1e-9);
      sonList.push([k[0], adet, k[2] ? kutuYazi(adet, k[3], 'kutu') || 'm² başına ' + sayi(k[1], 2) + ' m' : 'm² başına ' + sayi(k[1], 2) + ' adet']);
    });
    $('#s-alan').textContent = sayi(alan, 1);
    $('#s-panel').textContent = sayi(panel);
    $('#s-panel-ad').textContent = 'adet ' + sis.ad;
    $('#s-paket').textContent = p.paket ? sayi(Math.ceil(panel / p.paket)) : '–';
    $('#s-paket-ad').textContent = p.paket ? 'paket panel (' + p.paket + '’li)' : 'paket (soruyoruz)';
    $('#s-liste').innerHTML = sonList.map(function (s) { return '<tr><td>' + s[0] + '<small>' + s[2] + '</small></td><td>' + sayi(s[1]) + '</td></tr>'; }).join('');
    var olcu = m2 > 0 ? sayi(alan, 1) + ' m²' : sayi(en, 2) + ' × ' + sayi(boy, 2) + ' m = ' + sayi(alan, 1) + ' m²';
    var mesaj = 'Merhaba, sitenizdeki hesaplayıcıyla ön liste çıkardım (' + olcu + ', ' + hSis.options[hSis.selectedIndex].text + '):\n' +
      sonList.map(function (s) { return '• ' + s[0] + ': ' + sayi(s[1]) + ' adet'; }).join('\n') + '\nFiyat alabilir miyim?';
    var a = $('#hesap-wa'); a.href = waLink(mesaj); a.target = '_blank'; a.rel = 'noopener';
  }
  hSis.addEventListener('change', function () { panelDoldur(); hesapla(); });
  [hEn, hBoy, hM2, hDes, hFire].forEach(function (e) { e.addEventListener('input', hesapla); e.addEventListener('change', hesapla); });
  $('#hesap-form').addEventListener('submit', function (e) { e.preventDefault(); });
  panelDoldur(); hesapla();

  /* Ürün kartından teklif formuna */
  $$('[data-urun]').forEach(function (a) {
    a.addEventListener('click', function () { $('#t-urun').value = a.getAttribute('data-urun'); });
  });

  /* ---------------- Teklif formu → WhatsApp ---------------- */
  $('#teklif').addEventListener('submit', function (e) {
    e.preventDefault();
    var ad = $('#t-ad');
    if (!ad.value.trim()) { ad.focus(); ad.setAttribute('aria-invalid', 'true'); return; }
    ad.removeAttribute('aria-invalid');
    var satirlar = ['Merhaba, teklif almak istiyorum.', 'Ad: ' + ad.value.trim()];
    if ($('#t-yer').value.trim()) satirlar.push('Yer: ' + $('#t-yer').value.trim());
    satirlar.push('Ürün: ' + $('#t-urun').value);
    if ($('#t-m2').value) satirlar.push('Alan: ' + $('#t-m2').value + ' m²');
    satirlar.push('Ben: ' + $('#t-tip').value);
    if ($('#t-not').value.trim()) satirlar.push('Not: ' + $('#t-not').value.trim());
    window.open(waLink(satirlar.join('\n')), '_blank', 'noopener');
  });
})();
