# 🎬 Film Çarkı

Rastgele film ve dizi önerileri alan etkileşimli çark uygulaması. Next.js ve TMDB API kullanılarak geliştirilmiştir.

## ✨ Özellikler

- 🎯 **Rastgele Öneri**: Büyük film çarkını çevirerek rastgele film/dizi önerisi alın
- 🎭 **Tür Filtreleme**: İstediğiniz türleri seçerek önerileri kişiselleştirin
- 📅 **Yıl Aralığı**: Hangi yıllar arasındaki yapımları istediğinizi belirleyin
- ⭐ **Puan Filtreleme**: Minimum puan koyarak kaliteli içerik keşfedin
- 🎬 **Film & Dizi**: Hem filmler hem de diziler için öneriler
- 📱 **Responsive Tasarım**: Mobil ve masaüstü uyumlu
- 🌟 **Smooth Animasyonlar**: Framer Motion ile akıcı geçişler

## 🚀 Kurulum

### 1. Bağımlılıkları yükleyin
```bash
npm install
```

### 2. TMDB API Key alın
1. [TMDB](https://www.themoviedb.org/) sitesine kayıt olun
2. [API ayarları](https://www.themoviedb.org/settings/api) sayfasından API key alın

### 3. Environment dosyasını düzenleyin
`.env.local` dosyasını açın ve API key'inizi ekleyin:
```env
NEXT_PUBLIC_TMDB_API_KEY=your_api_key_here
```

### 4. Uygulamayı çalıştırın
```bash
npm run dev
```

Uygulama [http://localhost:3000](http://localhost:3000) adresinde çalışacaktır.

## 🛠️ Teknolojiler

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **API**: TMDB (The Movie Database)
- **HTTP Client**: Axios

## 🎯 Kullanım

1. **Filtreleri Ayarlayın** (opsiyonel):
   - "Filtreler" butonuna tıklayın
   - İstediğiniz türleri seçin
   - Yıl aralığını belirleyin
   - Minimum puanı ayarlayın

2. **Çarkı Çevirin**:
   - "Çarkı Çevir!" butonuna tıklayın
   - Çarkın dönmesini bekleyin
   - Rastgele önerinizi görün

3. **Yeni Öneri Alın**:
   - Sonuç kartındaki "Yeni Öneri Al" butonuna tıklayın
   - Veya ana "Çarkı Çevir!" butonunu tekrar kullanın

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 🙏 Teşekkürler

- [TMDB](https://www.themoviedb.org/) - Film ve dizi verileri için
- [Framer Motion](https://www.framer.com/motion/) - Animasyonlar için
- [Lucide](https://lucide.dev/) - İkonlar için
