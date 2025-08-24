import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/core/auth/auth'
import { prisma } from '@/core/database/prisma'

// Öneriyi okundu olarak işaretle
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const recommendationId = params.id

    const recommendation = await prisma.recommendation.update({
      where: {
        id: recommendationId,
        receiverId: session.user.id // Sadece alıcı işaretleyebilir
      },
      data: {
        isRead: true,
        readAt: new Date()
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
      }
    })

    return NextResponse.json({ 
      success: true, 
      recommendation 
    })

  } catch (error) {
    console.error('Öneri güncelleme hatası:', error)
    return NextResponse.json(
      { error: 'Öneri güncellenemedi' },
      { status: 500 }
    )
  }
}
