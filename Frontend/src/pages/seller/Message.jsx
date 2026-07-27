import React, { useState, useEffect } from 'react';
import { Send, User, MessageSquare, Search } from 'lucide-react';
import { messageService } from '../../services/messageService';
import './Messages.css';

export const Messages = () => {
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const data = await messageService.getConversations();
      setConversations(data || []);
      if (data && data.length > 0) {
        selectConversation(data[0]);
      }
    } catch (err) {
      console.warn('Using mock conversations fallback:', err);
      const mockChats = [
        {
          id: 1,
          buyer: { full_name: 'Abebe Bikila' },
          last_message_at: '10m ago',
          messages: [{ body: 'Is custom sizing available for the Habesha Kemis?' }]
        },
        {
          id: 2,
          buyer: { full_name: 'Tigist Kebede' },
          last_message_at: '1h ago',
          messages: [{ body: 'Thank you! The coffee set arrived intact.' }]
        }
      ];
      setConversations(mockChats);
      selectConversation(mockChats[0]);
    } finally {
      setLoading(false);
    }
  };

  const selectConversation = async (chat) => {
    setActiveChat(chat);
    try {
      const data = await messageService.getMessages(chat.id);
      setMessages(data.messages || []);
    } catch (err) {
      setMessages([
        { id: 101, sender_id: 99, body: chat.messages?.[0]?.body || 'Hello!', created_at: '10:30 AM' }
      ]);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat) return;

    const messageText = newMessage;
    setNewMessage('');

    try {
      const sent = await messageService.sendMessage(activeChat.id, messageText);
      setMessages((prev) => [...prev, sent]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now(), sender_id: 'me', body: messageText, created_at: 'Just now' }
      ]);
    }
  };

  if (loading) return <div className="msg-loading">Loading chats...</div>;

  return (
    <div className="msg-container">
      <div className="msg-sidebar">
        <div className="msg-search">
          <Search size={16} color="#78716C" />
          <input type="text" placeholder="Search chats..." />
        </div>

        <div className="msg-list">
          {conversations.map((chat) => (
            <div
              key={chat.id}
              className={`msg-item ${activeChat?.id === chat.id ? 'active' : ''}`}
              onClick={() => selectConversation(chat)}
            >
              <div className="msg-avatar"><User size={20} /></div>
              <div className="msg-info">
                <div className="msg-name-row">
                  <h4>{chat.buyer?.full_name || 'Buyer'}</h4>
                  <span>{chat.last_message_at}</span>
                </div>
                <p>{chat.messages?.[0]?.body || 'Start chatting...'}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="msg-chat-area">
        {activeChat ? (
          <>
            <div className="msg-chat-header">
              <div className="msg-avatar"><User size={18} /></div>
              <h3>{activeChat.buyer?.full_name || 'Buyer'}</h3>
            </div>

            <div className="msg-messages">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`msg-bubble ${m.sender_id === 'me' ? 'sent' : 'received'}`}
                >
                  <p>{m.body}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSend} className="msg-input-bar">
              <input
                type="text"
                placeholder="Type a message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
              />
              <button type="submit"><Send size={16} /></button>
            </form>
          </>
        ) : (
          <div className="msg-empty">
            <MessageSquare size={36} color="#A8A29E" />
            <p>Select a conversation to begin chatting.</p>
          </div>
        )}
      </div>
    </div>
  );
};