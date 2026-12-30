/**
 * Multilingual Intelligence Layer (English · Tamil Script தமிழ் · Tanglish)
 * - Detects input language cleanly without relying on external network calls
 * - Respects explicit UI selector overrides (auto | en | ta | tanglish)
 * - Normalizes Tamil & Tanglish queries into English search queries while preserving raw phrasing
 */

const TAMIL_SCRIPT_REGEX = /[\u0B80-\u0BFF]/;

const TANGLISH_LEXICON = [
  'enna', 'epdi', 'eppadi', 'sollunga', 'sollu', 'sollalaam', 'irukku', 'iruka', 'irukanga',
  'pathi', 'patti', 'pannunga', 'pannu', 'pannirukanga', 'pannirukaru', 'pannirukkar',
  'kaattu', 'kaatunga', 'avaroda', 'avanga', 'ivanga', 'ithuku', 'idhukku', 'idhu',
  'eppo', 'enga', 'yaaru', 'yaar', 'padicharu', 'padikkiraru', 'padichanga',
  'venum', 'vendum', 'nalla', 'illa', 'theriyuma', 'evlo', 'evvalavu', 'ethu', 'edhu',
  'kitta', 'kooda', 'mela', 'keela', 'vaa', 'ponga', 'vanakkam', 'nandri',
  'ennaikku', 'la', 'oda', 'ku', 'nu', 'aana', 'mattum', 'konjam', 'inga', 'anga',
];

const TANGLISH_TOKEN_SET = new Set(TANGLISH_LEXICON);

const NORMALIZATION_REPLACEMENTS = [
  // Tamil script concepts
  [/அகிலேஷ்/g, 'Akilesh'],
  [/திட்டங்கள்|ப்ராஜெக்ட்ஸ்|சம்பந்தப்பட்ட/g, 'projects'],
  [/திறன்கள்|தொழில்நுட்பம்|டெக்னாலஜி/g, 'skills technologies stack'],
  [/கல்வி|படிப்பு|கல்லூரி|மார்க்|மதிப்பெண்/g, 'education college CGPA marks'],
  [/ரெஸ்யூம்|விண்ணப்பம்/g, 'resume CV'],
  [/தொடர்பு|மெயில்|அனுப்பு/g, 'contact email message'],
  [/ஒப்பிடு|வித்தியாசம்/g, 'compare differences similarities'],
  [/சிறந்த|வலுவான|முக்கியமான/g, 'strongest top best'],
  [/பற்றி|சொல்லுங்க|சொல்லு|என்னென்ன|என்ன|எது|எப்படி/g, 'about details'],
  [/காட்டு|திற/g, 'open show'],
  [/லைட் மோட்|வெளிச்சம்/g, 'light mode theme'],
  [/டார்க் மோட்|இருள்/g, 'dark mode theme'],
  [/சான்றிதழ்|சர்டிபிகேட்/g, 'certificate certification Infosys'],
  // Tanglish concepts
  [/\b(vanakkam|hello|hi)\b/gi, 'hello'],
  [/\b(akilesh)\s+(pathi|patti|yaaru|yaar)\b/gi, 'who is Akilesh profile education'],
  [/\b(pathi|patti)\b/gi, 'about'],
  [/\b(enna\s+irukku|enna\s+ellam|ennanna|enna)\b/gi, 'what are'],
  [/\b(irukku|iruka|irukanga)\b/gi, 'available'],
  [/\b(sollunga|sollu)\b/gi, 'explain tell me'],
  [/\b(kaattu|kaatunga|open\s+pannu|open\s+pannunga)\b/gi, 'open show'],
  [/\b(send\s+pannu|send\s+pannunga|anuppu|anuppunga|message\s+pannu)\b/gi, 'send contact message'],
  [/\b(ithuku|idhukku|ithula|idhula)\b/gi, 'for this project'],
  [/\b(use\s+pannirukanga|use\s+pannirukaru|pannirukanga|use\s+panna)\b/gi, 'technologies stack used'],
  [/\b(avaroda|avanga|akileshoda)\b/gi, 'Akilesh'],
  [/\b(padicharu|padippau|padikkiraru|college|marks|cgpa)\b/gi, 'education college CGPA marks'],
  [/\b(strongest|best|top|nalla)\s+(project|projects)\b/gi, 'strongest featured portfolio projects'],
  [/\b(light\s+mode\s+maathu|light\s+mode\s+podu)\b/gi, 'switch to light mode'],
  [/\b(dark\s+mode\s+maathu|dark\s+mode\s+podu)\b/gi, 'switch to dark mode'],
  [/\b(certificate|certificates|saaandrithazh)\b/gi, 'certificates achievements'],
  [/\b(compare\s+pannu|compare\s+pannunga|vithyasam)\b/gi, 'compare differences similarities'],
];

/**
 * Detect script/language of a user message: 'en' | 'ta' | 'tanglish'.
 */
export function detectMessageLanguage(text = '') {
  const input = String(text || '').trim();
  if (!input) return 'en';

  if (TAMIL_SCRIPT_REGEX.test(input)) {
    return 'ta';
  }

  const tokens = input
    .toLowerCase()
    .split(/[^a-z0-9']+/)
    .filter(Boolean);

  let tanglishHits = 0;
  for (const tok of tokens) {
    if (TANGLISH_TOKEN_SET.has(tok)) {
      tanglishHits += 1;
    }
  }

  // Suffix cues common in Tanglish words (e.g., pannirukanga, sollunga, akileshoda)
  if (
    tanglishHits >= 1 &&
    (/\b[a-z]+(nga|iru|kk?u|oda|pathi|sollu|pannu|venum)\b/i.test(input) || tanglishHits >= 2)
  ) {
    return 'tanglish';
  }

  return 'en';
}

/**
 * Resolve final response language combining languagePref ('auto'|'en'|'ta'|'tanglish') and detected input language.
 */
export function resolveTargetLanguage(text = '', languagePref = 'auto') {
  const pref = String(languagePref || 'auto').toLowerCase().trim();
  const detected = detectMessageLanguage(text);
  const target = pref === 'auto' || !['en', 'ta', 'tanglish'].includes(pref) ? detected : pref;
  return {
    detectedLanguage: detected,
    targetLanguage: target,
    languagePref: pref,
  };
}

/**
 * Normalize English / Tamil / Tanglish queries into a clean English retrieval query.
 */
export function normalizeToEnglishSearchQuery(text = '') {
  let normalized = String(text || '').trim();
  for (const [pattern, replacement] of NORMALIZATION_REPLACEMENTS) {
    normalized = normalized.replace(pattern, ` ${replacement} `);
  }
  // Remove leftover non-ASCII Tamil chars after semantic substitution so BM25/English index scores cleanly
  normalized = normalized
    .replace(/[\u0B80-\u0BFF]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return normalized || String(text || '').trim();
}

export function getLanguageLabel(code) {
  switch (code) {
    case 'ta':
      return 'Tamil (தமிழ்)';
    case 'tanglish':
      return 'Tanglish';
    default:
      return 'English';
  }
}
