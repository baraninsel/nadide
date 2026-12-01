/* Yedek örnek sorular: asıl soru bankası (data/sorular/*.js) yüklenemezse kullanılır. */
window.ORNEK_SORULAR = [
  { id: 'ornek-001', kategori: 'Yemek & Mutfak', soru: 'Bir çorba söyle', cevaplar: [
    ['Mercimek Çorbası', 1, ['mercimek']], ['Ezogelin', 1, ['ezo gelin']], ['Tavuk Suyu Çorbası', 2, ['tavuk suyu', 'tavuk çorbası']],
    ['Domates Çorbası', 2, ['domates']], ['Yayla Çorbası', 2, ['yayla']], ['İşkembe Çorbası', 2, ['işkembe']],
    ['Tarhana Çorbası', 2, ['tarhana']], ['Kelle Paça', 3, ['paça çorbası', 'paça']], ['Düğün Çorbası', 3, ['düğün']],
    ['Mantar Çorbası', 3, ['mantar']], ['Şehriye Çorbası', 3, ['şehriye']], ['Sebze Çorbası', 3, []],
    ['Yoğurt Çorbası', 3, []], ['Brokoli Çorbası', 3, []], ['Balık Çorbası', 4, []], ['Kremalı Mantar Çorbası', 4, []],
    ['Toyga Çorbası', 4, ['toyga']], ['Arabaşı Çorbası', 4, ['arabaşı']], ['Ekşili Köfte', 4, ['ekşili köfte çorbası']],
    ['Lebeniye', 5, ['lebeniye çorbası']], ['Analı Kızlı', 5, ['analı kızlı çorbası']], ['Beyran', 5, ['beyran çorbası']],
    ['Kesme Aşı', 5, ['kesme aşı çorbası']], ['Tutmaç Çorbası', 6, ['tutmaç']], ['Mahluta', 6, ['mahluta çorbası']],
    ['Keşkek', 6, []], ['Uması Çorbası', 6, ['umaç çorbası']], ['Gazpaçço', 5, ['gazpacho']], ['Minestrone', 5, []],
    ['Miso Çorbası', 5, ['miso']], ['Borş', 5, ['borsch', 'borscht']], ['Soğan Çorbası', 4, ['fransız soğan çorbası']]
  ] },
  { id: 'ornek-002', kategori: 'Yemek & Mutfak', soru: 'Bir pilav çeşidi söyle', cevaplar: [
    ['Pirinç Pilavı', 1, ['pirinç', 'pilav']], ['Bulgur Pilavı', 1, ['bulgur']], ['Şehriyeli Pilav', 2, ['şehriyeli']],
    ['Nohutlu Pilav', 2, ['nohutlu']], ['İç Pilav', 2, ['iç']], ['Perde Pilavı', 3, ['perde']], ['Tavuklu Pilav', 2, ['tavuklu']],
    ['Domatesli Pilav', 3, ['domatesli']], ['Sebzeli Pilav', 3, ['sebzeli']], ['Kuru Fasulyeli Pilav', 4, []],
    ['Firik Pilavı', 4, ['firik']], ['Hamsili Pilav', 4, ['hamsi pilavı']], ['Mercimekli Pilav', 4, ['mercimekli']],
    ['Etli Pilav', 3, ['etli']], ['Atom Pilavı', 5, []], ['Kuskus Pilavı', 3, ['kuskus']], ['Arpa Şehriye Pilavı', 3, []],
    ['Mantarlı Pilav', 3, ['mantarlı']], ['Özbek Pilavı', 5, ['özbek']], ['Acem Pilavı', 6, ['acem']], ['Kazan Pilavı', 6, []],
    ['Ladikli Pilav', 6, []], ['Paella', 5, ['paelya']], ['Risotto', 4, ['rizotto']], ['Biryani', 5, ['biryani pilavı']],
    ['Mantılı Pilav', 6, []], ['Keşkekli Pilav', 6, []], ['Frikeh', 6, []], ['Beyaz Pilav', 1, []]
  ] },
  { id: 'ornek-003', kategori: 'Coğrafya & Şehirler', soru: 'Denize kıyısı olan bir il söyle', cevaplar: [
    ['İstanbul', 1, []], ['İzmir', 1, []], ['Antalya', 1, []], ['Trabzon', 1, []], ['Samsun', 2, []], ['Mersin', 2, []],
    ['Muğla', 2, []], ['Aydın', 3, []], ['Balıkesir', 3, []], ['Çanakkale', 2, []], ['Rize', 2, []], ['Ordu', 3, []],
    ['Giresun', 3, []], ['Artvin', 3, []], ['Sinop', 2, []], ['Zonguldak', 3, []], ['Kocaeli', 3, ['izmit']], ['Tekirdağ', 3, []],
    ['Adana', 4, []], ['Hatay', 3, []], ['Kastamonu', 4, []], ['Bartın', 4, []], ['Düzce', 5, []], ['Sakarya', 4, []],
    ['Kırklareli', 5, []], ['Edirne', 5, []], ['Yalova', 4, []], ['Bursa', 4, []], ['Osmaniye', 6, []]
  ] },
  { id: 'ornek-004', kategori: 'Hayvanlar & Doğa', soru: 'Uçamayan bir kuş söyle', cevaplar: [
    ['Penguen', 1, []], ['Devekuşu', 1, ['deve kuşu']], ['Tavuk', 2, []], ['Kivi', 2, []], ['Emu', 3, []],
    ['Dodo', 3, []], ['Rhea', 5, ['nandu']], ['Kazuar', 4, ['cassowary']], ['Kakapo', 5, []], ['Takahe', 6, []],
    ['Weka', 6, []], ['Galapagos Karabatağı', 6, []], ['Moa', 5, []], ['Fil Kuşu', 6, []], ['Büyük Auk', 6, []],
    ['Hindi', 3, []], ['Tavus Kuşu', 4, ['tavus']], ['Bıldırcın', 4, []], ['Keklik', 4, []], ['Sülün', 5, []]
  ] },
  { id: 'ornek-005', kategori: 'Gündelik Hayat & Markalar', soru: 'Kahvaltı sofrasında olup yenmeyen bir şey söyle', cevaplar: [
    ['Çaydanlık', 1, ['demlik']], ['Tabak', 1, []], ['Çatal', 1, []], ['Bıçak', 1, []], ['Kaşık', 2, []], ['Bardak', 2, ['çay bardağı']],
    ['Peçete', 2, []], ['Masa Örtüsü', 3, ['örtü', 'sofra bezi']], ['Tuzluk', 3, []], ['Biberlik', 4, []], ['Zeytinlik', 5, []],
    ['Reçellik', 5, []], ['Ekmek Sepeti', 4, []], ['Kahvaltılık Tabağı', 5, ['kahvaltılık']], ['Çay Tabağı', 3, []],
    ['Yumurtalık', 4, []], ['Telefon', 4, []], ['Gazete', 5, []], ['Kumanda', 5, []], ['Sahan', 3, []], ['Tava', 3, []],
    ['Çay Kaşığı', 3, []], ['Şekerlik', 3, []], ['Kürdan', 5, []], ['Limonluk', 6, []], ['Semaver', 5, []],
    ['Zeytin Çekirdeği', 6, ['çekirdek']], ['Kedi', 6, []], ['Sofra Bezi', 4, []], ['Bal Kaşığı', 6, []]
  ] },
  { id: 'ornek-006', kategori: 'Dil, Deyim & Argo', soru: 'İçinde hayvan adı geçen bir deyim söyle', cevaplar: [
    ['Eşek Şakası', 2, []], ['Kedi Gibi Dört Ayak Üstüne Düşmek', 2, ['dört ayak üstüne düşmek']],
    ['Atı Alan Üsküdar\'ı Geçti', 1, ['atı alan üsküdarı geçti']], ['Devede Kulak', 2, []],
    ['Balık Hafızalı', 3, ['balık hafızası']], ['Köpek Gibi Çalışmak', 3, []], ['İt Ürür Kervan Yürür', 1, []],
    ['Kurt Kocayınca Köpeğin Maskarası Olur', 4, []], ['Tavşan Dağa Küsmüş Dağın Haberi Olmamış', 3, []],
    ['Ayıya Dayı Demek', 4, []], ['Pireyi Deve Yapmak', 3, []], ['Kuş Beyinli', 3, []],
    ['Arı Gibi Çalışmak', 4, []], ['Karga Tulumba', 5, []], ['Kaz Kafalı', 5, []], ['Tilki Gibi', 4, []],
    ['Kedi Ciğere Bakar Gibi', 4, []], ['Sinek Kaydı', 5, ['sinek kaydı tıraş']], ['Keçileri Kaçırmak', 2, []],
    ['Öküzün Altında Buzağı Aramak', 5, []], ['Deveye Hendek Atlatmak', 6, []], ['Yılan Hikayesi', 4, []],
    ['Horoz Gibi Kabarmak', 5, []], ['Kuzu Postuna Bürünmüş Kurt', 5, []], ['Bit Yeniği', 6, []],
    ['Kırk Yılda Bir Kuş Uçurmak', 6, []], ['Balık Baştan Kokar', 2, []], ['Kurdun Kocası', 6, []]
  ] },
  { id: 'ornek-007', kategori: 'Dizi & Sinema', soru: 'Bir Kemal Sunal filmi söyle', cevaplar: [
    ['Hababam Sınıfı', 1, []], ['Kibar Feyzo', 1, []], ['Şaban Oğlu Şaban', 2, []], ['Tosun Paşa', 2, []],
    ['Süt Kardeşler', 2, []], ['Gülen Gözler', 3, []], ['Davaro', 3, []], ['Çöpçüler Kralı', 3, []],
    ['Doktor', 4, []], ['İnek Şaban', 3, []], ['Zübük', 3, []], ['Postacı', 4, []], ['Kapıcılar Kralı', 3, []],
    ['Sakar Şakir', 4, []], ['Atla Gel Şaban', 4, []], ['Şabanoğlu Şaban', 2, []], ['Garip', 5, []], ['Yoksul', 5, []],
    ['Gerzek Şaban', 5, []], ['Polizei', 6, []], ['Propaganda', 4, []], ['Tokatçı', 5, []], ['Dokunmayın Şabanıma', 5, []],
    ['Orta Direk Şaban', 5, []], ['Korkusuz Korkak', 5, []], ['Salak Milyoner', 5, []], ['Üç Kağıtçı', 6, []],
    ['Hababam Sınıfı Sınıfta Kaldı', 3, []], ['Bekçiler Kralı', 6, []], ['Çarıklı Milyoner', 6, []]
  ] }
];
