import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/core/auth/auth'
import { prisma } from '@/core/database/prisma'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const query = searchParams.get('q') || ''

    if (query.length < 2) {
      return NextResponse.json({ users: [] })
    }

    // Kullanıcı ara (kendisi hariç)
    const users = await prisma.user.findMany({
      where: {
        AND: [
          { id: { not: session.user.id } },
          {
            OR: [
              { name: { contains: query } },
              { email: { contains: query } },
              { username: { contains: query } }
            ]
          }
        ]
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        avatar: true,
        bio: true
      },
      take: 10
    })

    // Her kullanıcı için arkadaşlık durumunu kontrol et
    const usersWithFriendshipStatus = await Promise.all(
      users.map(async (user: any) => {
        const friendship = await prisma.follow.findFirst({
          where: {
            OR: [
              { followerId: session.user.id, followingId: user.id },
              { followerId: user.id, followingId: session.user.id }
            ]
          }
        })

        let friendshipStatus = 'none'
        if (friendship) {
          if (friendship.isAccepted) {
            friendshipStatus = 'friends'
          } else if (friendship.followerId === session.user.id) {
            friendshipStatus = 'pending'
          } else {
            friendshipStatus = 'requested'
          }
        }

        return {
          ...user,
          friendshipStatus
        }
      })
    )

    return NextResponse.json({ users: usersWithFriendshipStatus })

  } catch (error) {
    console.error('User search error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
