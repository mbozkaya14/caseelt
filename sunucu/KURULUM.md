# CaseELT'i kendi adresinde yayımlama

Bu klasör iki şeyi tek adreste çalıştırır:

- **Prototip sayfası** (`public/index.html`)
- **Yapay zekâ ara sunucusu** (`src/index.js`): sayfadan gelen istekleri OpenRouter'a iletir. API anahtarın yalnızca Cloudflare'de saklanır, sayfaya ya da öğrencinin tarayıcısına hiç gitmez.

Kurulum bittiğinde `https://caseelt.<senin-adın>.workers.dev` gibi bir adresin olur. Sayfa açıldığında üst çubukta **"Yapay zekâ açık, sunucu"** yazar. Sunucuya ulaşılamazsa sayfa senaryolu akışla çalışmaya devam eder.

Toplam süre: yaklaşık 20 dakika. Ücret: 0 TL (aşağıdaki sınırlar içinde).

---

## 1. Gerekenler

| Ne | Nereden | Not |
|---|---|---|
| Node.js 20 ya da üstü | nodejs.org, "LTS" sürümü | Kurduktan sonra terminalde `node --version` yazıp kontrol et. |
| Cloudflare hesabı | dash.cloudflare.com/sign-up | Ücretsiz plan yeterli. Kredi kartı istemez. |
| OpenRouter hesabı | openrouter.ai | Ücretsiz modeller için kredi kartı gerekmez. |

## 2. OpenRouter anahtarını al

1. openrouter.ai'de oturum aç, sağ üstten **Keys** sayfasına git.
2. **Create Key** de. Adına `caseelt` yaz. İstersen bir harcama sınırı (ör. 0 dolar) koy.
3. Çıkan anahtarı (`sk-or-...` ile başlar) bir yere kopyala. **Bu anahtarı kimseyle paylaşma ve hiçbir dosyaya yazma**; 4. adımda doğrudan Cloudflare'e vereceğiz.
4. **Settings > Privacy** sayfasına bak. Bazı ücretsiz modellerin sağlayıcıları gönderilen metinlerle model eğitebiliyor. Bu ayarlar hangi modellere yönlendirileceğini belirler. Prototipte yalnızca kendi deneme cümlelerini kullan; gerçek öğrenci verisi gönderme.

## 3. Model seç

`wrangler.toml` dosyasını aç. `MODEL` satırı şu an `"openrouter/free"`. Bu ayar her istekte ücretsiz modellerden birini rastgele seçer. Başlamak için kolaydır, ama aynı soruya her seferinde farklı bir model cevap verir.

Tutarlı sonuç için:

1. openrouter.ai/models sayfasında fiyat filtresini **Free** yap.
2. Türkçeyi iyi bilen bir model seç (Qwen ya da benzeri). Model sayfasındaki adı kopyala; sonu `:free` ile biter.
3. `wrangler.toml` içinde şöyle yaz:

   ```toml
   MODEL = "model-adı:free"
   ```

   Virgülle en fazla üç model yazabilirsin; ilki cevap vermezse sıradakine geçilir:

   ```toml
   MODEL = "birinci-model:free, ikinci-model:free"
   ```

## 4. Yayımla

Terminali bu klasörde aç (`sunucu`) ve sırayla çalıştır:

```bash
npm install
npx wrangler login
npx wrangler secret put OPENROUTER_API_KEY
npx wrangler deploy
```

- `wrangler login` tarayıcıda Cloudflare'e giriş ister; izin ver.
- `secret put` komutu anahtarı sorar: 2. adımda kopyaladığın anahtarı yapıştır, Enter'a bas. Ekranda görünmemesi normal.
- `deploy` bittiğinde terminalde adresin yazar: `https://caseelt.<senin-adın>.workers.dev`

İlk kez yayımlıyorsan Cloudflare bir `workers.dev` alt alan adı seçmeni isteyebilir.

## 5. Kontrol et

1. Adresi aç. Üst çubukta **"Yapay zekâ açık, sunucu"** yazmalı.
2. Adresin sonuna `/api/health` ekleyip aç. `{"ok":true,"model":"..."}` görmelisin. `"ok":false` görüyorsan anahtar kaydedilmemiştir; 4. adımdaki `secret put` komutunu tekrarla.
3. Vaka #02'de üç kez **Bilmiyorum** de, sonra birkaç fikir yaz ve iskelet ekranına geç.

## 6. Sayfayı güncellemek

Prototipin yeni bir sürümünü aldığında `public/index.html` dosyasını onunla değiştir ve yalnızca şunu çalıştır:

```bash
npx wrangler deploy
```

Modeli değiştirmek için de `wrangler.toml` içindeki `MODEL` satırını düzenleyip aynı komutu çalıştırman yeterli.

## 7. Kendi bilgisayarında denemek (isteğe bağlı)

1. `.dev.vars.example` dosyasının adını `.dev.vars` yap ve içine anahtarını yaz.
2. `npm run dev` çalıştır, terminalde yazan adresi (genelde `http://localhost:8787`) aç.

`.dev.vars` dosyası `.gitignore` içinde; bu klasörü GitHub'a koyarsan anahtarın yüklenmez.

## 8. Sınırlar

| Nerede | Sınır | Ne anlama gelir |
|---|---|---|
| OpenRouter ücretsiz modeller | Dakikada 20, günde 50 istek (toplamda 10 dolardan fazla kredi alınmışsa günde 1.000) | Bir vaka yaklaşık 20–40 istek harcar. Kendi denemelerin için yeter; öğrencilerle duman testi için yetmez. |
| Bu sunucu | IP başına dakikada 20 yapay zekâ isteği (`wrangler.toml` > `ratelimits`) | Biri sayfayı kötüye kullanırsa kotanı tek başına bitiremez. |
| Cloudflare ücretsiz plan | Günde 100.000 istek; sayfa dosyaları sınırsız | Bu prototip için fazlasıyla yeterli. |

Sınır dolduğunda sayfa bozulmaz: o istek için senaryolu yedek cevap gösterilir.

## 9. Sorun giderme

| Belirti | Olası neden | Ne yap |
|---|---|---|
| Üst çubukta "Yapay zekâ yok, senaryo" | Anahtar kayıtlı değil ya da geçersiz | `/api/health` adresine bak; `secret put` komutunu tekrarla, sonra `npx wrangler deploy`. |
| Cevaplar hep aynı genel ipuçları | Model cevapları denetimden geçemiyor ya da sınır doldu | Tarayıcıda geliştirici konsolunu aç: `[CaseELT] yapay zekâ basamağı reddedildi` satırları nedenini söyler. Başka bir model dene. |
| `deploy` "ratelimits" hatası veriyor | Eski wrangler sürümü | `npm install wrangler@latest` sonra tekrar dene. |
| `npx` bulunamadı | Node.js kurulu değil | 1. adıma dön. |

## 10. Güvenlik notları

- Anahtar yalnızca Cloudflare'in gizli değişkeninde durur. `index.html` içine **asla** yazma.
- Sunucu yalnızca kendi sayfasından gelen istekleri kabul eder ve gönderilen metinleri kaydetmez.
- Prototip gerçek öğrencilere açılmadan önce: veri işleme, yurt dışına aktarım (KVKK) ve modelin eğitim politikası bir hukukçuyla birlikte değerlendirilmeli.
