import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/core/auth/auth';
import { prisma } from '@/core/database/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Giriş yapmanız gerekiyor' }, { status: 401 });
    }

    const body = await request.json();
    const { 
      content, 
      mediaTitle, 
      mediaType, 
      mediaImageUrl, 
      mediaRating,
      // Detaylı medya bilgileri
      mediaYear,
      mediaOverview,
      mediaGenres,
      mediaCast,
      mediaDirector,
      mediaCreator,
      mediaSeasons,
      mediaEpisodes,
      mediaRuntime,
      mediaLanguage,
      mediaCountry,
      mediaAuthors,
      mediaPublisher,
      mediaPageCount,
      mediaIsbn,
      mediaCategories
    } = body;

    if (!content && !mediaTitle) {
      return NextResponse.json({ error: 'İçerik veya medya gerekli' }, { status: 400 });
    }

    const post = await prisma.post.create({
      data: {
        userId: session.user.id,
        type: 'general',
        content: content || '',
        mediaTitle: mediaTitle || null,
        mediaType: mediaType || null,
        mediaImageUrl: mediaImageUrl || null,
        mediaRating: mediaRating || null,
        // Detaylı medya bilgileri
        mediaYear: mediaYear || null,
        mediaOverview: mediaOverview || null,
        mediaGenres: mediaGenres ? JSON.stringify(mediaGenres) : null,
        mediaCast: mediaCast ? JSON.stringify(mediaCast) : null,
        mediaDirector: mediaDirector || null,
        mediaCreator: mediaCreator || null,
        mediaSeasons: mediaSeasons || null,
        mediaEpisodes: mediaEpisodes || null,
        mediaRuntime: mediaRuntime || null,
        mediaLanguage: mediaLanguage || null,
        mediaCountry: mediaCountry || null,
        mediaAuthors: mediaAuthors ? JSON.stringify(mediaAuthors) : null,
        mediaPublisher: mediaPublisher || null,
        mediaPageCount: mediaPageCount || null,
        mediaIsbn: mediaIsbn || null,
        mediaCategories: mediaCategories ? JSON.stringify(mediaCategories) : null,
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
      },
    });

    return NextResponse.json({
      success: true,
      post: {
        id: post.id,
        content: post.content,
        mediaTitle: post.mediaTitle,
        mediaType: post.mediaType,
        mediaImageUrl: post.mediaImageUrl,
        mediaRating: post.mediaRating,
        // Detaylı medya bilgileri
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
        likesCount: post._count.likes,
        commentsCount: post._count.comments,
        isLiked: false,
      },
    });
  } catch (error) {
    console.error('Post oluşturma hatası:', error);
    return NextResponse.json({ error: 'Post oluşturulamadı' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Kullanıcının kendi postları veya arkadaşlarının postları
    let whereCondition: any = {};
    
    if (userId) {
      whereCondition.userId = userId;
    } else if (session?.user?.id) {
      // Kullanıcının arkadaşlarını bul
      const friendships = await prisma.friendship.findMany({
        where: {
          OR: [
            { requesterId: session.user.id, status: 'ACCEPTED' },
            { addresseeId: session.user.id, status: 'ACCEPTED' },
          ],
        },
      });

      const friendIds = friendships.map(f => 
        f.requesterId === session.user.id ? f.addresseeId : f.requesterId
      );

      // Engellenmiş kullanıcıları bul (geçici olarak boş bırakıyoruz)
      // const blockedUsers = await prisma.blockedUser.findMany({
      //   where: {
      //     OR: [
      //       { blockerId: session.user.id },
      //       { blockedId: session.user.id },
      //     ],
      //   },
      // });

      // const blockedUserIds = blockedUsers.map(block => 
      //   block.blockerId === session.user.id ? block.blockedId : block.blockerId
      // );

      // Gizlenmiş postları bul (geçici olarak boş bırakıyoruz)
      // const hiddenPosts = await prisma.hiddenPost.findMany({
      //   where: { userId: session.user.id },
      //   select: { postId: true },
      // });

      // const hiddenPostIds = hiddenPosts.map(hidden => hidden.postId);
      
      // Kendi postları ve arkadaşlarının postları
      const allowedUserIds = [...friendIds, session.user.id];
      
      whereCondition = {
        userId: {
          in: allowedUserIds,
        },
        // id: {
        //   notIn: hiddenPostIds,
        // },
      };
    }

    const posts = await prisma.post.findMany({
      where: whereCondition,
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
      orderBy: {
        createdAt: 'desc',
      },
      skip,
      take: limit,
    });

    const formattedPosts = posts.map(post => ({
      id: post.id,
      content: post.content,
      mediaTitle: post.mediaTitle,
      mediaType: post.mediaType as 'movie' | 'tv' | 'book' | null,
      mediaImageUrl: post.mediaImageUrl,
      mediaRating: post.mediaRating,
      // Detaylı medya bilgileri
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
      likesCount: post._count?.likes || 0,
      commentsCount: post._count?.comments || 0,
      isLiked: Array.isArray(post.likes) ? post.likes.length > 0 : false,
    }));

    return NextResponse.json({
      success: true,
      posts: formattedPosts,
      hasMore: posts.length === limit,
    });
  } catch (error) {
    console.error('Post listeleme hatası:', error);
    return NextResponse.json({ error: 'Postlar yüklenemedi' }, { status: 500 });
  }
}
