import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/core/auth/auth'
import { prisma } from '@/core/database/prisma'

// Gruba katıl/ayrıl
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id: groupId } = await params
    const { action } = await req.json() // 'join' veya 'leave'

    // Grup kontrolü
    const group = await prisma.group.findUnique({
      where: { id: groupId },
      include: {
        owner: true,
        members: {
          where: { userId: session.user.id }
        }
      }
    })

    if (!group) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 })
    }

    const isMember = group.members.length > 0

    if (action === 'join') {
      if (isMember) {
        return NextResponse.json({ error: 'Already a member' }, { status: 400 })
      }

      // Gruba katıl
      await prisma.groupMember.create({
        data: {
          groupId: groupId,
          userId: session.user.id,
          role: 'MEMBER'
        }
      })

      // Üye sayısını güncelle
      await prisma.group.update({
        where: { id: groupId },
        data: { membersCount: { increment: 1 } }
      })

      // Grup sahibine bildirim gönder
      if (group.ownerId !== session.user.id) {
        await prisma.notification.create({
          data: {
            userId: group.ownerId,
            type: 'GROUP_JOIN',
            title: 'Grubunuza Yeni Üye',
            message: `${session.user.name} "${group.name}" grubunuza katıldı`,
            data: JSON.stringify({
              groupId: groupId,
              groupName: group.name,
              memberId: session.user.id,
              memberName: session.user.name
            })
          }
        })
      }

      return NextResponse.json({ message: 'Joined group successfully' })

    } else if (action === 'leave') {
      if (!isMember) {
        return NextResponse.json({ error: 'Not a member' }, { status: 400 })
      }

      if (group.ownerId === session.user.id) {
        return NextResponse.json({ error: 'Owner cannot leave group' }, { status: 400 })
      }

      // Gruptan ayrıl
      await prisma.groupMember.delete({
        where: {
          groupId_userId: {
            groupId: groupId,
            userId: session.user.id
          }
        }
      })

      // Üye sayısını güncelle
      await prisma.group.update({
        where: { id: groupId },
        data: { membersCount: { decrement: 1 } }
      })

      return NextResponse.json({ message: 'Left group successfully' })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })

  } catch (error) {
    console.error('Group action error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Grup detaylarını getir
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id: groupId } = await params

    const group = await prisma.group.findUnique({
      where: { id: groupId },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true
          }
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                username: true,
                avatar: true
              }
            }
          },
          orderBy: { joinedAt: 'asc' }
        },
        spins: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                username: true,
                avatar: true
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        _count: {
          select: {
            members: true,
            spins: true
          }
        }
      }
    })

    if (!group) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 })
    }

    // Kullanıcının üyelik durumunu kontrol et
    const userMembership = group.members.find((m: any) => m.userId === session.user.id)
    const isOwner = group.ownerId === session.user.id
    const isMember = !!userMembership || isOwner

    return NextResponse.json({ 
      group: {
        ...group,
        userRole: userMembership?.role || (isOwner ? 'OWNER' : null),
        isMember,
        isOwner
      }
    })

  } catch (error) {
    console.error('Group fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
