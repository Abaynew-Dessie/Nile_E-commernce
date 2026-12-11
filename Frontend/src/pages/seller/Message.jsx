import React, { useEffect, useState } from 'react';
import { MessageSquare, Search, Send, User } from 'lucide-react';
import { messageService } from '../../services/messageService';
import { useAuth } from '../../hooks/useAuth';
import './Message.css';

export const Messages = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let active = true;

    const loadConversations = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await messageService.getConversations();
        if (!active) return;
        setConversations(data || []);
        if (data?.length) {
          selectConversation(data[0]);
        }
      } catch {
        if (active) setError('Conversations could not be loaded.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadConversations();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectConversation = async (chat) => {
    setActiveChat(chat);
    setError('');
    try {
      const data = await messageService.getMessages(chat.id);
      setMessages(data.messages || []);
    } catch {
      setMessages([]);
      setError('This conversation could not be opened.');
    }
  };

  const handleSend = async (event) => {
    event.preventDefault();
    if (!newMessage.trim() || !activeChat) return;

    const body = newMessage.trim();
    setNewMessage('');
    setSending(true);
    setError('');

    try {
      const sent = await messageService.sendMessage(activeChat.id, body);
      setMessages((prev) => [...prev, sent]);
    } catch {
      setNewMessage(body);
      setError('Your message was not sent. Please try again.');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div className="msg-loading">Loading conversations…</div>;

  return (
    <div className="msg-container">
      <div className="msg-sidebar">
        <div className="msg-search">
          <Search size={16} color="#78716C" />
          <input type="text" placeholder="Search chats..." />
        </div>

        <div className="msg-list">
          {conversations.length === 0 ? (
            <p className="msg-empty-note">No buyer conversations yet.</p>
          ) : (
            conversations.map((chat) => (
              <div
                key={chat.id}
                className={`msg-item ${activeChat?.id === chat.id ? 'active' : ''}`}
                onClick={() => selectConversation(chat)}
              >
                <div className="msg-avatar"><User size={20} /></div>
                <div className="msg-info">
                  <div className="msg-name-row">
                    <h4>{chat.buyer?.full_name || 'Buyer'}</h4>
                    <span>{chat.last_message_at ? new Date(chat.last_message_at).toLocaleDateString() : ''}</span>
                  </div>
                  <p>{chat.messages?.[0]?.body || 'Start chatting...'}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="msg-chat-area">
        {activeChat ? (
          <>
            <div className="msg-chat-header">
              <div className="msg-avatar"><User size={18} /></div>
              <h3>{activeChat.buyer?.full_name || 'Buyer'}</h3>
            </div>

            {error && <div className="msg-error">{error}</div>}

            <div className="msg-messages">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`msg-bubble ${message.sender_id === user?.id ? 'sent' : 'received'}`}
                >
                  <p>{message.body}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSend} className="msg-input-bar">
              <input
                type="text"
                placeholder="Type a message..."
                value={newMessage}
                onChange={(event) => setNewMessage(event.target.value)}
              />
              <button type="submit" disabled={sending}><Send size={16} /></button>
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
