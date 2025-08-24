import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/core/auth/auth';
import { prisma } from '@/core/database/prisma';

// PUT - Medya öğesini güncelle
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const itemId = parseInt(params.id);
    if (isNaN(itemId)) {
      return NextResponse.json({ error: 'Geçersiz ID' }, { status: 400 });
    }

    const body = await request.json();
    const { status, rating, notes, progress } = body;

    // Öğenin kullanıcıya ait olduğunu kontrol et
    const existingItem = await prisma.mediaLibraryItem.findFirst({
      where: {
        id: itemId,
        userId: session.user.id
      }
    });

    if (!existingItem) {
      return NextResponse.json(
        { error: 'Öğe bulunamadı veya erişim yetkiniz yok' },
        { status: 404 }
      );
    }

    // Öğeyi güncelle
    const updatedItem = await prisma.mediaLibraryItem.update({
      where: { id: itemId },
      data: {
        ...(status && { status }),
        ...(rating !== undefined && { rating }),
        ...(notes !== undefined && { notes }),
        ...(progress !== undefined && { progress }),
        updatedAt: new Date()
      }
    });

    return NextResponse.json(updatedItem);

  } catch (error) {
    console.error('Medya güncelleme hatası:', error);
    return NextResponse.json(
      { error: 'Öğe güncellenemedi' },
      { status: 500 }
    );
  }
}

// DELETE - Medya öğesini sil
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const itemId = parseInt(params.id);
    if (isNaN(itemId)) {
      return NextResponse.json({ error: 'Geçersiz ID' }, { status: 400 });
    }

    // Öğenin kullanıcıya ait olduğunu kontrol et
    const existingItem = await prisma.mediaLibraryItem.findFirst({
      where: {
        id: itemId,
        userId: session.user.id
      }
    });

    if (!existingItem) {
      return NextResponse.json(
        { error: 'Öğe bulunamadı veya erişim yetkiniz yok' },
        { status: 404 }
      );
    }

    // Öğeyi sil
    await prisma.mediaLibraryItem.delete({
      where: { id: itemId }
    });

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Medya silme hatası:', error);
    return NextResponse.json(
      { error: 'Öğe silinemedi' },
      { status: 500 }
    );
  }
}
