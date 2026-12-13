# mvp.md

**CaseELT · Vaka Tabanlı Akademik Okuma Asistanı**
Hedef kullanıcı: Devlet lisesinden gelen ELT 1. sınıf (veya hazırlık) öğrencisi.

## 1. Hipotez kartı

| Alan | İçerik |
| --- | --- |
| Hipotez | Terim bilmeden kendi deneyiminden başlayan bir vaka simülasyonu sunarsak, öğrenci kendi fikirlerinden akademik bir rapor kurar ve ikinci vakada daha akademik yazar. |
| Çünkü | Fikir öğrencinin deneyiminden doğar; akademik kavram, ona ait bir fikrin adı olarak gelir. |
| Birincil metrik | Vaka #01'den Vaka #02'ye, İngilizce yazılan ve akademik terim içeren rapor bölümlerindeki artış |
| Eşik | [SORU] Hangi artış "işe yarıyor" demek için yeterli? |
| Öncü metrik | Vaka #01'i tamamlayan öğrenci oranı. Eşik: [SORU] |
| Koruyucu metrik | "Bilmiyorum"a dokunduktan sonra hiç fikir yazmadan çıkan öğrenci oranı. Eşik: [SORU] |
| Yöntem | [VARSAYIM] 3–5 öğrenciyle oturum; sohbeti bir kolaylaştırıcı canlı yazar (Wizard of Oz). |
| Not | Canvas'taki North Star (1. ile 4. hafta arası artış) bu MVP'de ölçülemez; yalnızca 2 vaka var. |

## 2. MoSCoW

| Öncelik | Özellik | Neden |
| --- | --- | --- |
| Must | Deneyimle başlayan Sokratik sohbet: terim yok, "Bilmiyorum" butonu, doğrusu yanlışı olmayan düşünme yönleri | Gemini ve ChatGPT testlerinde bulunan asıl boşluk bu |
| Must | Fikirden iskelete kavram eşleştirme: öğrencinin fikri kendi cümlesiyle, yanında akademik adı | "Fikirler öğrenciye ait kalır" farkının kendisi |
| Must | Karma dilli rapor (Türkçe fikir → İngilizce kalıp, kelime kutusu) ve sözlü seviyeli geri bildirim | Akışı tamamlar; birincil metriği üreten adım |
| Should | Vaka #02 ve sırayla açılan Vakalar ekranı | Birincil metrik için ikinci vaka gerekiyor |
| Should | Görünür gelişim ekranı | Üçüncü ayırt edici aday; metriği öğrenciye gösterir |
| Should | Uzman onaylı kavram içeriği | Teste taslak yeter [VARSAYIM]; yayından önce zorunlu |
| Could | Gelişim ekranındaki yansıma sorusu | Değerli ama metriği etkilemiyor |
| Could | Boş, Yükleniyor ve Hata hâllerinin cilası | Prototipte var; test için yeterli |

## 3. Won't (bu MVP'de yok)

- **Hazır rapor üretimi:** Ürünün temel ilkesine aykırı. Baskı gelirse öğrencinin kendi fikirlerinden taslak gösterilir.
- **Sayısal not ve çoktan seçmeli quiz:** Öğrenciyi YDT'deki test zihniyetine geri iter; ChatGPT testinde gözlendi.
- **Hoca paneli:** İş modelini değiştirir (öğrenci mi, kurum mu ödeyecek?). Önce öğrenci tarafındaki değer doğrulanmalı.
- **Müfredatla eşleşen geniş vaka kütüphanesi:** İçerik üretimi pahalı. Yaklaşım önce 2 vakada doğrulanmalı.
- **Gerçek lexical density ölçümü:** Şimdilik "akademik terim kullanılan bölüm" sayımı yeterli; sağlam yöntem sonraya kalıyor.
- **Hesap, kalıcı kayıt ve ödeme:** Test oturumu için gereksiz. "Öğrenci para harcamaya istekli" varsayımı ayrıca test edilmeli.

## 4. Happy Path

1. Öğrenci Vakalar ekranında Vaka #01'i başlatır.
2. Senaryoyu ve "Senin deneyimin" sorularını okur, "Tartışmaya Başla"ya dokunur.
3. Sohbette kendi cümleleriyle üç fikir yazar; takılırsa "Bilmiyorum" ile bir düşünme yönü seçer.
4. İskelette fikirlerinin akademik adlarını görür.
5. Raporu yazar: Türkçe fikrini İngilizce kalıba kelime kutusuyla taşır.
6. Sözlü seviyeli geri bildirim alır, en az bir bölümü geliştirir ve vakayı tamamlar.
7. Vaka #02'yi aynı akışla tamamlar ve Gelişim ekranında iki vakadaki cümlelerini yan yana görür.

## 5. Açık sorular

- [SORU] Birincil, öncü ve koruyucu metriklerin eşikleri ne olmalı?
- [SORU] Test için ELT 1. sınıf öğrencilerine nasıl ulaşılacak?
- [SORU] Kavram içeriklerini hangi uzman onaylayacak?
- [SORU] Ürün web'de mi, mobil uygulamada mı yaşayacak? [VARSAYIM] Prototip 390px mobil web.
- [SORU] İş modeli: ücreti öğrenci mi ödeyecek, kurum mu?
