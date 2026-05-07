const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const verifyToken = require('../middleware/authMiddleware'); // ✅ Add this line

// 🔐 Secret key for JWT
const JWT_SECRET = 'your_jwt_secret_key'; // Change this later for security

// ✅ Register Route
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      bio: '' // ✅ set default bio explicitly or omit this line
    });

    await newUser.save();
    res.status(201).json({ message: 'User registered successfully' });

  } catch (err) {
    console.error('❌ Registration error:', err.message); // Add this to see the issue in terminal
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// ✅ Login Route
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid password' });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

   res.json({
  token,
  username: user.username, // ✅ This is what gets stored in localStorage
  message: "Login successful"
});



  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Protected Route (Profile)
router.get('/profile', verifyToken, async (req, res) => {
  res.status(200).json({
    message: 'This is protected profile data',
    user: req.user
  });
});
router.get('/:username', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user); // ✅ includes bio, username, email
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
