const mongoose = require('mongoose');

const referralSchema = new mongoose.Schema(
  {
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    applyLink: { type: String, default: '' },
    deadline: { type: Date, default: null },
    skills: [{ type: String }],
    location: { type: String, default: 'Remote' },
    type: { type: String, enum: ['internship', 'full-time', 'part-time', 'contract'], default: 'full-time' },
    isActive: { type: Boolean, default: true },
    applicants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Referral', referralSchema);
