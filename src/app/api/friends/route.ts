import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/core/auth/auth'
import { prisma } from '@/core/database/prisma'

// Arkadaş listesini getir
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type') || 'friends' // friends, pending, requests

    let friends
    
    if (type === 'friends') {
      // Kabul edilmiş arkadaşlıklar
      friends = await prisma.follow.findMany({
        where: {
          OR: [
            { followerId: session.user.id, isAccepted: true },
            { followingId: session.user.id, isAccepted: true }
          ]
        },
        include: {
          follower: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
              bio: true
            }
          },
          following: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
              bio: true
            }
          }
        }
      })
      
      // Arkadaş listesini düzenle
      const friendList = friends.map((follow: any) => {
        const friend = follow.followerId === session.user.id ? follow.following : follow.follower
        return {
          ...friend,
          friendshipDate: follow.createdAt
        }
      })
      
      return NextResponse.json({ friends: friendList })
      
    } else if (type === 'pending') {
      // Gönderilmiş bekleyen istekler
      friends = await prisma.follow.findMany({
        where: {
          followerId: session.user.id,
          isAccepted: false
        },
        include: {
          following: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
              bio: true
            }
          }
        }
      })
      
      return NextResponse.json({ 
        friends: friends.map((f: any) => ({
          ...f.following,
          requestDate: f.createdAt
        }))
      })
      
    } else if (type === 'requests') {
      // Alınan bekleyen istekler
      friends = await prisma.follow.findMany({
        where: {
          followingId: session.user.id,
          isAccepted: false
        },
        include: {
          follower: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
              bio: true
            }
          }
        }
      })
      
      return NextResponse.json({ 
        friends: friends.map((f: any) => ({
          ...f.follower,
          requestDate: f.createdAt,
          requestId: f.id
        }))
      })
    }

  } catch (error) {
    console.error('Friends fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Arkadaşlık isteği gönder
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { targetUserId } = await req.json()

    if (!targetUserId) {
      return NextResponse.json({ error: 'Target user ID required' }, { status: 400 })
    }

    if (targetUserId === session.user.id) {
      return NextResponse.json({ error: 'Cannot send friend request to yourself' }, { status: 400 })
    }

    // Mevcut arkadaşlık kontrolü
    const existingFollow = await prisma.follow.findFirst({
      where: {
        OR: [
          { followerId: session.user.id, followingId: targetUserId },
          { followerId: targetUserId, followingId: session.user.id }
        ]
      }
    })

    if (existingFollow) {
      return NextResponse.json({ error: 'Friend request already exists' }, { status: 400 })
    }

    // Arkadaşlık isteği oluştur
    const friendRequest = await prisma.follow.create({
      data: {
        followerId: session.user.id,
        followingId: targetUserId,
        isAccepted: false
      },
      include: {
        following: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        }
      }
    })

    // Bildirim oluştur
    await prisma.notification.create({
      data: {
        userId: targetUserId,
        type: 'FRIEND_REQUEST',
        title: 'Yeni Arkadaşlık İsteği',
        message: `${session.user.name} size arkadaşlık isteği gönderdi`,
        data: JSON.stringify({
          requesterId: session.user.id,
          requesterName: session.user.name,
          requesterAvatar: session.user.avatar
        })
      }
    })

    return NextResponse.json({ 
      message: 'Friend request sent successfully',
      request: friendRequest
    })

  } catch (error) {
    console.error('Friend request error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
