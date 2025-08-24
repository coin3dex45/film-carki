import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/core/auth/auth'
import { prisma } from '@/core/database/prisma'

// Grupları getir
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type') || 'my-groups' // my-groups, all-groups

    let groups

    if (type === 'my-groups') {
      // Kullanıcının dahil olduğu gruplar
      groups = await prisma.group.findMany({
        where: {
          OR: [
            { ownerId: session.user.id },
            {
              members: {
                some: { userId: session.user.id }
              }
            }
          ]
        },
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
            }
          },
          _count: {
            select: {
              members: true,
              spins: true
            }
          }
        },
        orderBy: { updatedAt: 'desc' }
      })
    } else {
      // Tüm genel gruplar
      groups = await prisma.group.findMany({
        where: { isPrivate: false },
        include: {
          owner: {
            select: {
              id: true,
              name: true,
              username: true,
              avatar: true
            }
          },
          _count: {
            select: {
              members: true,
              spins: true
            }
          }
        },
        orderBy: { membersCount: 'desc' },
        take: 20
      })
    }

    return NextResponse.json({ groups: groups || [] })

  } catch (error) {
    console.error('Groups fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Yeni grup oluştur
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { 
      name, 
      description, 
      isPrivate = false,
      wheelSettings 
    } = await req.json()

    if (!name) {
      return NextResponse.json({ error: 'Group name required' }, { status: 400 })
    }

    // Grup oluştur
    const group = await prisma.group.create({
      data: {
        name,
        description: description || '',
        isPrivate,
        ownerId: session.user.id,
        wheelSettings: wheelSettings ? JSON.stringify(wheelSettings) : null,
        membersCount: 1
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true
          }
        }
      }
    })

    // Grubu oluşturanı otomatik üye yap
    await prisma.groupMember.create({
      data: {
        groupId: group.id,
        userId: session.user.id,
        role: 'OWNER'
      }
    })

    return NextResponse.json({ 
      message: 'Group created successfully',
      group
    })

  } catch (error) {
    console.error('Create group error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
