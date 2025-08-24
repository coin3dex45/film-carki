const { createServer } = require('http')
const { parse } = require('url')
const next = require('next')
const { Server: SocketIOServer } = require('socket.io')
const { PrismaClient } = require('@prisma/client')

const dev = process.env.NODE_ENV !== 'production'
const hostname = 'localhost'
const port = process.env.PORT || 3000

const app = next({ dev, hostname, port })
const handle = app.getRequestHandler()
const prisma = new PrismaClient()

app.prepare().then(() => {
  const server = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true)
      await handle(req, res, parsedUrl)
    } catch (err) {
      console.error('Error occurred handling', req.url, err)
      res.statusCode = 500
      res.end('internal server error')
    }
  })

  const io = new SocketIOServer(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  })

  // Socket.IO connection handling
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id)

    // Kullanıcı odaya katılma
    socket.on('join-chat', (data) => {
      const { userId, friendId } = data
      const chatRoom = [userId, friendId].sort().join('-')
      
      // Eğer zaten bu odada değilse katıl
      if (!socket.rooms.has(chatRoom)) {
        socket.join(chatRoom)
        console.log(`User ${userId} joined chat room ${chatRoom}`)
      } else {
        console.log(`User ${userId} already in chat room ${chatRoom}`)
      }
    })

    // Mesaj gönderme
    socket.on('send-message', async (data) => {
      try {
        const { senderId, receiverId, content } = data
        
        // Mesajı veritabanına kaydet
        const message = await prisma.message.create({
          data: {
            senderId,
            receiverId,
            content: content.trim(),
            read: false
          },
          include: {
            sender: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true
              }
            },
            receiver: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true
              }
            }
          }
        })

        // Her iki kullanıcının da bulunduğu odaya mesajı gönder
        const chatRoom = [senderId, receiverId].sort().join('-')
        io.to(chatRoom).emit('new-message', message)
        
        console.log('Message sent to room:', chatRoom)
      } catch (error) {
        console.error('Send message error:', error)
        socket.emit('message-error', { error: 'Mesaj gönderilemedi' })
      }
    })

    // Kullanıcı çevrimiçi durumu
    socket.on('user-online', (userId) => {
      socket.userId = userId
      socket.broadcast.emit('user-status-change', { userId, status: 'online' })
      console.log(`User ${userId} is online`)
    })

    // Mesajları okundu olarak işaretle
    socket.on('mark-messages-read', async (data) => {
      try {
        const { userId, friendId } = data
        
        await prisma.message.updateMany({
          where: {
            senderId: friendId,
            receiverId: userId,
            read: false
          },
          data: {
            read: true
          }
        })

        const chatRoom = [userId, friendId].sort().join('-')
        socket.to(chatRoom).emit('messages-read', { userId, friendId })
      } catch (error) {
        console.error('Mark messages read error:', error)
      }
    })

    // Kullanıcı yazıyor bildirimi
    socket.on('typing-start', (data) => {
      const { senderId, receiverId } = data
      const chatRoom = [senderId, receiverId].sort().join('-')
      socket.to(chatRoom).emit('user-typing', { userId: senderId, typing: true })
    })

    socket.on('typing-stop', (data) => {
      const { senderId, receiverId } = data
      const chatRoom = [senderId, receiverId].sort().join('-')
      socket.to(chatRoom).emit('user-typing', { userId: senderId, typing: false })
    })

    // Bağlantı kopması
    socket.on('disconnect', () => {
      if (socket.userId) {
        socket.broadcast.emit('user-status-change', { 
          userId: socket.userId, 
          status: 'offline' 
        })
        console.log(`User ${socket.userId} went offline`)
      }
      console.log('User disconnected:', socket.id)
    })
  })

  server.listen(port, (err) => {
    if (err) throw err
    console.log(`> Ready on http://${hostname}:${port}`)
    console.log('> WebSocket server is running')
  })

  // Graceful shutdown
  process.on('SIGINT', async () => {
    console.log('Shutting down server...')
    await prisma.$disconnect()
    process.exit(0)
  })
})
