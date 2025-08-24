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
    const body = await request.json();
    const { reason, details } = body;

    if (!reason) {
      return NextResponse.json({ error: 'Rapor nedeni gerekli' }, { status: 400 });
    }

    // Post'un varlığını kontrol et
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, userId: true },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post bulunamadı' }, { status: 404 });
    }

    // Kendi postunu raporlayamaz
    if (post.userId === session.user.id) {
      return NextResponse.json({ error: 'Kendi gönderinizi raporlayamazsınız' }, { status: 400 });
    }

    // Zaten raporlanmış mı kontrol et
    const existingReport = await prisma.postReport.findUnique({
      where: {
        postId_userId: {
          postId: postId,
          userId: session.user.id,
        },
      },
    });

    if (existingReport) {
      return NextResponse.json({ error: 'Bu gönderiyi zaten raporladınız' }, { status: 400 });
    }

    // Raporu oluştur
    await prisma.postReport.create({
      data: {
        postId: postId,
        userId: session.user.id,
        reason: reason,
        details: details || null,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Gönderi başarıyla raporlandı',
    });
  } catch (error) {
    console.error('Post raporlama hatası:', error);
    return NextResponse.json({ error: 'Gönderi raporlanamadı' }, { status: 500 });
  }
}
