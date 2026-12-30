/**
 * Four-Tier Intent Router
 * Tier 1: Portfolio Intelligence (verified portfolio facts, comparison, skills, education, certificates)
 * Tier 2: Application Automation (navigation, theme switch, resume actions, filters, modal open)
 * Tier 3: General Intelligence (technical CS / programming / AI explanations & natural conversation)
 * Tier 4: Multi-Intent & Contextual Requests (multiple compatible intents or contextual pronouns like "this project")
 */

const GENERAL_TECH_PATTERNS = [
  /\b(explain|what is|difference between|how does|how do|define|why use)\b/i,
  /\b(jwt|oauth|rest|graphql|tcp|udp|http|https|websocket|websockets|postgres|postgresql|postgis|mongodb|mysql|redis|docker|kubernetes|transformer|attention|ocr|bilstm|crnn|tfidf|tf-idf|microservices|spring boot|fastapi|react|vite|three\.js|asyncio|8086|assembly)\b/i,
  /\b(hi|hello|hey|good morning|good evening|how are you|vanakkam|eppadi irukinga|epdi irukinga|nandri|thanks|thank you)\b/i,
];

const UI_ACTION_PATTERNS = [
  /\b(light mode|dark mode|theme|switch to light|switch to dark|light theme|dark theme|வெளிச்சம்|இருள்)\b/i,
  /\b(open|go to|scroll to|navigate|show me|kaattu|kaatunga|திற|காட்டு)\b/i,
  /\b(resume|cv|download|sde|data resume|ரெஸ்யூம்)\b/i,
  /\b(contact|send message|email akilesh|send pannu|அனுப்பு|தொடர்பு)\b/i,
];

const PORTFOLIO_PATTERNS = [
  /\b(akilesh|அகிலேஷ்|cit|coimbatore|saradha|sslc|hsc|10th|12th|cgpa|marks|sih|hackathon|infosys|springboard)\b/i,
  /\b(civiora|certinexus|routeveda|finvisiq|netsync|quoteverse|velopulse|hospital|portfolio|projects?|திட்டங்கள்|ப்ராஜெக்ட்)\b/i,
  /\b(hire|recruiter|strongest|skills?|tech stack|education|journey|achievements?|certificates?|coding profiles?|github|linkedin|leetcode)\b/i,
];

const CONTEXTUAL_PRONOUN_PATTERN =
  /\b(this project|that project|current project|previous one|here|it|ithuku|idhukku|ithula|இதுக்கு|இதில்)\b/i;

export function classifyIntent({
  rawMessage = '',
  englishQuery = '',
  clientContext = {},
  history = [],
}) {
  const combined = `${rawMessage} ${englishQuery}`.toLowerCase();

  const hasUIAction = UI_ACTION_PATTERNS.some((rx) => rx.test(combined));
  const hasPortfolioSignal = PORTFOLIO_PATTERNS.some((rx) => rx.test(combined));
  const hasGeneralTech = GENERAL_TECH_PATTERNS.some((rx) => rx.test(combined));
  const hasContextualRef = CONTEXTUAL_PRONOUN_PATTERN.test(combined);

  const actionCount = UI_ACTION_PATTERNS.filter((rx) => rx.test(combined)).length;
  const isMultiIntent =
    (hasUIAction && hasPortfolioSignal && actionCount >= 1 && /\b(and|also|with|மற்றும்|கூட)\b/i.test(combined)) ||
    actionCount >= 2 ||
    (hasContextualRef && (Boolean(clientContext?.selectedProjectSlug) || history.length > 0));

  let primaryTier = 'tier1';
  if (isMultiIntent || hasContextualRef) {
    primaryTier = 'tier4';
  } else if (hasUIAction && !hasGeneralTech) {
    primaryTier = 'tier2';
  } else if (hasGeneralTech && !hasPortfolioSignal && !hasUIAction) {
    primaryTier = 'tier3';
  } else {
    primaryTier = 'tier1';
  }

  return {
    primaryTier,
    hasUIAction,
    hasPortfolioSignal,
    hasGeneralTech,
    hasContextualRef,
    isMultiIntent,
  };
}
