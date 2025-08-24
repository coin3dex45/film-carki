import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/core/auth/auth';
import { prisma } from '@/core/database/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await params;
    
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Giriş yapmanız gerekiyor' }, { status: 401 });
    }

    const userId = session.user.id;

    // Daha önce beğenmiş mi kontrol et
    const existingLike = await prisma.like.findFirst({
      where: {
        postId,
        userId,
      },
    });

    if (existingLike) {
      // Beğeniyi kaldır
      await prisma.like.delete({
        where: {
          id: existingLike.id,
        },
      });

      // Güncel beğeni sayısını getir
      const likesCount = await prisma.like.count({
        where: { postId }
      });

      return NextResponse.json({ 
        success: true, 
        liked: false,
        likesCount,
        message: 'Beğeni kaldırıldı' 
      });
    } else {
      // Beğeni ekle
      await prisma.like.create({
        data: {
          postId,
          userId,
        },
      });

      // Güncel beğeni sayısını getir
      const likesCount = await prisma.like.count({
        where: { postId }
      });

      return NextResponse.json({ 
        success: true, 
        liked: true,
        likesCount,
        message: 'Beğenildi' 
      });
    }
  } catch (error) {
    console.error('Like işlemi hatası:', error);
    return NextResponse.json({ error: 'Beğeni işlemi başarısız' }, { status: 500 });
  }
}

// Beğeni durumunu kontrol etmek için GET endpoint
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await params;
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Giriş yapmanız gerekiyor' }, { status: 401 });
    }

    const userId = session.user.id;

    // Kullanıcının bu postu beğenip beğenmediğini kontrol et
    const existingLike = await prisma.like.findFirst({
      where: {
        postId,
        userId,
      },
    });

    // Toplam beğeni sayısını getir
    const likesCount = await prisma.like.count({
      where: { postId }
    });

    return NextResponse.json({ 
      liked: !!existingLike,
      likesCount
    });
  } catch (error) {
    console.error('Like durumu kontrol hatası:', error);
    return NextResponse.json({ error: 'Beğeni durumu kontrol edilemedi' }, { status: 500 });
  }
}