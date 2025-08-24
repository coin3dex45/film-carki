import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/core/auth/auth'
import { prisma } from '@/core/database/prisma'

// Arkadaşlara öneri gönder
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { friendIds, movieData, message } = await req.json()

    if (!friendIds || !Array.isArray(friendIds) || friendIds.length === 0) {
      return NextResponse.json({ error: 'Arkadaş IDs gerekli' }, { status: 400 })
    }

    if (!movieData || !movieData.id || !movieData.title) {
      return NextResponse.json({ error: 'Film verisi gerekli' }, { status: 400 })
    }

    // Arkadaşlık durumunu kontrol et
    const validFriends = await prisma.follow.findMany({
      where: {
        OR: [
          {
            followerId: session.user.id,
            followingId: { in: friendIds },
            isAccepted: true
          },
          {
            followingId: session.user.id,
            followerId: { in: friendIds },
            isAccepted: true
          }
        ]
      },
      include: {
        follower: {
          select: { id: true, name: true, email: true }
        },
        following: {
          select: { id: true, name: true, email: true }
        }
      }
    })

    if (validFriends.length === 0) {
      return NextResponse.json({ error: 'Geçerli arkadaş bulunamadı' }, { status: 400 })
    }

    // Her arkadaş için öneri gönder
    const recommendations = []
    
    for (const friendship of validFriends) {
      const friendId = friendship.followerId === session.user.id 
        ? friendship.followingId 
        : friendship.followerId

      const recommendation = await prisma.recommendation.create({
        data: {
          senderId: session.user.id,
          receiverId: friendId,
          movieId: movieData.id,
          movieTitle: movieData.title,
          movieType: movieData.type || 'movie',
          moviePoster: movieData.poster_path,
          movieOverview: movieData.overview,
          movieRating: movieData.vote_average,
          message: message || `${session.user.name} size ${movieData.title} önerisi gönderdi!`,
          isRead: false
        }
      })

      // Bildirim oluştur
      await prisma.notification.create({
        data: {
          userId: friendId,
          type: 'recommendation',
          title: 'Yeni Film Önerisi',
          message: `${session.user.name} size "${movieData.title}" ${movieData.type === 'tv' ? 'dizisini' : 'filmini'} önerdi.`,
          data: JSON.stringify({
            senderId: session.user.id,
            senderName: session.user.name,
            movieId: movieData.id,
            movieTitle: movieData.title,
            moviePoster: movieData.poster_path,
            movieType: movieData.type || 'movie',
            recommendationMessage: message
          })
        }
      })

      recommendations.push(recommendation)
    }

    return NextResponse.json({
      success: true,
      message: `${recommendations.length} arkadaşa öneri gönderildi`,
      recommendations
    })

  } catch (error) {
    console.error('Öneri gönderme hatası:', error)
    return NextResponse.json(
      { error: 'Öneri gönderilemedi' },
      { status: 500 }
    )
  }
}

// Gelen önerileri getir
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type') || 'received' // received, sent

    console.log('Current user ID:', session.user.id)
    console.log('Fetching recommendations type:', type)

    let recommendations
    
    if (type === 'received') {
      recommendations = await prisma.recommendation.findMany({
        where: {
          receiverId: session.user.id
        },
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      })
      
      console.log('Received recommendations found:', recommendations?.length || 0)
    } else if (type === 'sent') {
      recommendations = await prisma.recommendation.findMany({
        where: {
          senderId: session.user.id
        },
        include: {
          receiver: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      })
      
      console.log('Sent recommendations found:', recommendations?.length || 0)
    }

    if (recommendations && recommendations.length > 0) {
      console.log('Sample recommendation:', recommendations[0])
    }

    return NextResponse.json({ 
      recommendations: recommendations || []
    })

  } catch (error) {
    console.error('Öneriler getirme hatası:', error)
    return NextResponse.json(
      { error: 'Öneriler getirilemedi' },
      { status: 500 }
    )
  }
}
