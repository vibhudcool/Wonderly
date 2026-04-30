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
// ---------- Forgot Password ----------
router.post('/forgot-password', wrap(async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'email is required' });

  const user = await User.findOne({ email });
  if (!user) return res.json({ message: 'If that email exists, a reset link has been sent.' });

  const resetToken   = crypto.randomBytes(32).toString('hex');
  const resetExpires = Date.now() + 60 * 60 * 1000;

  user.resetToken   = resetToken;
  user.resetExpires = resetExpires;
  await user.save();

  // TODO: send email via nodemailer — for dev, token is logged to console
  console.log(`[DEV] Password reset token for ${email}: ${resetToken}`);

  res.json({ message: 'If that email exists, a reset link has been sent.' });
}));

// ---------- Reset Password ----------
router.post('/reset-password', wrap(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password)
    return res.status(400).json({ error: 'token and password are required' });
  if (password.length < 6)
    return res.status(400).json({ error: 'Password must be at least 6 characters' });

  const user = await User.findOne({
    resetToken:   token,
    resetExpires: { $gt: Date.now() },
  });
  if (!user) return res.status(400).json({ error: 'Reset token is invalid or has expired.' });

  user.setPassword(password);
  user.resetToken   = undefined;
  user.resetExpires = undefined;
  await user.save();

  res.json({ message: 'Password has been reset. You can now sign in.' });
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
