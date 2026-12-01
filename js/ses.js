/* NADİDE · tümü WebAudio ile sentezlenen sesler (dış dosya yok) */
(function () {
  'use strict';
  var ctx = null, ana = null, tampon = null;
  var sessiz = Depo.oku('sessiz', false);

  function bagla() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      ana = ctx.createGain();
      ana.gain.value = 0.55;
      var sik = ctx.createDynamicsCompressor();
      ana.connect(sik).connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function hazir() { return sessiz ? null : bagla(); }
  function N(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  function nota(frek, bas, sure, o) {
    o = o || {};
    var osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.tip || 'square';
    osc.frequency.setValueAtTime(frek, bas);
    if (o.kayma) osc.frequency.exponentialRampToValueAtTime(Math.max(20, frek * o.kayma), bas + sure);
    if (o.vibrato) {
      var lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 6; lg.gain.value = frek * 0.012;
      lfo.connect(lg).connect(osc.frequency); lfo.start(bas); lfo.stop(bas + sure + 0.05);
    }
    var ses = o.ses || 0.12;
    g.gain.setValueAtTime(0.0001, bas);
    g.gain.exponentialRampToValueAtTime(ses, bas + (o.atak || 0.01));
    g.gain.setValueAtTime(ses, bas + Math.max(0.011, sure * 0.6));
    g.gain.exponentialRampToValueAtTime(0.0001, bas + sure);
    osc.connect(g).connect(o.hedef || ana);
    osc.start(bas); osc.stop(bas + sure + 0.05);
  }

  function gurultuTampon() {
    if (!tampon) {
      var n = ctx.sampleRate * 2;
      tampon = ctx.createBuffer(1, n, ctx.sampleRate);
      var d = tampon.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    return tampon;
  }

  function gurultu(bas, sure, o) {
    o = o || {};
    var s = ctx.createBufferSource();
    s.buffer = gurultuTampon(); s.loop = true;
    var f = ctx.createBiquadFilter();
    f.type = o.filtre || 'bandpass'; f.frequency.value = o.frek || 1500; f.Q.value = o.q || 1;
    if (o.kaydir) f.frequency.exponentialRampToValueAtTime(o.kaydir, bas + sure);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, bas);
    g.gain.exponentialRampToValueAtTime(o.ses || 0.2, bas + (o.atak || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, bas + sure);
    s.connect(f).connect(g).connect(ana);
    s.start(bas, Math.random() * 1.5); s.stop(bas + sure + 0.02);
  }

  var Ses = {
    get sessiz() { return sessiz; },
    ayarla: function (deger) { sessiz = !!deger; Depo.yaz('sessiz', sessiz); if (!sessiz) bagla(); },
    uyandir: function () { if (!sessiz) bagla(); },

    // Yayın jeneriği: parlak bir 80'ler TV melodisi
    jenerik: function () {
      if (!hazir()) return;
      var t = ctx.currentTime + 0.03;
      var mel = [67, 72, 76, 79, 76, 79, 84];
      var sur = [0.11, 0.11, 0.11, 0.22, 0.11, 0.11, 0.55];
      var z = t;
      mel.forEach(function (m, i) {
        nota(N(m), z, sur[i] + 0.06, { tip: 'square', ses: 0.07, vibrato: i === mel.length - 1 });
        nota(N(m + 12), z, sur[i] + 0.04, { tip: 'triangle', ses: 0.04 });
        z += sur[i];
      });
      [48, 55, 52, 60].forEach(function (m, i) { nota(N(m), t + i * 0.22, 0.24, { tip: 'triangle', ses: 0.16 }); });
      gurultu(t, 0.05, { filtre: 'highpass', frek: 6000, ses: 0.08 });
      gurultu(t + 0.44, 0.05, { filtre: 'highpass', frek: 6000, ses: 0.08 });
    },

    geriSayim: function (son) {
      if (!hazir()) return;
      var t = ctx.currentTime;
      nota(son ? N(84) : N(72), t, son ? 0.35 : 0.12, { tip: 'square', ses: 0.08 });
    },

    tik: function (acil) {
      if (!hazir()) return;
      var t = ctx.currentTime;
      nota(acil ? 1500 : 900, t, 0.035, { tip: 'square', ses: acil ? 0.06 : 0.025 });
    },

    tus: function () {
      if (!hazir()) return;
      gurultu(ctx.currentTime, 0.025, { filtre: 'highpass', frek: 4000, ses: 0.04 });
    },

    tanimadi: function () {
      if (!hazir()) return;
      var t = ctx.currentTime;
      nota(330, t, 0.1, { tip: 'square', ses: 0.08 });
      nota(233, t + 0.1, 0.22, { tip: 'square', ses: 0.08, kayma: 0.9 });
    },

    sureDoldu: function () {
      if (!hazir()) return;
      var t = ctx.currentTime;
      nota(98, t, 0.8, { tip: 'sawtooth', ses: 0.12 });
      nota(104, t, 0.8, { tip: 'sawtooth', ses: 0.12 });
      gurultu(t + 0.75, 0.5, { filtre: 'lowpass', frek: 600, ses: 0.06 });
    },

    // Seviyeye göre uzayan neşeli arpej
    dogru: function (seviye) {
      if (!hazir()) return;
      var t = ctx.currentTime + 0.02;
      var dizi = [60, 64, 67, 72, 76, 79, 84, 88];
      var adet = 2 + seviye;
      for (var i = 0; i < adet; i++) {
        nota(N(dizi[i]), t + i * 0.07, 0.16, { tip: 'square', ses: 0.06 });
        nota(N(dizi[i] - 12), t + i * 0.07, 0.16, { tip: 'triangle', ses: 0.07 });
      }
    },

    // Seyirci alkışı: guc 0..1
    alkis: function (guc) {
      if (!hazir()) return;
      var t = ctx.currentTime + 0.05;
      var sure = 0.7 + guc * 2.6;
      var adet = Math.floor(18 + guc * 170);
      for (var i = 0; i < adet; i++) {
        var b = t + Math.pow(Math.random(), 1.3) * sure * 0.85;
        gurultu(b, 0.02 + Math.random() * 0.05, { frek: 900 + Math.random() * 2400, q: 1.2, ses: 0.04 + Math.random() * 0.1 * (0.5 + guc) });
      }
      gurultu(t, sure + 0.4, { frek: 1700, q: 0.4, ses: 0.02 + guc * 0.07, atak: 0.15 });
      if (guc > 0.55) {
        // ıslık
        var w = t + 0.3 + Math.random() * 0.4;
        nota(N(91), w, 0.5, { tip: 'sine', ses: 0.03, kayma: 1.25, atak: 0.05 });
      }
    },

    fanfar: function () {
      if (!hazir()) return;
      var t = ctx.currentTime + 0.05;
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; lp.connect(ana);
      var akorlar = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79, 84]];
      var sur = [0.18, 0.18, 0.18, 0.9];
      var z = t;
      akorlar.forEach(function (ak, i) {
        ak.forEach(function (m) { nota(N(m), z, sur[i] + 0.05, { tip: 'sawtooth', ses: 0.05, hedef: lp, atak: 0.02, vibrato: i === 3 }); });
        z += sur[i];
      });
      nota(N(36), t, 1.4, { tip: 'triangle', ses: 0.2 });
    },

    parazit: function (sure) {
      if (!hazir()) return;
      gurultu(ctx.currentTime, sure || 0.3, { filtre: 'highpass', frek: 2500, q: 0.3, ses: 0.12 });
    },

    pas: function () {
      if (!hazir()) return;
      var t = ctx.currentTime;
      nota(N(76), t, 0.08, { tip: 'square', ses: 0.06 });
      nota(N(83), t + 0.07, 0.12, { tip: 'square', ses: 0.06 });
      gurultu(t, 0.18, { frek: 800, kaydir: 4000, ses: 0.05 });
    },

    patlama: function () {
      if (!hazir()) return;
      var t = ctx.currentTime;
      nota(1000, t, 1.4, { tip: 'sine', ses: 0.12 }); // test sinyali bip
      gurultu(t, 1.1, { filtre: 'highpass', frek: 1500, q: 0.3, ses: 0.22 });
      nota(90, t, 0.7, { tip: 'sine', ses: 0.4, kayma: 0.3 });
    },

    zafer: function () {
      if (!hazir()) return;
      this.fanfar();
      var self = this;
      setTimeout(function () { self.alkis(1); }, 300);
    }
  };

  window.Ses = Ses;
})();
