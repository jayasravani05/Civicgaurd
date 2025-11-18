import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
}

export const setupSocketHandlers = (io: Server): void => {
  // Authentication middleware for Socket.IO
  io.use(async (socket: any, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default-secret') as any;
      const user = await User.findById(decoded.id);

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user._id.toString();
      socket.userRole = user.role;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`👤 User ${socket.userId} connected`);

    // Join user to their personal room
    socket.join(`user_${socket.userId}`);
    
    // Join user to their city/location room
    socket.join('global_updates');

    // Handle issue updates
    socket.on('join_issue', (issueId: string) => {
      socket.join(`issue_${issueId}`);
      console.log(`👤 User ${socket.userId} joined issue room: ${issueId}`);
    });

    socket.on('leave_issue', (issueId: string) => {
      socket.leave(`issue_${issueId}`);
      console.log(`👤 User ${socket.userId} left issue room: ${issueId}`);
    });

    // Handle community discussions
    socket.on('join_discussion', (discussionId: string) => {
      socket.join(`discussion_${discussionId}`);
      console.log(`👤 User ${socket.userId} joined discussion room: ${discussionId}`);
    });

    socket.on('leave_discussion', (discussionId: string) => {
      socket.leave(`discussion_${discussionId}`);
      console.log(`👤 User ${socket.userId} left discussion room: ${discussionId}`);
    });

    // Handle polls
    socket.on('join_poll', (pollId: string) => {
      socket.join(`poll_${pollId}`);
      console.log(`👤 User ${socket.userId} joined poll room: ${pollId}`);
    });

    // Handle emergency SOS
    socket.on('emergency_sos', (data: { location: any; message: string }) => {
      // Broadcast to emergency services and nearby users
      socket.broadcast.emit('emergency_alert', {
        userId: socket.userId,
        location: data.location,
        message: data.message,
        timestamp: new Date(),
        type: 'emergency'
      });
      console.log(`🚨 Emergency SOS from user ${socket.userId}`);
    });

    // Handle typing indicators
    socket.on('typing_start', (room: string) => {
      socket.to(room).emit('user_typing', { userId: socket.userId, typing: true });
    });

    socket.on('typing_stop', (room: string) => {
      socket.to(room).emit('user_typing', { userId: socket.userId, typing: false });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`👤 User ${socket.userId} disconnected`);
    });
  });

  console.log('🔌 Socket.IO handlers configured');
};

// Utility functions for emitting events
export const emitToUser = (io: Server, userId: string, event: string, data: any) => {
  io.to(`user_${userId}`).emit(event, data);
};

export const emitToIssue = (io: Server, issueId: string, event: string, data: any) => {
  io.to(`issue_${issueId}`).emit(event, data);
};

export const emitToDiscussion = (io: Server, discussionId: string, event: string, data: any) => {
  io.to(`discussion_${discussionId}`).emit(event, data);
};

export const emitToPoll = (io: Server, pollId: string, event: string, data: any) => {
  io.to(`poll_${pollId}`).emit(event, data);
};

export const emitGlobalUpdate = (io: Server, event: string, data: any) => {
  io.to('global_updates').emit(event, data);
};