require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { connectDB } = require('./config/db');

// Connect to Database
connectDB();

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Socket.io Setup for Real-time events
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  console.log(`New client connected: ${socket.id}`);

  // Customer joins their private room so the server can emit targeted notifications
  socket.on('joinCustomerRoom', (customerId) => {
    if (customerId) {
      socket.join(`customer:${customerId}`);
      console.log(`Socket ${socket.id} joined room customer:${customerId}`);
    }
  });

  socket.on('leaveCustomerRoom', (customerId) => {
    if (customerId) {
      socket.leave(`customer:${customerId}`);
    }
  });

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

// Attach io to the request object so controllers can emit events
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Define Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/claims', require('./routes/claimRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));
app.use('/api/inquiries', require('./routes/inquiryRoutes'));
app.use('/api/insurances', require('./routes/insuranceRoutes'));

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
