// ─── Sentiment Word Lists ──────────────────────────────────────────────────
const POSITIVE_WORDS = [
  'happy','joy','excited','grateful','love','amazing','great','wonderful',
  'fantastic','good','awesome','blessed','cheerful','content','delighted',
  'energetic','enthusiastic','hopeful','inspired','motivated','optimistic',
  'peaceful','proud','relaxed','satisfied','thankful','thrilled','calm',
  'confident','strong','accomplished','refreshed','alive','free','light'
];

const NEGATIVE_WORDS = [
  'sad','angry','anxious','stressed','worried','depressed','tired','exhausted',
  'frustrated','overwhelmed','lonely','hopeless','scared','nervous','bad',
  'terrible','awful','horrible','miserable','upset','disappointed','afraid',
  'lost','empty','numb','broken','worthless','guilty','ashamed','confused',
  'stuck','drained','helpless','panicked','dread','fear','rage','irritated'
];

// ─── Trigger Categories ────────────────────────────────────────────────────
const TRIGGER_KEYWORDS = {
  'Work Stress':    ['work','job','boss','deadline','meeting','office','project','task','career','colleague','client','presentation','overtime','workload'],
  'Sleep Issues':   ['sleep','insomnia','tired','exhausted','woke','nightmare','restless','fatigue','drowsy','bed','nap','awake','night'],
  'Social Anxiety': ['people','social','crowd','friend','party','talk','awkward','alone','isolated','relationship','conflict','argue','fight'],
  'Health Concern': ['sick','pain','health','doctor','hospital','medicine','body','headache','anxiety','panic','heart','chest','dizzy'],
  'Family Tension': ['family','parent','mom','dad','sibling','brother','sister','home','argument','pressure','expectation'],
  'Financial Worry':['money','debt','bills','rent','broke','financial','afford','expensive','salary','savings','loan'],
};

// ─── Intensity Modifiers ───────────────────────────────────────────────────
const INTENSIFIERS  = ['very','really','extremely','so','incredibly','absolutely','completely','totally'];
const NEGATORS      = ['not','no','never','dont','don\'t','can\'t','cannot','nothing','nobody','nowhere'];

// ─── Main Analysis Function ────────────────────────────────────────────────
export function analyzeText(text) {
  if (!text || text.trim().length === 0) {
    return { mood:'Okay', score:0, label:'NEUTRAL', triggers:[], confidence:0, summary:'' };
  }

  const words    = text.toLowerCase().replace(/[^\w\s']/g, '').split(/\s+/);
  const wordSet  = new Set(words);

  let posScore = 0;
  let negScore = 0;

  words.forEach((word, idx) => {
    const isNegated    = idx > 0 && NEGATORS.includes(words[idx - 1]);
    const isIntensified = idx > 0 && INTENSIFIERS.includes(words[idx - 1]);
    const multiplier   = isIntensified ? 1.5 : 1;

    if (POSITIVE_WORDS.includes(word)) {
      isNegated ? (negScore += multiplier) : (posScore += multiplier);
    }
    if (NEGATIVE_WORDS.includes(word)) {
      isNegated ? (posScore += multiplier * 0.5) : (negScore += multiplier);
    }
  });

  const total     = posScore + negScore;
  const rawScore  = total === 0 ? 0 : (posScore - negScore) / total;
  const score     = Math.max(-1, Math.min(1, rawScore));

  // Map score to mood
  let mood;
  if      (score >= 0.5)  mood = 'Joyful';
  else if (score >= 0.15) mood = 'Good';
  else if (score >= -0.15) mood = 'Okay';
  else if (score >= -0.5) mood = 'Low';
  else                    mood = 'Difficult';

  // Confidence based on how many sentiment words found
  const confidence = Math.min(100, Math.round((total / words.length) * 200));

  // Detect triggers
  const triggers = [];
  Object.entries(TRIGGER_KEYWORDS).forEach(([category, keywords]) => {
    const found = keywords.filter(k => wordSet.has(k));
    if (found.length >= 1) triggers.push(category);
  });

  // Generate summary
  const summary = generateSummary(mood, triggers, score, words.length);

  return {
    mood,
    score,
    label: score >= 0 ? 'POSITIVE' : 'NEGATIVE',
    triggers,
    confidence,
    summary
  };
}

function generateSummary(mood, triggers, score, wordCount) {
  const moodPhrases = {
    Joyful:    'Your entry reflects a very positive and joyful state of mind.',
    Good:      'Your entry shows a generally positive outlook.',
    Okay:      'Your entry reflects a neutral, balanced emotional state.',
    Low:       'Your entry suggests you may be experiencing some emotional difficulty.',
    Difficult: 'Your entry reflects significant emotional distress.',
  };

  let summary = moodPhrases[mood] || '';

  if (triggers.length > 0) {
    summary += ` Potential stress areas detected: ${triggers.join(', ')}.`;
  }

  if (wordCount > 100) {
    summary += ' Your detailed writing shows strong self-reflection.';
  }

  return summary;
}

// ─── Pattern Analysis (for Goals page) ────────────────────────────────────
export function analyzePatterns(entries) {
  if (!entries.length) return { topTriggers:[], moodTrend:'stable', avgScore:0, recommendations:[] };

  const MOODS = [
    { label:'Joyful', score:0.95 }, { label:'Good', score:0.65 },
    { label:'Okay',   score:0.10 }, { label:'Low',  score:-0.45 },
    { label:'Difficult', score:-0.80 },
  ];

  const scores  = entries.map(e => MOODS.find(m => m.label === e.mood)?.score ?? 0);
  const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;

  // Trigger frequency
  const triggerCount = {};
  entries.forEach(e => {
    (e.triggers || []).forEach(t => {
      triggerCount[t] = (triggerCount[t] || 0) + 1;
    });
  });
  const topTriggers = Object.entries(triggerCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([t]) => t);

  // Trend — compare first half vs second half
  const half   = Math.floor(scores.length / 2);
  const recent = scores.slice(0, half).reduce((a,b) => a+b, 0) / (half || 1);
  const older  = scores.slice(half).reduce((a,b) => a+b, 0)  / (half || 1);
  const moodTrend = recent > older + 0.1 ? 'improving' : recent < older - 0.1 ? 'declining' : 'stable';

  // Smart recommendations
  const recommendations = generateRecommendations(avgScore, topTriggers, moodTrend);

  return { topTriggers, moodTrend, avgScore, recommendations };
}

function generateRecommendations(avgScore, triggers, trend) {
  const recs = [];

  if (avgScore < -0.2) {
    recs.push({ icon:'🧘', text:'Try 10min meditation on Monday, Wednesday & Friday', priority:'high' });
    recs.push({ icon:'📓', text:'Write 3 things you\'re grateful for each morning', priority:'high' });
  }

  if (triggers.includes('Work Stress')) {
    recs.push({ icon:'⏱️', text:'Use the Pomodoro technique — 25min work, 5min break', priority:'medium' });
    recs.push({ icon:'🚶', text:'Take a 10min walk after your work day ends', priority:'medium' });
  }

  if (triggers.includes('Sleep Issues')) {
    recs.push({ icon:'😴', text:'Set a consistent sleep time — even on weekends', priority:'high' });
    recs.push({ icon:'📵', text:'No screens 30min before bed — try reading instead', priority:'medium' });
  }

  if (triggers.includes('Social Anxiety')) {
    recs.push({ icon:'👥', text:'Schedule one low-pressure social activity this week', priority:'medium' });
    recs.push({ icon:'💬', text:'Practice one conversation starter each day', priority:'low' });
  }

  if (triggers.includes('Health Concern')) {
    recs.push({ icon:'🏃', text:'15min of light exercise daily — walk, yoga, stretch', priority:'high' });
    recs.push({ icon:'💧', text:'Track your water intake — aim for 8 glasses daily', priority:'low' });
  }

  if (triggers.includes('Family Tension')) {
    recs.push({ icon:'❤️', text:'Schedule a calm 1-on-1 conversation with a family member', priority:'medium' });
  }

  if (triggers.includes('Financial Worry')) {
    recs.push({ icon:'💰', text:'Spend 15min writing a simple weekly budget', priority:'medium' });
  }

  if (trend === 'improving') {
    recs.push({ icon:'⭐', text:'Your mood is improving — keep your current routine going!', priority:'low' });
  }

  if (trend === 'declining') {
    recs.push({ icon:'🆘', text:'Your mood has been declining — consider talking to someone you trust', priority:'high' });
  }

  // Always add one general rec
  recs.push({ icon:'🌱', text:'Journal daily — even 3 sentences helps build self-awareness', priority:'low' });

  return recs.slice(0, 6);
}