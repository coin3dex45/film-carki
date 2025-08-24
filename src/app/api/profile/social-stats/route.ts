import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/core/auth/auth';
import { prisma } from '@/core/database/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 401 });
    }

    const userId = session.user.id;

    // Arkadaş sayısı
    const friendsCount = await prisma.friendship.count({
      where: {
        OR: [
          { requesterId: userId, status: 'ACCEPTED' },
          { addresseeId: userId, status: 'ACCEPTED' }
        ]
      }
    });

    // Gönderilen öneriler
    const sentRecommendations = await prisma.recommendation.count({
      where: { senderId: userId }
    });

    // Alınan öneriler
    const receivedRecommendations = await prisma.recommendation.count({
      where: { receiverId: userId }
    });

    // Gönderilen posts
    const postsCount = await prisma.post.count({
      where: { userId: userId }
    });

    // Alınan beğeniler
    const likesReceived = await prisma.like.count({
      where: {
        post: {
          userId: userId
        }
      }
    });

    return NextResponse.json({
      friends: friendsCount,
      sentRecommendations,
      receivedRecommendations,
      posts: postsCount,
      likesReceived
    });

  } catch (error) {
    console.error('Sosyal istatistikler yüklenirken hata:', error);
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 });
  }
}
