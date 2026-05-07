import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './Profile.css';

const Profile = () => {
  const [profile, setProfile] = useState({});
  const [bio, setBio] = useState('');
  const [image, setImage] = useState(null);
  const [showEdit, setShowEdit] = useState(false);

  const [location, setLocation] = useState('');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('');

  const username = localStorage.getItem('username');
  const [postCount, setPostCount] = useState(0);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!username) return;

      try {
        const res = await axios.get(`http://localhost:5000/api/users/${username}`);
        setProfile(res.data);
        setBio(res.data.bio || '');
        setLocation(res.data.location || '');
        setEmail(res.data.email || '');
        setTitle(res.data.title || '');

        const postsResponse = await axios.get(`http://localhost:5000/api/posts/user/${username}`);
        setPostCount(postsResponse.data.length);
      } catch (err) {
        console.error('❌ Error fetching profile:', err);
      }
    };

    fetchProfile();
  }, [username]);

  const handleUpdateProfile = async () => {
    if (!username) {
      alert('User not logged in!');
      return;
    }

    const formData = new FormData();
    formData.append('username', username);
    formData.append('bio', bio);
    formData.append('location', location);
    formData.append('email', email);
    formData.append('title', title);
    if (image) formData.append('profileImg', image);

    try {
      const res = await axios.put('http://localhost:5000/api/users/update-profile', formData);
      setProfile(res.data.user);
      alert('✅ Profile updated successfully!');
      setShowEdit(false);
    } catch (err) {
      console.error('❌ Error updating profile:', err);
      alert('Update failed. Please try again.');
    }
  };

  return (
    <div className="profile-wrapper">
      <h1 className="profile-title">👤 Profile on Chitchatz</h1>

      <div className="profile-header">
        <img
          className="profile-img"
          src={
            profile.profileImg
              ? `http://localhost:5000/uploads/${profile.profileImg}`
              : '/post5.jpg'
          }
          alt="Profile"
        />

        <div className="profile-info">
          <h2>{profile.username} 🦋</h2>
          <p><strong>{postCount}</strong> posts</p>
          <p className="bio-text">🌻 {bio || 'No bio yet.'}</p>
          <p><strong>📍 Location:</strong> {location || 'Not added'}</p>
          <p><strong>✉️ Email:</strong> {email || 'Not added'}</p>
          <p><strong>💼 Title:</strong> {title || 'Not added'}</p>
          <p className="handle">@_{profile.username}</p>

          <button className="edit-btn" onClick={() => setShowEdit(!showEdit)}>
            {showEdit ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>
      </div>

      {showEdit && (
        <div className="edit-card">
          <h3>📝 Update Your Profile</h3>

          <input
            type="text"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Enter your bio"
          />

          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Enter your location"
          />

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
          />

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter your title"
          />

          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
          />

          <button onClick={handleUpdateProfile}>Save Changes</button>
        </div>
      )}
    </div>
  );
};

export default Profile;
