const pdfParse = require('pdf-parse');
const nlp = require('compromise');
const fs = require('fs');

const {
  SKILL_DICTIONARY,
  SHORT_SKILLS,
  CANONICAL_MAP,
  SECTION_PATTERNS,
  SECTION_WEIGHTS,
  CONTEXT_PATTERNS,
} = require('./skillData');

// ═══════════════════════════════════════════════════════════════════════════════
// STAGE 1 — PDF → Clean Text
// ═══════════════════════════════════════════════════════════════════════════════

const extractTextFromPDF = async (filePath) => {
  const dataBuffer = fs.readFileSync(filePath);
  const data = await pdfParse(dataBuffer);
  return cleanText(data.text);
};

/**
 * Cleans raw PDF text: strips URLs, emails, phone numbers, page markers,
 * normalizes whitespace and special characters.
 */
const cleanText = (raw) => {
  return raw
    .replace(/https?:\/\/\S+/gi, ' ')           // URLs
    .replace(/\S+@\S+\.\S+/gi, ' ')             // emails
    .replace(/[\+]?\d[\d\s\-().]{8,}/g, ' ')     // phone numbers
    .replace(/page\s*\d+\s*(of\s*\d+)?/gi, ' ')  // page markers
    .replace(/[""]/g, '"')                        // curly quotes
    .replace(/['']/g, "'")                        // curly apostrophes
    .replace(/[–—]/g, '-')                        // em/en dashes
    .replace(/\t/g, ' ')                          // tabs
    .replace(/\r\n|\r/g, '\n')                    // line endings
    .replace(/ {2,}/g, ' ')                       // multi spaces
    .toLowerCase();
};


// ═══════════════════════════════════════════════════════════════════════════════
// STAGE 2 — Section Detection
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Split resume text into labelled sections.
 * Returns array of { type: 'skills'|'experience'|'education'|'other'|'unknown', text }
 */
const detectSections = (text) => {
  const lines = text.split('\n');
  const sections = [];
  let currentType = 'unknown';
  let buffer = [];

  const classifyLine = (line) => {
    const trimmed = line.trim();
    if (trimmed.length < 3 || trimmed.length > 60) return null; // skip tiny or long lines for header detection

    for (const [type, pattern] of Object.entries(SECTION_PATTERNS)) {
      if (pattern.test(trimmed) && trimmed.split(/\s+/).length <= 6) {
        return type;
      }
    }
    return null;
  };

  for (const line of lines) {
    const sectionType = classifyLine(line);
    if (sectionType) {
      if (buffer.length > 0) {
        sections.push({ type: currentType, text: buffer.join('\n') });
      }
      currentType = sectionType;
      buffer = [line];
    } else {
      buffer.push(line);
    }
  }
  if (buffer.length > 0) {
    sections.push({ type: currentType, text: buffer.join('\n') });
  }

  return sections;
};


// ═══════════════════════════════════════════════════════════════════════════════
// STAGE 3 — Triple Skill Extraction
// ═══════════════════════════════════════════════════════════════════════════════

const normalize = (skill) => {
  const lower = skill.toLowerCase().trim();
  return CANONICAL_MAP[lower] || lower;
};

/**
 * Escapes regex special chars in a string.
 */
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Method A — Dictionary lookup with word-boundary awareness.
 * Multi-word skills use substring match, single/short skills use word boundaries.
 */
const dictionaryExtract = (text) => {
  const found = new Map(); // skill → count

  for (const skill of SKILL_DICTIONARY) {
    const escaped = escapeRegex(skill);
    let regex;

    if (SHORT_SKILLS.has(skill) || skill.length <= 3) {
      // Short skills: strict word boundary to avoid false positives
      // e.g. "c" should not match inside "can" or "critical"
      regex = new RegExp(`(?:^|[\\s,;|•\\-/()\\[\\]])${escaped}(?:$|[\\s,;|•\\-/()\\[\\]])`, 'gi');
    } else if (skill.includes(' ')) {
      // Multi-word: plain substring but ensure not part of larger word at edges
      regex = new RegExp(`(?:^|[\\s,;|•\\-/()])${escaped}(?:$|[\\s,;|•\\-/()])`, 'gi');
    } else {
      // Standard single-word: word boundary
      regex = new RegExp(`\\b${escaped}\\b`, 'gi');
    }

    const matches = text.match(regex);
    if (matches) {
      const canonical = normalize(skill);
      found.set(canonical, (found.get(canonical) || 0) + matches.length);
    }
  }

  return found;
};

/**
 * Method B — Pattern-based extraction.
 * Catches skills written as tech-like tokens: React.js, C++, scikit-learn, etc.
 * Also extracts from comma/pipe-separated lists near "Skills:" headings.
 */
const patternExtract = (text) => {
  const found = new Map();

  // Pattern: Skills: React, Node.js, Python, MongoDB
  const listPattern = /(?:skills?|technologies|tech\s*stack|tools?)\s*[:\-–|]\s*([^\n]{5,})/gi;
  let match;
  while ((match = listPattern.exec(text)) !== null) {
    const items = match[1].split(/[,;|•·]/).map(s => s.trim()).filter(s => s.length > 0 && s.length < 40);
    for (const item of items) {
      const canonical = normalize(item);
      // Check if this matches anything in dictionary or canonical map
      if (SKILL_DICTIONARY.includes(canonical) || SKILL_DICTIONARY.includes(item.toLowerCase()) || CANONICAL_MAP[item.toLowerCase()]) {
        found.set(canonical, (found.get(canonical) || 0) + 1);
      }
    }
  }

  // Pattern: tech tokens with dots/dashes: Node.js, scikit-learn, D3.js
  const techToken = /\b([A-Za-z][A-Za-z0-9]*(?:[.\-][A-Za-z][A-Za-z0-9]*)+)\b/g;
  while ((match = techToken.exec(text)) !== null) {
    const token = match[1].toLowerCase();
    const canonical = normalize(token);
    if (SKILL_DICTIONARY.includes(canonical) || SKILL_DICTIONARY.includes(token) || CANONICAL_MAP[token]) {
      found.set(normalize(token), (found.get(normalize(token)) || 0) + 1);
    }
  }

  return found;
};

/**
 * Method C — NLP contextual extraction using compromise + verb patterns.
 * Catches "proficient in React", "built using Node and MongoDB", etc.
 */
const contextExtract = (text) => {
  const found = new Map();

  // Verb-pattern extraction
  for (const pattern of CONTEXT_PATTERNS) {
    let match;
    const regex = new RegExp(pattern.source, pattern.flags); // fresh regex
    while ((match = regex.exec(text)) !== null) {
      const phrase = match[1];
      // Split the captured phrase by connectors
      const tokens = phrase.split(/[,;|&]|\band\b|\bor\b/i).map(s => s.trim()).filter(Boolean);
      for (let token of tokens) {
        token = token.replace(/^(the|a|an|some|our|my|their|this|that|various|multiple|several)\s+/i, '').trim();
        if (token.length < 2 || token.length > 40) continue;
        const canonical = normalize(token);
        if (SKILL_DICTIONARY.includes(canonical) || SKILL_DICTIONARY.includes(token.toLowerCase()) || CANONICAL_MAP[token.toLowerCase()]) {
          found.set(canonical, (found.get(canonical) || 0) + 1);
        }
      }
    }
  }

  // Compromise NLP: extract nouns/proper-nouns from text and cross-validate
  try {
    const doc = nlp(text);
    const nouns = doc.nouns().out('array');
    for (let noun of nouns) {
      noun = noun.toLowerCase().trim();
      if (noun.length < 2 || noun.length > 40) continue;
      const canonical = normalize(noun);
      if (SKILL_DICTIONARY.includes(canonical) || CANONICAL_MAP[noun]) {
        found.set(canonical, (found.get(canonical) || 0) + 0.5); // lower weight
      }
    }
  } catch (err) {
    console.warn('[NLP] Compromise parse error:', err.message);
  }

  return found;
};


// ═══════════════════════════════════════════════════════════════════════════════
// STAGE 4 & 5 — Normalization, Deduplication, Confidence Scoring & Output
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Merge results from all 3 methods, apply section weights, compute confidence.
 * @param {Array<{type: string, text: string}>} sections - labelled sections
 * @returns {{ skills: string[], confidence: Object }}
 */
const mergeAndRank = (sections) => {
  const globalScores = new Map(); // canonical skill → total confidence score
  const methodHits = new Map();   // canonical skill → number of methods that found it

  for (const section of sections) {
    const weight = SECTION_WEIGHTS[section.type] ?? 1;
    const methods = [
      dictionaryExtract(section.text),
      patternExtract(section.text),
      contextExtract(section.text),
    ];

    for (let methodIdx = 0; methodIdx < methods.length; methodIdx++) {
      const found = methods[methodIdx];
      for (const [skill, count] of found) {
        const score = count * weight;
        globalScores.set(skill, (globalScores.get(skill) || 0) + score);

        // Track how many distinct methods found this skill
        const key = `${skill}__${methodIdx}`;
        if (!methodHits.has(key)) {
          methodHits.set(key, true);
          // Increment method count for the skill
          const methodKey = `${skill}__methods`;
          const prev = globalScores.get(methodKey) || 0;
          globalScores.set(methodKey, prev + 1);
        }
      }
    }
  }

  // Build final scored list
  const results = [];
  for (const [skill, score] of globalScores) {
    if (skill.includes('__')) continue; // skip method tracking keys
    const methodCount = globalScores.get(`${skill}__methods`) || 1;
    // Multi-method bonus: skills found by 2+ methods get a significant boost
    const finalScore = score * (1 + (methodCount - 1) * 0.5);
    results.push({ skill, confidence: Math.round(finalScore * 100) / 100, methods: methodCount });
  }

  // Sort by confidence descending
  results.sort((a, b) => b.confidence - a.confidence);

  // Cap at 50 skills
  const topSkills = results.slice(0, 50);

  return {
    skills: topSkills.map(r => r.skill),
    confidence: Object.fromEntries(topSkills.map(r => [r.skill, r.confidence])),
  };
};


// ═══════════════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Process a CV PDF and return extracted skills with confidence scores.
 * 5-stage pipeline: PDF → Clean → Sections → Triple Extract → Rank
 *
 * @param {string} filePath - absolute path to PDF
 * @returns {Promise<{ skills: string[], rawText: string, confidence: Object }>}
 */
const processCV = async (filePath) => {
  try {
    const rawText = await extractTextFromPDF(filePath);
    const sections = detectSections(rawText);
    const { skills, confidence } = mergeAndRank(sections);

    console.log(`[NLP] Extracted ${skills.length} skills from CV`);
    if (skills.length > 0) {
      console.log(`[NLP] Top skills: ${skills.slice(0, 10).join(', ')}`);
    }

    return { skills, rawText, confidence };
  } catch (err) {
    console.error('[NLP] CV processing error:', err.message);
    return { skills: [], rawText: '', confidence: {} };
  }
};

/**
 * Extract skills from raw text (for non-PDF use cases).
 * @param {string} text - raw text input
 * @returns {string[]}
 */
const extractSkillsFromText = (text) => {
  const cleaned = cleanText(text);
  const sections = detectSections(cleaned);
  const { skills } = mergeAndRank(sections);
  return skills;
};

module.exports = { processCV, extractSkillsFromText };
