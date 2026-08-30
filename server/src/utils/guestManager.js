const { v4: uuidv4 } = require('uuid');

/**
 * In-memory store for guest users, guest connections, and guest referrals.
 * Enables multiple concurrent guest browser sessions to interact seamlessly:
 * - Each guest gets a unique ID, avatar, preset skills & profile.
 * - Guests can find and match each other using the AI matcher.
 * - Guests can send/accept connection requests with each other and existing users.
 * - Guests can place WebRTC voice/video calls to each other.
 */

const guestUsers = new Map();
const guestConnections = new Map();
const guestReferrals = new Map();

const PRESET_GUESTS = [
  {
    id: 'guest-persona-alex-001',
    name: 'Guest Alex (AI/ML)',
    branch: 'CSE-AI',
    role: 'student',
    year: '3rd Year',
    skills: ['Python', 'Machine Learning', 'TensorFlow', 'PyTorch', 'React', 'Docker'],
    bio: 'Exploring UniConnect as a Guest interested in AI/ML research and model deployment.',
  },
  {
    id: 'guest-persona-sam-002',
    name: 'Guest Sam (Full Stack)',
    branch: 'CSE',
    role: 'student',
    year: '4th Year',
    skills: ['React', 'Node.js', 'Next.js', 'PostgreSQL', 'Docker', 'GraphQL', 'AWS'],
    bio: 'Exploring UniConnect as a Guest looking for full-stack collaboration and referrals.',
  },
  {
    id: 'guest-persona-jordan-003',
    name: 'Guest Jordan (Cloud & DevOps)',
    branch: 'IT',
    role: 'alumni',
    year: 'Alumni',
    skills: ['Docker', 'Kubernetes', 'AWS', 'GCP', 'Python', 'Go', 'Redis'],
    bio: 'LPU Alumni Guest exploring DevOps pipelines and mentoring opportunities.',
  },
  {
    id: 'guest-persona-morgan-004',
    name: 'Guest Morgan (Data Science)',
    branch: 'CSE-DS',
    role: 'student',
    year: '2nd Year',
    skills: ['Python', 'SQL', 'Data Science', 'Machine Learning', 'Pandas', 'Tableau'],
    bio: 'Guest student passionate about big data, analytics, and collaborative hackathons.',
  },
  {
    id: 'guest-persona-taylor-005',
    name: 'Guest Taylor (Mobile & Web)',
    branch: 'Software Engineering',
    role: 'student',
    year: '3rd Year',
    skills: ['Flutter', 'React Native', 'React', 'Node.js', 'Firebase', 'C++'],
    bio: 'Guest explorer specializing in cross-platform mobile and web apps.',
  }
];

let guestCounter = 0;

// Seed initial peer personas so there are always active users in matches & suggestions
PRESET_GUESTS.forEach((preset) => {
  guestUsers.set(preset.id, {
    id: preset.id,
    _id: preset.id,
    name: preset.name,
    email: `${preset.name.toLowerCase().replace(/[^a-z0-9]/g, '')}@uniconnect.lpu`,
    role: preset.role,
    bio: preset.bio,
    year: preset.year,
    branch: preset.branch,
    skills: [...preset.skills],
    avatar: '',
    social_links: { linkedin: '', github: '', instagram: '', twitter: '' },
    socialLinks: { linkedin: '', github: '', instagram: '', twitter: '' },
    is_profile_complete: true,
    isProfileComplete: true,
    isGuest: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
});

/**
 * Create or initialize a new guest user
 */
function createGuestUser(customData = {}) {
  const id = customData.id || uuidv4();
  const presetIndex = guestCounter % PRESET_GUESTS.length;
  guestCounter++;
  const preset = PRESET_GUESTS[presetIndex];

  const guest = {
    id,
    _id: id,
    name: customData.name || `${preset.name} #${guestCounter}`,
    email: customData.email || `guest.${id.slice(0, 8)}@uniconnect.lpu`,
    role: customData.role || preset.role,
    bio: customData.bio || preset.bio,
    year: customData.year || preset.year,
    branch: customData.branch || preset.branch,
    skills: customData.skills || [...preset.skills],
    avatar: customData.avatar || '',
    social_links: { linkedin: '', github: '', instagram: '', twitter: '' },
    socialLinks: { linkedin: '', github: '', instagram: '', twitter: '' },
    is_profile_complete: true,
    isProfileComplete: true,
    isGuest: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  guestUsers.set(id, guest);
  return guest;
}

/**
 * Get a guest user by ID
 */
function getGuestUser(id) {
  if (!id) return null;
  return guestUsers.get(id) || null;
}

/**
 * Get all guest users except a specific one
 */
function getAllGuestUsers(excludeId = null) {
  const list = [];
  for (const [id, user] of guestUsers.entries()) {
    if (id !== excludeId) {
      list.push(user);
    }
  }
  return list;
}

/**
 * Update a guest user profile
 */
function updateGuestUser(id, updates) {
  const user = guestUsers.get(id);
  if (!user) return null;
  const updated = {
    ...user,
    ...updates,
    updated_at: new Date().toISOString(),
  };
  if (updates.skills) {
    updated.skills = updates.skills;
  }
  if (updates.social_links) {
    updated.social_links = updates.social_links;
    updated.socialLinks = updates.social_links;
  }
  if (updates.socialLinks) {
    updated.social_links = updates.socialLinks;
    updated.socialLinks = updates.socialLinks;
  }
  guestUsers.set(id, updated);
  return updated;
}

/**
 * Guest Connections Helpers
 */
function createGuestConnection(senderId, receiverId, message = '', circleType = 'circle') {
  const id = uuidv4();
  const conn = {
    id,
    _id: id,
    user_id: senderId,
    connected_user_id: receiverId,
    message,
    status: 'pending',
    circle_type: circleType,
    created_at: new Date().toISOString(),
  };
  guestConnections.set(id, conn);
  return conn;
}

function findGuestConnection(id) {
  return guestConnections.get(id) || null;
}

function findGuestConnectionBetween(u1, u2) {
  for (const conn of guestConnections.values()) {
    if (
      (conn.user_id === u1 && conn.connected_user_id === u2) ||
      (conn.user_id === u2 && conn.connected_user_id === u1)
    ) {
      return conn;
    }
  }
  return null;
}

function getGuestConnectionsForUser(userId) {
  const list = [];
  for (const conn of guestConnections.values()) {
    if (conn.user_id === userId || conn.connected_user_id === userId) {
      list.push(conn);
    }
  }
  return list;
}

function updateGuestConnection(id, updates) {
  const conn = guestConnections.get(id);
  if (!conn) return null;
  const updated = { ...conn, ...updates };
  guestConnections.set(id, updated);
  return updated;
}

function deleteGuestConnection(id) {
  return guestConnections.delete(id);
}

module.exports = {
  createGuestUser,
  getGuestUser,
  getAllGuestUsers,
  updateGuestUser,
  createGuestConnection,
  findGuestConnection,
  findGuestConnectionBetween,
  getGuestConnectionsForUser,
  updateGuestConnection,
  deleteGuestConnection,
};
