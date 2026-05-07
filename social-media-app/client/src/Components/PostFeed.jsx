import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './PostFeed.css';

const PostFeed = () => {
  const [posts, setPosts] = useState([]);
  const [commentInputs, setCommentInputs] = useState({});

  const fetchPosts = async () => {
  try {
    const res = await axios.get('http://localhost:5000/api/posts/all');
    
    const username = localStorage.getItem('username'); // 🧠 Logged-in user
    const userPosts = res.data.filter((post) => post.username === username); // 🔍 Only their posts
    
    setPosts(userPosts);
  } catch (error) {
    console.error('Error fetching posts:', error);
  }
};


  const handleDelete = async (postId) => {
    try {
      await axios.delete(`http://localhost:5000/api/posts/delete/${postId}`);
      setPosts((prev) => prev.filter((post) => post._id !== postId));
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  };

  const handleLike = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/posts/like/${id}`);
      fetchPosts();
    } catch (err) {
      console.error("Error liking post:", err);
    }
  };

  // ✅ Updated handleComment to use input box instead of prompt
  const handleComment = async (id) => {
    const text = commentInputs[id]; // 🔥 Input from comment box
    const username = localStorage.getItem("username"); // 🔐 Saved login user

    if (!text || !username) return;

    try {
      await axios.post(`http://localhost:5000/api/posts/comment/${id}`, {
        username,
        text,
      });

      // Clear input and refresh posts
      setCommentInputs((prev) => ({ ...prev, [id]: '' }));
      fetchPosts();
    } catch (err) {
      console.error("Error commenting:", err);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleInputChange = (id, value) => {
    setCommentInputs((prev) => ({ ...prev, [id]: value }));
  };

  return (
    <div className="post-grid">
      {posts.map((post) => (
        <div key={post._id} className="post-card">
          <div className="post-header">
            <strong>@{post.username}</strong>
            <span>{new Date(post.createdAt).toLocaleString()}</span>
          </div>
          <p>{post.content}</p>
          {post.image && (
            <img
              src={`http://localhost:5000/uploads/${post.image}`}
              alt="User post"
              className="post-image"
            />
          )}

          <div className="post-actions">
            <button onClick={() => handleLike(post._id)}>❤️ Like ({post.likes || 0})</button>
            <button onClick={() => handleDelete(post._id)}>🗑️ Delete</button>
          </div>

          <div className="comment-section">
            <input
              type="text"
              placeholder="Add a comment..."
              value={commentInputs[post._id] || ''}
              onChange={(e) => handleInputChange(post._id, e.target.value)}
              className="comment-input"
            />
            <button onClick={() => handleComment(post._id)}>Post</button>
          </div>

          {post.comments && post.comments.length > 0 && (
            <div className="comment-list">
              {post.comments.map((c, idx) => (
                <p key={idx}><strong>{c.username}:</strong> {c.text}</p>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default PostFeed;
