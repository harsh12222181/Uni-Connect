const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name:  { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      maxlength: 255,
      validate: {
        validator: (v) => /^[^\s@]+@lpu\.in$/.test(v),
        message:   'Only @lpu.in email addresses are allowed',
      },
    },
    password: { type: String, required: true, minlength: 6, select: false },
    role: {
      type: String,
      enum:    ['student', 'alumni', 'mentor'],
      default: 'student',
    },
    bio:    { type: String, default: '', maxlength: 1000 },
    year:   { type: String, default: '', maxlength: 20 },
    branch: { type: String, default: '', maxlength: 100 },
    skills: [{ type: String, maxlength: 100 }],
    cvPath:    { type: String, default: null },
    cvRawText: { type: String, default: '', select: false }, // never returned in queries by default
    avatar:    { type: String, default: '' },
    socialLinks: {
      linkedin:  { type: String, default: '', maxlength: 300 },
      github:    { type: String, default: '', maxlength: 300 },
      instagram: { type: String, default: '', maxlength: 300 },
      twitter:   { type: String, default: '', maxlength: 300 },
    },
    connections: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isProfileComplete: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
// Text index for efficient full-text search on browse/search endpoint
userSchema.index({ name: 'text', branch: 'text', skills: 'text' });
// Single-field indexes for common filter queries
userSchema.index({ role: 1 });
userSchema.index({ isProfileComplete: 1, createdAt: -1 });

// ─── Hash password before save ────────────────────────────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// ─── Compare password ─────────────────────────────────────────────────────────
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// ─── Remove sensitive fields from JSON output ────────────────────────────────
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.cvRawText;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
