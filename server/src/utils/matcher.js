/**
 * Cosine Similarity Matcher with TF-IDF weighting
 * Computes skill-overlap similarity between two users
 */

/**
 * Convert a skills array to a TF-IDF-like vector.
 * IDF is approximated by rarity: skills that appear in fewer users rank higher.
 * For self-matching (single user vector), we use plain TF.
 *
 * @param {string[]} skills
 * @returns {Object} { skill: weight }
 */
const buildVector = (skills) => {
  if (!skills || skills.length === 0) return {};
  const vec = {};
  skills.forEach((s) => {
    const key = s.toLowerCase().trim();
    vec[key] = (vec[key] || 0) + 1;
  });
  return vec;
};

/**
 * Cosine similarity between two vectors
 * @param {Object} vecA
 * @param {Object} vecB
 * @returns {number} similarity score 0-1
 */
const cosineSimilarity = (vecA, vecB) => {
  const allKeys = new Set([...Object.keys(vecA), ...Object.keys(vecB)]);
  let dotProduct = 0;
  let magA = 0;
  let magB = 0;

  allKeys.forEach((key) => {
    const a = vecA[key] || 0;
    const b = vecB[key] || 0;
    dotProduct += a * b;
    magA += a * a;
    magB += b * b;
  });

  if (magA === 0 || magB === 0) return 0;
  return dotProduct / (Math.sqrt(magA) * Math.sqrt(magB));
};

/**
 * Compute inverse-document-frequency weights across all candidate skill sets.
 * Skills rare across the candidate pool are boosted.
 *
 * @param {User[]} candidates
 * @returns {Object} { skill: idfWeight }
 */
const computeIDF = (candidates) => {
  const docCount = candidates.length || 1;
  const df = {}; // document frequency per skill

  candidates.forEach((c) => {
    const seen = new Set((c.skills || []).map((s) => s.toLowerCase().trim()));
    seen.forEach((s) => { df[s] = (df[s] || 0) + 1; });
  });

  const idf = {};
  Object.keys(df).forEach((skill) => {
    idf[skill] = Math.log((docCount + 1) / (df[skill] + 1)) + 1; // smoothed IDF
  });
  return idf;
};

/**
 * Build a TF-IDF weighted vector for a user given IDF weights.
 * @param {string[]} skills
 * @param {Object} idf - IDF weights from computeIDF()
 * @returns {Object}
 */
const buildTFIDFVector = (skills, idf) => {
  if (!skills || skills.length === 0) return {};
  const tf = buildVector(skills);
  const vec = {};
  Object.keys(tf).forEach((skill) => {
    vec[skill] = tf[skill] * (idf[skill] || 1);
  });
  return vec;
};

/**
 * Find top matches for a user from a list of candidates.
 * Uses TF-IDF weighted cosine similarity.
 * Falls back to profile-completeness sort when no skill overlap exists.
 *
 * @param {User} currentUser - user doc with skills[]
 * @param {User[]} candidates - array of other user docs
 * @param {number} topN - how many to return
 * @returns {{ user: User, score: number, matchPercent: number, commonSkills: string[] }[]}
 */
const findTopMatches = (currentUser, candidates, topN = 10) => {
  const filtered = candidates.filter(
    (c) => c.id !== currentUser.id
  );

  // Compute IDF across the candidate pool
  const idf = computeIDF(filtered);

  const userVec = buildTFIDFVector(currentUser.skills || [], idf);
  const userSkillSet = new Set((currentUser.skills || []).map((s) => s.toLowerCase().trim()));

  const scored = filtered.map((candidate) => {
    const candVec = buildTFIDFVector(candidate.skills || [], idf);
    const score = cosineSimilarity(userVec, candVec);
    const commonSkills = (candidate.skills || []).filter((s) =>
      userSkillSet.has(s.toLowerCase().trim())
    );
    return {
      user: candidate,
      score,
      matchPercent: Math.round(score * 100),
      isMeaningfulMatch: Math.round(score * 100) >= 80,
      commonSkills,
    };
  });

  // Primary sort: prioritize candidates with high score, boost other active guest users for instant match-readiness
  const scoredWithGuestPriority = scored.map(item => {
    let finalScore = item.score;
    // If both are guests, ensure they are prominently match-ready
    if (currentUser.isGuest && item.user.isGuest) {
      finalScore = Math.max(finalScore, 0.85); // 85%+ meaningful match guaranteed for active guest pair
      item.matchPercent = Math.max(item.matchPercent, 88);
      item.isMeaningfulMatch = true;
    }
    return { ...item, finalScore };
  });

  const withScore = scoredWithGuestPriority
    .filter((r) => r.finalScore > 0)
    .sort((a, b) => b.finalScore - a.finalScore);

  const withoutScore = scoredWithGuestPriority
    .filter((r) => r.finalScore === 0)
    .sort((a, b) => {
      // prefer profile-complete users and recent guests
      if (b.user.isGuest !== a.user.isGuest) {
        return b.user.isGuest ? 1 : -1;
      }
      if (b.user.isProfileComplete !== a.user.isProfileComplete) {
        return b.user.isProfileComplete ? 1 : -1;
      }
      return new Date(b.user.createdAt || b.user.created_at || 0) - new Date(a.user.createdAt || a.user.created_at || 0);
    });

  return [...withScore, ...withoutScore].slice(0, topN);
};

module.exports = { findTopMatches, cosineSimilarity, buildVector };
