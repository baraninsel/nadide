/* NADİDE · ekranlar, menü, arşiv, istatistik */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var EKRANLAR = ['ana', 'oyun', 'sonuc', 'arsiv', 'parti'];
  var aktif = 'ana';

  window.Ekran = {
    goster: function (ad) {
      if (aktif === 'oyun' && ad !== 'oyun') Oyun.durdur();
      if (aktif === 'parti' && ad !== 'parti') Parti.durdur();
      EKRANLAR.forEach(function (e) { $('ekran-' + e).hidden = e !== ad; });
      aktif = ad;
      document.body.classList.toggle('ana-ekran', ad === 'ana');
      var hedef = ad === 'oyun' || ad === 'sonuc' ? null : ad;
      if (hedef && location.hash !== '#' + hedef) {
        history.replaceState(null, '', hedef === 'ana' ? location.pathname + location.search : '#' + hedef);
      }
      window.scrollTo(0, 0);
      if (ad === 'ana') anaGuncelle();
    },
    get aktif() { return aktif; }
  };

  function anaGuncelle() {
    var bugun = Gunluk.bugun();
    var no = Gunluk.gunNo(bugun);
    var kayit = Oyun.sonuclarOku()[bugun];
    $('gunluk-no').textContent = '#' + no + (kayit && kayit.bitti ? ' · ' + kayit.toplam + ' puan ✓' : '');
    var ist = Depo.oku('istat', null);
    var seri = ist && (ist.sonGunluk === bugun || ist.sonGunluk === Gunluk.dun(bugun)) ? ist.seri : 0;
    $('ana-seri').textContent = seri > 1 ? '🔥 ' + seri + ' günlük seri' : '';
    var h = Oyun.havuz();
    var cevap = h.reduce(function (a, s) { return a + s.cevaplar.length; }, 0);
    $('banka-bilgi').textContent = h.length + ' soru · ' + cevap.toLocaleString('tr-TR') + ' kabul edilen cevap';
  }

  function arsivCiz() {
    var bugun = Gunluk.bugun();
    var son = Gunluk.gunNo(bugun);
    var sonuclar = Oyun.sonuclarOku();
    var html = '';
    for (var no = son; no >= 1; no--) {
      var tarih = Gunluk.noTarih(no);
      var k = sonuclar[tarih];
      var cls = 'arsiv-gun' + (k && k.bitti ? ' oynandi' : '') + (no === son ? ' bugun' : '');
      var p = tarih.split('-');
      html += '<button class="' + cls + '" data-tarih="' + tarih + '"><b>#' + no + '</b><small>' +
        parseInt(p[2], 10) + ' ' + Gunluk.okunur(tarih).split(' ')[1] + '</small>' +
        '<span class="ag-puan">' + (k && k.bitti ? k.toplam + ' puan' : (k ? 'yarım' : (no === son ? 'BUGÜN' : '▶'))) + '</span></button>';
    }
    $('arsiv-liste').innerHTML = html;
  }

  function seviyeTablosu() {
    var html = '';
    for (var i = 6; i >= 1; i--) {
      var s = Oyun.SEVIYE[i];
      html += '<tr style="--renk:' + s.renk + '"><td>' + s.emoji + ' ' + Oyun.kacis(s.ad) + '</td><td>' + Oyun.kacis(s.not) + '</td><td>' + s.puan + '</td></tr>';
    }
    $('seviye-tablo').innerHTML = html;
  }

  function istatistikCiz() {
    var ist = Depo.oku('istat', { oynanan: 0, toplam: 0, enIyi: 0, seri: 0, enUzunSeri: 0, sonGunluk: null, dagilim: [0, 0, 0, 0, 0, 0, 0] });
    var bugun = Gunluk.bugun();
    var seri = ist.sonGunluk === bugun || ist.sonGunluk === Gunluk.dun(bugun) ? ist.seri : 0;
    var veriler = [
      [ist.oynanan, 'yayın'], [ist.oynanan ? Math.round(ist.toplam / ist.oynanan) : 0, 'ortalama'], [ist.enIyi, 'en iyi'],
      [seri, 'seri'], [ist.enUzunSeri, 'en uzun seri'], [ist.dagilim[6] || 0, 'altın cevap']
    ];
    $('istat-izgara').innerHTML = veriler.map(function (v) { return '<div><b>' + v[0] + '</b><small>' + v[1] + '</small></div>'; }).join('');
    var enCok = Math.max.apply(null, ist.dagilim.concat([1]));
    var html = '';
    for (var i = 6; i >= 0; i--) {
      var s = Oyun.SEVIYE[i];
      var n = ist.dagilim[i] || 0;
      html += '<div class="dagilim-satir" style="--renk:' + s.renk + '"><span>' + s.emoji + ' ' + Oyun.kacis(s.ad) + '</span><div class="dagilim-cubuk" style="width:' + (n / enCok * 100) + '%"></div><b>' + n + '</b></div>';
    }
    $('dagilim').innerHTML = html;
  }

  function sesDugmesi() {
    $('ses-dugme').textContent = Ses.sessiz ? '🔇' : '🔊';
    $('ses-dugme').setAttribute('aria-label', Ses.sessiz ? 'Sesi aç' : 'Sesi kapat');
  }

  function rota() {
    var h = location.hash.replace('#', '');
    if (h === 'gunluk') Oyun.baslat('gunluk');
    else if (h === 'sinirsiz') Oyun.baslat('sinirsiz');
    else if (h === 'arsiv') { arsivCiz(); Ekran.goster('arsiv'); }
    else if (h === 'parti') { Parti.goster(); Ekran.goster('parti'); }
    else Ekran.goster('ana');
  }

  function bagla() {
    Oyun.bagla();
    Parti.bagla();

    $('git-gunluk').addEventListener('click', function () { Ses.uyandir(); Oyun.baslat('gunluk'); });
    $('git-sinirsiz').addEventListener('click', function () { Ses.uyandir(); Oyun.baslat('sinirsiz'); });
    $('git-arsiv').addEventListener('click', function () { arsivCiz(); Ekran.goster('arsiv'); Efekt.parazit(250); });
    $('git-parti').addEventListener('click', function () { Ses.uyandir(); Parti.goster(); Ekran.goster('parti'); Efekt.parazit(250); });
    $('arsiv-liste').addEventListener('click', function (e) {
      var b = e.target.closest('[data-tarih]');
      if (!b) return;
      Ses.uyandir();
      var t = b.dataset.tarih;
      Oyun.baslat(t === Gunluk.bugun() ? 'gunluk' : 'arsiv', t);
    });
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-git]');
      if (b) { Ekran.goster(b.dataset.git); Efekt.parazit(250); }
    });
    $('ust-ana').addEventListener('click', function () {
      if (aktif !== 'ana') { Ekran.goster('ana'); Efekt.parazit(250); Ses.parazit(0.2); }
    });
    $('ses-dugme').addEventListener('click', function () { Ses.ayarla(!Ses.sessiz); sesDugmesi(); if (!Ses.sessiz) Ses.tik(false); });
    $('ac-nasil').addEventListener('click', function () { $('nasil').showModal(); });
    $('ac-istatistik').addEventListener('click', function () { istatistikCiz(); $('istatistik').showModal(); });
    window.addEventListener('hashchange', rota);
    window.addEventListener('resize', function () { /* ampuller ResizeObserver ile güncellenir */ });
  }

  function baslat() {
    Efekt.seyirciKur();
    Efekt.ampuller();
    seviyeTablosu();
    sesDugmesi();
    bagla();
    rota();
    if (!Depo.oku('nasilGoruldu', false)) {
      Depo.yaz('nasilGoruldu', true);
      setTimeout(function () { if (aktif === 'ana') $('nasil').showModal(); }, 600);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat);
  else baslat();
})();
