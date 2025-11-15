import { Server } from 'socket.io'
import env from '#start/env'

let io: Server

export function initializeSocket(httpServer: any) {
  io = new Server(httpServer, {
    cors: {
      origin: env.get('SOCKET_CORS_ORIGIN', 'http://localhost:3000'),
      credentials: true,
    },
  })

  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id)

    // Join conversation room
    socket.on('join-conversation', (conversationId: string) => {
      socket.join(`conversation:${conversationId}`)
      console.log(`Socket ${socket.id} joined conversation ${conversationId}`)
    })

    // Leave conversation room
    socket.on('leave-conversation', (conversationId: string) => {
      socket.leave(`conversation:${conversationId}`)
      console.log(`Socket ${socket.id} left conversation ${conversationId}`)
    })

    // Handle new message
    socket.on('send-message', (data) => {
      const { conversationId, message } = data
      // Broadcast to all clients in the conversation room
      io.to(`conversation:${conversationId}`).emit('new-message', message)
    })

    // Handle typing indicator
    socket.on('typing', (data) => {
      const { conversationId, userId } = data
      socket.to(`conversation:${conversationId}`).emit('user-typing', { userId })
    })

    socket.on('stop-typing', (data) => {
      const { conversationId, userId } = data
      socket.to(`conversation:${conversationId}`).emit('user-stop-typing', { userId })
    })

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id)
    })
  })

  return io
}

export function getIO(): Server {
  if (!io) {
    throw new Error('Socket.io not initialized')
  }
  return io
}
