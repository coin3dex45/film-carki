// Test notification oluşturma
import { prisma } from '../lib/prisma'

async function createTestNotification() {
  // Önce kullanıcıları al
  const users = await prisma.user.findMany({
    take: 2
  })
  
  if (users.length < 2) {
    console.log('En az 2 kullanıcı gerekli')
    return
  }
  
  const [user1, user2] = users
  
  // Test bildirimi oluştur
  await prisma.notification.create({
    data: {
      userId: user1.id,
      type: 'recommendation',
      title: 'Yeni Film Önerisi',
      message: `${user2.name} size "Avatar" filmini önerdi.`,
      data: JSON.stringify({
        senderName: user2.name,
        movieTitle: 'Avatar',
        movieId: 19995,
        moviePoster: '/jRXYjXNq0Cs2TcJjLkki24MLp7u.jpg'
      })
    }
  })
  
  console.log('Test bildirimi oluşturuldu!')
}

createTestNotification()
  .then(() => process.exit(0))
  .catch(console.error)
