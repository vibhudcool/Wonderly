const express = require('express');
const crypto  = require('crypto');
const User    = require('../models/User');

const router = express.Router();
const wrap   = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Simple signed-token helper (no jwt dependency)
const SECRET = process.env.TOKEN_SECRET || 'wanderly_secret_change_me';

function signToken(userId) {
  const payload = Buffer.from(JSON.stringify({ id: userId, ts: Date.now() })).toString('base64url');
  const sig     = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  try {
    const [payload, sig] = token.split('.');
    const expected = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
    if (sig !== expected) return null;
    return JSON.parse(Buffer.from(payload, 'base64url').toString());
  } catch { return null; }
}

// ---------- Signup ----------
router.post('/signup', wrap(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: 'name, email and password are required' });
  if (password.length < 6)
    return res.status(400).json({ error: 'Password must be at least 6 characters' });

  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ error: 'Email already registered' });

  const user = new User({ name, email });
  user.setPassword(password);
  await user.save();

  const token = signToken(user._id.toString());
  res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
}));

// ---------- Login ----------
router.post('/login', wrap(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'email and password are required' });

  const user = await User.findOne({ email });
  if (!user || !user.checkPassword(password))
    return res.status(401).json({ error: 'Invalid email or password' });

  const token = signToken(user._id.toString());
  res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
}));

// ---------- Me (verify token) ----------
router.get('/me', wrap(async (req, res) => {
  const auth  = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'No token' });

  const payload = verifyToken(token);
  if (!payload) return res.status(401).json({ error: 'Invalid token' });

  const user = await User.findById(payload.id).select('-passwordHash -salt');
  if (!user) return res.status(404).json({ error: 'User not found' });

  res.json({ user: { id: user._id, name: user.name, email: user.email } });
}));

module.exports = router;
