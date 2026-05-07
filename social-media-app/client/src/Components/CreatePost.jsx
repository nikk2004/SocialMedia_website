import React, { useState } from 'react';
import axios from 'axios';
import './CreatePost.css';

const CreatePost = () => {
  const username = localStorage.getItem('username'); // ✅ Auto fetch from login
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [message, setMessage] = useState('');

  const handlePostSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('username', username); // ✅ Automatically filled
    formData.append('content', content);
    if (imageFile) {
      formData.append('image', imageFile);
    }

    try {
      const res = await axios.post('http://localhost:5000/api/posts/create', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setMessage('✅ Post created!');
      setContent('');
      setImageFile(null);
    } catch (err) {
      setMessage('❌ Failed to create post');
      console.error(err);
    }
  };

  return (
    <div className="create-post">
      <h2>📤 Share something as <span style={{ color: '#a18cd1' }}>@{username}</span></h2>
      <form onSubmit={handlePostSubmit}>
        {/* ❌ Removed username input */}
        <textarea
          placeholder="What's on your mind?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImageFile(e.target.files[0])}
        />
        <button type="submit">+ Post</button>
        {message && <p className="message">{message}</p>}
      </form>
    </div>
  );
};

export default CreatePost;
