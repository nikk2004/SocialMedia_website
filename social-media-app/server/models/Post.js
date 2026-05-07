const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema({
  username: String,
  content: String,
  image: String,
  likes: { type: Number, default: 0 },
  comments: [
    {
      username: String,
      text: String,
      createdAt: Date
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('Post', PostSchema);
