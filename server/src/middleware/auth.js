const { supabase } = require('../lib/supabase');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];

    if (token === 'guest-token-12345') {
      req.user = {
        id: '00000000-0000-0000-0000-000000000000',
        name: 'Guest Explorer',
        email: 'guest@uniconnect.lpu',
        role: 'student',
        isGuest: true
      };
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

