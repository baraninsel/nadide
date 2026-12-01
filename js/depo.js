/* NADİDE · yerel kayıt (localStorage, her erişim try/catch ile korunur) */
(function () {
  'use strict';
  var ON = 'nadide:';
  var bellek = {}; // localStorage yoksa oturum boyunca yedek

  function oku(anahtar, varsayilan) {
    try {
      var r = window.localStorage.getItem(ON + anahtar);
      if (r != null) return JSON.parse(r);
    } catch (e) {
      if (anahtar in bellek) return bellek[anahtar];
    }
    return varsayilan;
  }

  function yaz(anahtar, deger) {
    bellek[anahtar] = deger;
    try { window.localStorage.setItem(ON + anahtar, JSON.stringify(deger)); } catch (e) { /* yoksay */ }
  }

  window.Depo = { oku: oku, yaz: yaz };
})();
