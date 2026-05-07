const express = require('express');
const router = express.Router();
const multer = require('multer');
const Post = require('../models/Post');
const fs = require('fs');

// 🔧 Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});
const upload = multer({ storage });

// ✅ Default route - this fixes your 404
router.get('/', async (req, res) => {
  res.status(200).json({ message: 'Posts API root working!' });
});

// ✅ Create a new post
router.post('/create', upload.single('image'), async (req, res) => {
  try {
    const { username, content } = req.body;
    const image = req.file ? req.file.filename : null;

    const newPost = new Post({ username, content, image });
    await newPost.save();
    res.status(201).json({ message: 'Post created successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while creating post' });
  }
});

// ✅ Get all posts
router.get('/all', async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error while fetching posts' });
  }
});

// ✅ Delete a post
router.delete('/delete/:id', async (req, res) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    if (post.image) {
      fs.unlink(`uploads/${post.image}`, (err) => {
        if (err) console.log('Failed to delete image:', err);
      });
    }

    res.status(200).json({ message: 'Post deleted successfully' });
  } catch (err) {
    console.error('❌ Delete error:', err);
    res.status(500).json({ message: 'Server error while deleting post' });
  }
});

// ✅ Like a post
router.put('/like/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    post.likes = (post.likes || 0) + 1;
    await post.save();

    res.status(200).json({ message: 'Post liked' });
  } catch (err) {
    console.error('Like error:', err);
    res.status(500).json({ message: 'Server error while liking post' });
  }
});

// ✅ Add a comment
router.post('/comment/:id', async (req, res) => {
  try {
    const { username, text } = req.body;
    if (!username || !text) {
      return res.status(400).json({ message: 'Username and comment required' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    post.comments.push({ username, text, createdAt: new Date() });
    await post.save();

    res.status(200).json({ message: 'Comment added successfully' });
  } catch (err) {
    console.error('❌ Error in comment route:', err);
    res.status(500).json({ message: 'Error adding comment' });
  }
});
// Get posts by username
router.get('/user/:username', async (req, res) => {
  const { username } = req.params;

  try {
    const posts = await Post.find({ username }); // or use 'author' if your model uses that field
    res.json(posts);
  } catch (err) {
    console.error('❌ Error fetching user posts:', err);
    res.status(500).json({ message: 'Server Error', error: err.message });
  }
});


module.exports = router;
