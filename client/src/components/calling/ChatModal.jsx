import { useState, useEffect, useRef } from 'react';
import { useChat } from '../../context/ChatContext';
import { useCall } from '../../context/CallContext';
import { useAuthStore } from '../../store/authStore';
import { X, Send, Phone, Video, CheckCheck, Smile, Paperclip, MessageSquare } from 'lucide-react';
import './ChatModal.css';

export default function ChatModal() {
  const { activeChatUser, activeMessages, isTyping, isOpen, closeChat, sendMessage, sendTyping } = useChat();
  const { startCall } = useCall();
  const { user: currentUser } = useAuthStore();
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';

  // Build an avatar src that works in both dev and production
  const getAvatarSrc = (avatar) => {
    if (!avatar) return null;
    if (avatar.startsWith('http')) return avatar;
    return `${SERVER_URL}${avatar}`;
  };

  // Auto scroll to bottom when messages change
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeMessages, isOpen, isTyping]);

  if (!isOpen || !activeChatUser) return null;

  const currentUserId = currentUser?.id || currentUser?._id;
  const initials = activeChatUser.name
    ? activeChatUser.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(inputText);
    setInputText('');
    sendTyping(false);
  };

  const handleInputChange = (e) => {
    setInputText(e.target.value);
    sendTyping(true);

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      sendTyping(false);
    }, 1500);
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="chat-modal-overlay animate-fade-in" onClick={closeChat}>
      <div className="chat-modal glass-card" onClick={(e) => e.stopPropagation()}>
        {/* Chat Header */}
        <div className="chat-header">
          <div className="chat-header-user">
            <div className="chat-avatar-wrapper">
              {activeChatUser.avatar ? (
                <img src={getAvatarSrc(activeChatUser.avatar)} alt={activeChatUser.name} className="chat-avatar" />
              ) : (
                <div className="chat-avatar-ph">{initials}</div>
              )}
              <span className="chat-online-dot"></span>
            </div>
            <div className="chat-header-info">
              <div className="chat-user-name">
                {activeChatUser.name}
                {activeChatUser.isGuest && <span className="chat-guest-tag">Guest</span>}
              </div>
              <div className="chat-user-status">
                {isTyping ? <span className="typing-pulse">typing...</span> : activeChatUser.branch || 'Online'}
              </div>
            </div>
          </div>

          <div className="chat-header-actions">
            <button
              className="chat-btn-icon"
              onClick={() => startCall(activeChatUser, 'audio')}
              title="Voice Call"
            >
              <Phone size={17} />
            </button>
            <button
              className="chat-btn-icon"
              onClick={() => startCall(activeChatUser, 'video')}
              title="Video Call"
            >
              <Video size={17} />
            </button>
            <button className="chat-btn-icon close-btn" onClick={closeChat} title="Close">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Messages Body */}
        <div className="chat-body">
          {activeMessages.length === 0 ? (
            <div className="chat-empty">
              <div className="chat-empty-icon">
                <MessageSquare size={32} />
              </div>
              <h4>Say hello to {activeChatUser.name.split(' ')[0]}!</h4>
              <p>End-to-end encrypted direct peer chat</p>
            </div>
          ) : (
            activeMessages.map((msg) => {
              const isMe = msg.senderId === currentUserId;
              return (
                <div key={msg.id} className={`chat-bubble-row ${isMe ? 'me' : 'them'}`}>
                  <div className={`chat-bubble ${isMe ? 'bubble-me' : 'bubble-them'}`}>
                    <div className="chat-text">{msg.text}</div>
                    <div className="chat-meta">
                      <span className="chat-time">{formatTime(msg.timestamp)}</span>
                      {isMe && <CheckCheck size={14} className="chat-check" />}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          {isTyping && (
            <div className="chat-bubble-row them">
              <div className="chat-bubble bubble-them typing-bubble">
                <span className="dot"></span>
                <span className="dot"></span>
                <span className="dot"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="chat-input-bar">
          <input
            type="text"
            className="chat-input"
            placeholder="Type a message..."
            value={inputText}
            onChange={handleInputChange}
            autoFocus
          />
          <button type="submit" className="chat-send-btn" disabled={!inputText.trim()}>
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
