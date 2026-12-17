/* Ana sayfa: koleksiyon, tavan simülatörü, metraj hesaplayıcı, teklif formu */
(function () {
  'use strict';
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };
  var sayi = function (n, b) { return n.toLocaleString('tr-TR', { minimumFractionDigits: b || 0, maximumFractionDigits: b || 0 }); };
  // Tam adres: CSS değişkenindeki göreli url() stil dosyasına göre çözülür
  var desenUrl = function (d) { return 'url("' + new URL('img/desen/' + d + '.png', document.baseURI).href + '")'; };

  /* ---------------- Kahraman 14 desen tam ekran slayt + dolma çubuğu ---------------- */
  var kSlaytlar = $$('#kahraman-gorsel img'), kCubuklar = $$('#kahraman-sayac .ks-cubuklar button'), kEtiket = $('#kahraman-etiket'), kSayac = $('#kahraman-sayac');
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
      return '<article class="yorum-kart"><div class="ust-satir"><span class="yildizlar" aria-label="5 yıldız">' +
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
  var sahne = $('#sim-sahne'), secim = { desen: DESENLER[0], renk: 'Siyah', isik: 'Sıcak' };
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
    // 60×60 panel, 30×30’un iki katı büyüklükte görünür
    var kucuk = window.matchMedia('(max-width:640px)').matches;
    /* 30×30 karo gerçek oranın (yarısı) ~1,5 katı çizilir: perspektifte çok sık görünmesin (kullanıcı isteği) */
    sahne.style.setProperty('--k', (d.olcu === '30' ? (kucuk ? 104 : 156) : (kucuk ? 140 : 208)) + 'px');
    $('#sim-ad').innerHTML = d.ad + '<small>' + d.olcu + '×' + d.olcu + ' cm · ' + (d.olcu === '30' ? 'Clip-in' : 'T24') + ' sistem</small>';
    $('#sim-etiket-ad').textContent = d.ad;
    $('#sim-etiket-olcu').textContent = olcuYazi(d.olcu);
    simWa();
  }
  $$('#renk-sec button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#renk-sec button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      sahne.style.setProperty('--renk', b.getAttribute('data-renk'));
      sahne.classList.toggle('acik-panel', b.hasAttribute('data-acik'));
      secim.renk = b.textContent.trim(); simWa();
    });
  });
  $$('#isik-sec button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#isik-sec button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      var i = b.getAttribute('data-isik');
      sahne.classList.toggle('kapali', i === 'kapali');
      if (i !== 'kapali') { sahne.style.setProperty('--isik', i); sahne.style.setProperty('--isik2', b.getAttribute('data-isik2')); }
      secim.isik = b.textContent.trim(); simWa();
    });
  });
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

  /* ---------------- Metraj hesaplayıcı ---------------- */
  var SISTEM = {
    t24: { panelM2: 0.36, ad: '60×60 panel', paneller: function () { return DESENLER.filter(function (d) { return d.olcu === '60'; }).map(function (d) { return 'THEMA ' + d.ad + ' 60×60'; }).concat(['Karopan / düz lay-in 60×60', 'Metal lay-in 60×60']); } },
    clip: { panelM2: 0.09, ad: '30×30 panel', paneller: function () { return DESENLER.filter(function (d) { return d.olcu === '30'; }).map(function (d) { return 'THEMA ' + d.ad + ' 30×30'; }).concat(['THEMA Düz Petek 30×30']); } },
    clip60: { panelM2: 0.36, ad: '60×60 panel', paneller: function () { return ['Metal clip-in 60×60 düz', 'Metal clip-in 60×60 delikli']; } }
  };
  var hEn = $('#h-en'), hBoy = $('#h-boy'), hSis = $('#h-sistem'), hDes = $('#h-desen'), hFire = $('#h-fire');
  var sonList = [];
  function panelDoldur() {
    var once = hDes.value;
    hDes.innerHTML = SISTEM[hSis.value].paneller().map(function (p) { return '<option>' + p + '</option>'; }).join('');
    if ([].some.call(hDes.options, function (o) { return o.value === once; })) hDes.value = once;
  }
  function hesapla() {
    var en = Math.max(0, parseFloat(String(hEn.value).replace(',', '.')) || 0);
    var boy = Math.max(0, parseFloat(String(hBoy.value).replace(',', '.')) || 0);
    var f = 1 + parseFloat(hFire.value), sis = SISTEM[hSis.value];
    var alan = en * boy, cevre = 2 * (en + boy);
    var panel = Math.ceil(alan * f / sis.panelM2);
    var askı = Math.ceil(alan / 1.44 * f);
    sonList = [[hDes.value, panel, sis.ad]];
    if (hSis.value === 't24') {
      sonList.push(['T24 ana taşıyıcı', Math.ceil(alan / 1.2 / 3.6 * f), '3,60 m · 1,20 m aralıkla']);
      sonList.push(['T24 tali taşıyıcı 120', Math.ceil(alan / 0.6 / 1.2 * f), '1,20 m']);
      sonList.push(['T24 tali taşıyıcı 60', Math.ceil(alan / 0.72 * f), '0,60 m']);
    } else {
      sonList.push(['Ana taşıyıcı profil', Math.ceil(alan / 1.2 / 3 * f), '3,00 m · 1,20 m aralıkla']);
      sonList.push(['Clip-in taşıyıcı profil', Math.ceil(alan / 0.6 / 3 * f), '3,00 m · panel modülüne göre']);
    }
    sonList.push(['Duvar köşebendi', Math.ceil(cevre / 3 * 1.05), '3,00 m']);
    sonList.push(['Askı teli + askı yayı', askı, 'yaklaşık 1,2 × 1,2 m’de bir']);
    sonList.push(['Tavan dübeli', askı, 'askı başına bir']);
    $('#s-alan').textContent = sayi(alan, 1);
    $('#s-cevre').textContent = sayi(cevre, 1);
    $('#s-panel').textContent = sayi(panel);
    $('#s-panel-ad').textContent = 'adet ' + sis.ad;
    $('#s-liste').innerHTML = sonList.map(function (s) { return '<tr><td>' + s[0] + '<small>' + s[2] + '</small></td><td>' + sayi(s[1]) + '</td></tr>'; }).join('');
    var mesaj = 'Merhaba, sitenizdeki hesaplayıcıyla ön liste çıkardım (' + sayi(en, 2) + ' × ' + sayi(boy, 2) + ' m = ' + sayi(alan, 1) + ' m²):\n' +
      sonList.map(function (s) { return '• ' + s[0] + ': ' + sayi(s[1]) + ' adet'; }).join('\n') + '\nFiyat alabilir miyim?';
    var a = $('#hesap-wa'); a.href = waLink(mesaj); a.target = '_blank'; a.rel = 'noopener';
  }
  hSis.addEventListener('change', function () { panelDoldur(); hesapla(); });
  [hEn, hBoy, hDes, hFire].forEach(function (e) { e.addEventListener('input', hesapla); e.addEventListener('change', hesapla); });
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
