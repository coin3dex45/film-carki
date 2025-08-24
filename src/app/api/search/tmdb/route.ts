import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const type = searchParams.get('type') || 'movie'; // movie, tv
    
    if (!query) {
      return NextResponse.json({ error: 'Arama terimi gerekli' }, { status: 400 });
    }

    const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'TMDB API anahtarı yapılandırılmamış' }, { status: 500 });
    }

    const endpoint = type === 'tv' ? 'search/tv' : 'search/movie';
    const tmdbUrl = `https://api.themoviedb.org/3/${endpoint}?api_key=${apiKey}&query=${encodeURIComponent(query)}&language=tr-TR&page=1`;

    const response = await fetch(tmdbUrl);
    if (!response.ok) {
      throw new Error(`TMDB API hatası: ${response.status}`);
    }

    const data = await response.json();
    
    // Her bir sonuç için detaylı bilgi getir
    const detailedResults = await Promise.all(
      (data.results || []).slice(0, 10).map(async (item: any) => {
        try {
          // Detaylı bilgi için ayrı API çağrısı
          const detailEndpoint = type === 'tv' ? `tv/${item.id}` : `movie/${item.id}`;
          const detailUrl = `https://api.themoviedb.org/3/${detailEndpoint}?api_key=${apiKey}&language=tr-TR&append_to_response=credits,genres`;
          
          const detailResponse = await fetch(detailUrl);
          const detailData = detailResponse.ok ? await detailResponse.json() : null;
          
          return {
            id: item.id.toString(),
            tmdbId: item.id,
            title: type === 'tv' ? item.name : item.title,
            originalTitle: type === 'tv' ? item.original_name : item.original_title,
            overview: item.overview,
            releaseDate: type === 'tv' ? item.first_air_date : item.release_date,
            posterPath: item.poster_path,
            backdropPath: item.backdrop_path,
            rating: item.vote_average,
            type: type,
            // Detaylı bilgiler
            genres: detailData?.genres?.map((g: any) => g.name) || [],
            runtime: detailData?.runtime || (type === 'tv' ? detailData?.episode_run_time?.[0] : undefined),
            seasons: type === 'tv' ? detailData?.number_of_seasons : undefined,
            episodes: type === 'tv' ? detailData?.number_of_episodes : undefined,
            cast: detailData?.credits?.cast?.slice(0, 5).map((c: any) => c.name) || [],
            director: type === 'movie' 
              ? detailData?.credits?.crew?.find((c: any) => c.job === 'Director')?.name 
              : undefined,
            creator: type === 'tv' 
              ? detailData?.created_by?.[0]?.name 
              : undefined,
            language: detailData?.original_language,
            country: detailData?.production_countries?.[0]?.name
          };
        } catch (detailError) {
          console.error('Detay getirme hatası:', detailError);
          // Detay alınamazsa temel bilgileri döndür
          return {
            id: item.id.toString(),
            tmdbId: item.id,
            title: type === 'tv' ? item.name : item.title,
            originalTitle: type === 'tv' ? item.original_name : item.original_title,
            overview: item.overview,
            releaseDate: type === 'tv' ? item.first_air_date : item.release_date,
            posterPath: item.poster_path,
            backdropPath: item.backdrop_path,
            rating: item.vote_average,
            type: type
          };
        }
      })
    );

    return NextResponse.json({
      results: detailedResults,
      total: data.total_results || 0,
      page: data.page || 1
    });

  } catch (error) {
    console.error('TMDB arama hatası:', error);
    return NextResponse.json(
      { error: 'Arama yapılırken hata oluştu' },
      { status: 500 }
    );
  }
}
