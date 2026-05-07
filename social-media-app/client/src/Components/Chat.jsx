import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import './Chat.css';

const Chat = () => {
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);

  const username = localStorage.getItem('username');
  const socket = useRef(null);

  useEffect(() => {
    const chatTarget = localStorage.getItem('chatWith');
    if (chatTarget) {
      setSelectedUser(chatTarget);
      localStorage.removeItem('chatWith');
    }
  }, []);

  useEffect(() => {
    if (!username) return;

    socket.current = io('http://localhost:5000', {
      transports: ['websocket'],
    });

    socket.current.emit('join', username);
    console.log('✅ Joined as:', username);

    socket.current.on('receivePrivateMessage', (data) => {
      setChatHistory((prev) => [...prev, data]);
    });

    const fetchUsers = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/online-users');
        setOnlineUsers(res.data.filter((u) => u !== username));
      } catch (err) {
        console.error('❌ User fetch failed:', err.message);
      }
    };

    fetchUsers();
    const interval = setInterval(fetchUsers, 2000);

    return () => {
      socket.current.disconnect();
      socket.current.off('receivePrivateMessage');
      clearInterval(interval);
    };
  }, [username]);

  const sendMessage = () => {
    if (!message.trim() || !selectedUser) return;

    const payload = {
      sender: username,
      receiver: selectedUser,
      message,
    };

    socket.current.emit('privateMessage', payload);
    setChatHistory((prev) => [...prev, { sender: username, message }]);
    setMessage('');
  };

  return (
    <div className="chat-container">
      <h2>💬Chat With ChitChatz</h2>

      <select
        className="user-select"
        value={selectedUser}
        onChange={(e) => setSelectedUser(e.target.value)}
      >
        <option value="">-- Select User --</option>
        {onlineUsers.map((user, idx) => (
          <option key={idx} value={user}>
            {user}
          </option>
        ))}
      </select>

      <div className="chat-box">
        {chatHistory.map((msg, idx) => (
          <div
            key={idx}
            className={`chat-message ${msg.sender === username ? 'you' : 'other'}`}
          >
            <strong className={msg.sender === username ? 'sender-you' : 'sender-other'}>
              {msg.sender === username ? 'You' : msg.sender}:
            </strong>{' '}
            {msg.message}
          </div>
        ))}
      </div>

      <div className="input-area">
        <input
          className="message-input"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type message..."
        />
        <button className="send-button" onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
};

export default Chat;
