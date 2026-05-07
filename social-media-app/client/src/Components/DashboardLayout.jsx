import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import './DashboardLayout.css';

const DashboardLayout = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate('/login');
  };

  const dummyPosts = [
    {
      id: 1,
      username: 'nikk_r.m',
      content: 'Own the moment before it owns you.',
      timestamp: '2 hours ago',
      image: '/post6.jpg',
    },
    {
      id: 2,
      username: 'addie_niksha',
      content: 'just a sunflower soul in a wildflower world',
      timestamp: '4 hours ago',
      image: '/post9.jpg',
    },
    {
      id: 3,
      username: 'devgirl_07',
      content: 'Love at first bite that crispy golden samosa life',
      timestamp: 'Yesterday',
      image: '/cartoon.jpg',
    },
  ];


  return (
    <div className="dashboard-layout">
    <div className="sidebar">
          <NavLink to="/dashboard/home" className="bottom-link">🏠 Home</NavLink>
          <NavLink to="/dashboard/profile" className="bottom-link">👤 Profile</NavLink>
          <NavLink to="/dashboard/posts" className="bottom-link">📝 Posts</NavLink>
          <NavLink to="/dashboard/chat" className="bottom-link">💬 Chat</NavLink>
          <button onClick={handleLogout} className="bottom-link">🚪 Logout</button>
        </div>
      <div className="main-content">
        
        <h2> <i>Lessgoo Re-</i>ChitChatz</h2>
        

        <div className="post-feed">
          {dummyPosts.map((post) => (
            <div key={post.id} className="post-card">
              <div className="post-header">
                <strong>@{post.username}</strong>
                <span>{post.timestamp}</span>
              </div>
              <p>{post.content}</p>
              {post.image && <img src={post.image} alt="Post" />}
              <div className="post-actions">
                <button>❤️ Like</button>
                <button>💬 Comment</button>
              </div>
            </div>
          ))}
        </div>

        
      </div>
    </div>
  );
};

export default DashboardLayout;
