const Referral = require('../models/Referral');

// ─── Utility: escape regex to prevent ReDoS ───────────────────────────────────
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/referrals
const getReferrals = async (req, res) => {
  try {
    const { search, type, skill } = req.query;
    const page  = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 12, 50);
    const skip  = (page - 1) * limit;

    const VALID_TYPES = ['internship', 'full-time', 'part-time', 'contract'];
    const query = { isActive: true };
    if (type && VALID_TYPES.includes(type)) query.type = type;
    if (skill) query.skills = { $regex: escapeRegex(String(skill).slice(0, 100)), $options: 'i' };
    if (search) {
      const safe = escapeRegex(String(search).slice(0, 100));
      query.$or = [
        { company:     { $regex: safe, $options: 'i' } },
        { role:        { $regex: safe, $options: 'i' } },
        { description: { $regex: safe, $options: 'i' } },
      ];
    }

    const [referrals, total] = await Promise.all([
      Referral.find(query)
        .populate('postedBy', 'name email avatar role branch year')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Referral.countDocuments(query),
    ]);

    res.json({ referrals, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch referrals' });
  }
};

// POST /api/referrals
const createReferral = async (req, res) => {
  try {
    const { company, role, description, applyLink, deadline, skills, location, type } = req.body;

    if (!company || !role || !description) {
      return res.status(400).json({ message: 'Company, role, and description are required' });
    }

    // Validate type
    const VALID_TYPES = ['internship', 'full-time', 'part-time', 'contract'];
    const safeType = VALID_TYPES.includes(type) ? type : 'full-time';

    // Validate applyLink (must be a URL or empty)
    let safeLink = '';
    if (applyLink) {
      try {
        const parsed = new URL(applyLink);
        if (['http:', 'https:'].includes(parsed.protocol)) safeLink = applyLink;
      } catch {
        return res.status(400).json({ message: 'applyLink must be a valid URL' });
      }
    }

    const referral = await Referral.create({
      postedBy:    req.user._id,
      company:     String(company).slice(0, 200),
      role:        String(role).slice(0, 200),
      description: String(description).slice(0, 3000),
      applyLink:   safeLink,
      deadline:    deadline ? new Date(deadline) : null,
      skills:      Array.isArray(skills) ? skills.slice(0, 20) : [],
      location:    String(location || 'Remote').slice(0, 100),
      type:        safeType,
    });

    await referral.populate('postedBy', 'name email avatar role');
    res.status(201).json({ message: 'Referral created', referral });
  } catch (err) {
    res.status(500).json({ message: 'Create failed' });
  }
};

// GET /api/referrals/:id
const getReferralById = async (req, res) => {
  try {
    const referral = await Referral.findById(req.params.id).populate(
      'postedBy',
      'name email avatar role branch'
    );
    if (!referral) return res.status(404).json({ message: 'Referral not found' });
    res.json(referral);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// DELETE /api/referrals/:id
const deleteReferral = async (req, res) => {
  try {
    const referral = await Referral.findById(req.params.id);
    if (!referral) return res.status(404).json({ message: 'Not found' });
    if (referral.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await referral.deleteOne();
    res.json({ message: 'Referral deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Delete failed' });
  }
};

// POST /api/referrals/:id/apply
const applyToReferral = async (req, res) => {
  try {
    const referral = await Referral.findById(req.params.id);
    if (!referral) return res.status(404).json({ message: 'Referral not found' });

    // Guard: can't apply to inactive/expired referrals
    if (!referral.isActive) {
      return res.status(400).json({ message: 'This referral is no longer active' });
    }
    if (referral.deadline && new Date() > referral.deadline) {
      return res.status(400).json({ message: 'The deadline for this referral has passed' });
    }

    // Guard: poster cannot apply to their own referral
    if (referral.postedBy.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot apply to your own referral' });
    }

    if (referral.applicants.includes(req.user._id)) {
      return res.status(409).json({ message: 'Already applied' });
    }

    referral.applicants.push(req.user._id);
    await referral.save();
    res.json({ message: 'Applied successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Apply failed' });
  }
};

module.exports = { getReferrals, createReferral, getReferralById, deleteReferral, applyToReferral };
