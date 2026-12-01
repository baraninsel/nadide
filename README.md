# NADİDE · az bilinen cevaplar yarışması

80'ler TV stüdyosu temalı, Türkçe bir "nadir cevap" oyunu. Her yayında 7 soru var ve her soruya 25 saniyede tek bir cevap verilir. Herkesin aklına gelen cevap az puan getirir; doğru ama az bilinen cevap **ALTIN CEVAP** olur.

## Oynamak
**▶ Hemen oyna: https://baraninsel.github.io/nadide/**

- `index.html` dosyasına çift tıkla. Kurulum gerekmez, tarayıcıda çalışır.
- Ya da yerel sunucuyla aç: `python -m http.server 8765`, ardından http://localhost:8765 adresine git.

## Modlar
- **Bugünün Yayını:** Herkes aynı gün aynı 7 soruyu alır. Seri tutulur ve sonuç emoji kartıyla paylaşılır.
- **Sınırsız:** Rastgele, tekrarsız yayınlar.
- **Arşiv:** 1 Kasım 2026'dan bugüne geçmiş günlerin yayınları.
- **Parti:** Tek telefonda sıcak mikrofon. Yayın rastgele bir anda kesilir ve o an mikrofon kimdeyse televizyonunu kaybeder.

## Nadirlik seviyeleri
| Seviye | Puan |
|---|---|
| ⭐ ALTIN CEVAP | 100 |
| 🟧 Usta İşi | 85 |
| 🟪 Nadide | 60 |
| 🟩 Fena Değil | 35 |
| 🟦 Seyirci Sesi | 20 |
| ⬜ Herkesin Cevabı | 10 |

## Cevap eşleştirme
`js/eslestir.js` dosyası şunları tolere eder:
- Türkçe karakterler (`kofte` → Köfte) ve büyük/küçük harf farkı
- Boşluk ve noktalama
- 1–2 harflik yazım hataları (`pilaf` → Pilav)
- Yaygın ekler (`penguenler` → Penguen)
- Genel kuyruklar (`lebeniye` → Lebeniye Çorbası)
- Baştaki sözcükler (`hababam` → Hababam Sınıfı)

## Soru bankası
Sorular `data/sorular/*.js` dosyalarındadır. Her cevap şu biçimdedir: `[görünen ad, seviye 1–6, [takma adlar]]`.

```
node tools/dogrula.mjs          # bankayı doğrula
node tools/eslestir.test.mjs    # eşleştirme testleri
```

## Dosyalar
- `index.html`: tüm ekranlar
- `css/stil.css`: CRT, ampuller, split-flap tabela, animasyonlar
- `js/`
  - `ana.js`: ekranlar, menü, arşiv
  - `oyun.js`: yayın akışı
  - `parti.js`: parti modu
  - `ses.js`: WebAudio ile sentezlenen tüm sesler
  - `efekt.js`: görsel efektler
  - `gunluk.js`: günlük soru seçimi
  - `depo.js`: kayıtlar
