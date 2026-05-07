/**
 * userFormatter.js
 * Utility to map Supabase database columns (snake_case) to frontend expected format (camelCase).
 */

const formatUserForFrontend = (user) => {
  if (!user) return null;
  return {
    ...user,
    _id: user.id, // Support legacy Mongoose `_id` field
    isProfileComplete: user.is_profile_complete,
    cvPath: user.cv_path,
    socialLinks: user.social_links || { linkedin: '', github: '', instagram: '', twitter: '' },
    createdAt: user.created_at,
    updatedAt: user.updated_at,
  };
};

module.exports = { formatUserForFrontend };
