import React, { useState, useEffect, useRef } from 'react';
import '../App.css';
import { useNavigate, useParams } from 'react-router-dom';
import { sendMessage, getMessages, getMatches } from '../api';

function Chat() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [match, setMatch] = useState({ name: 'Loading...', age: '' });
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const fetchMatchInfo = async () => {
      try {
        const response = await getMatches();
        const matchedUser = response.data.find((m) => m.id === parseInt(id));
        if (matchedUser) setMatch(matchedUser);
      } catch (err) {
        console.error('Error fetching match info:', err);
      }
    };

    const fetchMessages = async () => {
      try {
        const response = await getMessages(id);
        setMessages(response.data);
      } catch (err) {
        console.error('Error fetching messages:', err);
      }
      setLoading(false);
    };

    fetchMatchInfo();
    fetchMessages();
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getTime = () => {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const tempMessage = { sender_id: 'me', content: input, created_at: new Date() };
    setMessages([...messages, tempMessage]);
    setInput('');
    try {
      await sendMessage(parseInt(id), input);
    } catch (err) {
      console.error('Error sending message:', err);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSend();
  };

  const user = JSON.parse(localStorage.getItem('user'));

  if (loading) {
    return (
      <div className="container">
        <div className="hero">
          <h1 className="logo">💘 Kami Cupid</h1>
          <p className="tagline">Loading chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-page">
      <div className="chat-header">
        <button className="back-btn" onClick={() => navigate('/matches')}>← Back</button>
        <div className="chat-header-info">
          <div className="chat-avatar">👤</div>
          <div>
            <h3>{match.name}, {match.age}</h3>
            <p>Online now 🟢</p>
          </div>
        </div>
      </div>

      <div className="chat-messages">
        {messages.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#aaa', marginTop: '20px' }}>
            No messages yet! Say hello 👋
          </p>
        ) : (
          messages.map((msg, index) => {
            const isMe = msg.sender_id === user?.id || msg.sender_id === 'me';
            return (
              <div key={index} className={`message-row ${isMe ? 'me' : 'them'}`}>
                {!isMe && <div className="msg-avatar">👤</div>}
                <div className="message-bubble-wrap">
                  <div className={`message-bubble ${isMe ? 'bubble-me' : 'bubble-them'}`}>
                    {msg.content}
                  </div>
                  <p className="msg-time">{getTime()}</p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        <input
          type="text"
          placeholder="Type a message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          className="chat-input"
        />
        <button onClick={handleSend} className="send-btn">💘 Send</button>
      </div>
    </div>
  );
}

export default Chat;