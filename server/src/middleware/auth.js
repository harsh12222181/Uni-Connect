const { supabase } = require('../lib/supabase');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];

    if (token.startsWith('guest-token')) {
      const { getGuestUser, createGuestUser } = require('../utils/guestManager');
      const parts = token.split(':');
      const guestId = parts.length > 1 ? parts[1] : null;
      let guest = guestId ? getGuestUser(guestId) : null;
      if (!guest) {
        guest = createGuestUser(guestId ? { id: guestId } : {});
      }
      req.user = guest;
      return next();
    }

    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    // Fetch extended user profile from public.users table
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      // If profile is not found yet, we can attach the basic auth user
      req.user = user;
    } else {
      // Merge auth user with public profile
      req.user = { ...user, ...profile };
    }

    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

module.exports = { authMiddleware };

