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

    const blockedUserId = params.id;

    // Kendisini engelleyemez
    if (blockedUserId === session.user.id) {
      return NextResponse.json({ error: 'Kendinizi engelleyemezsiniz' }, { status: 400 });
    }

    // Kullanıcının varlığını kontrol et
    const targetUser = await prisma.user.findUnique({
      where: { id: blockedUserId },
      select: { id: true, name: true },
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'Kullanıcı bulunamadı' }, { status: 404 });
    }

    // Zaten engellenmiş mi kontrol et
    const existingBlock = await prisma.blockedUser.findUnique({
      where: {
        blockerId_blockedId: {
          blockerId: session.user.id,
          blockedId: blockedUserId,
        },
      },
    });

    if (existingBlock) {
      return NextResponse.json({ error: 'Kullanıcı zaten engellenmiş' }, { status: 400 });
    }

    // Kullanıcıyı engelle
    await prisma.blockedUser.create({
      data: {
        blockerId: session.user.id,
        blockedId: blockedUserId,
      },
    });

    // Varsa arkadaşlık ilişkisini kaldır
    await prisma.friendship.deleteMany({
      where: {
        OR: [
          { requesterId: session.user.id, addresseeId: blockedUserId },
          { requesterId: blockedUserId, addresseeId: session.user.id },
        ],
      },
    });

    // Varsa takip ilişkisini kaldır
    await prisma.follow.deleteMany({
      where: {
        OR: [
          { followerId: session.user.id, followingId: blockedUserId },
          { followerId: blockedUserId, followingId: session.user.id },
        ],
      },
    });

    return NextResponse.json({
      success: true,
      message: `${targetUser.name} başarıyla engellendi`,
    });
  } catch (error) {
    console.error('Kullanıcı engelleme hatası:', error);
    return NextResponse.json({ error: 'Kullanıcı engellenemedi' }, { status: 500 });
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

    const blockedUserId = params.id;

    // Engellemekten kaldır
    await prisma.blockedUser.deleteMany({
      where: {
        blockerId: session.user.id,
        blockedId: blockedUserId,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Kullanıcı engeli kaldırıldı',
    });
  } catch (error) {
    console.error('Kullanıcı engel kaldırma hatası:', error);
    return NextResponse.json({ error: 'Kullanıcı engeli kaldırılamadı' }, { status: 500 });
  }
}
