import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/auth";
import { prisma } from "@/core/database/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 401 });
    }

    const userId = session.user.id;

    // Toplam çark sayısı
    const totalSpins = await prisma.spin.count({
      where: { userId }
    });

    // Aylık çark sayısı (son 30 gün)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const monthlySpins = await prisma.spin.count({
      where: {
        userId,
        createdAt: {
          gte: thirtyDaysAgo
        }
      }
    });

    // En favori tür ve tür listesi
    const genreStats = await prisma.spin.groupBy({
      by: ['genres'],
      where: { userId },
      _count: {
        genres: true
      },
      orderBy: {
        _count: {
          genres: 'desc'
        }
      }
    });

    const favoriteGenre = genreStats[0]?.genres || 'Bilinmiyor';
    
    // Favori türleri parse et ve format et
    const favoriteGenres = genreStats.slice(0, 5).map(stat => {
      try {
        // genres JSON string olarak saklanıyor, parse et
        const genreArray = JSON.parse(stat.genres || '[]');
        const genreName = Array.isArray(genreArray) && genreArray.length > 0 
          ? genreArray[0] 
          : stat.genres || 'Bilinmiyor';
        return {
          name: genreName,
          count: stat._count.genres
        };
      } catch (error) {
        return {
          name: stat.genres || 'Bilinmiyor',
          count: stat._count.genres
        };
      }
    });

    // Ortalama rating
    const ratingStats = await prisma.spin.aggregate({
      where: { userId },
      _avg: {
        userRating: true
      }
    });

    const averageRating = ratingStats._avg.userRating || 0;

    // Son aktivite tarihi
    const lastSpin = await prisma.spin.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true }
    });

    const lastActivity = lastSpin?.createdAt || null;

    // Arkadaş sayısı  
    const friendsCount = await prisma.friendship.count({
      where: {
        OR: [
          { requesterId: userId, status: 'ACCEPTED' },
          { addresseeId: userId, status: 'ACCEPTED' }
        ]
      }
    });

    const stats = {
      totalSpins,
      monthlySpins,
      favoriteGenre,
      averageRating: Math.round(averageRating * 10) / 10,
      lastActivity,
      friendsCount,
      favoriteGenres
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Profil istatistikleri API hatası:', error);
    return NextResponse.json(
      { error: 'İstatistikler getirilemedi' },
      { status: 500 }
    );
  }
}
