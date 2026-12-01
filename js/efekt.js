/* NADİDE · görsel efektler: ampuller, parazit, konfeti, harf karıştırma, split-flap, seyirci */
(function () {
  'use strict';
  var azHareket = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Ampullü çerçeve ---------- */
  function ampulDiz(el) {
    var kap = el.querySelector(':scope > .ampuller');
    if (!kap) { kap = document.createElement('div'); kap.className = 'ampuller'; el.appendChild(kap); }
    var w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) return;
    var pay = 8, r = 18, aralik = 20;
    var gw = w - pay * 2, gh = h - pay * 2;
    // Kenar uzunluğu boyunca eşit aralıklı noktalar (köşeler yuvarlatılmış dikdörtgen yaklaşımı)
    var duz = [
      [pay + r, pay, gw - 2 * r, 0], [w - pay, pay + r, 0, gh - 2 * r],
      [w - pay - r, h - pay, -(gw - 2 * r), 0], [pay, h - pay - r, 0, -(gh - 2 * r)]
    ];
    var html = '', k = 0;
    duz.forEach(function (d, kenar) {
      var uz = Math.abs(d[2]) + Math.abs(d[3]);
      var n = Math.max(1, Math.round(uz / aralik));
      for (var i = 0; i < n; i++) {
        var x = d[0] + d[2] * (i / n), y = d[1] + d[3] * (i / n);
        html += '<i class="ampul ' + (k++ % 2 ? 'b' : 'a') + '" style="left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px"></i>';
      }
      // köşe ampulü
      var cx = [w - pay - r * 0.3, w - pay - r * 0.3, pay + r * 0.3, pay + r * 0.3][kenar];
      var cy = [pay + r * 0.3, h - pay - r * 0.3, h - pay - r * 0.3, pay + r * 0.3][kenar];
      html += '<i class="ampul ' + (k++ % 2 ? 'b' : 'a') + '" style="left:' + cx.toFixed(1) + 'px;top:' + cy.toFixed(1) + 'px"></i>';
    });
    kap.innerHTML = html;
  }
  function ampuller() {
    var els = document.querySelectorAll('.ampul-cerceve');
    els.forEach(function (el) {
      if (el._gozlem) return;
      if (window.ResizeObserver) {
        var bekleyen = 0;
        el._gozlem = new ResizeObserver(function () {
          cancelAnimationFrame(bekleyen);
          bekleyen = requestAnimationFrame(function () { ampulDiz(el); });
        });
        el._gozlem.observe(el);
      } else {
        ampulDiz(el);
      }
    });
  }

  /* ---------- TV paraziti ---------- */
  var pCanvas = null, pCtx = null, pDongu = 0;
  function parazit(sure) {
    sure = sure || 380;
    if (!pCanvas) {
      pCanvas = document.getElementById('parazit');
      pCanvas.width = 160; pCanvas.height = 100;
      pCtx = pCanvas.getContext('2d');
    }
    var img = pCtx.createImageData(160, 100);
    var bas = performance.now();
    cancelAnimationFrame(pDongu);
    function ciz(simdi) {
      var g = (simdi - bas) / sure;
      if (g >= 1) { pCanvas.style.opacity = 0; return; }
      var d = img.data;
      var bant = Math.floor(Math.random() * 100);
      for (var i = 0; i < d.length; i += 4) {
        var satir = (i / 4 / 160) | 0;
        var v = Math.random() * 255;
        if (Math.abs(satir - bant) < 4) v = 230;
        d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
      }
      pCtx.putImageData(img, 0, 0);
      pCanvas.style.opacity = String((1 - g) * (azHareket ? 0.25 : 0.85));
      pDongu = requestAnimationFrame(ciz);
    }
    pDongu = requestAnimationFrame(ciz);
  }

  /* ---------- Konfeti ---------- */
  var kCanvas = null, kCtx = null, parcalar = [], kDongu = 0;
  var RENKLER = ['#ffd700', '#f2b134', '#e86a2c', '#d63a3a', '#3fb8af', '#7bc46b', '#f7e6c4', '#c06bd6'];
  function konfeti(adet, renkler) {
    if (!kCanvas) { kCanvas = document.getElementById('konfeti'); kCtx = kCanvas.getContext('2d'); }
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    kCanvas.width = innerWidth * dpr; kCanvas.height = innerHeight * dpr;
    kCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    adet = azHareket ? Math.min(30, adet || 160) : (adet || 160);
    renkler = renkler || RENKLER;
    for (var i = 0; i < adet; i++) {
      var soldan = i % 2 === 0;
      parcalar.push({
        x: soldan ? -10 : innerWidth + 10, y: innerHeight * (0.45 + Math.random() * 0.35),
        vx: (soldan ? 1 : -1) * (4 + Math.random() * 9), vy: -(9 + Math.random() * 10),
        g: 0.32 + Math.random() * 0.12, d: Math.random() * 6.28, vd: (Math.random() - 0.5) * 0.35,
        w: 6 + Math.random() * 7, h: 4 + Math.random() * 6, r: renkler[i % renkler.length], omur: 0
      });
    }
    if (!kDongu) kDongu = requestAnimationFrame(konfetiCiz);
  }
  function konfetiCiz() {
    kCtx.clearRect(0, 0, innerWidth, innerHeight);
    parcalar = parcalar.filter(function (p) { return p.y < innerHeight + 30 && p.omur < 400; });
    parcalar.forEach(function (p) {
      p.vx *= 0.985; p.vy += p.g; p.x += p.vx; p.y += p.vy; p.d += p.vd; p.omur++;
      kCtx.save(); kCtx.translate(p.x, p.y); kCtx.rotate(p.d);
      kCtx.scale(1, Math.cos(p.omur * 0.18));
      kCtx.fillStyle = p.r; kCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      kCtx.restore();
    });
    if (parcalar.length) kDongu = requestAnimationFrame(konfetiCiz);
    else { kDongu = 0; kCtx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  /* ---------- Harf karıştırma (tabela açılışı) ---------- */
  var HARFLER = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ0123456789#*?';
  function yaziKaristir(el, metin, sure) {
    sure = sure || 700;
    el.setAttribute('aria-label', metin);
    if (el._karistir) clearInterval(el._karistir);
    if (azHareket) { el.textContent = metin; return; }
    var bas = performance.now();
    var n = metin.length;
    el._karistir = setInterval(function () {
      var g = (performance.now() - bas) / sure;
      var cikti = '';
      for (var i = 0; i < n; i++) {
        var c = metin[i];
        var oturma = 0.15 + 0.85 * (i / Math.max(1, n));
        if (c === ' ' || g >= oturma) cikti += c;
        else cikti += HARFLER[(Math.random() * HARFLER.length) | 0];
      }
      el.textContent = cikti;
      if (g >= 1) { clearInterval(el._karistir); el._karistir = 0; el.textContent = metin; }
    }, 35);
  }

  /* ---------- Split-flap sayı ---------- */
  function flap(el, sayi, hane) {
    hane = hane || 3;
    var s = String(Math.max(0, Math.round(sayi))).padStart(hane, '0');
    if (el.children.length !== s.length) {
      el.innerHTML = '';
      for (var i = 0; i < s.length; i++) { var sp = document.createElement('span'); sp.className = 'flap-hane'; el.appendChild(sp); }
    }
    el.setAttribute('aria-label', String(Math.round(sayi)));
    for (var j = 0; j < s.length; j++) {
      var h = el.children[j];
      if (h.textContent !== s[j]) {
        h.textContent = s[j];
        h.classList.remove('cevir'); void h.offsetWidth; h.classList.add('cevir');
      }
    }
  }
  function sayaSay(el, bas, son, sure, hane) {
    if (el._say) cancelAnimationFrame(el._say);
    if (azHareket || bas === son) { flap(el, son, hane); return; }
    var t0 = performance.now();
    sure = sure || 900;
    function adim(t) {
      var g = Math.min(1, (t - t0) / sure);
      var e = 1 - Math.pow(1 - g, 3);
      flap(el, bas + (son - bas) * e, hane);
      if (g < 1) el._say = requestAnimationFrame(adim);
    }
    el._say = requestAnimationFrame(adim);
  }

  /* ---------- Seyirci ---------- */
  function seyirciKur() {
    var el = document.getElementById('seyirci');
    if (!el || el.children.length) return;
    var adet = Math.ceil(Math.max(innerWidth, screen.width || 0, 1400) / 26) + 4;
    var html = '';
    for (var i = 0; i < adet; i++) {
      var g = 28 + Math.random() * 14, y = 34 + Math.random() * 22;
      html += '<span style="--g:' + g.toFixed(0) + 'px;--y:' + y.toFixed(0) + 'px;--d:-' + (Math.random() * 0.4).toFixed(2) + 's;--h:' + (0.25 + Math.random() * 0.2).toFixed(2) + 's"></span>';
    }
    el.innerHTML = html;
  }
  var cosZaman = 0;
  function seyirciCos(guc, sure) {
    var el = document.getElementById('seyirci');
    if (!el || azHareket) return;
    el.style.setProperty('--guc', String(Math.round(3 + guc * 14)));
    el.classList.add('cos');
    clearTimeout(cosZaman);
    cosZaman = setTimeout(function () { el.classList.remove('cos'); }, sure || (900 + guc * 2400));
  }

  function sars(el) {
    if (!el) return;
    el.classList.remove('sars'); void el.offsetWidth; el.classList.add('sars');
  }

  window.Efekt = {
    azHareket: azHareket,
    ampuller: ampuller, parazit: parazit, konfeti: konfeti, yaziKaristir: yaziKaristir,
    flap: flap, sayaSay: sayaSay, seyirciKur: seyirciKur, seyirciCos: seyirciCos, sars: sars
  };
})();
