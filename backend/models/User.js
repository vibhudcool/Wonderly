const mongoose = require('mongoose');
const crypto   = require('crypto');

const UserSchema = new mongoose.Schema(
  {
    name:         { type: String, required: true, trim: true },
    email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
salt:         { type: String, required: true },
resetToken:   { type: String },
resetExpires: { type: Number },
  },
  { timestamps: true }
);

// --- helpers (no bcrypt dependency – uses Node built-in crypto) ---
UserSchema.methods.setPassword = function (plain) {
  this.salt         = crypto.randomBytes(16).toString('hex');
  this.passwordHash = crypto
    .pbkdf2Sync(plain, this.salt, 100_000, 64, 'sha512')
    .toString('hex');
};

UserSchema.methods.checkPassword = function (plain) {
  const hash = crypto
    .pbkdf2Sync(plain, this.salt, 100_000, 64, 'sha512')
    .toString('hex');
  return hash === this.passwordHash;
};

module.exports = mongoose.model('User', UserSchema);
