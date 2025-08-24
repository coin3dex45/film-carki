import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/core/auth/auth';
import { prisma } from '@/core/database/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    const postId = params.id;

    const post = await prisma.post.findUnique({
      where: { id: postId },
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
        likes: session?.user?.id ? {
          where: {
            userId: session.user.id,
          },
          select: {
            id: true,
          },
        } : false,
      },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post bulunamadı' }, { status: 404 });
    }

    // Eğer kullanıcı giriş yapmışsa, gizlenmiş veya engellenmiş kullanıcı kontrolü
    if (session?.user?.id) {
      // Kullanıcı bu postu gizlemiş mi?
      const isHidden = await prisma.hiddenPost.findUnique({
        where: {
          userId_postId: {
            userId: session.user.id,
            postId: postId,
          },
        },
      });

      if (isHidden) {
        return NextResponse.json({ error: 'Bu gönderi gizlenmiş' }, { status: 404 });
      }

      // Post sahibi bu kullanıcıyı engellenmiş mi?
      const isBlocked = await prisma.blockedUser.findFirst({
        where: {
          OR: [
            { blockerId: session.user.id, blockedId: post.userId },
            { blockerId: post.userId, blockedId: session.user.id },
          ],
        },
      });

      if (isBlocked) {
        return NextResponse.json({ error: 'Bu gönderi erişilemez' }, { status: 404 });
      }
    }

    const formattedPost = {
      id: post.id,
      content: post.content,
      mediaTitle: post.mediaTitle,
      mediaType: post.mediaType as 'movie' | 'tv' | 'book' | null,
      mediaImageUrl: post.mediaImageUrl,
      mediaRating: post.mediaRating,
      mediaYear: post.mediaYear,
      mediaOverview: post.mediaOverview,
      mediaGenres: post.mediaGenres ? JSON.parse(post.mediaGenres) : null,
      mediaCast: post.mediaCast ? JSON.parse(post.mediaCast) : null,
      mediaDirector: post.mediaDirector,
      mediaCreator: post.mediaCreator,
      mediaSeasons: post.mediaSeasons,
      mediaEpisodes: post.mediaEpisodes,
      mediaRuntime: post.mediaRuntime,
      mediaLanguage: post.mediaLanguage,
      mediaCountry: post.mediaCountry,
      mediaAuthors: post.mediaAuthors ? JSON.parse(post.mediaAuthors) : null,
      mediaPublisher: post.mediaPublisher,
      mediaPageCount: post.mediaPageCount,
      mediaIsbn: post.mediaIsbn,
      mediaCategories: post.mediaCategories ? JSON.parse(post.mediaCategories) : null,
      user: {
        id: post.user.id,
        name: post.user.name,
        profileImage: post.user.avatar,
      },
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
      likesCount: post._count.likes,
      commentsCount: post._count.comments,
      isLiked: Array.isArray(post.likes) ? post.likes.length > 0 : false,
    };

    return NextResponse.json({
      success: true,
      post: formattedPost,
    });
  } catch (error) {
    console.error('Tek post yükleme hatası:', error);
    return NextResponse.json({ error: 'Post yüklenemedi' }, { status: 500 });
  }
}
