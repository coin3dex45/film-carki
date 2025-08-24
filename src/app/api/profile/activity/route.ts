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

    // Son 10 çark sonucu
    const recentSpins = await prisma.spin.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        title: true,
        type: true,
        posterPath: true,
        userRating: true,
        watched: true,
        favorite: true,
        createdAt: true
      }
    });

    // Son 5 favori ekleme
    const recentFavorites = await prisma.favorite.findMany({
      where: { userId },
      orderBy: { addedAt: 'desc' },
      take: 5,
      select: {
        id: true,
        title: true,
        type: true,
        posterPath: true,
        addedAt: true
      }
    });

    // Son 5 watchlist ekleme
    const recentWatchlist = await prisma.watchlistItem.findMany({
      where: { userId },
      orderBy: { addedAt: 'desc' },
      take: 5,
      select: {
        id: true,
        title: true,
        type: true,
        posterPath: true,
        priority: true,
        addedAt: true
      }
    });

    const activity = {
      recentSpins,
      recentFavorites,
      recentWatchlist
    };

    return NextResponse.json(activity);
  } catch (error) {
    console.error('Profil aktivite API hatası:', error);
    return NextResponse.json(
      { error: 'Aktivite verisi getirilemedi' },
      { status: 500 }
    );
  }
}
