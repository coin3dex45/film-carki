import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/core/auth/auth';
import { prisma } from '@/core/database/prisma';

export async function PUT(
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
    const { content } = body;

    // Post'un sahibi olup olmadığını kontrol et
    const existingPost = await prisma.post.findUnique({
      where: { id: postId },
      select: { userId: true },
    });

    if (!existingPost) {
      return NextResponse.json({ error: 'Post bulunamadı' }, { status: 404 });
    }

    if (existingPost.userId !== session.user.id) {
      return NextResponse.json({ error: 'Bu postu düzenleme yetkiniz yok' }, { status: 403 });
    }

    const updatedPost = await prisma.post.update({
      where: { id: postId },
      data: { 
        content: content || '',
        updatedAt: new Date(),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
        likes: {
          where: {
            userId: session.user.id,
          },
          select: {
            id: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      post: {
        id: updatedPost.id,
        content: updatedPost.content,
        mediaTitle: updatedPost.mediaTitle,
        mediaType: updatedPost.mediaType,
        mediaImageUrl: updatedPost.mediaImageUrl,
        mediaRating: updatedPost.mediaRating,
        mediaYear: updatedPost.mediaYear,
        mediaOverview: updatedPost.mediaOverview,
        mediaGenres: updatedPost.mediaGenres ? JSON.parse(updatedPost.mediaGenres) : null,
        mediaCast: updatedPost.mediaCast ? JSON.parse(updatedPost.mediaCast) : null,
        mediaDirector: updatedPost.mediaDirector,
        mediaCreator: updatedPost.mediaCreator,
        mediaSeasons: updatedPost.mediaSeasons,
        mediaEpisodes: updatedPost.mediaEpisodes,
        mediaRuntime: updatedPost.mediaRuntime,
        mediaLanguage: updatedPost.mediaLanguage,
        mediaCountry: updatedPost.mediaCountry,
        mediaAuthors: updatedPost.mediaAuthors ? JSON.parse(updatedPost.mediaAuthors) : null,
        mediaPublisher: updatedPost.mediaPublisher,
        mediaPageCount: updatedPost.mediaPageCount,
        mediaIsbn: updatedPost.mediaIsbn,
        mediaCategories: updatedPost.mediaCategories ? JSON.parse(updatedPost.mediaCategories) : null,
        user: {
          id: updatedPost.user.id,
          name: updatedPost.user.name,
          profileImage: updatedPost.user.avatar,
        },
        createdAt: updatedPost.createdAt,
        updatedAt: updatedPost.updatedAt,
        likesCount: updatedPost._count.likes,
        commentsCount: updatedPost._count.comments,
        isLiked: updatedPost.likes.length > 0,
      },
    });
  } catch (error) {
    console.error('Post düzenleme hatası:', error);
    return NextResponse.json({ error: 'Post düzenlenemedi' }, { status: 500 });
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

    // Post'un sahibi olup olmadığını kontrol et
    const existingPost = await prisma.post.findUnique({
      where: { id: postId },
      select: { userId: true },
    });

    if (!existingPost) {
      return NextResponse.json({ error: 'Post bulunamadı' }, { status: 404 });
    }

    if (existingPost.userId !== session.user.id) {
      return NextResponse.json({ error: 'Bu postu silme yetkiniz yok' }, { status: 403 });
    }

    // Post'a ait like'ları ve comment'leri sil (CASCADE olarak)
    await prisma.post.delete({
      where: { id: postId },
    });

    return NextResponse.json({
      success: true,
      message: 'Post başarıyla silindi',
    });
  } catch (error) {
    console.error('Post silme hatası:', error);
    return NextResponse.json({ error: 'Post silinemedi' }, { status: 500 });
  }
}
