/* NADİDE · Parti modu: tek cihazda sıcak mikrofon */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var ASGARI_KALAN = 5; // mikrofon devredilirken yayın en az bu kadar saniye sürer
  var FITIL_MIN = 10, FITIL_MAKS = 30;

  var isimler = Depo.oku('partiOyuncular', []);
  var P = null;

  function kurulumCiz() {
    var ol = $('oyuncu-liste');
    ol.innerHTML = isimler.map(function (ad, i) {
      return '<li><span>🎤 ' + Oyun.kacis(ad) + '</span><button type="button" data-sil="' + i + '" aria-label="' + Oyun.kacis(ad) + ' oyuncusunu çıkar">✕</button></li>';
    }).join('');
    $('parti-basla').disabled = isimler.length < 2;
    $('parti-kurulum-mesaj').textContent = isimler.length < 2 ? 'En az 2 oyuncu ekle.' : isimler.length + ' oyuncu hazır.';
  }

  function oyuncuEkle(e) {
    e.preventDefault();
    var inp = $('oyuncu-ad');
    var ad = inp.value.trim();
    if (!ad) return;
    if (isimler.length >= 10) { $('parti-kurulum-mesaj').textContent = 'En fazla 10 oyuncu.'; return; }
    if (isimler.some(function (x) { return x.toLocaleLowerCase('tr-TR') === ad.toLocaleLowerCase('tr-TR'); })) {
      $('parti-kurulum-mesaj').textContent = 'Bu isim zaten var.'; return;
    }
    isimler.push(ad);
    Depo.yaz('partiOyuncular', isimler);
    inp.value = '';
    inp.focus();
    Ses.pas();
    kurulumCiz();
  }

  function goster() {
    durdur();
    $('parti-kurulum').hidden = false;
    $('parti-oyun').hidden = true;
    $('parti-bitis').hidden = true;
    kurulumCiz();
  }

  function basla() {
    if (isimler.length < 2) return;
    var can = parseInt($('parti-can').value, 10) || 3;
    P = {
      oyuncular: isimler.map(function (ad) { return { ad: ad, can: can, cevap: 0 }; }),
      sira: 0, soru: null, kullanilan: new Set(), sorulan: new Set(),
      bitis: 0, zaman: 0, tik: 0, aktif: false
    };
    $('parti-kurulum').hidden = true;
    $('parti-bitis').hidden = true;
    $('parti-oyun').hidden = false;
    Ses.jenerik();
    Efekt.parazit(450);
    yeniSoru();
  }

  function canlilar() { return P.oyuncular.filter(function (o) { return o.can > 0; }); }
  function sonrakiCanli(i) {
    var n = P.oyuncular.length;
    for (var k = 1; k <= n; k++) {
      var j = (i + k) % n;
      if (P.oyuncular[j].can > 0) return j;
    }
    return i;
  }

  function oyunculariCiz() {
    $('parti-oyuncular').innerHTML = P.oyuncular.map(function (o, i) {
      var cls = 'parti-oyuncu' + (i === P.sira && o.can > 0 ? ' sira' : '') + (o.can <= 0 ? ' elendi' : '');
      return '<div class="' + cls + '">' + Oyun.kacis(o.ad) + '<span>' + (o.can > 0 ? '📺'.repeat(o.can) : '💥') + '</span></div>';
    }).join('');
    var b = $('parti-sira');
    b.textContent = P.oyuncular[P.sira].ad;
    b.classList.remove('gecti'); void b.offsetWidth; b.classList.add('gecti');
  }

  function mesaj(m, tur) {
    $('parti-mesaj').textContent = m || '';
    $('parti-mesaj').className = 'mesaj' + (tur ? ' ' + tur : '');
  }

  function yeniSoru() {
    var h = Oyun.havuz();
    var aday = h.filter(function (s) { return !P.sorulan.has(s.id); });
    if (!aday.length) { P.sorulan.clear(); aday = h.slice(); }
    P.soru = aday[(Math.random() * aday.length) | 0];
    P.sorulan.add(P.soru.id);
    P.kullanilan = new Set();
    $('parti-kategori').textContent = P.soru.kategori || '';
    Efekt.yaziKaristir($('parti-soru'), P.soru.soru, 600);
    $('parti-kullanilan').innerHTML = '';
    $('parti-patlama').hidden = true;
    $('parti-devam-satiri').hidden = true;
    $('parti-form').hidden = false;
    mesaj('Mikrofon sende! Geçerli bir cevap ver ve telefonu uzat.');
    oyunculariCiz();
    var inp = $('parti-cevap');
    inp.value = '';
    inp.disabled = false;
    inp.focus({ preventScroll: true });

    var fitil = FITIL_MIN + Math.random() * (FITIL_MAKS - FITIL_MIN);
    P.bitis = performance.now() + fitil * 1000;
    P.aktif = true;
    clearInterval(P.zaman);
    P.zaman = setInterval(function () {
      if (performance.now() >= P.bitis) patla();
    }, 100);
    clearInterval(P.tik);
    var tek = false;
    P.tik = setInterval(function () { tek = !tek; Ses.tik(tek); }, 500);
  }

  function gonder(e) {
    e.preventDefault();
    if (!P || !P.aktif) return;
    var inp = $('parti-cevap');
    var giris = inp.value.trim();
    if (!giris) return;
    var r = Eslestir.bul(P.soru, giris);
    if (!r) {
      Ses.tanimadi();
      mesaj('“' + giris + '”: jüri tanımıyor, çabuk başka bir şey!', 'hata');
      Efekt.sars($('parti-form'));
      inp.select();
      return;
    }
    if (P.kullanilan.has(r.indeks)) {
      Ses.tanimadi();
      mesaj('“' + r.cevap + '” zaten söylendi!', 'hata');
      Efekt.sars($('parti-form'));
      inp.select();
      return;
    }
    P.kullanilan.add(r.indeks);
    var o = P.oyuncular[P.sira];
    o.cevap++;
    var t = P.soru.cevaplar[r.indeks];
    $('parti-kullanilan').insertAdjacentHTML('afterbegin', Oyun.cip(t, true));
    Ses.pas();
    if (t[1] >= 5) { Ses.alkis((t[1] - 1) / 5); Efekt.seyirciCos(0.6, 1200); }
    var kalan = P.bitis - performance.now();
    if (kalan < ASGARI_KALAN * 1000) P.bitis = performance.now() + ASGARI_KALAN * 1000;
    P.sira = sonrakiCanli(P.sira);
    oyunculariCiz();
    mesaj(Oyun.SEVIYE[t[1]].ad + '! 🎤 Mikrofon → ' + P.oyuncular[P.sira].ad, 'iyi');
    inp.value = '';
    inp.focus({ preventScroll: true });
  }

  function patla() {
    if (!P || !P.aktif) return;
    P.aktif = false;
    clearInterval(P.zaman);
    clearInterval(P.tik);
    $('parti-cevap').disabled = true;
    $('parti-patlama').hidden = false;
    Ses.patlama();
    Efekt.parazit(1100);
    Efekt.sars($('parti-tv'));
    var kaybeden = P.oyuncular[P.sira];
    kaybeden.can--;
    var kalanlar = canlilar();
    oyunculariCiz();
    if (kaybeden.can <= 0) mesaj(kaybeden.ad + ' yayından düştü! 💥', 'hata');
    else mesaj(kaybeden.ad + ' bir televizyonunu kaybetti! (' + kaybeden.can + ' kaldı)', 'hata');
    $('parti-form').hidden = true;

    if (kalanlar.length <= 1) {
      setTimeout(function () { bitir(kalanlar[0] || kaybeden); }, 1600);
      return;
    }
    if (kaybeden.can <= 0) P.sira = sonrakiCanli(P.sira);
    setTimeout(function () {
      $('parti-devam-satiri').hidden = false;
      $('parti-devam').focus({ preventScroll: true });
    }, 900);
  }

  function devam() {
    Ses.parazit(0.25);
    Efekt.parazit(300);
    yeniSoru();
  }

  function bitir(kazanan) {
    $('parti-oyun').hidden = true;
    $('parti-bitis').hidden = false;
    $('parti-kazanan').textContent = '🏆 ' + kazanan.ad;
    var enCok = P.oyuncular.slice().sort(function (a, b) { return b.cevap - a.cevap; })[0];
    $('parti-ozet').textContent = 'Gecenin en geveze oyuncusu: ' + enCok.ad + ' (' + enCok.cevap + ' cevap).';
    Ses.zafer();
    Efekt.konfeti(200);
    Efekt.seyirciCos(1, 3000);
  }

  function durdur() {
    if (!P) return;
    P.aktif = false;
    clearInterval(P.zaman);
    clearInterval(P.tik);
  }

  function bagla() {
    $('oyuncu-ekle-form').addEventListener('submit', oyuncuEkle);
    $('oyuncu-liste').addEventListener('click', function (e) {
      var b = e.target.closest('[data-sil]');
      if (!b) return;
      isimler.splice(parseInt(b.dataset.sil, 10), 1);
      Depo.yaz('partiOyuncular', isimler);
      kurulumCiz();
    });
    $('parti-basla').addEventListener('click', basla);
    $('parti-form').addEventListener('submit', gonder);
    $('parti-devam').addEventListener('click', devam);
    $('parti-yeniden').addEventListener('click', basla);
  }

  window.Parti = { goster: goster, durdur: durdur, bagla: bagla };
})();
