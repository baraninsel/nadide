/* NADİDE · günlük yayın: tarih, gün numarası, tohumlu soru seçimi */
(function () {
  'use strict';
  var BASLANGIC = '2026-11-01'; // 1 numaralı yayın
  var GUN = 864e5;
  var IST_FARK = 3 * 3600e3; // Türkiye saati UTC+3 (yaz saati yok)

  function bugun() {
    return new Date(Date.now() + IST_FARK).toISOString().slice(0, 10);
  }
  function ms(tarih) { return Date.parse(tarih + 'T00:00:00Z'); }
  function gunNo(tarih) { return Math.round((ms(tarih) - ms(BASLANGIC)) / GUN) + 1; }
  function noTarih(no) { return new Date(ms(BASLANGIC) + (no - 1) * GUN).toISOString().slice(0, 10); }
  function dun(tarih) { return new Date(ms(tarih) - GUN).toISOString().slice(0, 10); }

  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  function okunur(tarih) {
    var p = tarih.split('-');
    return parseInt(p[2], 10) + ' ' + AYLAR[parseInt(p[1], 10) - 1] + ' ' + p[0];
  }

  // Bir sonraki Türkiye gece yarısına kalan milisaniye
  function yarinaKalan() {
    var simdi = Date.now() + IST_FARK;
    return (Math.floor(simdi / GUN) + 1) * GUN - simdi;
  }

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function karistir(dizi, rng) {
    var a = dizi.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var x = a[i]; a[i] = a[j]; a[j] = x;
    }
    return a;
  }

  // Her tur (tüm banka bir kez dönünce) farklı bir karışık sıra kullanır.
  function gununSorulari(havuz, no, adet) {
    adet = adet || 7;
    var sirali = havuz.slice().sort(function (a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; });
    var n = sirali.length;
    if (!n) return [];
    var gunlukTur = Math.max(1, Math.floor(n / adet));
    var tur = Math.floor((no - 1) / gunlukTur);
    var sira = karistir(sirali, mulberry32(20261101 + tur * 7919));
    var bas = ((no - 1) % gunlukTur) * adet;
    var secim = [];
    for (var k = 0; k < adet && k < n; k++) secim.push(sira[(bas + k) % n]);
    return secim;
  }

  window.Gunluk = {
    BASLANGIC: BASLANGIC,
    bugun: bugun, gunNo: gunNo, noTarih: noTarih, dun: dun, okunur: okunur,
    yarinaKalan: yarinaKalan, gununSorulari: gununSorulari, karistir: karistir, mulberry32: mulberry32
  };
})();
