/* NADİDE · cevap eşleştirme ("otomatik düzeltme")
 * Tarayıcıda window.Eslestir, Node'da module.exports olarak kullanılır. */
(function (kok) {
  'use strict';

  // "Ezine Peyniri" -> "ezine" gibi örtük kısa adlar üretmek için genel kuyruklar (katlanmış biçimde).
  var GENEL_KUYRUK = [
    'corbasi', 'kebabi', 'kebap', 'kebab', 'tatlisi', 'boregi', 'borek', 'peyniri', 'baligi',
    'agaci', 'cicegi', 'dagi', 'daglari', 'golu', 'nehri', 'cayi', 'ilcesi', 'adasi', 'sehri',
    'kalesi', 'camii', 'sarayi', 'kulesi', 'koprusu', 'meydani', 'dizisi', 'filmi', 'sarkisi',
    'oyunu', 'hastaligi', 'pilavi', 'dolmasi', 'sarmasi', 'koftesi', 'salatasi', 'helvasi',
    'spor', 'sk', 'fk', 'takimi', 'gazetesi', 'partisi', 'savasi', 'antlasmasi', 'kusu', 'yildizi',
    'kopegi', 'kedisi', 'bitkisi', 'otu', 'meyvesi', 'sebzesi', 'gezegeni', 'elementi', 'markasi', 'sirketi'
  ];

  // Girişte denenecek yaygın ekler (uzundan kısaya).
  var EKLER = ['lerin', 'larin', 'leri', 'lari', 'ler', 'lar', 'nin', 'nun', 'si', 'su', 'yi', 'yu', 'in', 'un', 'i', 'u'];

  function katla(s) {
    return String(s == null ? '' : s)
      .toLocaleLowerCase('tr-TR')
      .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c')
      .replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u')
      .normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  // Karşılaştırma anahtarı: katlanmış, noktalama ve boşluksuz, baştaki "bir/the" atılmış.
  function anahtar(s) {
    // C++ -> cpp, C# / F# -> cs / fs (programlama dilleri gibi sembollü adlar)
    var k = katla(s).replace(/&/g, ' ve ').replace(/\+/g, 'p').replace(/#/g, 's').replace(/[^a-z0-9]+/g, ' ').trim();
    k = k.replace(/^(bir|the) (?=\S)/, '');
    return k.replace(/ /g, '');
  }

  function esik(uzunluk) {
    if (uzunluk <= 4) return 0;
    if (uzunluk <= 7) return 1;
    return 2;
  }

  // Damerau-Levenshtein (optimal string alignment), sinir aşılınca erken çıkar.
  function mesafe(a, b, sinir) {
    if (sinir == null) sinir = Infinity;
    var m = a.length, n = b.length;
    if (Math.abs(m - n) > sinir) return sinir + 1;
    var onceki2 = null, onceki = new Array(n + 1), su, i, j;
    for (j = 0; j <= n; j++) onceki[j] = j;
    for (i = 1; i <= m; i++) {
      su = new Array(n + 1);
      su[0] = i;
      var satirMin = i;
      for (j = 1; j <= n; j++) {
        var c = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
        var v = Math.min(onceki[j] + 1, su[j - 1] + 1, onceki[j - 1] + c);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          v = Math.min(v, onceki2[j - 2] + 1);
        }
        su[j] = v;
        if (v < satirMin) satirMin = v;
      }
      if (satirMin > sinir) return sinir + 1;
      onceki2 = onceki;
      onceki = su;
    }
    return onceki[n];
  }

  function adlar(t) {
    return [t[0]].concat(Array.isArray(t[2]) ? t[2] : []);
  }

  // Bir sorunun cevaplarından arama yapısı kurar.
  function derle(soru) {
    var harita = new Map();
    var girdiler = [];
    soru.cevaplar.forEach(function (t, i) {
      adlar(t).forEach(function (ad) {
        var k = anahtar(ad);
        if (!k) return;
        if (!harita.has(k)) harita.set(k, i);
        girdiler.push({ k: k, i: i });
      });
    });
    // Örtük kısa adlar: yalnızca tek bir cevaba işaret ediyorsa ve açık bir adla çakışmıyorsa.
    var ortuk = new Map();
    soru.cevaplar.forEach(function (t, i) {
      adlar(t).forEach(function (ad) {
        var k = anahtar(ad);
        GENEL_KUYRUK.forEach(function (q) {
          if (k.length - q.length >= 3 && k.slice(-q.length) === q) {
            var kisa = k.slice(0, -q.length);
            if (!ortuk.has(kisa)) ortuk.set(kisa, new Set());
            ortuk.get(kisa).add(i);
          }
        });
      });
    });
    ortuk.forEach(function (kume, kisa) {
      if (kume.size === 1 && !harita.has(kisa)) {
        var i = kume.values().next().value;
        harita.set(kisa, i);
        girdiler.push({ k: kisa, i: i });
      }
    });
    return { harita: harita, girdiler: girdiler };
  }

  function varyantlar(k) {
    var v = [k];
    EKLER.forEach(function (e) {
      if (k.length - e.length >= 4 && k.slice(-e.length) === e) v.push(k.slice(0, -e.length));
    });
    // "elma ağacı" -> "elma", "kangal köpeği" -> "kangal": girişteki genel kuyruğu da at
    GENEL_KUYRUK.forEach(function (q) {
      if (k.length - q.length >= 3 && k.slice(-q.length) === q) v.push(k.slice(0, -q.length));
    });
    return v;
  }

  function sonuc(soru, i, giris, yontem, mes) {
    var t = soru.cevaplar[i];
    return {
      indeks: i,
      cevap: t[0],
      seviye: t[1],
      yontem: yontem,
      mesafe: mes || 0,
      duzeltildi: anahtar(giris) !== anahtar(t[0])
    };
  }

  var onbellek = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function derliAl(soru) {
    if (!onbellek) return derle(soru);
    var d = onbellek.get(soru);
    if (!d) { d = derle(soru); onbellek.set(soru, d); }
    return d;
  }

  // Girişi sorunun cevaplarıyla eşleştirir; bulunamazsa null.
  function bul(soru, giris) {
    var d = derliAl(soru);
    var k = anahtar(giris);
    if (!k) return null;
    // Tek karakterli girişler (R, C, D dili; "0") yalnızca birebir eşleşir
    if (k.length < 2) return d.harita.has(k) ? sonuc(soru, d.harita.get(k), giris, 'tam', 0) : null;

    var vs = varyantlar(k);
    for (var x = 0; x < vs.length; x++) {
      if (d.harita.has(vs[x])) return sonuc(soru, d.harita.get(vs[x]), giris, x === 0 ? 'tam' : 'ek', 0);
    }

    if (k.length < 4) return null;
    var enIyi = Infinity, adaylar = new Set();
    for (var g = 0; g < d.girdiler.length; g++) {
      var gi = d.girdiler[g];
      var s = esik(gi.k.length);
      if (s === 0) continue;
      var m = mesafe(k, gi.k, Math.min(s, enIyi));
      if (m <= s) {
        if (m < enIyi) { enIyi = m; adaylar = new Set([gi.i]); }
        else if (m === enIyi) adaylar.add(gi.i);
      }
    }
    if (adaylar.size === 1) return sonuc(soru, adaylar.values().next().value, giris, 'yakin', enIyi);
    if (adaylar.size > 1) return null;

    return onEk(soru, giris);
  }

  // "hababam" -> "Hababam Sınıfı": giriş, bir cevabın baştaki tam sözcükleriyse.
  // Birden çok aday varsa en kısası diğerlerinin hepsinin başlangıcıysa (devam filmleri gibi) o seçilir.
  function sozcukler(s) {
    return katla(s).replace(/&/g, ' ve ').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
  }
  function onEk(soru, giris) {
    var g = sozcukler(giris);
    if (!g.length || g.join('').length < 5) return null;
    var adaylar = [];
    soru.cevaplar.forEach(function (t, i) {
      adlar(t).some(function (ad) {
        var s = sozcukler(ad);
        if (s.length <= g.length || g.length * 2 < s.length) return false;
        for (var x = 0; x < g.length; x++) if (s[x] !== g[x]) return false;
        adaylar.push({ i: i, s: s.join(' ') });
        return true;
      });
    });
    if (!adaylar.length) return null;
    adaylar.sort(function (a, b) { return a.s.length - b.s.length; });
    var enKisa = adaylar[0];
    var hepsi = adaylar.every(function (a) { return a.i === enKisa.i || a.s.indexOf(enKisa.s + ' ') === 0; });
    return hepsi ? sonuc(soru, enKisa.i, giris, 'onek', 0) : null;
  }

  var api = { katla: katla, anahtar: anahtar, esik: esik, mesafe: mesafe, derle: derle, bul: bul };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else kok.Eslestir = api;
})(typeof window !== 'undefined' ? window : globalThis);
