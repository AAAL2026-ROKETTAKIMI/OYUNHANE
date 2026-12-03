# OYUNHANE

Tarayıcıda açılan HTML5 oyunları için hafif, statik bir oyun portalı. Oyunlar doğrudan bu depoya eklenir ve GitHub Pages ile yayımlanır; ziyaretçilerden sunucuya oyun yükleme özelliği yoktur.

## Yeni oyun ekleme

1. Oyunun tüm dosyalarını `games/<oyun-kodu>/` içine ekleyin. Her oyun klasöründe giriş dosyası `index.html` olmalıdır.
2. `games.json` içindeki `games` listesine bir kayıt ekleyin:

   ```json
   {
     "title": "Oyun adı",
     "description": "Kısa açıklama",
     "category": "Kategori",
     "icon": "✦",
     "path": "./games/oyun-kodu/index.html",
     "controls": "Kontrollerin kısa açıklaması"
   }
   ```

3. Değişiklikleri GitHub'a gönderin. `main` dalına her gönderim GitHub Pages sitesini günceller.

Oyun sayfaları portalda kısıtlı bir iframe içinde açılır. Oyun, kendi klasöründeki göreli dosya yollarını kullanmalı; başka bir siteden script indirmemelidir. GitHub Pages statik barındırma sunduğundan, ziyaretçilerin yüklediği dosyalar kalıcı olarak saklanmaz.

## Yerel önizleme

`index.html` dosyasını bir yerel web sunucusunda açın. Örneğin Python yüklüyse bu klasörde `python -m http.server 8000` çalıştırıp `http://localhost:8000` adresine gidin. `games.json` tarayıcı tarafından istendiği için `file://` adresinden doğrudan açmayın.

## Yayımlama

İlk kurulumda depoda **Settings → Pages → Build and deployment → Deploy from a branch → `main` → `/(root)** seçin. GitHub Pages, dal güncellendiğinde statik siteyi otomatik yayımlar; Actions iş akışı gerekmez.
