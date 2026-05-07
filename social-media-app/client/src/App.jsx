import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import SignupForm from './Components/SignupForm';
import LoginForm from './Components/LoginForm';
import DashboardLayout from './Components/DashboardLayout';
import Dashboard from './Components/Dashboard';
import Profile from './Components/Profile';
import CreatePost from './Components/CreatePost';
import PostFeed from './Components/PostFeed';
import Chat from './Components/Chat'; // ✅ Make sure this import is correct

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<SignupForm />} />
        <Route path="/login" element={<LoginForm />} />
        <Route path="/dashboard" element={<DashboardLayout />} />
        <Route path="/dashboard/home" element={<Dashboard />} />
        <Route path="/dashboard/profile" element={<Profile />} />
        <Route path="/dashboard/chat" element={<Chat />} /> {/* ✅ Add this */}
        <Route
          path="/dashboard/posts"
          element={
            <>
              <CreatePost />
              <PostFeed />
            </>
          }
        />
      </Routes>

      {/* ✅ Toast container placed globally */}
      <ToastContainer position="top-center" autoClose={3000} />
    </Router>
  );
}

export default App;
