// Soru bankası doğrulayıcı
// Kullanım: node tools/dogrula.mjs                 (tüm data/sorular/*.js)
//           node tools/dogrula.mjs data/sorular/yemek.js   (tek dosya)
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const E = require('../js/eslestir.js');
const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const klasor = join(kok, 'data', 'sorular');

const ENAZ_CEVAP = 80;
const ENAZ_ALTIN = 3;

let dosyalar = process.argv.slice(2);
if (!dosyalar.length) {
  if (!existsSync(klasor)) { console.error('data/sorular bulunamadı'); process.exit(1); }
  dosyalar = readdirSync(klasor).filter((f) => f.endsWith('.js')).sort().map((f) => join(klasor, f));
}

const hatalar = [];
const uyarilar = [];
const idler = new Map();
let toplamSoru = 0, toplamCevap = 0;
const genelDagilim = [0, 0, 0, 0, 0, 0, 0];

for (const dosya of dosyalar) {
  const ad = basename(dosya);
  const ctx = { window: {} };
  vm.createContext(ctx);
  try {
    vm.runInContext(readFileSync(dosya, 'utf8'), ctx, { filename: ad });
  } catch (e) {
    hatalar.push(`${ad}: dosya çalıştırılamadı: ${e.message}`);
    continue;
  }
  const sorular = ctx.window.SORULAR || [];
  if (!sorular.length) { hatalar.push(`${ad}: hiç soru yok (window.SORULAR.push kullanılmalı)`); continue; }
  let dosyaCevap = 0;

  for (const s of sorular) {
    const yer = `${ad} › ${s && s.id}`;
    if (!s || typeof s.id !== 'string' || typeof s.soru !== 'string' || typeof s.kategori !== 'string' || !Array.isArray(s.cevaplar)) {
      hatalar.push(`${yer}: soru biçimi hatalı (id, kategori, soru, cevaplar gerekli)`);
      continue;
    }
    if (idler.has(s.id)) hatalar.push(`${yer}: id tekrar ediyor (${idler.get(s.id)})`);
    idler.set(s.id, ad);
    toplamSoru++;

    const dag = [0, 0, 0, 0, 0, 0, 0];
    const anahtarlar = new Map(); // anahtar -> cevap indeksi
    s.cevaplar.forEach((t, i) => {
      if (!Array.isArray(t) || typeof t[0] !== 'string' || !t[0].trim() || !Number.isInteger(t[1]) || t[1] < 1 || t[1] > 6 || (t[2] !== undefined && !Array.isArray(t[2]))) {
        hatalar.push(`${yer}: cevap #${i} biçimi hatalı: ${JSON.stringify(t)}`);
        return;
      }
      if (/[ÃÄÅ�]/.test(t[0] + (t[2] || []).join(''))) hatalar.push(`${yer}: bozuk karakter: ${t[0]}`);
      dag[t[1]]++;
      for (const a of [t[0], ...(t[2] || [])]) {
        const k = E.anahtar(a);
        if (!k) continue;
        if (anahtarlar.has(k) && anahtarlar.get(k) !== i) {
          hatalar.push(`${yer}: "${a}" başka bir cevapla çakışıyor ("${s.cevaplar[anahtarlar.get(k)][0]}")`);
        }
        anahtarlar.set(k, i);
      }
    });

    // Yazım toleransı yüzünden birbirine çok yakın farklı cevaplar (yalnızca uyarı)
    const liste = [...anahtarlar.entries()];
    for (let x = 0; x < liste.length; x++) {
      for (let y = x + 1; y < liste.length; y++) {
        const [ka, ia] = liste[x], [kb, ib] = liste[y];
        if (ia === ib) continue;
        const esik = Math.min(E.esik(ka.length), E.esik(kb.length));
        if (esik && E.mesafe(ka, kb, esik) <= esik) {
          uyarilar.push(`${yer}: "${s.cevaplar[ia][0]}" ile "${s.cevaplar[ib][0]}" çok benziyor (yazım hatası belirsiz kalabilir)`);
        }
      }
    }

    const n = s.cevaplar.length;
    dosyaCevap += n;
    dag.forEach((v, i) => { genelDagilim[i] += v; });
    if (n < ENAZ_CEVAP) uyarilar.push(`${yer}: yalnızca ${n} cevap (hedef ≥ ${ENAZ_CEVAP})`);
    if (dag[6] < ENAZ_ALTIN) uyarilar.push(`${yer}: yalnızca ${dag[6]} altın cevap (hedef ≥ ${ENAZ_ALTIN})`);
    if (dag[1] === 0) uyarilar.push(`${yer}: hiç seviye-1 cevap yok`);
  }
  toplamCevap += dosyaCevap;
  console.log(`${ad.padEnd(18)} ${String(sorular.length).padStart(4)} soru  ${String(dosyaCevap).padStart(6)} cevap  (ort. ${Math.round(dosyaCevap / sorular.length)})`);
}

console.log('\nToplam: ' + toplamSoru + ' soru, ' + toplamCevap + ' cevap');
const top = genelDagilim.reduce((a, b) => a + b, 0) || 1;
console.log('Seviye dağılımı: ' + [1, 2, 3, 4, 5, 6].map((i) => `s${i} %${Math.round(genelDagilim[i] / top * 100)}`).join('  '));

if (uyarilar.length) {
  console.log(`\n${uyarilar.length} uyarı:`);
  uyarilar.slice(0, 60).forEach((u) => console.log('  ! ' + u));
  if (uyarilar.length > 60) console.log(`  … ve ${uyarilar.length - 60} uyarı daha`);
}
if (hatalar.length) {
  console.log(`\n${hatalar.length} HATA:`);
  hatalar.forEach((h) => console.log('  ✗ ' + h));
  process.exit(1);
}
console.log('\nHata yok ✓');
