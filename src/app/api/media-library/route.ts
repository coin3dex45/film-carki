import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/core/auth/auth';
import { prisma } from '@/core/database/prisma';

// GET - Kullanıcının medya kütüphanesini listele
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const type = searchParams.get('type') as 'movie' | 'tv' | 'book';
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '100');

    // Kullanıcı ID'si gerekli - kendi profili veya başkasının profilini görüntüleme
    if (!userId) {
      return NextResponse.json({ error: 'User ID gerekli' }, { status: 400 });
    }

    const where: any = {
      userId: userId
    };

    if (type) where.type = type;
    if (status && status !== 'all') where.status = status;

    const [items, total] = await Promise.all([
      prisma.mediaLibraryItem.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              avatar: true
            }
          }
        }
      }),
      prisma.mediaLibraryItem.count({ where })
    ]);

    // LibraryTab ile uyumlu format
    const formattedLibrary = items.map((item: any) => ({
      id: item.id,
      title: item.title,
      type: item.type,
      status: item.status,
      imageUrl: item.posterPath 
        ? `https://image.tmdb.org/t/p/w500${item.posterPath}` 
        : item.type === 'book' 
          ? '/placeholder-book.svg' 
          : null,
      rating: item.userRating,
      progress: item.currentPage && item.pageCount ? Math.round((item.currentPage / item.pageCount) * 100) : null,
      addedAt: item.createdAt,
      year: item.releaseDate ? new Date(item.releaseDate).getFullYear() : null,
      runtime: null, // Bu field yok schema'da
      genres: item.genres ? JSON.parse(item.genres) : [],
      authors: item.author ? [item.author] : [],
      pageCount: item.pageCount,
      publisher: null, // Bu field yok schema'da
      overview: item.overview,
      voteAverage: item.voteAverage,
      releaseDate: item.releaseDate,
      userRating: item.userRating,
      notes: item.notes,
      isFavorite: item.isFavorite,
      tmdbId: item.tmdbId,
      user: item.user
    }));

    return NextResponse.json({
      library: formattedLibrary,
      total: total,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Medya kütüphanesi listesi hatası:', error);
    return NextResponse.json(
      { error: 'Liste yüklenemedi' },
      { status: 500 }
    );
  }
}

// POST - Medya kütüphanesine yeni öğe ekle
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      type,
      tmdbId,
      title,
      originalTitle,
      overview,
      releaseDate,
      posterPath,
      backdropPath,
      status,
      rating,
      notes,
      authors,
      publisher,
      pageCount,
      genres
    } = body;

    // Zorunlu alanları kontrol et
    if (!type || !title || !status) {
      return NextResponse.json(
        { error: 'Type, title ve status alanları zorunludur' },
        { status: 400 }
      );
    }

    // Daha önce eklenmiş mi kontrol et
    const existingItem = await prisma.mediaLibraryItem.findFirst({
      where: {
        userId: session.user.id,
        type,
        title,
        ...(tmdbId && tmdbId > 0 && { tmdbId })
      }
    });

    if (existingItem) {
      return NextResponse.json(
        { error: 'Bu öğe zaten kütüphanenizde mevcut' },
        { status: 409 }
      );
    }

    // Yeni öğe oluştur
    const newItem = await prisma.mediaLibraryItem.create({
      data: {
        userId: session.user.id,
        type,
        tmdbId: tmdbId || 0,
        title,
        overview,
        releaseDate,
        posterPath,
        backdropPath,
        status,
        userRating: rating,
        notes,
        author: Array.isArray(authors) ? authors.join(', ') : authors,
        pageCount,
        genres: genres ? JSON.stringify(genres) : null
      }
    });

    return NextResponse.json(newItem, { status: 201 });

  } catch (error) {
    console.error('Medya ekleme hatası:', error);
    return NextResponse.json(
      { error: 'Öğe eklenemedi' },
      { status: 500 }
    );
  }
}
