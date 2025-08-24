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

    console.log('Profile images API - Kullanıcı ID:', session.user.id);

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        avatar: true,
        name: true,
        email: true,
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'Kullanıcı bulunamadı' }, { status: 404 });
    }

    console.log('Profile images data:', {
      profileImage: user.avatar,
      name: user.name,
      email: user.email,
    });

    return NextResponse.json({
      profileImage: user.avatar,
      name: user.name,
      email: user.email,
    });

  } catch (error) {
    console.error('Profil bilgileri yükleme hatası:', error);
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 });
  }
}
