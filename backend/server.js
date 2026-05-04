/**
 * Travel Planner & Itinerary Organizer
 * Express + MongoDB backend
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

const tripsRouter = require('./routes/trips');
const authRouter  = require('./routes/auth');

const app       = express();
const PORT      = process.env.PORT      || 5000;
const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error("❌ MONGO_URI is not set");
  process.exit(1);
}
// ---------- Middleware ----------
app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Serve the frontend so you can open http://localhost:5000 directly
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ---------- API Routes ----------
app.use('/api/auth',  authRouter);
app.use('/api/trips', tripsRouter);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    time: new Date().toISOString(),
  });
});

// ---------- Boot ----------
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected:', MONGO_URI);
    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
      console.log(`🌐 Open the app:    http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    console.error('   Make sure MongoDB is running (mongod) or that MONGO_URI is correct.');
    process.exit(1);
  });
