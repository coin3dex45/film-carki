import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    
    if (!query) {
      return NextResponse.json({ error: 'Arama terimi gerekli' }, { status: 400 });
    }

    const googleBooksUrl = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&langRestrict=tr&maxResults=20&orderBy=relevance`;

    const response = await fetch(googleBooksUrl);
    if (!response.ok) {
      throw new Error(`Google Books API hatası: ${response.status}`);
    }

    const data = await response.json();
    
    // Sonuçları normalize et - daha detaylı bilgilerle
    const results = data.items?.map((item: any) => {
      const volumeInfo = item.volumeInfo || {};
      const imageLinks = volumeInfo.imageLinks || {};
      const industryIdentifiers = volumeInfo.industryIdentifiers || [];
      
      // ISBN bilgisini al
      const isbn13 = industryIdentifiers.find((id: any) => id.type === 'ISBN_13')?.identifier;
      const isbn10 = industryIdentifiers.find((id: any) => id.type === 'ISBN_10')?.identifier;
      const isbn = isbn13 || isbn10;
      
      return {
        id: item.id,
        googleBooksId: item.id,
        title: volumeInfo.title || 'Başlık bulunamadı',
        subtitle: volumeInfo.subtitle || '',
        authors: volumeInfo.authors || [],
        publisher: volumeInfo.publisher || '',
        publishedDate: volumeInfo.publishedDate || '',
        releaseDate: volumeInfo.publishedDate || '', // Tutarlılık için
        overview: volumeInfo.description || '', // Tutarlılık için
        description: volumeInfo.description || '',
        pageCount: volumeInfo.pageCount || 0,
        categories: volumeInfo.categories || [],
        rating: volumeInfo.averageRating || 0, // Tutarlılık için
        averageRating: volumeInfo.averageRating || 0,
        ratingsCount: volumeInfo.ratingsCount || 0,
        posterPath: imageLinks.thumbnail || imageLinks.smallThumbnail || '', // Tutarlılık için
        thumbnail: imageLinks.thumbnail || imageLinks.smallThumbnail || '',
        language: volumeInfo.language || 'tr',
        country: volumeInfo.country || 'Türkiye',
        isbn: isbn,
        isbn13: isbn13,
        isbn10: isbn10,
        type: 'book',
        // Ek bilgiler
        genres: volumeInfo.categories || [], // Tutarlılık için
        mainCategory: volumeInfo.mainCategory || volumeInfo.categories?.[0] || '',
        maturityRating: volumeInfo.maturityRating || 'NOT_MATURE',
        printType: volumeInfo.printType || 'BOOK',
        contentVersion: volumeInfo.contentVersion || '',
        previewLink: volumeInfo.previewLink || '',
        infoLink: volumeInfo.infoLink || ''
      };
    }) || [];

    return NextResponse.json({
      results,
      total: data.totalItems || 0
    });

  } catch (error) {
    console.error('Google Books arama hatası:', error);
    return NextResponse.json(
      { error: 'Kitap araması yapılırken hata oluştu' },
      { status: 500 }
    );
  }
}
