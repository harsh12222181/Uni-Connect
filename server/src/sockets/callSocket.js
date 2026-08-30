/**
 * WebRTC Signaling Socket Module for UniConnect
 * Handles 1-on-1 Audio and Video calling signaling events
 */

// Map of userId -> Set of socketIds
const userSocketsMap = new Map();
// Map of socketId -> userId
const socketUserMap = new Map();
// Map of userId -> full user profile object
const userProfilesMap = new Map();
// Map of callId -> { callerId, receiverId, callType, startTime }
const activeCalls = new Map();

function isUserOnline(userId) {
  if (!userId) return false;
  return (userSocketsMap.get(userId)?.size || 0) > 0;
}

function getOnlineUserIds() {
  const ids = [];
  for (const [userId, sockets] of userSocketsMap.entries()) {
    if (sockets && sockets.size > 0) {
      ids.push(userId);
    }
  }
  return ids;
}

function getOnlineUserProfiles() {
  const profiles = [];
  for (const [userId, sockets] of userSocketsMap.entries()) {
    if (sockets && sockets.size > 0) {
      const cached = userProfilesMap.get(userId);
      if (cached) {
        profiles.push({ ...cached, _id: userId, id: userId, isOnline: true });
      }
    }
  }
  return profiles;
}

function initCallSocket(io) {
  io.on('connection', (socket) => {
    console.log(`[CallSocket] Connected: ${socket.id}`);

    // Register user when authenticated
    socket.on('user:register', (data) => {
      const userId = typeof data === 'object' && data !== null ? (data.id || data._id) : data;
      if (!userId) return;

      if (!userSocketsMap.has(userId)) {
        userSocketsMap.set(userId, new Set());
      }
      userSocketsMap.get(userId).add(socket.id);
      socketUserMap.set(socket.id, userId);

      // Cache full user profile if provided
      if (typeof data === 'object' && data !== null) {
        userProfilesMap.set(userId, {
          id: userId,
          _id: userId,
          name: data.name || `User ${String(userId).slice(0, 5)}`,
          avatar: data.avatar || '',
          role: data.role || 'student',
          branch: data.branch || '',
          skills: data.skills || [],
          isGuest: !!data.isGuest,
        });

        // Also register in guestManager if it's a guest user
        const { getGuestUser, createGuestUser } = require('../utils/guestManager');
        if (!getGuestUser(userId)) {
          createGuestUser(data);
        }
      }

      socket.join(userId);
      socket.join(`user:${userId}`);
      console.log(`[CallSocket] User registered: ${userId} (${userProfilesMap.get(userId)?.name || 'Member'}) -> socket ${socket.id} (total sockets: ${userSocketsMap.get(userId).size})`);

      // Broadcast online presence with full list to all connected clients
      io.emit('user:online', {
        userId,
        onlineUsers: getOnlineUserIds(),
        users: getOnlineUserProfiles(),
      });
    });

    // Request currently online list
    socket.on('users:get-online', () => {
      socket.emit('users:online-list', {
        onlineUsers: getOnlineUserIds(),
        users: getOnlineUserProfiles(),
      });
    });

    // ─── 1. Call Initiate (Caller -> Server -> Receiver) ─────────────────────
    socket.on('call:initiate', ({ caller, receiverId, callType }) => {
      if (!isUserOnline(receiverId)) {
        return socket.emit('call:unavailable', {
          receiverId,
          message: 'User is currently offline.',
        });
      }

      const callerId = caller.id || caller._id;

      // Check if receiver is already in a call
      let receiverBusy = false;
      let callerBusy = false;
      for (const call of activeCalls.values()) {
        if (call.callerId === receiverId || call.receiverId === receiverId) {
          receiverBusy = true;
        }
        if (call.callerId === callerId || call.receiverId === callerId) {
          callerBusy = true;
        }
        if (receiverBusy && callerBusy) break;
      }

      if (callerBusy) {
        return socket.emit('call:busy', {
          receiverId,
          message: 'You are already in an active call. End it before starting a new one.',
        });
      }

      if (receiverBusy) {
        return socket.emit('call:busy', {
          receiverId,
          message: 'User is currently in another call.',
        });
      }

      const callId = `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      activeCalls.set(callId, {
        callId,
        callerId,
        receiverId,
        callType: callType || 'video',
        status: 'ringing',
      });

      console.log(`[CallSocket] Call initiated [${callId}]: ${caller.name} -> ${receiverId}`);

      // Notify caller that ringing has begun
      socket.emit('call:ringing', { callId, receiverId });

      // Notify receiver about incoming call
      io.to(`user:${receiverId}`).emit('call:incoming', {
        callId,
        caller: {
          id: caller.id || caller._id,
          name: caller.name,
          avatar: caller.avatar,
          branch: caller.branch,
          role: caller.role,
        },
        callType: callType || 'video',
      });
    });

    // ─── 2. Call Accept (Receiver -> Server -> Caller) ──────────────────────
    socket.on('call:accept', ({ callId, callerId, receiver }) => {
      const call = activeCalls.get(callId);
      if (call) {
        call.status = 'active';
        call.startTime = Date.now();
      }

      console.log(`[CallSocket] Call accepted [${callId}]: by ${receiver?.name || callerId}`);

      // Notify caller that call was accepted
      io.to(`user:${callerId}`).emit('call:accepted', {
        callId,
        receiver,
      });
    });

    // ─── 3. Call Reject (Receiver -> Server -> Caller) ──────────────────────
    socket.on('call:reject', ({ callId, callerId, reason }) => {
      activeCalls.delete(callId);
      console.log(`[CallSocket] Call rejected [${callId}]: ${reason || 'Declined'}`);

      io.to(`user:${callerId}`).emit('call:rejected', {
        callId,
        reason: reason || 'Call was declined',
      });
    });

    // ─── 4. Call End (Either Party -> Server -> Other Party) ─────────────────
    socket.on('call:end', ({ callId, toUserId }) => {
      activeCalls.delete(callId);
      console.log(`[CallSocket] Call ended [${callId}] by socket ${socket.id}`);

      if (toUserId) {
        io.to(`user:${toUserId}`).emit('call:ended', { callId });
      }
    });

    // ─── 5. WebRTC Signaling: Offer ──────────────────────────────────────────
    socket.on('webrtc:offer', ({ callId, toUserId, offer }) => {
      console.log(`[CallSocket] Relay Offer to ${toUserId}`);
      io.to(`user:${toUserId}`).emit('webrtc:offer', {
        callId,
        offer,
        fromUserId: socketUserMap.get(socket.id),
      });
    });

    // ─── 6. WebRTC Signaling: Answer ─────────────────────────────────────────
    socket.on('webrtc:answer', ({ callId, toUserId, answer }) => {
      console.log(`[CallSocket] Relay Answer to ${toUserId}`);
      io.to(`user:${toUserId}`).emit('webrtc:answer', {
        callId,
        answer,
        fromUserId: socketUserMap.get(socket.id),
      });
    });

    // ─── 7. WebRTC Signaling: ICE Candidate ───────────────────────────────────
    socket.on('webrtc:ice-candidate', ({ callId, toUserId, candidate }) => {
      io.to(`user:${toUserId}`).emit('webrtc:ice-candidate', {
        callId,
        candidate,
        fromUserId: socketUserMap.get(socket.id),
      });
    });

    // ─── 8. Media Toggle Sync (Mute / Camera off indicator) ───────────────────
    socket.on('call:media-toggle', ({ toUserId, mediaType, enabled }) => {
      io.to(`user:${toUserId}`).emit('call:media-toggle', {
        mediaType,
        enabled,
        fromUserId: socketUserMap.get(socket.id),
      });
    });

    // ─── 9. Real-Time WhatsApp-Style Direct Chat ──────────────────────────────
    socket.on('chat:send', ({ toUserId, message }) => {
      const fromUserId = socketUserMap.get(socket.id);
      if (!fromUserId || !toUserId || !message) return;

      const chatMessage = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        senderId: fromUserId,
        receiverId: toUserId,
        text: String(message.text || message).slice(0, 2000),
        timestamp: new Date().toISOString(),
        status: isUserOnline(toUserId) ? 'delivered' : 'sent',
      };

      // Emit to receiver's personal user room
      io.to(`user:${toUserId}`).emit('chat:receive', chatMessage);

      // Acknowledge back to sender
      socket.emit('chat:sent', chatMessage);
    });

    socket.on('chat:typing', ({ toUserId, isTyping }) => {
      const fromUserId = socketUserMap.get(socket.id);
      if (!fromUserId || !toUserId) return;
      io.to(`user:${toUserId}`).emit('chat:typing', { fromUserId, isTyping });
    });

    // ─── 10. Disconnect & Cleanup ─────────────────────────────────────────────
    socket.on('disconnect', () => {
      const userId = socketUserMap.get(socket.id);
      if (userId) {
        socketUserMap.delete(socket.id);
        const sockets = userSocketsMap.get(userId);
        if (sockets) {
          sockets.delete(socket.id);
          console.log(`[CallSocket] Socket disconnected: ${socket.id} for user ${userId} (remaining sockets: ${sockets.size})`);
          if (sockets.size === 0) {
            userSocketsMap.delete(userId);
            userProfilesMap.delete(userId);
            console.log(`[CallSocket] User completely offline: ${userId}`);

            // Broadcast offline event with updated list
            io.emit('user:offline', {
              userId,
              onlineUsers: getOnlineUserIds(),
              users: getOnlineUserProfiles(),
            });

            // Terminate any active calls involving this user
            for (const [callId, call] of activeCalls.entries()) {
              if (call.callerId === userId || call.receiverId === userId) {
                const peerId = call.callerId === userId ? call.receiverId : call.callerId;
                io.to(`user:${peerId}`).emit('call:ended', {
                  callId,
                  reason: 'Remote user disconnected',
                });
                activeCalls.delete(callId);
              }
            }
          }
        }
      }
    });
  });
}

module.exports = { initCallSocket, getOnlineUserIds, getOnlineUserProfiles };
