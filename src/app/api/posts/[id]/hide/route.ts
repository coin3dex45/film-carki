import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/core/auth/auth';
import { prisma } from '@/core/database/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Giriş yapmanız gerekiyor' }, { status: 401 });
    }

    const postId = params.id;

    // Post'un varlığını kontrol et
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, userId: true },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post bulunamadı' }, { status: 404 });
    }

    // Kendi postunu gizleyemez
    if (post.userId === session.user.id) {
      return NextResponse.json({ error: 'Kendi gönderinizi gizleyemezsiniz' }, { status: 400 });
    }

    // Zaten gizlenmiş mi kontrol et
    const existingHidden = await prisma.hiddenPost.findUnique({
      where: {
        userId_postId: {
          userId: session.user.id,
          postId: postId,
        },
      },
    });

    if (existingHidden) {
      return NextResponse.json({ error: 'Post zaten gizlenmiş' }, { status: 400 });
    }

    // Post'u gizle
    await prisma.hiddenPost.create({
      data: {
        userId: session.user.id,
        postId: postId,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Post başarıyla gizlendi',
    });
  } catch (error) {
    console.error('Post gizleme hatası:', error);
    return NextResponse.json({ error: 'Post gizlenemedi' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Giriş yapmanız gerekiyor' }, { status: 401 });
    }

    const postId = params.id;

    // Gizlenmiş post'u göster
    await prisma.hiddenPost.deleteMany({
      where: {
        userId: session.user.id,
        postId: postId,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Post gizleme kaldırıldı',
    });
  } catch (error) {
    console.error('Post gizleme kaldırma hatası:', error);
    return NextResponse.json({ error: 'Post gizleme kaldırılamadı' }, { status: 500 });
  }
}
