const express = require('express');
const crypto  = require('crypto');
const Trip    = require('../models/Trip');
const User    = require('../models/User');

const router = express.Router();
const wrap   = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ---------- Auth middleware ----------
const SECRET = process.env.TOKEN_SECRET || 'wanderly_secret_change_me';

function verifyToken(token) {
  try {
    const [payload, sig] = token.split('.');
    const expected = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
    if (sig !== expected) return null;
    return JSON.parse(Buffer.from(payload, 'base64url').toString());
  } catch { return null; }
}

const requireAuth = wrap(async (req, res, next) => {
  const auth  = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Authentication required' });

  const payload = verifyToken(token);
  if (!payload) return res.status(401).json({ error: 'Invalid or expired token' });

  const user = await User.findById(payload.id).select('-passwordHash -salt');
  if (!user) return res.status(401).json({ error: 'User not found' });

  req.user = user;
  next();
});

// All trip routes require a valid session
router.use(requireAuth);

// ---------- Trips ----------
router.get('/', wrap(async (req, res) => {
  const trips = await Trip.find({ userId: req.user._id }).sort({ createdAt: -1 });
  res.json(trips);
}));

router.get('/:id', wrap(async (req, res) => {
  const trip = await Trip.findOne({ _id: req.params.id, userId: req.user._id });
  if (!trip) return res.status(404).json({ error: 'Trip not found' });
  res.json(trip);
}));

router.post('/', wrap(async (req, res) => {
  const trip = await Trip.create({ ...req.body, userId: req.user._id });
  res.status(201).json(trip);
}));

router.put('/:id', wrap(async (req, res) => {
  const trip = await Trip.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    req.body,
    { new: true }
  );
  if (!trip) return res.status(404).json({ error: 'Trip not found' });
  res.json(trip);
}));

router.delete('/:id', wrap(async (req, res) => {
  const trip = await Trip.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!trip) return res.status(404).json({ error: 'Trip not found' });
  res.json({ ok: true });
}));

// ---------- Destinations ----------
router.post('/:id/destinations', wrap(async (req, res) => {
  const trip = await Trip.findOne({ _id: req.params.id, userId: req.user._id });
  if (!trip) return res.status(404).json({ error: 'Trip not found' });
  trip.destinations.push(req.body);
  await trip.save();
  res.status(201).json(trip);
}));

router.delete('/:id/destinations/:destId', wrap(async (req, res) => {
  const trip = await Trip.findOne({ _id: req.params.id, userId: req.user._id });
  if (!trip) return res.status(404).json({ error: 'Trip not found' });
  trip.destinations.id(req.params.destId)?.deleteOne();
  await trip.save();
  res.json(trip);
}));

// ---------- Accommodations ----------
router.post('/:id/destinations/:destId/accommodations', wrap(async (req, res) => {
  const trip = await Trip.findOne({ _id: req.params.id, userId: req.user._id });
  if (!trip) return res.status(404).json({ error: 'Trip not found' });
  const dest = trip.destinations.id(req.params.destId);
  if (!dest) return res.status(404).json({ error: 'Destination not found' });
  dest.accommodations.push(req.body);
  await trip.save();
  res.status(201).json(trip);
}));

router.delete('/:id/destinations/:destId/accommodations/:accId', wrap(async (req, res) => {
  const trip = await Trip.findOne({ _id: req.params.id, userId: req.user._id });
  if (!trip) return res.status(404).json({ error: 'Trip not found' });
  const dest = trip.destinations.id(req.params.destId);
  if (!dest) return res.status(404).json({ error: 'Destination not found' });
  dest.accommodations.id(req.params.accId)?.deleteOne();
  await trip.save();
  res.json(trip);
}));

// ---------- Activities ----------
router.post('/:id/destinations/:destId/activities', wrap(async (req, res) => {
  const trip = await Trip.findOne({ _id: req.params.id, userId: req.user._id });
  if (!trip) return res.status(404).json({ error: 'Trip not found' });
  const dest = trip.destinations.id(req.params.destId);
  if (!dest) return res.status(404).json({ error: 'Destination not found' });
  dest.activities.push(req.body);
  await trip.save();
  res.status(201).json(trip);
}));

router.delete('/:id/destinations/:destId/activities/:actId', wrap(async (req, res) => {
  const trip = await Trip.findOne({ _id: req.params.id, userId: req.user._id });
  if (!trip) return res.status(404).json({ error: 'Trip not found' });
  const dest = trip.destinations.id(req.params.destId);
  if (!dest) return res.status(404).json({ error: 'Destination not found' });
  dest.activities.id(req.params.actId)?.deleteOne();
  await trip.save();
  res.json(trip);
}));

module.exports = router;
