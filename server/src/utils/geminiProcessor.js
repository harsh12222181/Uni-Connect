/**
 * geminiProcessor.js
 * Utility to generate a user's Aura using the Gemini API.
 */


const generateAura = async (user) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('[Gemini] No API key found. Skipping Aura generation.');
    return '';
  }

  const role = user.role || 'student';
  const branch = user.branch || 'unknown branch';
  const bio = user.bio || '';
  const skills = user.skills ? user.skills.join(', ') : 'no skills listed';

  const prompt = `You are a helpful assistant for an academic networking platform.
Based on the following user profile, generate a short, punchy, 2-to-3 word "Aura" badge (like "Tech Titan", "Code Sage", "Design Guru", "Data Ninja", "Algorithm Architect", etc.).
Do not include any quotes or extra text. Just the 2-3 words.

User Role: ${role}
Branch: ${branch}
Bio: ${bio}
Skills: ${skills}

Aura Badge:`;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      }),
    });

    const data = await response.json();
    if (data.error) {
      console.error('[Gemini] API Error:', data.error.message);
      return '';
    }

    const aura = data.candidates[0].content.parts[0].text.trim().replace(/['"]/g, '');
    return aura;
  } catch (err) {
    console.error('[Gemini] Request failed:', err.message);
    return '';
  }
};

module.exports = { generateAura };
