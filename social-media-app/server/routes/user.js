const express = require('express');
const router = express.Router();
const User = require('../models/User');
const multer = require('multer');

// ✅ Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});
const upload = multer({ storage });

// ✅ PUT: Update bio and profile image
router.put('/update-profile', upload.single('profileImg'), async (req, res) => {
  const { username, bio } = req.body;
  const profileImg = req.file ? req.file.filename : undefined;

  try {
    const updateData = { bio };
    if (profileImg) updateData.profileImg = profileImg;

    const updatedUser = await User.findOneAndUpdate(
      { username },
      updateData,
      { new: true }
    );

    if (!updatedUser) return res.status(404).json({ message: 'User not found' });

    res.status(200).json({ message: 'Profile updated', user: updatedUser });
  } catch (err) {
    console.error('❌ Error updating profile:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ✅ PUT: Update only bio
router.put('/update-bio', async (req, res) => {
  const { username, bio } = req.body;

  try {
    const updatedUser = await User.findOneAndUpdate(
      { username },
      { bio },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ message: 'Bio updated successfully', user: updatedUser });
  } catch (error) {
    console.error('❌ Error updating bio:', error);
    res.status(500).json({ message: 'Server error while updating bio' });
  }
});

// ✅ GET: All users (for Chat dropdown)
router.get('/', async (req, res) => {
  try {
    const users = await User.find().select('username bio profileImg');
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching users' });
  }
});

// ✅ GET user by username
router.get('/:username', async (req, res) => {
  const { username } = req.params;
  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('❌ Error fetching user:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
