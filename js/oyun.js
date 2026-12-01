/* NADİDE · 7 soruluk yayın (günlük, arşiv, sınırsız) */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  var SEVIYE = [
    { ad: 'SÜRE DOLDU', puan: 0, renk: 'var(--s0)', emoji: '📴', not: 'Jeneriğe girmeden bir cevap lazımdı!' },
    { ad: 'Herkesin Cevabı', puan: 10, renk: 'var(--s1)', emoji: '⬜', not: 'Stüdyodaki herkes aynı anda bağırdı.' },
    { ad: 'Seyirci Sesi', puan: 20, renk: 'var(--s2)', emoji: '🟦', not: 'Ön sıralardan birkaç kişi de bunu fısıldadı.' },
    { ad: 'Fena Değil', puan: 35, renk: 'var(--s3)', emoji: '🟩', not: 'Jüri kaşını kaldırdı. Olumlu anlamda.' },
    { ad: 'Nadide', puan: 60, renk: 'var(--s4)', emoji: '🟪', not: 'Bunu herkes bilmez. Alkışlar sizin için!' },
    { ad: 'Usta İşi', puan: 85, renk: 'var(--s5)', emoji: '🟧', not: 'Rejisör hemen yakın plan istedi.' },
    { ad: 'ALTIN CEVAP', puan: 100, renk: 'var(--s6)', emoji: '⭐', not: 'Stüdyo ayakta! Santral kilitlendi!' }
  ];
  var REYTING = [
    [0, 'Komşular izliyor'], [70, 'Apartman'], [150, 'Mahalle'], [240, 'Şehir'],
    [340, 'Bölge'], [440, 'Türkiye'], [540, 'Avrupa'], [640, 'Uydu yayını']
  ];
  var SURE = 25, ADET = 7, MAKS = 700;

  function havuz() {
    return (window.SORULAR && window.SORULAR.length) ? window.SORULAR : (window.ORNEK_SORULAR || []);
  }
  function soruBul(id) {
    var h = havuz();
    for (var i = 0; i < h.length; i++) if (h[i].id === id) return h[i];
    return null;
  }
  function reytingAdi(puan) {
    var ad = REYTING[0][1];
    REYTING.forEach(function (r) { if (puan >= r[0]) ad = r[1]; });
    return ad;
  }
  function kacis(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  var d = null; // aktif yayın durumu

  /* ---------- Kayıtlar ---------- */
  function sonuclarOku() { return Depo.oku('sonuclar', {}); }
  function sonucYaz(tarih, kayit) { var s = sonuclarOku(); s[tarih] = kayit; Depo.yaz('sonuclar', s); }

  function istatGuncelle(kayit) {
    var ist = Depo.oku('istat', { oynanan: 0, toplam: 0, enIyi: 0, seri: 0, enUzunSeri: 0, sonGunluk: null, dagilim: [0, 0, 0, 0, 0, 0, 0] });
    ist.oynanan++;
    ist.toplam += kayit.toplam;
    ist.enIyi = Math.max(ist.enIyi, kayit.toplam);
    kayit.sonuclar.forEach(function (s) { ist.dagilim[s.seviye] = (ist.dagilim[s.seviye] || 0) + 1; });
    if (kayit.mod === 'gunluk') {
      if (ist.sonGunluk === Gunluk.dun(kayit.tarih)) ist.seri++;
      else if (ist.sonGunluk !== kayit.tarih) ist.seri = 1;
      ist.sonGunluk = kayit.tarih;
      ist.enUzunSeri = Math.max(ist.enUzunSeri, ist.seri);
    }
    Depo.yaz('istat', ist);
  }

  /* ---------- Başlatma ---------- */
  function sinirsizSec() {
    var h = havuz();
    var gorulen = Depo.oku('gorulen', []);
    var sinir = Math.max(0, Math.min(h.length - ADET, 300));
    gorulen = gorulen.slice(-sinir);
    var yasak = new Set(gorulen);
    var aday = h.filter(function (s) { return !yasak.has(s.id); });
    if (aday.length < ADET) aday = h.slice();
    var secim = Gunluk.karistir(aday, Math.random).slice(0, ADET);
    Depo.yaz('gorulen', gorulen.concat(secim.map(function (s) { return s.id; })));
    return secim;
  }

  function baslat(mod, tarih) {
    durdur();
    var sorular, no, sonuclar = [];
    if (mod === 'sinirsiz') {
      sorular = sinirsizSec();
      no = Depo.oku('sinirsizNo', 0) + 1;
      Depo.yaz('sinirsizNo', no);
    } else {
      tarih = tarih || Gunluk.bugun();
      if (mod === 'gunluk' && tarih !== Gunluk.bugun()) mod = 'arsiv';
      no = Gunluk.gunNo(tarih);
      sorular = Gunluk.gununSorulari(havuz(), no, ADET);
      var kayit = sonuclarOku()[tarih];
      if (kayit && kayit.bitti) { sonucGoster(kayit); return; }
      if (kayit && kayit.sonuclar && kayit.sorular && kayit.sorular.join() === sorular.map(function (s) { return s.id; }).join()) {
        sonuclar = kayit.sonuclar; // yarım kalan yayına devam
      }
    }
    if (!sorular.length) { alert('Soru bankası yüklenemedi.'); return; }

    d = {
      mod: mod, tarih: tarih || null, no: no, sorular: sorular, sonuclar: sonuclar,
      i: sonuclar.length, toplam: sonuclar.reduce(function (a, s) { return a + s.puan; }, 0),
      kilit: true, zaman: 0, bitis: 0, geriSayim: []
    };

    $('yayin-etiket').textContent = mod === 'sinirsiz' ? 'SINIRSIZ' : mod === 'arsiv' ? 'ARŞİV' : 'BUGÜN';
    $('yayin-no').textContent = '#' + no;
    lambalariKur();
    Efekt.flap($('skor'), d.toplam);
    reytingGuncelle(false);
    Ekran.goster('oyun');
    Ses.jenerik();
    Efekt.parazit(450);
    if (d.i >= ADET) { bitir(); return; }
    setTimeout(soruAc, 500);
  }

  function durdur() {
    if (!d) return;
    clearInterval(d.zaman);
    d.geriSayim.forEach(clearTimeout);
    d.kilit = true;
  }

  /* ---------- Arayüz parçaları ---------- */
  function lambalariKur() {
    var el = $('lambalar');
    el.innerHTML = '';
    for (var i = 0; i < ADET; i++) {
      var l = document.createElement('span');
      l.className = 'lamba';
      var s = d.sonuclar[i];
      if (s) l.dataset.seviye = s.seviye;
      el.appendChild(l);
    }
  }
  function lambaAktif() {
    var ls = $('lambalar').children;
    for (var i = 0; i < ls.length; i++) ls[i].classList.toggle('aktif', i === d.i && !d.sonuclar[i]);
  }

  function reytingCizgileri() {
    var el = $('rm-cizgiler');
    if (el.children.length) return;
    REYTING.slice(1).forEach(function (r) {
      var s = document.createElement('span');
      s.style.bottom = (r[0] / MAKS * 100) + '%';
      el.appendChild(s);
    });
  }
  function reytingGuncelle(animasyon) {
    reytingCizgileri();
    var oran = Math.min(1, d.toplam / MAKS);
    var rm = $('reytingmetre');
    $('rm-dolu').style.setProperty('--rm-boy', rm.clientHeight + 'px');
    if (!animasyon) { $('rm-dolu').style.transition = 'none'; }
    $('rm-dolu').style.height = 'calc(' + (oran * 100) + '% - ' + (oran * 6) + 'px)';
    if (!animasyon) { void $('rm-dolu').offsetHeight; $('rm-dolu').style.transition = ''; }
    var onceki = $('yayin-alani').textContent, yeni = reytingAdi(d.toplam);
    $('yayin-alani').textContent = yeni;
    if (animasyon && onceki !== yeni) Efekt.sars($('yayin-alani'));
  }

  function mesaj(metin, tur) {
    var el = $('mesaj');
    el.textContent = metin || '';
    el.className = 'mesaj' + (tur ? ' ' + tur : '');
  }

  /* ---------- Soru akışı ---------- */
  function soruAc() {
    if (!d) return;
    var s = d.sorular[d.i];
    $('acilis').hidden = true;
    $('soru-kart').hidden = false;
    $('soru-sira').textContent = 'SORU ' + (d.i + 1) + ' / ' + ADET;
    $('soru-kategori').textContent = s.kategori || '';
    Efekt.yaziKaristir($('soru-metin'), s.soru, 650);
    lambaAktif();
    $('sonraki-satiri').hidden = true;
    $('cevap-form').hidden = false;
    var inp = $('cevap');
    inp.value = '';
    inp.disabled = true;
    $('cevap-dugme').disabled = true;
    mesaj('');
    sayacCiz(SURE, SURE);

    var gs = $('geri-sayim');
    gs.hidden = false;
    var adimlar = ['3', '2', '1'];
    gs.innerHTML = '<div><span>' + adimlar[0] + '</span><small>YAYINDAYIZ</small></div>';
    Ses.geriSayim(false);
    d.geriSayim = [];
    adimlar.forEach(function (a, k) {
      if (!k) return;
      d.geriSayim.push(setTimeout(function () {
        gs.innerHTML = '<div><span>' + a + '</span><small>YAYINDAYIZ</small></div>';
        Ses.geriSayim(false);
      }, k * 600));
    });
    d.geriSayim.push(setTimeout(function () {
      gs.hidden = true;
      Ses.geriSayim(true);
      inp.disabled = false;
      $('cevap-dugme').disabled = false;
      d.kilit = false;
      inp.focus({ preventScroll: true });
      sayacBaslat();
    }, adimlar.length * 600));
  }

  function sayacCiz(kalan, toplam) {
    var oran = Math.max(0, kalan / toplam);
    $('sayac-dolu').style.strokeDashoffset = String(119.38 * (1 - oran));
    var sn = Math.ceil(kalan);
    $('sayac-sayi').textContent = sn;
    $('sayac').classList.toggle('acil', sn <= 5 && kalan > 0);
  }

  function sayacBaslat() {
    d.bitis = performance.now() + SURE * 1000;
    var sonSn = SURE;
    clearInterval(d.zaman);
    d.zaman = setInterval(function () {
      var kalan = Math.max(0, (d.bitis - performance.now()) / 1000);
      sayacCiz(kalan, SURE);
      var sn = Math.ceil(kalan);
      if (sn !== sonSn) {
        sonSn = sn;
        if (sn > 0 && sn <= 5) Ses.tik(true);
        else if (sn > 0 && sn <= 10) Ses.tik(false);
      }
      if (kalan <= 0) sureDoldu();
    }, 100);
  }

  function gonder(e) {
    if (e) e.preventDefault();
    if (!d || d.kilit) return;
    var inp = $('cevap');
    var giris = inp.value.trim();
    if (!giris) return;
    var s = d.sorular[d.i];
    var r = Eslestir.bul(s, giris);
    if (!r) {
      Ses.tanimadi();
      mesaj('“' + giris + '”: jüri bu cevabı tanımıyor. Tekrar dene!', 'hata');
      Efekt.sars($('cevap-form'));
      inp.select();
      return;
    }
    kaydet(giris, r);
  }

  function sureDoldu() {
    if (!d || d.kilit) return;
    // Son saniyede yazılmış ama gönderilmemiş cevaba bir şans ver
    var giris = $('cevap').value.trim();
    var r = giris ? Eslestir.bul(d.sorular[d.i], giris) : null;
    if (r) { kaydet(giris, r); return; }
    kaydet(giris, null);
  }

  function kaydet(giris, r) {
    d.kilit = true;
    clearInterval(d.zaman);
    $('cevap').disabled = true;
    $('cevap-dugme').disabled = true;
    var s = d.sorular[d.i];
    var seviye = r ? r.seviye : 0;
    var puan = SEVIYE[seviye].puan;
    var kayit = { id: s.id, giris: giris, cevap: r ? r.cevap : null, seviye: seviye, puan: puan };
    d.sonuclar[d.i] = kayit;
    var onceki = d.toplam;
    d.toplam += puan;

    if (d.mod !== 'sinirsiz') {
      sonucYaz(d.tarih, {
        tarih: d.tarih, no: d.no, mod: d.mod, bitti: false, toplam: d.toplam,
        sorular: d.sorular.map(function (q) { return q.id; }), sonuclar: d.sonuclar
      });
    }
    acilisGoster(s, kayit, r);
    var lamba = $('lambalar').children[d.i];
    lamba.classList.remove('aktif');
    lamba.dataset.seviye = seviye;
    Efekt.sayaSay($('skor'), onceki, d.toplam, 900);
    setTimeout(function () { reytingGuncelle(true); }, 250);
  }

  function digerCevaplar(s, haric) {
    var gruplar = [6, 5, 4].map(function (sv) {
      return s.cevaplar.filter(function (t, i) { return t[1] === sv && i !== haric; });
    });
    var secim = [];
    gruplar.forEach(function (g) {
      if (g.length) secim.push(g[(Math.random() * g.length) | 0]);
    });
    if (secim.length < 3) {
      var kalan = s.cevaplar.filter(function (t, i) { return t[1] >= 3 && i !== haric && secim.indexOf(t) < 0; });
      while (secim.length < 3 && kalan.length) secim.push(kalan.splice((Math.random() * kalan.length) | 0, 1)[0]);
    }
    return secim;
  }

  function cip(t, yeni) {
    var sv = SEVIYE[t[1]];
    return '<span class="cip' + (yeni ? ' yeni' : '') + '" style="--renk:' + sv.renk + '" title="' + kacis(sv.ad) + '"><i></i>' + kacis(t[0]) + (t[1] === 6 ? ' ⭐' : '') + '</span>';
  }

  function acilisGoster(s, kayit, r) {
    var sv = SEVIYE[kayit.seviye];
    var ac = $('acilis');
    $('soru-kart').hidden = true;
    ac.hidden = false;
    ac.className = 'acilis seviye-' + kayit.seviye;
    ac.style.setProperty('--renk', sv.renk);

    var lambalar = '';
    for (var k = 1; k <= 6; k++) {
      lambalar += '<span style="--renk:' + SEVIYE[k].renk + '" class="' + (k === kayit.seviye ? 'yandi' : '') + '">' + kacis(SEVIYE[k].ad) + '</span>';
    }
    $('seviye-lambalari').innerHTML = lambalar;
    var damga = $('acilis-seviye');
    damga.textContent = sv.ad;
    damga.style.animation = 'none'; void damga.offsetWidth; damga.style.animation = '';

    $('acilis-cevap').textContent = kayit.cevap ? '“' + kayit.cevap + '”' : (kayit.giris ? '“' + kayit.giris + '” tanınmadı' : '—');
    $('acilis-duzeltme').innerHTML = r && r.duzeltildi
      ? 'yazdığın: <s>' + kacis(kayit.giris) + '</s> → <b>' + kacis(kayit.cevap) + '</b>'
      : '';
    $('acilis-puan').textContent = '+' + kayit.puan + ' PUAN';
    $('acilis-not').textContent = sv.not;

    var diger = digerCevaplar(s, r ? r.indeks : -1);
    $('acilis-diger').innerHTML = diger.length
      ? (kayit.seviye ? 'Bunları da diyebilirdin:' : 'Bunları diyebilirdin:') + '<div class="cipler">' + diger.map(function (t) { return cip(t); }).join('') + '</div>'
      : '';

    mesaj('');
    $('cevap-form').hidden = true;
    $('sonraki').textContent = d.i + 1 >= ADET ? 'SONUÇLAR ▶' : 'SONRAKİ SORU ▶';
    $('sonraki-satiri').hidden = false;
    setTimeout(function () { $('sonraki').focus({ preventScroll: true }); }, 60);

    // ses ve şov
    if (kayit.seviye === 0) {
      Ses.sureDoldu();
      Efekt.sars($('oyun-tv'));
      return;
    }
    Ses.dogru(kayit.seviye);
    var guc = (kayit.seviye - 1) / 5;
    setTimeout(function () { Ses.alkis(guc); }, 220);
    Efekt.seyirciCos(guc);
    if (kayit.seviye === 6) {
      Ses.fanfar();
      Efekt.konfeti(180);
      document.body.classList.add('altin');
      setTimeout(function () { document.body.classList.remove('altin'); }, 2600);
    } else if (kayit.seviye === 5) {
      Efekt.konfeti(50, ['#ef8a36', '#f2b134', '#f7e6c4']);
    }
  }

  function sonraki() {
    if (!d) return;
    if (d.i + 1 >= ADET) { bitir(); return; }
    d.i++;
    Ses.parazit(0.25);
    Efekt.parazit(320);
    soruAc();
  }

  function bitir() {
    durdur();
    var kayit = {
      tarih: d.tarih, no: d.no, mod: d.mod, bitti: true, toplam: d.toplam,
      sorular: d.sorular.map(function (q) { return q.id; }), sonuclar: d.sonuclar
    };
    if (d.mod !== 'sinirsiz') sonucYaz(d.tarih, kayit);
    istatGuncelle(kayit);
    Ses.parazit(0.4);
    Efekt.parazit(500);
    sonucGoster(kayit, true);
    if (d.toplam >= 440) { Efekt.konfeti(140); Ses.alkis(1); Efekt.seyirciCos(1); }
    else Ses.alkis(Math.min(1, d.toplam / MAKS));
  }

  /* ---------- Sonuç ekranı ---------- */
  var sonKayit = null;
  function paylasMetni(k) {
    var bas = k.mod === 'sinirsiz' ? '📺 NADİDE ∞ Sınırsız #' + k.no : '📺 NADİDE #' + k.no;
    return bas + ' · ' + k.toplam + '/' + MAKS + '\n' +
      k.sonuclar.map(function (s) { return SEVIYE[s.seviye].emoji; }).join('') + '\n' +
      '📡 ' + reytingAdi(k.toplam);
  }

  function sonucGoster(k, yeni) {
    sonKayit = k;
    Ekran.goster('sonuc');
    $('sonuc-alt').textContent = k.mod === 'sinirsiz'
      ? 'SINIRSIZ YAYIN #' + k.no
      : (k.mod === 'arsiv' ? 'ARŞİV' : 'BUGÜNÜN YAYINI') + ' #' + k.no + ' · ' + Gunluk.okunur(k.tarih);
    if (yeni) Efekt.sayaSay($('sonuc-skor'), 0, k.toplam, 1400);
    else Efekt.flap($('sonuc-skor'), k.toplam);
    $('sonuc-reyting').textContent = reytingAdi(k.toplam);
    $('sonuc-emoji').textContent = k.sonuclar.map(function (s) { return SEVIYE[s.seviye].emoji; }).join('');
    $('paylas-mesaj').textContent = '';
    $('tekrar').textContent = k.mod === 'sinirsiz' ? 'YENİ YAYIN ▶' : '∞ SINIRSIZ OYNA';

    var html = '';
    k.sonuclar.forEach(function (s, i) {
      var q = soruBul(s.id);
      var sv = SEVIYE[s.seviye];
      html += '<li style="--renk:' + sv.renk + '"><span class="sl-soru">' + (i + 1) + '. ' + kacis(q ? q.soru : s.id) + '</span>' +
        '<span class="sl-seviye"><b>+' + s.puan + '</b>' + kacis(sv.ad) + '</span>' +
        '<span class="sl-cevap">' + (s.cevap ? kacis(s.cevap) : '<i>cevap yok</i>') + '</span></li>';
    });
    $('sonuc-liste').innerHTML = html;
    yarinSayaci(k.mod === 'gunluk');
  }

  var yarinZaman = 0;
  function yarinSayaci(goster) {
    clearInterval(yarinZaman);
    var el = $('yarin-sayac');
    if (!goster) { el.textContent = ''; return; }
    function guncelle() {
      var ms = Gunluk.yarinaKalan();
      var s = Math.floor(ms / 1000);
      var p = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(function (x) { return String(x).padStart(2, '0'); });
      el.textContent = 'Yarının yayınına ' + p.join(':') + ' kaldı';
    }
    guncelle();
    yarinZaman = setInterval(guncelle, 1000);
  }

  function paylas() {
    if (!sonKayit) return;
    var metin = paylasMetni(sonKayit);
    function bildir(m) { $('paylas-mesaj').textContent = m; $('paylas-mesaj').className = 'mesaj iyi'; }
    function eskiKopya() {
      var ta = document.createElement('textarea');
      ta.value = metin; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      bildir(ok ? 'Sonuç panoya kopyalandı!' : metin);
    }
    if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
      navigator.share({ text: metin }).catch(function () { /* iptal */ });
      return;
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(metin).then(function () { bildir('Sonuç panoya kopyalandı!'); }, eskiKopya);
    } else eskiKopya();
  }

  function tekrar() {
    baslat('sinirsiz');
  }

  function bagla() {
    $('cevap-form').addEventListener('submit', gonder);
    $('cevap').addEventListener('input', function () { Ses.tus(); if ($('mesaj').classList.contains('hata')) mesaj(''); });
    $('sonraki').addEventListener('click', sonraki);
    $('paylas').addEventListener('click', paylas);
    $('tekrar').addEventListener('click', tekrar);
  }

  window.Oyun = {
    SEVIYE: SEVIYE, REYTING: REYTING, MAKS: MAKS, ADET: ADET, SURE: SURE,
    havuz: havuz, soruBul: soruBul, reytingAdi: reytingAdi, kacis: kacis, cip: cip,
    baslat: baslat, durdur: durdur, bagla: bagla, sonuclarOku: sonuclarOku, paylasMetni: paylasMetni
  };
})();
