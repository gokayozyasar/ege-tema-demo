/* Ürün sayfaları: tam ekran fotoğraf görüntüleyici.
   Veri: <script id="galeri-veri"> {ad, f:[{s,g,y}]} (araclar/alt_sayfa_uret.py üretir). [data-gl="n"] tıklanınca n. fotoğraf açılır.
   Model görsellerinde "a" (ad) alanı fotoğrafın altında yazılır.
   Klavye: ← → Esc · Dokunmatik: kaydır, aşağı çekince kapanır · Altta küçük resim şeridi. */
(function () {
  var kaynak = document.getElementById('galeri-veri');
  if (!kaynak) return;
  var veri = JSON.parse(kaynak.textContent), F = veri.f, n = F.length;
  var ok = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';
  var kapat = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';

  var kok = document.createElement('div');
  kok.className = 'gb';
  kok.setAttribute('role', 'dialog');
  kok.setAttribute('aria-modal', 'true');
  kok.setAttribute('aria-label', veri.ad + ' fotoğrafları');
  kok.hidden = true;
  kok.innerHTML =
    '<div class="gb-ust"><div class="gb-baslik"><b></b><span class="gb-sayac" aria-live="polite"></span></div>' +
    '<button type="button" class="gb-kapat" aria-label="Kapat">' + kapat + '</button></div>' +
    '<div class="gb-sahne"><div class="gb-serit"></div>' +
    (n > 1 ? '<button type="button" class="gb-ok gb-geri" aria-label="Önceki fotoğraf">' + ok + '</button>' +
             '<button type="button" class="gb-ok gb-ileri" aria-label="Sonraki fotoğraf">' + ok + '</button>' : '') +
    '</div>' +
    '<div class="gb-aciklama" aria-live="polite" hidden></div>' + (n > 1 ? '<div class="gb-kucukler" role="tablist" aria-label="Fotoğraf seç"></div>' : '');
  document.body.appendChild(kok);
  kok.querySelector('.gb-baslik b').textContent = veri.ad;

  var serit = kok.querySelector('.gb-serit'), sayac = kok.querySelector('.gb-sayac'),
      kucukler = kok.querySelector('.gb-kucukler'), aciklama = kok.querySelector('.gb-aciklama'), sahne = kok.querySelector('.gb-sahne');
  F.forEach(function (f, i) {
    var k = document.createElement('figure');
    k.className = 'gb-kare';
    k.innerHTML = '<img alt="" width="' + f.g + '" height="' + f.y + '" decoding="async" draggable="false">';
    serit.appendChild(k);
    if (kucukler) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', (i + 1) + '. fotoğraf');
      b.innerHTML = '<img src="' + f.s + '" alt="" loading="lazy">';
      b.addEventListener('click', function () { git(i); });
      kucukler.appendChild(b);
    }
  });
  var kareler = serit.children;

  var simdi = 0, onceki = null;
  function yukle(i) {
    if (i < 0 || i >= n) return;
    var img = kareler[i].firstChild;
    if (!img.getAttribute('src')) {
      img.src = F[i].s;
      img.alt = F[i].a || (veri.ad + ' — fotoğraf ' + (i + 1));
      img.addEventListener('load', function () { kareler[i].classList.add('yuklendi'); }, { once: true });
      if (img.complete) kareler[i].classList.add('yuklendi');
    }
  }
  function git(i, anim) {
    simdi = (i + n) % n;
    serit.style.transition = anim === false ? 'none' : '';
    serit.style.transform = 'translateX(' + (-simdi * 100) + '%)';
    for (var j = 0; j < n; j++) kareler[j].classList.toggle('aktif', j === simdi);
    yukle(simdi); yukle(simdi + 1); yukle(simdi - 1);
    sayac.textContent = n > 1 ? (simdi + 1) + ' / ' + n : '';
    aciklama.textContent = F[simdi].a || '';
    aciklama.hidden = !F[simdi].a;
    if (kucukler) {
      [].forEach.call(kucukler.children, function (b, j) { b.setAttribute('aria-selected', j === simdi); });
      var a = kucukler.children[simdi];
      kucukler.scrollTo({ left: a.offsetLeft - kucukler.clientWidth / 2 + a.clientWidth / 2, behavior: anim === false ? 'auto' : 'smooth' });
    }
  }
  function ac(i) {
    onceki = document.activeElement;
    kok.hidden = false;
    document.documentElement.classList.add('gb-acik');
    git(i, false);
    requestAnimationFrame(function () { kok.classList.add('gorunur'); });
    kok.querySelector('.gb-kapat').focus({ preventScroll: true });
  }
  function kapa() {
    kok.classList.remove('gorunur');
    document.documentElement.classList.remove('gb-acik');
    setTimeout(function () { kok.hidden = true; serit.style.transform = ''; }, 250);
    if (onceki) onceki.focus({ preventScroll: true });
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-gl]');
    if (t) { e.preventDefault(); ac(+t.getAttribute('data-gl')); }
  });
  kok.querySelector('.gb-kapat').addEventListener('click', kapa);
  if (n > 1) {
    kok.querySelector('.gb-geri').addEventListener('click', function () { git(simdi - 1); });
    kok.querySelector('.gb-ileri').addEventListener('click', function () { git(simdi + 1); });
  }
  // Fotoğrafın dışına (boşluğa) tıklayınca kapan
  sahne.addEventListener('click', function (e) { if (e.target.classList.contains('gb-kare')) kapa(); });
  document.addEventListener('keydown', function (e) {
    if (kok.hidden) return;
    if (e.key === 'Escape') kapa();
    else if (e.key === 'ArrowRight' && n > 1) git(simdi + 1);
    else if (e.key === 'ArrowLeft' && n > 1) git(simdi - 1);
    else if (e.key === 'Tab') {               // odak görüntüleyicide kalsın
      var odak = kok.querySelectorAll('button'), ilk = odak[0], son = odak[odak.length - 1];
      if (e.shiftKey && document.activeElement === ilk) { e.preventDefault(); son.focus(); }
      else if (!e.shiftKey && document.activeElement === son) { e.preventDefault(); ilk.focus(); }
    }
  });

  // Dokunmatik: yana kaydır = önceki/sonraki, aşağı çek = kapat
  var x0 = null, y0 = 0, dx = 0, dy = 0, yon = null;
  sahne.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { x0 = null; return; }
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = dy = 0; yon = null;
    serit.style.transition = 'none';
  }, { passive: true });
  sahne.addEventListener('touchmove', function (e) {
    if (x0 === null) return;
    dx = e.touches[0].clientX - x0; dy = e.touches[0].clientY - y0;
    if (!yon && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) yon = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (yon === 'x' && n > 1) serit.style.transform = 'translateX(calc(' + (-simdi * 100) + '% + ' + dx + 'px))';
    if (yon === 'y' && dy > 0) { serit.style.transform = 'translateX(' + (-simdi * 100) + '%) translateY(' + dy + 'px)'; kok.style.setProperty('--gb-sol', Math.max(0, 1 - dy / 400)); }
  }, { passive: true });
  sahne.addEventListener('touchend', function () {
    if (x0 === null) return;
    serit.style.transition = '';
    kok.style.removeProperty('--gb-sol');
    if (yon === 'x' && Math.abs(dx) > 50 && n > 1) git(simdi + (dx < 0 ? 1 : -1));
    else if (yon === 'y' && dy > 110) kapa();
    else git(simdi);
    x0 = null;
  });
})();
