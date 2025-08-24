import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/core/auth/auth'
import { prisma } from '@/core/database/prisma'

// Arkadaşlık isteğini kabul et
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id: requestId } = await params
    const { action } = await req.json() // 'accept' veya 'reject'

    // İsteği bul
    const friendRequest = await prisma.follow.findFirst({
      where: {
        id: requestId,
        followingId: session.user.id,
        isAccepted: false
      },
      include: {
        follower: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    })

    if (!friendRequest) {
      return NextResponse.json({ error: 'Friend request not found' }, { status: 404 })
    }

    if (action === 'accept') {
      // İsteği kabul et
      await prisma.follow.update({
        where: { id: requestId },
        data: { isAccepted: true }
      })

      // Kabul bildirimi oluştur
      await prisma.notification.create({
        data: {
          userId: friendRequest.followerId,
          type: 'FRIEND_ACCEPTED',
          title: 'Arkadaşlık İsteği Kabul Edildi',
          message: `${session.user.name} arkadaşlık isteğinizi kabul etti`,
          data: JSON.stringify({
            accepterId: session.user.id,
            accepterName: session.user.name,
            accepterAvatar: session.user.avatar
          })
        }
      })

      return NextResponse.json({ message: 'Friend request accepted' })

    } else if (action === 'reject') {
      // İsteği sil
      await prisma.follow.delete({
        where: { id: requestId }
      })

      return NextResponse.json({ message: 'Friend request rejected' })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })

  } catch (error) {
    console.error('Friend request action error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Arkadaşlığı sonlandır
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id: friendId } = await params

    // Arkadaşlık ilişkisini bul ve sil
    const friendship = await prisma.follow.findFirst({
      where: {
        OR: [
          { followerId: session.user.id, followingId: friendId, isAccepted: true },
          { followerId: friendId, followingId: session.user.id, isAccepted: true }
        ]
      }
    })

    if (!friendship) {
      return NextResponse.json({ error: 'Friendship not found' }, { status: 404 })
    }

    await prisma.follow.delete({
      where: { id: friendship.id }
    })

    return NextResponse.json({ message: 'Friendship ended' })

  } catch (error) {
    console.error('Remove friend error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
