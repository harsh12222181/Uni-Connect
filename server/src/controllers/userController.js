const { supabase } = require('../lib/supabase');
const { processCV, extractSkillsFromText } = require('../utils/nlpProcessor');
const { findTopMatches } = require('../utils/matcher');
const { generateAura } = require('../utils/geminiProcessor');
const { getGuestUser, getAllGuestUsers, updateGuestUser } = require('../utils/guestManager');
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

const invalidateMatchCache = (userId) => {
  if (userId) matchCache.delete(userId);
  else matchCache.clear();
};

// GET /api/users/me
const getMyProfile = async (req, res) => {
  res.json(req.user);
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
      updates.isProfileComplete = true;
    }

    // Generate Aura dynamically if role, bio, or branch changes
    if (updates.role || updates.bio || updates.branch || updates.skills) {
      const newAura = await generateAura(merged);
      if (newAura) {
        updates.aura = newAura;
      }
    }

    matchCache.delete(req.user.id);

    if (req.user.isGuest) {
      const updatedGuest = updateGuestUser(req.user.id, updates);
      return res.json({ message: 'Profile updated', user: updatedGuest });
    }

    const { data: user, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    res.json({ message: 'Profile updated', user });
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

    if (req.user.isGuest) {
      const updatedGuest = updateGuestUser(req.user.id, {
        cv_path: req.file.path,
        cv_raw_text: rawText,
        skills: updatedSkills,
        is_profile_complete: true,
        isProfileComplete: true,
      });
      matchCache.delete(req.user.id);
      return res.json({ message: 'CV uploaded and processed', skills: updatedSkills, user: updatedGuest });
    }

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

    res.json({ message: 'CV uploaded and processed', skills: updatedSkills, user });
  } catch (err) {
    res.status(500).json({ message: 'CV processing failed' });
  }
};

// POST /api/users/process-cv-text
const processCVText = async (req, res) => {
  try {
    const { rawText } = req.body;
    if (!rawText || typeof rawText !== 'string') {
      return res.status(400).json({ message: 'Invalid or missing rawText' });
    }

    const skills = extractSkillsFromText(rawText);

    const currentSkills = req.user.skills || [];
    const updatedSkills = [...new Set([...currentSkills, ...skills])];

    if (req.user.isGuest) {
      const updatedGuest = updateGuestUser(req.user.id, {
        cv_raw_text: rawText,
        skills: updatedSkills,
        is_profile_complete: true,
        isProfileComplete: true,
      });
      matchCache.delete(req.user.id);
      return res.json({ message: 'CV text processed', skills: updatedSkills, user: updatedGuest });
    }

    const { data: user, error } = await supabase
      .from('users')
      .update({
        cv_raw_text: rawText,
        skills: updatedSkills,
        is_profile_complete: true,
      })
      .eq('id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    matchCache.delete(req.user.id);

    res.json({ message: 'CV text processed', skills: updatedSkills, user });
  } catch (err) {
    res.status(500).json({ message: 'CV text processing failed' });
  }
};

// POST /api/users/upload-avatar
const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No image uploaded' });
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    
    if (req.user.isGuest) {
      const updatedGuest = updateGuestUser(req.user.id, { avatar: avatarUrl });
      return res.json({ message: 'Avatar updated', avatar: avatarUrl, user: updatedGuest });
    }

    const { data: user, error } = await supabase
      .from('users')
      .update({ avatar: avatarUrl })
      .eq('id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    res.json({ message: 'Avatar updated', avatar: avatarUrl, user });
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
    
    let query = supabase.from('users').select('*');
    if (req.user.id) {
      query = query.neq('id', req.user.id);
    }
    if (role && ['student', 'alumni', 'mentor'].includes(role)) {
      query = query.eq('role', role);
    }

    const { data: dbCandidates, error } = await query;
    if (error) throw error;

    // Combine Supabase users and other active guest users
    let otherGuests = getAllGuestUsers(req.user.id);
    if (role && ['student', 'alumni', 'mentor'].includes(role)) {
      otherGuests = otherGuests.filter(g => g.role === role);
    }

    const allCandidates = [...otherGuests, ...(dbCandidates || [])];

    let matches;
    if (!req.user.skills || req.user.skills.length === 0) {
      matches = allCandidates
        .filter((c) => c.is_profile_complete || c.isProfileComplete)
        .slice(0, topN)
        .map((c) => ({
          user: { ...c, _id: c.id },
          score: 0,
          matchPercent: 0,
          commonSkills: [],
        }));
    } else {
      matches = findTopMatches(req.user, allCandidates, topN).map(m => ({
        ...m,
        user: { ...m.user, _id: m.user.id },
      }));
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

    // Also include guest users if searching or on first page
    let allGuests = getAllGuestUsers(req.user.id);
    if (role && ['student', 'alumni', 'mentor'].includes(role)) {
      allGuests = allGuests.filter(g => g.role === role);
    }

    const mergedUsers = [...allGuests, ...(users || [])].map(u => ({ ...u, _id: u.id }));
    const total = (count || 0) + allGuests.length;

    res.json({ users: mergedUsers, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users' });
  }
};

// GET /api/users/online
const getOnlineUsers = async (req, res) => {
  try {
    const { getOnlineUserProfiles, getOnlineUserIds } = require('../sockets/callSocket');
    const onlineIds = (getOnlineUserIds ? getOnlineUserIds() : []).filter(id => id && id !== req.user.id);
    const onlineProfilesMap = new Map();

    if (getOnlineUserProfiles) {
      getOnlineUserProfiles().forEach((p) => {
        const pId = p.id || p._id;
        if (pId && pId !== req.user.id) {
          onlineProfilesMap.set(pId, p);
        }
      });
    }

    const onlineList = [];
    for (const id of onlineIds) {
      if (onlineProfilesMap.has(id)) {
        onlineList.push(onlineProfilesMap.get(id));
        continue;
      }
      const guest = getGuestUser(id);
      if (guest) {
        onlineList.push({ ...guest, _id: guest.id, isOnline: true });
        continue;
      }
      const { data: user } = await supabase.from('users').select('*').eq('id', id).single();
      if (user) {
        onlineList.push({ ...user, _id: user.id, isOnline: true });
      }
    }

    res.json({ users: onlineList, count: onlineList.length });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch online users' });
  }
};

// GET /api/users/:id
const getUserById = async (req, res) => {
  try {
    const guest = getGuestUser(req.params.id);
    if (guest) {
      return res.json({ ...guest, _id: guest.id });
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.params.id)
      .single();
    if (error || !user) return res.status(404).json({ message: 'User not found' });
    res.json({ ...user, _id: user.id });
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
  getOnlineUsers,
  processCVText,
  invalidateMatchCache,
};
