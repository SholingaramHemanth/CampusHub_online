require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const attendanceRoutes = require('./routes/attendance');
const certificateRoutes = require('./routes/certificates');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve static files from the React app
app.use(express.static(path.join(__dirname, '../client/build')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/certificates', certificateRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', timestamp: new Date() }));

// The "catchall" handler: for any request that doesn't
// match an API route above, send back React's index.html file.
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/build/index.html'));
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
});

const { MongoMemoryServer } = require('mongodb-memory-server');

const startServer = async () => {
  let dbUri = process.env.MONGO_URI;

  try {
    // Try to connect to existing DB first
    console.log('🔄 Attempting to connect to MongoDB...');
    await mongoose.connect(dbUri);
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.warn('⚠️ Could not connect to your local MongoDB. Starting an In-Memory Database instead...');
    
    // Start In-Memory MongoDB
    const mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);
    console.log('✨ In-Memory Database started automatically! (No installation needed)');
  }

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`🚀 Single Server running on port ${PORT}\n👉 Open: http://localhost:${PORT}`));
};

startServer().catch(err => {
  console.error('❌ Critical Server Error:', err);
  process.exit(1);
});
