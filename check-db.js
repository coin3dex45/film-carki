const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function checkRecommendations() {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true }
    })
    console.log('Users:', users)

    const recommendations = await prisma.recommendation.findMany({
      include: {
        sender: { select: { id: true, name: true, email: true } },
        receiver: { select: { id: true, name: true, email: true } }
      }
    })
    console.log('Recommendations:', recommendations)

    const follows = await prisma.follow.findMany({
      include: {
        follower: { select: { id: true, name: true, email: true } },
        following: { select: { id: true, name: true, email: true } }
      }
    })
    console.log('Follows:', follows)
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

checkRecommendations()
