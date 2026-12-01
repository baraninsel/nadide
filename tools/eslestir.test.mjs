// node tools/eslestir.test.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const E = require('../js/eslestir.js');

const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(readFileSync(new URL('../data/ornek.js', import.meta.url), 'utf8'), ctx);
const sorular = ctx.window.ORNEK_SORULAR;
const soru = (id) => sorular.find((s) => s.id === id);

let hata = 0;
function bekle(id, giris, beklenen) {
  const r = E.bul(soru(id), giris);
  const alinan = r ? r.cevap : null;
  const ok = alinan === beklenen;
  if (!ok) hata++;
  console.log(`${ok ? 'OK  ' : 'HATA'} [${id}] "${giris}" -> ${JSON.stringify(alinan)}${ok ? '' : ` (beklenen ${JSON.stringify(beklenen)})`}`);
}

// Tam ve Türkçe karakter katlama
bekle('ornek-001', 'mercimek', 'Mercimek Çorbası');
bekle('ornek-001', 'MERCIMEK CORBASI', 'Mercimek Çorbası');
bekle('ornek-001', 'işkembe', 'İşkembe Çorbası');
bekle('ornek-001', 'iskembe', 'İşkembe Çorbası');
bekle('ornek-001', 'ISKEMBE', 'İşkembe Çorbası');
// Örtük kısa ad (genel kuyruk)
bekle('ornek-001', 'lebeniye', 'Lebeniye');
bekle('ornek-001', 'arabasi', 'Arabaşı Çorbası');
bekle('ornek-001', 'brokoli', 'Brokoli Çorbası');
// Yazım hataları
bekle('ornek-001', 'ezogelın', 'Ezogelin');
bekle('ornek-001', 'ezogleni', 'Ezogelin');
bekle('ornek-001', 'tarhna', 'Tarhana Çorbası');
bekle('ornek-002', 'pilaf', 'Pirinç Pilavı');
bekle('ornek-002', 'bulgur pilavi', 'Bulgur Pilavı');
bekle('ornek-002', 'pirinc', 'Pirinç Pilavı');
bekle('ornek-003', 'istnbul', 'İstanbul');
bekle('ornek-003', 'trabzonn', 'Trabzon');
bekle('ornek-003', 'canakale', 'Çanakkale');
bekle('ornek-004', 'devekusu', 'Devekuşu');
bekle('ornek-004', 'penguenler', 'Penguen');
bekle('ornek-004', 'pengun', 'Penguen');
bekle('ornek-004', 'emu kuşu', 'Emu');
bekle('ornek-003', 'izmir ili', null);
bekle('ornek-006', 'eşek şakası', 'Eşek Şakası');
bekle('ornek-006', 'ati alan uskudari gecti', "Atı Alan Üsküdar'ı Geçti");
bekle('ornek-007', 'kibar feyzo', 'Kibar Feyzo');
bekle('ornek-007', 'kibar fezyo', 'Kibar Feyzo');
bekle('ornek-007', 'hababam', 'Hababam Sınıfı');
bekle('ornek-007', 'şaban', null);
bekle('ornek-001', 'kremali mantar', 'Kremalı Mantar Çorbası');
// Reddedilmesi gerekenler
bekle('ornek-001', 'pa', null);
bekle('ornek-001', 'pizza', null);
bekle('ornek-003', 'Ankara', null);
bekle('ornek-003', 'Konya', null);
bekle('ornek-004', 'kartal', null);
bekle('ornek-002', '', null);

// Mesafe birim testleri
const m = [['kofte', 'kofte', 0], ['pilaf', 'pilav', 1], ['ezogleni', 'ezogelin', 2], ['ezoglein', 'ezogelin', 1], ['abc', 'xyz', 3]];
for (const [a, b, d] of m) {
  const r = E.mesafe(a, b);
  if (r !== d) { hata++; console.log(`HATA mesafe(${a},${b}) = ${r}, beklenen ${d}`); }
}
console.log(E.anahtar('İSKENDER') === 'iskender' ? 'OK   anahtar(İSKENDER)' : (hata++, 'HATA anahtar(İSKENDER)'));

console.log(hata ? `\n${hata} test başarısız` : '\nTüm testler geçti');
process.exit(hata ? 1 : 0);
