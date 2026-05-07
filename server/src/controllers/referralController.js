const { supabase } = require('../lib/supabase');
const { formatUserForFrontend } = require('../utils/userFormatter');

// ─── Utility: escape regex ───────────────────────────────────────────────────
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/referrals
const getReferrals = async (req, res) => {
  try {
    const { search, type, skill } = req.query;
    const page  = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 12, 50);
    const from  = (page - 1) * limit;
    const to    = from + limit - 1;

    // 1. Get current user's connections to determine visibility
    const { data: myConnections } = await supabase
      .from('connections')
      .select('user_id, connected_user_id, circle_type')
      .eq('status', 'accepted')
      .or(`user_id.eq.${req.user.id},connected_user_id.eq.${req.user.id}`);

    const circleIds = [];
    const closeCircleIds = [];

    if (myConnections) {
      myConnections.forEach(c => {
        const otherId = c.user_id === req.user.id ? c.connected_user_id : c.user_id;
        circleIds.push(otherId);
        if (c.circle_type === 'close_circle') {
          closeCircleIds.push(otherId);
        }
      });
    }

    // 2. Build the visibility OR clause
    // A referral is visible if:
    // - I posted it
    // - OR it's public
    // - OR (it's 'circle' AND posted_by is in my circleIds)
    // - OR (it's 'close_circle' AND posted_by is in my closeCircleIds)
    
    let visibilityOr = `posted_by.eq.${req.user.id},visibility_tier.eq.public`;
    
    if (circleIds.length > 0) {
      visibilityOr += `,and(visibility_tier.eq.circle,posted_by.in.(${circleIds.join(',')}))`;
    }
    if (closeCircleIds.length > 0) {
      visibilityOr += `,and(visibility_tier.eq.close_circle,posted_by.in.(${closeCircleIds.join(',')}))`;
    }

    // 3. Start query
    let query = supabase
      .from('referrals')
      .select('*, postedBy:posted_by(id, name, email, avatar, role, branch, year)', { count: 'exact' })
      .eq('is_active', true)
      .or(`expiry_date.is.null,expiry_date.gt.${new Date().toISOString()}`)
      .or(visibilityOr);

    // Apply filters
    const VALID_TYPES = ['internship', 'full-time', 'part-time', 'contract'];
    if (type && VALID_TYPES.includes(type)) {
      query = query.eq('type', type);
    }

    if (skill) {
      // Supabase array contains
      const safeSkill = escapeRegex(String(skill).slice(0, 100));
      query = query.contains('skills', [safeSkill]);
    }

    if (search) {
      const safeSearch = escapeRegex(String(search).slice(0, 100));
      query = query.or(`company.ilike.%${safeSearch}%,role.ilike.%${safeSearch}%,description.ilike.%${safeSearch}%`);
    }

    const { data: referrals, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw error;

    // Map `id` to `_id` for frontend compatibility
    const formatted = referrals.map(r => ({
      ...r,
      _id: r.id,
      postedBy: r.postedBy ? formatUserForFrontend(r.postedBy) : null
    }));

    res.json({ referrals: formatted, total: count, page, pages: Math.ceil(count / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch referrals' });
  }
};

// POST /api/referrals
const createReferral = async (req, res) => {
  try {
    const { company, role, description, applyLink, deadline, skills, location, type, visibility_tier, expiry_date } = req.body;

    if (!company || !role || !description) {
      return res.status(400).json({ message: 'Company, role, and description are required' });
    }

    const VALID_TYPES = ['internship', 'full-time', 'part-time', 'contract'];
    const safeType = VALID_TYPES.includes(type) ? type : 'full-time';

    const VALID_TIERS = ['close_circle', 'circle', 'public'];
    const safeTier = VALID_TIERS.includes(visibility_tier) ? visibility_tier : 'public';

    let safeLink = '';
    if (applyLink) {
      try {
        const parsed = new URL(applyLink);
        if (['http:', 'https:'].includes(parsed.protocol)) safeLink = applyLink;
      } catch {
        return res.status(400).json({ message: 'applyLink must be a valid URL' });
      }
    }

    const referralData = {
      posted_by:   req.user.id,
      company:     String(company).slice(0, 200),
      role:        String(role).slice(0, 200),
      description: String(description).slice(0, 3000),
      apply_link:  safeLink,
      deadline:    deadline ? new Date(deadline).toISOString() : null,
      skills:      Array.isArray(skills) ? skills.slice(0, 20) : [],
      location:    String(location || 'Remote').slice(0, 100),
      type:        safeType,
      visibility_tier: safeTier,
      expiry_date: expiry_date ? new Date(expiry_date).toISOString() : null,
    };

    const { data: referral, error } = await supabase
      .from('referrals')
      .insert(referralData)
      .select('*, postedBy:posted_by(id, name, email, avatar, role)')
      .single();

    if (error) throw error;

    const formatted = { ...referral, _id: referral.id, postedBy: referral.postedBy ? formatUserForFrontend(referral.postedBy) : null };

    res.status(201).json({ message: 'Referral created', referral: formatted });
  } catch (err) {
    res.status(500).json({ message: 'Create failed' });
  }
};

// GET /api/referrals/:id
const getReferralById = async (req, res) => {
  try {
    const { data: referral, error } = await supabase
      .from('referrals')
      .select('*, postedBy:posted_by(id, name, email, avatar, role, branch)')
      .eq('id', req.params.id)
      .single();

    if (error || !referral) return res.status(404).json({ message: 'Referral not found' });

    const formatted = { ...referral, _id: referral.id, postedBy: referral.postedBy ? formatUserForFrontend(referral.postedBy) : null };
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// DELETE /api/referrals/:id
const deleteReferral = async (req, res) => {
  try {
    const { data: referral, error: getErr } = await supabase
      .from('referrals')
      .select('posted_by')
      .eq('id', req.params.id)
      .single();

    if (getErr || !referral) return res.status(404).json({ message: 'Not found' });
    if (referral.posted_by !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { error: delErr } = await supabase
      .from('referrals')
      .delete()
      .eq('id', req.params.id);

    if (delErr) throw delErr;
    res.json({ message: 'Referral deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Delete failed' });
  }
};

// POST /api/referrals/:id/apply
const applyToReferral = async (req, res) => {
  try {
    const { data: referral, error: getErr } = await supabase
      .from('referrals')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (getErr || !referral) return res.status(404).json({ message: 'Referral not found' });

    if (!referral.is_active) {
      return res.status(400).json({ message: 'This referral is no longer active' });
    }
    if (referral.deadline && new Date() > new Date(referral.deadline)) {
      return res.status(400).json({ message: 'The deadline for this referral has passed' });
    }
    if (referral.expiry_date && new Date() > new Date(referral.expiry_date)) {
      return res.status(400).json({ message: 'This referral has expired' });
    }

    if (referral.posted_by === req.user.id) {
      return res.status(400).json({ message: 'You cannot apply to your own referral' });
    }

    const applicants = referral.applicants || [];
    if (applicants.includes(req.user.id)) {
      return res.status(409).json({ message: 'Already applied' });
    }

    const { error: updateErr } = await supabase
      .from('referrals')
      .update({ applicants: [...applicants, req.user.id] })
      .eq('id', req.params.id);

    if (updateErr) throw updateErr;

    res.json({ message: 'Applied successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Apply failed' });
  }
};

module.exports = { getReferrals, createReferral, getReferralById, deleteReferral, applyToReferral };
