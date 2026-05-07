import React from 'react';
import { useNavigate } from 'react-router-dom';

const LogoutButton = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/login'); // Redirect to login
  };

  return (
    <button onClick={handleLogout} style={styles}>
      🚪 Logout
    </button>
  );
};

const styles = {
  backgroundColor: '#ff4d6d',
  color: '#fff',
  padding: '8px 16px',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  margin: '10px',
};

export default LogoutButton;
