# CaseELT

ELT bölümüne YDT'nin test alışkanlıklarıyla gelen birinci sınıf öğrencisi için vaka tabanlı bir akademik düşünme prototipi. İlk vibecoding çalışmamdır.

Öğrenci bir sınıf vakasını okur, kendi cümleleriyle tartışır, fikirlerinin akademik adlarını görür ve karma dilli raporunu yazıp sözlü geri bildirim alır.

- `AGENTS.md`: Codex ve diğer kodlama ajanları için kurallar.

## Nasıl açılır

`index.html` dosyasını tarayıcıda aç ya da GitHub Pages'te yayımla. Telefon ekranı (390 px) için tasarlandı; üstteki gri çubuktan ekranlar arasında geçebilir, koyu temayı açabilirsin.

GitHub Pages'te ve bilgisayarda dosya olarak açıldığında yapay zekâ çalışmaz, prototip elle yazılmış senaryolu akışla ilerler. Yapay zekâlı sürüm için `sunucu/KURULUM.md` dosyasındaki adımlar izlenmeli.

RAG kavram asistanını denemek için `rag/caseelt_rag_asistani.ipynb` dosyasını Google Colab'te aç, kendi `GEMINI_API_KEY` anahtarını Colab'in gizli anahtarlar bölümüne ekle ve `rag/caseelt-bilgi-tabani.md` dosyasını yükle.

## Klasörler

| Yol | İçerik |
| --- | --- |
| `index.html` | Çalışan prototip: iki vaka, sohbet, iskelet, rapor, geri bildirim, kavram defteri, gelişim |
| `mvp.md` | Hipotez kartı, MoSCoW, Won't listesi, happy path |
| `tokens.css` | Renk, yazı ve ölçü değişkenleri (açık ve koyu tema) |
| `tasarim/` | Son ana ekran tasarımı (v5), kavram defteri, dört hâlli ana ekran, açılış sayfası, wireframe |
| `tasarim/surec/` | Ana ekranın önceki sürümleri (v1-v4) ve denenip bırakılan yönler |
| `logo/` | İşaret, yatay logo, uygulama ikonu ve logo sayfası |
| `sunucu/` | Yapay zekâ ara sunucusu (Cloudflare Worker; Gemini ya da OpenRouter) ve kurulum rehberi |
| `rag/` | Kaynaklara bağlı cevap veren RAG kavram asistanının Colab not defteri ve başlangıç bilgi tabanı (Gemini Embedding + Gemini Flash) |

Proje notları ayrı bir belge olarak paylaşıldı.
