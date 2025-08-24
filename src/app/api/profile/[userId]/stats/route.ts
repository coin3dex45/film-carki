import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/core/auth/auth';
import { prisma } from '@/core/database/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { userId } = await params;

    // Kullanıcının varlığını kontrol et
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Medya kütüphanesi sayıları
    const mediaLibrary = await prisma.mediaLibraryItem.groupBy({
      by: ['type'],
      where: { userId },
      _count: {
        id: true
      }
    });

    const mediaCount = {
      movies: mediaLibrary.find((m: any) => m.type === 'movie')?._count.id || 0,
      tvShows: mediaLibrary.find((m: any) => m.type === 'tv')?._count.id || 0,
      books: mediaLibrary.find((m: any) => m.type === 'book')?._count.id || 0
    };

    // Öneriler
    const [recommendationsGiven, recommendationsReceived] = await Promise.all([
      prisma.recommendation.count({
        where: { senderId: userId }
      }),
      prisma.recommendation.count({
        where: { receiverId: userId }
      })
    ]);

    // Arkadaş sayısı
    const friendsCount = await prisma.friendship.count({
      where: {
        OR: [
          { requesterId: userId, status: 'ACCEPTED' },
          { addresseeId: userId, status: 'ACCEPTED' }
        ]
      }
    });

    // Post sayısı
    const postsCount = await prisma.post.count({
      where: { userId }
    });

    const stats = {
      mediaCount,
      recommendationsGiven,
      recommendationsReceived,
      friendsCount,
      postsCount
    };

    return NextResponse.json({ stats });

  } catch (error) {
    console.error('Profile stats error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
