const { supabase } = require('../lib/supabase');
const { processCV } = require('../utils/nlpProcessor');
const { findTopMatches } = require('../utils/matcher');
const { generateAura } = require('../utils/geminiProcessor');
const { formatUserForFrontend } = require('../utils/userFormatter');
const path = require('path');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const matchCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

const getCachedMatches = (userId) => {
  const entry = matchCache.get(userId);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    matchCache.delete(userId);
    return null;
  }
  return entry.data;
};

const setCachedMatches = (userId, data) => {
  matchCache.set(userId, { data, expiresAt: Date.now() + CACHE_TTL_MS });
};

// GET /api/users/me
const getMyProfile = async (req, res) => {
  res.json(formatUserForFrontend(req.user));
};

// PUT /api/users/me
const updateProfile = async (req, res) => {
  try {
    const allowed = ['name', 'bio', 'year', 'branch', 'role', 'social_links', 'skills'];
    const updates = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    if (req.body.socialLinks) {
      updates.social_links = req.body.socialLinks;
    }

    if (updates.role && !['student', 'alumni', 'mentor'].includes(updates.role)) {
      return res.status(400).json({ message: 'Invalid role value' });
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No valid fields to update' });
    }

    const merged = { ...req.user, ...updates };
    if (merged.bio && merged.branch && merged.skills?.length > 0) {
      updates.is_profile_complete = true;
    }

    // Generate Aura dynamically if role, bio, or branch changes
    if (updates.role || updates.bio || updates.branch || updates.skills) {
      const newAura = await generateAura(merged);
      if (newAura) {
        updates.aura = newAura;
      }
    }

    matchCache.delete(req.user.id);

    const { data: user, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    res.json({ message: 'Profile updated', user: formatUserForFrontend(user) });
  } catch (err) {
    res.status(500).json({ message: 'Update failed' });
  }
};

// POST /api/users/upload-cv
const uploadCV = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No PDF file uploaded' });

    const filePath = path.resolve(req.file.path);
    const { skills, rawText } = await processCV(filePath);

    const currentSkills = req.user.skills || [];
    const updatedSkills = [...new Set([...currentSkills, ...skills])];

    const { data: user, error } = await supabase
      .from('users')
      .update({
        cv_path: req.file.path,
        cv_raw_text: rawText,
        skills: updatedSkills,
        is_profile_complete: true,
      })
      .eq('id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    matchCache.delete(req.user.id);

    res.json({ message: 'CV uploaded and processed', skills: updatedSkills, user: formatUserForFrontend(user) });
  } catch (err) {
    res.status(500).json({ message: 'CV processing failed' });
  }
};

// POST /api/users/upload-avatar
const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No image uploaded' });
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    
    const { data: user, error } = await supabase
      .from('users')
      .update({ avatar: avatarUrl })
      .eq('id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    res.json({ message: 'Avatar updated', avatar: avatarUrl, user: formatUserForFrontend(user) });
  } catch (err) {
    res.status(500).json({ message: 'Avatar upload failed' });
  }
};

// GET /api/users/matches?role=&limit=
const getMatches = async (req, res) => {
  try {
    const cacheKey = `${req.user.id}_${req.query.role || 'all'}_${req.query.limit || 12}`;
    const cached = getCachedMatches(cacheKey);
    if (cached) return res.json(cached);

    const topN = Math.min(parseInt(req.query.limit) || 12, 50);
    const { role } = req.query;
    
    let query = supabase.from('users').select('*').neq('id', req.user.id);
    if (role && ['student', 'alumni', 'mentor'].includes(role)) {
      query = query.eq('role', role);
    }

    const { data: candidates, error } = await query;
    if (error) throw error;

    let matches;
    if (!req.user.skills || req.user.skills.length === 0) {
      matches = candidates
        .filter((c) => c.is_profile_complete)
        .slice(0, topN)
        .map((c) => ({ user: formatUserForFrontend(c), score: 0, matchPercent: 0, commonSkills: [] }));
    } else {
      const topMatches = findTopMatches(req.user, candidates, topN);
      matches = topMatches.map(m => ({ ...m, user: formatUserForFrontend(m.user) }));
    }

    const result = { matches };
    if (!req.user.skills?.length) {
      result.message = 'Upload your CV to get skill-based matches';
    }

    setCachedMatches(cacheKey, result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Matching failed' });
  }
};

// GET /api/users — browse/search users
const getAllUsers = async (req, res) => {
  try {
    const { search, role, branch, year } = req.query;
    let query = supabase.from('users').select('*', { count: 'exact' }).neq('id', req.user.id);

    if (role && ['student', 'alumni', 'mentor'].includes(role)) {
      query = query.eq('role', role);
    }
    if (year) {
      query = query.eq('year', String(year).slice(0, 10));
    }
    if (branch) {
      query = query.ilike('branch', `%${escapeRegex(String(branch).slice(0, 100))}%`);
    }
    if (search) {
      const safe = escapeRegex(String(search).slice(0, 100));
      query = query.or(`name.ilike.%${safe}%,branch.ilike.%${safe}%`);
    }

    const page  = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data: users, count, error } = await query.range(from, to);
    if (error) throw error;

    res.json({ users: users.map(formatUserForFrontend), total: count, page, pages: Math.ceil(count / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users' });
  }
};

// GET /api/users/:id
const getUserById = async (req, res) => {
  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.params.id)
      .single();
    if (error || !user) return res.status(404).json({ message: 'User not found' });
    res.json(formatUserForFrontend(user));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getMyProfile,
  updateProfile,
  uploadCV,
  uploadAvatar,
  getMatches,
  getAllUsers,
  getUserById,
};
