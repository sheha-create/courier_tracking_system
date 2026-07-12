import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User } from 'lucide-react';
import api from '../api/axios';
import './AIChatWidget.css';

const AIChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    {
      role: 'ai',
      text: 'Hello! I am your CourierTrack AI Assistant. How can I help you tracking your package today?',
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [trackingId, setTrackingId] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const userMessage = message;
    setMessage('');
    setChatHistory((prev) => [...prev, { role: 'user', text: userMessage }]);
    setLoading(true);

    try {
      const response = await api.post('/api/ai/chat', {
        message: userMessage,
        trackingId: trackingId || null,
      });

      setChatHistory((prev) => [
        ...prev,
        { role: 'ai', text: response.data.reply },
      ]);
    } catch (err) {
      setChatHistory((prev) => [
        ...prev,
        { role: 'ai', text: 'Sorry, I couldn\'t process that message. Please try again later.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-chat-widget">
      {isOpen ? (
        <div className="chat-window">
          <div className="chat-header">
            <div className="chat-header-info">
              <Bot size={20} className="bot-icon" />
              <div>
                <h4>AI Support Agent</h4>
                <span>Online</span>
              </div>
            </div>
            <button className="close-btn" onClick={() => setIsOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="chat-context-bar">
            <input
              type="text"
              placeholder="Context Tracking ID (Optional)"
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value)}
              className="context-input"
            />
          </div>

          <div className="chat-messages">
            {chatHistory.map((chat, index) => (
              <div key={index} className={`message-bubble ${chat.role}`}>
                <div className="bubble-icon">
                  {chat.role === 'ai' ? <Bot size={12} /> : <User size={12} />}
                </div>
                <div className="bubble-text">{chat.text}</div>
              </div>
            ))}
            {loading && (
              <div className="message-bubble ai loading">
                <div className="bubble-icon">
                  <Bot size={12} />
                </div>
                <div className="bubble-text">
                  <span className="dot"></span>
                  <span className="dot"></span>
                  <span className="dot"></span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSend} className="chat-input-form">
            <input
              type="text"
              placeholder="Ask me anything..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={loading}
              className="chat-input"
            />
            <button type="submit" disabled={loading} className="send-btn">
              <Send size={16} />
            </button>
          </form>
        </div>
      ) : (
        <button className="chat-trigger" onClick={() => setIsOpen(true)}>
          <MessageSquare size={24} />
          <span className="trigger-pulse"></span>
        </button>
      )}
    </div>
  );
};

export default AIChatWidget;
