import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/core/auth/auth';
import { prisma } from '@/core/database/prisma';

// GET - Medya kütüphanesi istatistiklerini getir
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(request.url);
    const userId = url.searchParams.get('userId') || session.user.id;

    // Medya kütüphanesi istatistiklerini hesapla
    const movieStats = await prisma.mediaLibraryItem.groupBy({
      by: ['status'],
      where: {
        userId,
        type: 'movie'
      },
      _count: true
    });

    const tvStats = await prisma.mediaLibraryItem.groupBy({
      by: ['status'],
      where: {
        userId,
        type: 'tv'
      },
      _count: true
    });

    const bookStats = await prisma.mediaLibraryItem.groupBy({
      by: ['status'],
      where: {
        userId,
        type: 'book'
      },
      _count: true
    });

    // İstatistikleri organize et
    const totalMovies = movieStats.reduce((acc, stat) => acc + stat._count, 0);
    const totalTVShows = tvStats.reduce((acc, stat) => acc + stat._count, 0);
    const totalBooks = bookStats.reduce((acc, stat) => acc + stat._count, 0);

    const completedMovies = movieStats.find(s => s.status === 'watched')?._count || 0;
    const completedTVShows = tvStats.find(s => s.status === 'completed')?._count || 0;
    const completedBooks = bookStats.find(s => s.status === 'completed')?._count || 0;

    const planToWatch = [...movieStats, ...tvStats].filter(s => s.status === 'plan_to_watch').reduce((acc, stat) => acc + stat._count, 0);
    const currentlyReading = bookStats.find(s => s.status === 'reading')?._count || 0;

    return NextResponse.json({
      totalMovies,
      totalTVShows,
      totalBooks,
      completedMovies,
      completedTVShows,
      completedBooks,
      planToWatch,
      currentlyReading
    });

  } catch (error) {
    console.error('Medya kütüphanesi istatistikleri hatası:', error);
    return NextResponse.json(
      { error: 'İstatistikler yüklenemedi' },
      { status: 500 }
    );
  }
}
