import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './SignupForm.css';

const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password,
      });

      setMessage(data.message);

      // ✅ Store token and username in localStorage
      if (data.token && data.username) {
        localStorage.setItem('token', data.token); // Optional, token per tab
        localStorage.setItem('username', data.username);
        console.log('✅ Username saved in localStorage:', data.username);

        // Redirect to dashboard
        setTimeout(() => navigate('/dashboard'), 1500);
      } else {
        console.warn('⚠️ Login response missing token or username');
      }
    } catch (err) {
      setMessage(err.response?.data?.message || 'Login failed');
      console.error('❌ Login error:', err);
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-card">
        <h2 className="signup-title">Welcome Back</h2>
        <p className="signup-subtitle">Login to ChitChtaz</p>
        <form className="signup-form" onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">Login</button>
          {message && <p>{message}</p>}
          <p className="switch-text">
            Don’t have an account?{' '}
            <span onClick={() => navigate('/')}>Register here</span>
          </p>
        </form>
      </div>
    </div>
  );
};

export default LoginForm;
