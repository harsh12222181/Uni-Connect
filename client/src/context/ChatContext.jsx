import { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { useCall } from './CallContext';
import { useAuthStore } from '../store/authStore';
import { toast } from 'react-hot-toast';

const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const { socket } = useCall();
  const { user: authUser } = useAuthStore();

  // Active chat target: { id, name, avatar, role, branch, isGuest }
  const [activeChatUser, setActiveChatUser] = useState(null);
  // Map of userId -> array of messages: [{ id, senderId, receiverId, text, timestamp, status }]
  const [messages, setMessages] = useState({});
  // Map of userId -> boolean (is currently typing)
  const [typingUsers, setTypingUsers] = useState({});
  // Unread badge counts: Map of userId -> count
  const [unreadCounts, setUnreadCounts] = useState({});
  // Chat modal open state
  const [isOpen, setIsOpen] = useState(false);

  const activeChatUserRef = useRef(activeChatUser);
  activeChatUserRef.current = activeChatUser;

  // Open chat with a specific user
  const openChat = useCallback((targetUser) => {
    if (!targetUser) return;
    const targetId = targetUser._id || targetUser.id;
    const currentUserId = authUser?.id || authUser?._id;

    if (targetId === currentUserId) {
      toast.error("Can't chat with yourself");
      return;
    }

    setActiveChatUser({
      id: targetId,
      _id: targetId,
      name: targetUser.name || 'Peer',
      avatar: targetUser.avatar,
      role: targetUser.role,
      branch: targetUser.branch,
      isGuest: targetUser.isGuest,
    });
    setIsOpen(true);

    // Clear unread badge for this user
    setUnreadCounts((prev) => {
      const next = { ...prev };
      delete next[targetId];
      return next;
    });
  }, [authUser]);

  const closeChat = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Send a text message
  const sendMessage = useCallback((text) => {
    if (!text || !text.trim() || !activeChatUser || !socket) return;
    const targetId = activeChatUser.id || activeChatUser._id;
    const currentUserId = authUser?.id || authUser?._id;

    const trimmed = text.trim();
    socket.emit('chat:send', {
      toUserId: targetId,
      message: { text: trimmed },
    });
  }, [activeChatUser, socket, authUser]);

  // Send typing indicator
  const sendTyping = useCallback((isTyping) => {
    if (!activeChatUser || !socket) return;
    const targetId = activeChatUser.id || activeChatUser._id;
    socket.emit('chat:typing', {
      toUserId: targetId,
      isTyping,
    });
  }, [activeChatUser, socket]);

  // Socket listener for incoming messages & typing
  useEffect(() => {
    if (!socket) return;

    const handleMessageReceive = (msg) => {
      const otherId = msg.senderId;
      setMessages((prev) => {
        const list = prev[otherId] || [];
        // Deduplicate by message id to prevent double-render
        if (list.some((m) => m.id === msg.id)) return prev;
        return {
          ...prev,
          [otherId]: [...list, msg],
        };
      });

      // If chat is not open for this user, increment unread and show mini notification
      if (!activeChatUserRef.current || (activeChatUserRef.current.id !== otherId && activeChatUserRef.current._id !== otherId)) {
        setUnreadCounts((prev) => ({
          ...prev,
          [otherId]: (prev[otherId] || 0) + 1,
        }));
        toast(`💬 New message: "${msg.text.slice(0, 40)}${msg.text.length > 40 ? '...' : ''}"`, {
          duration: 3500,
        });
      }
    };

    const handleMessageSent = (msg) => {
      const otherId = msg.receiverId;
      setMessages((prev) => {
        const list = prev[otherId] || [];
        // Deduplicate by message id — server echoes back the same id
        if (list.some((m) => m.id === msg.id)) return prev;
        return {
          ...prev,
          [otherId]: [...list, msg],
        };
      });
    };

    const handleTyping = ({ fromUserId, isTyping }) => {
      setTypingUsers((prev) => ({
        ...prev,
        [fromUserId]: isTyping,
      }));
    };

    socket.on('chat:receive', handleMessageReceive);
    socket.on('chat:sent', handleMessageSent);
    socket.on('chat:typing', handleTyping);

    return () => {
      socket.off('chat:receive', handleMessageReceive);
      socket.off('chat:sent', handleMessageSent);
      socket.off('chat:typing', handleTyping);
    };
  }, [socket]);

  return (
    <ChatContext.Provider
      value={{
        activeChatUser,
        activeMessages: activeChatUser ? (messages[activeChatUser.id || activeChatUser._id] || []) : [],
        isTyping: activeChatUser ? !!typingUsers[activeChatUser.id || activeChatUser._id] : false,
        unreadCounts,
        totalUnread: Object.values(unreadCounts).reduce((acc, n) => acc + n, 0),
        isOpen,
        openChat,
        closeChat,
        sendMessage,
        sendTyping,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};
