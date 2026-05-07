const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const http = require('http');
const socketIo = require('socket.io');

const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/post');
const userRoutes = require('./routes/user');

const app = express();
const server = http.createServer(app);

// ✅ CORS Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

app.use(express.json());
app.use('/uploads', express.static('uploads'));

// ✅ Initialize Socket.IO
const io = socketIo(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  },
  transports: ['websocket']
});

const users = {}; // { username: Set of socketIds }

io.on('connection', (socket) => {
  console.log('📡 New connection:', socket.id);

  socket.on('join', (username) => {
    if (!username) return;

    if (!users[username]) {
      users[username] = new Set();
    }
    users[username].add(socket.id);
    console.log(`👤 ${username} connected with socket ID: ${socket.id}`);
  });

  // ✅ Private Messaging
  socket.on('privateMessage', ({ sender, receiver, message }) => {
    const receiverSockets = users[receiver];
    if (receiverSockets) {
      receiverSockets.forEach(socketId => {
        io.to(socketId).emit('receivePrivateMessage', { sender, message });
      });
    }
  });

  // ✅ Real-Time Notifications
  socket.on('sendNotification', ({ sender, receiver, type, content }) => {
    const receiverSockets = users[receiver];
    if (receiverSockets) {
      receiverSockets.forEach(socketId => {
        io.to(socketId).emit('receiveNotification', { sender, type, content });
      });
    }
  });

  // ✅ Video Calling Events
  socket.on('callUser', ({ from, to, signal }) => {
    const receiverSockets = users[to];
    if (receiverSockets) {
      receiverSockets.forEach(socketId => {
        io.to(socketId).emit('receiveCall', { from, signal });
      });
    }
  });

  socket.on('answerCall', ({ to, signal }) => {
    const callerSockets = users[to];
    if (callerSockets) {
      callerSockets.forEach(socketId => {
        io.to(socketId).emit('callAccepted', signal);
      });
    }
  });

  // ✅ Disconnect Handling
  socket.on('disconnect', () => {
    console.log('❌ Socket disconnected:', socket.id);
    for (const username in users) {
      users[username].delete(socket.id);
      if (users[username].size === 0) {
        delete users[username];
        console.log(`🗑️ Removed ${username} from online users`);
      }
    }
  });
});

// ✅ API to Get Online Users
app.get('/api/online-users', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
  res.json(Object.keys(users));
});

// ✅ API Routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/users', userRoutes);

// ✅ Start MongoDB & Server
mongoose.connect('mongodb://127.0.0.1:27017/socialapp', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('✅ Connected to MongoDB');
  server.listen(5000, () => {
    console.log('🚀 Server & Socket.IO running at http://localhost:5000');
  });
})
.catch(err => console.error('❌ MongoDB connection error:', err));
