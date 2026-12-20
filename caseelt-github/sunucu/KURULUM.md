# CaseELT'i kendi adresinde yayımlama

Bu klasör iki şeyi tek adreste çalıştırır:

- **Prototip sayfası** (`public/index.html`)
- **Yapay zekâ ara sunucusu** (`src/index.js`): sayfadan gelen istekleri Gemini'ye (ya da istersen OpenRouter'a) iletir. API anahtarın yalnızca Cloudflare'de saklanır, sayfaya ya da öğrencinin tarayıcısına hiç gitmez.

Kurulum bittiğinde `https://caseelt.<senin-adın>.workers.dev` gibi bir adresin olur. Sayfa açıldığında üst çubukta **"Yapay zekâ açık, sunucu"** yazar. Sunucuya ulaşılamazsa sayfa senaryolu akışla çalışmaya devam eder.

Toplam süre: yaklaşık 20 dakika.

> **Anahtarı asla `index.html` dosyasına ya da GitHub'a yazma.** GitHub'daki her dosyayı herkes okuyabilir; sayfaya yazılan bir anahtarla herkes senin kotanı harcayabilir.

---

## 1. Gerekenler

| Ne | Nereden | Not |
|---|---|---|
| Gemini API anahtarı | aistudio.google.com, **Get API key** | Zaten aldıysan onu kullan. |
| Node.js 20 ya da üstü | nodejs.org, "LTS" sürümü | Kurduktan sonra terminalde `node --version` yazıp kontrol et. |
| Cloudflare hesabı | dash.cloudflare.com/sign-up | Ücretsiz plan yeterli. |

## 2. Model

`wrangler.toml` dosyasında `PROVIDER = "gemini"` yazılı. Model satırı boşsa `gemini-3.5-flash-lite` kullanılır; hızlı ve ucuz bir model. Başka bir Gemini modeli denemek istersen `MODEL` satırının başındaki `#` işaretini kaldırıp model adını yaz.

## 3. Yayımla

Terminali bu klasörde aç ve sırayla çalıştır:

```bash
npm install
npx wrangler login
npx wrangler secret put GEMINI_API_KEY
npx wrangler deploy
```

- `wrangler login` tarayıcıda Cloudflare'e giriş ister; izin ver.
- `secret put` komutu anahtarı sorar: Gemini anahtarını yapıştır, Enter'a bas. Ekranda görünmemesi normal.
- `deploy` bittiğinde terminalde adresin yazar: `https://caseelt.<senin-adın>.workers.dev`

İlk kez yayımlıyorsan Cloudflare bir `workers.dev` alt alan adı seçmeni isteyebilir.

## 4. Kontrol et

1. Adresi aç. Üst çubukta **"Yapay zekâ açık, sunucu"** yazmalı.
2. Adresin sonuna `/api/health` ekleyip aç. `{"ok":true,"provider":"gemini",...}` görmelisin. `"ok":false` görüyorsan anahtar kaydedilmemiştir; 3. adımdaki `secret put` komutunu tekrarla.
3. Vaka #02'de üç kez **Bilmiyorum** de, sonra birkaç fikir yaz ve iskelet ekranına geç.
4. Öğrenci oturumlarında adresin sonuna `#ogrenci-yeni` ekle: prototip seçici çubuğu gizlenir ve kayıt sıfırlanır.

## 5. Sayfayı güncellemek

Prototipin yeni bir sürümünü aldığında `public/index.html` dosyasını onunla değiştir ve yalnızca şunu çalıştır:

```bash
npx wrangler deploy
```

## 6. OpenRouter kullanmak istersen

1. openrouter.ai'den bir anahtar al.
2. `wrangler.toml` içinde `PROVIDER = "openrouter"` yap ve `MODEL` satırına OpenRouter'daki model adını yaz (ör. `qwen/qwen3.7-flash`).
3. `npx wrangler secret put OPENROUTER_API_KEY` ve `npx wrangler deploy` komutlarını çalıştır.

## 7. Kendi bilgisayarında denemek (isteğe bağlı)

1. `.dev.vars.example` dosyasının adını `.dev.vars` yap ve içine anahtarını yaz.
2. `npm run dev` çalıştır, terminalde yazan adresi (genelde `http://localhost:8787`) aç.

`.dev.vars` dosyası `.gitignore` içinde; bu klasörü GitHub'a koyarsan anahtarın yüklenmez.

## 8. Sınırlar

- **Gemini ücretsiz katmanı:** dakikalık ve günlük istek sınırları var; güncel sınırlar AI Studio'daki hesap sayfanda görünür. Bir vaka yaklaşık 20-40 istek harcar.
- **Bu sunucu:** IP başına dakikada en fazla 20 yapay zekâ isteği kabul eder. Biri sayfayı kötüye kullanırsa kotanı tek başına bitiremez.
- **Cloudflare ücretsiz plan:** bu prototip için fazlasıyla yeterli.

Sınır dolduğunda sayfa bozulmaz: o istek için senaryolu yedek cevap gösterilir.

## 9. Sorun giderme

| Belirti | Olası neden | Ne yap |
|---|---|---|
| Üst çubukta "Yapay zekâ yok, senaryo" | Anahtar kayıtlı değil ya da geçersiz | `/api/health` adresine bak; `secret put` komutunu tekrarla, sonra `npx wrangler deploy`. |
| Cevaplar hep aynı genel ipuçları | Model cevapları denetimden geçemiyor ya da sınır doldu | Tarayıcıda geliştirici konsolunu aç: `[CaseELT] yapay zekâ basamağı reddedildi` satırları nedenini söyler. |
| `deploy` "ratelimits" hatası veriyor | Eski wrangler sürümü | `npm install wrangler@latest` sonra tekrar dene. |
| `npx` bulunamadı | Node.js kurulu değil | 1. adıma dön. |

## 10. Güvenlik notları

- Anahtar yalnızca Cloudflare'in gizli değişkeninde durur. `index.html` içine **asla** yazma.
- Sunucu yalnızca kendi sayfasından gelen istekleri kabul eder ve gönderilen metinleri kaydetmez.
- Ücretsiz katmanların veri kullanım koşullarını kontrol et. Gerçek öğrenci verisi işlenmeden önce KVKK ve yurt dışına aktarım bir hukukçuyla değerlendirilmeli.
