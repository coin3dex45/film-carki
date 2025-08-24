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

    // Kullanıcı bilgilerini getir
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        name: true,
        email: true,
        bio: true,
        avatar: true,
        theme: true,
        createdAt: true,
        updatedAt: true,
        isPrivate: true
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Eğer profil privat ise ve kendi profili değilse email'i gizle
    if (user.isPrivate && session?.user?.id !== userId) {
      const profile = {
        ...user,
        email: undefined
      };
      return NextResponse.json({ profile });
    }

    return NextResponse.json({ profile: user });

  } catch (error) {
    console.error('Profile fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    const { userId } = params;

    // Sadece kendi profilini güncelleyebilir
    if (session?.user?.id !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, bio, theme, isPrivate } = body;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(name !== undefined && { name }),
        ...(bio !== undefined && { bio }),
        ...(theme !== undefined && { theme }),
        ...(isPrivate !== undefined && { isPrivate })
      },
      select: {
        id: true,
        username: true,
        name: true,
        email: true,
        bio: true,
        avatar: true,
        theme: true,
        createdAt: true,
        updatedAt: true,
        isPrivate: true
      }
    });

    return NextResponse.json({ 
      profile: updatedUser,
      message: 'Profil başarıyla güncellendi'
    });

  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
