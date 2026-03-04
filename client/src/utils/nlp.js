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
// ─── Mood Prediction (Linear Regression) ──────────────────────────────────
export function predictNextMood(entries) {
  if (entries.length < 3) return null;

  const MOOD_SCORES = {
    Joyful: 0.95, Good: 0.65, Okay: 0.10, Low: -0.45, Difficult: -0.80
  };

  // Get last 14 entries max, sorted oldest first
  const recent = [...entries]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(-14);

  const points = recent.map((e, i) => ({
    x: i,
    y: MOOD_SCORES[e.mood] ?? 0
  }));

  const n    = points.length;
  const sumX = points.reduce((s, p) => s + p.x, 0);
  const sumY = points.reduce((s, p) => s + p.y, 0);
  const sumXY = points.reduce((s, p) => s + p.x * p.y, 0);
  const sumX2 = points.reduce((s, p) => s + p.x * p.x, 0);

  const slope     = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  // Predict next point
  const nextX      = n;
  const predicted  = Math.max(-1, Math.min(1, slope * nextX + intercept));

  // Map to mood label
  const MOODS = [
    { label:'Joyful', score:0.95 }, { label:'Good', score:0.65 },
    { label:'Okay',   score:0.10 }, { label:'Low',  score:-0.45 },
    { label:'Difficult', score:-0.80 },
  ];

  const mood = MOODS.reduce((best, m) =>
    Math.abs(m.score - predicted) < Math.abs(best.score - predicted) ? m : best
  );

  // Confidence based on how consistent the trend is
  const variance = points.reduce((s, p) => {
    const fitted = slope * p.x + intercept;
    return s + Math.pow(p.y - fitted, 2);
  }, 0) / n;

  const confidence = Math.max(10, Math.round((1 - Math.min(1, variance)) * 100));

  return {
    mood:       mood.label,
    score:      parseFloat(predicted.toFixed(2)),
    confidence,
    trend:      slope > 0.02 ? 'rising' : slope < -0.02 ? 'falling' : 'steady',
    slope:      parseFloat(slope.toFixed(4)),
    dataPoints: points.length
  };
}

// ─── Badges & Streak Rewards ───────────────────────────────────────────────
export function calculateBadges(entries) {
  if (!entries.length) return [];

  const MOOD_SCORES = {
    Joyful: 0.95, Good: 0.65, Okay: 0.10, Low: -0.45, Difficult: -0.80
  };

  const earned = [];

  // ── Journaling streak badges
  const days    = new Set(entries.map(e => new Date(e.date).toDateString()));
  let streak    = 0;
  const d       = new Date();
  while (days.has(d.toDateString())) { streak++; d.setDate(d.getDate() - 1); }

  if (streak >= 1)  earned.push({ id:'first_entry',  icon:'🌱', title:'First Step',       desc:'Wrote your first journal entry',           tier:'bronze'  });
  if (streak >= 3)  earned.push({ id:'streak_3',     icon:'🔥', title:'3 Day Streak',      desc:'Journaled 3 days in a row',                tier:'bronze'  });
  if (streak >= 7)  earned.push({ id:'streak_7',     icon:'⚡', title:'Week Warrior',      desc:'Journaled every day for a week',           tier:'silver'  });
  if (streak >= 14) earned.push({ id:'streak_14',    icon:'💎', title:'Fortnight Focus',   desc:'14 consecutive days of journaling',        tier:'gold'    });
  if (streak >= 30) earned.push({ id:'streak_30',    icon:'👑', title:'Monthly Master',    desc:'30 days straight — incredible commitment', tier:'platinum'});

  // ── Volume badges
  if (entries.length >= 1)   earned.push({ id:'entries_1',   icon:'✍️',  title:'First Words',     desc:'Created your first entry',                 tier:'bronze'  });
  if (entries.length >= 10)  earned.push({ id:'entries_10',  icon:'📖',  title:'Storyteller',     desc:'Wrote 10 journal entries',                 tier:'bronze'  });
  if (entries.length >= 25)  earned.push({ id:'entries_25',  icon:'📚',  title:'Dedicated Writer', desc:'25 entries logged',                       tier:'silver'  });
  if (entries.length >= 50)  earned.push({ id:'entries_50',  icon:'🏆',  title:'Journal Champion', desc:'50 entries — you\'re committed!',         tier:'gold'    });
  if (entries.length >= 100) earned.push({ id:'entries_100', icon:'🌟',  title:'Century Club',    desc:'100 journal entries written',              tier:'platinum'});

  // ── Mood improvement badges
  const scores  = entries.map(e => MOOD_SCORES[e.mood] ?? 0);
  const recentAvg = scores.slice(0, 7).reduce((a,b)=>a+b,0) / Math.min(7, scores.length);
  const olderAvg  = scores.slice(7, 14).reduce((a,b)=>a+b,0) / Math.min(7, scores.slice(7).length);

  if (recentAvg > olderAvg + 0.1)
    earned.push({ id:'improving',   icon:'📈', title:'On the Rise',      desc:'Your mood has improved over the last week',  tier:'silver' });
  if (recentAvg >= 0.5)
    earned.push({ id:'positivity',  icon:'☀️', title:'Positivity Pro',   desc:'Maintaining a very positive mood average',   tier:'gold'   });
  if (scores.filter(s=>s>=0.65).length >= 5)
    earned.push({ id:'good_streak', icon:'🌿', title:'Green Days',       desc:'5 Good or better mood entries logged',       tier:'bronze' });

  // ── Self awareness badges
  const withTriggers = entries.filter(e => (e.triggers||[]).length > 0);
  if (withTriggers.length >= 1)
    earned.push({ id:'aware_1',  icon:'🧠', title:'Self Aware',        desc:'Identified your first stress trigger',       tier:'bronze' });
  if (withTriggers.length >= 5)
    earned.push({ id:'aware_5',  icon:'🔍', title:'Pattern Finder',    desc:'Detected triggers in 5 entries',             tier:'silver' });
  if (withTriggers.length >= 10)
    earned.push({ id:'aware_10', icon:'🎯', title:'Trigger Expert',    desc:'10 entries with trigger detection',          tier:'gold'   });

  // ── Unique moods badge
  const uniqueMoods = new Set(entries.map(e => e.mood)).size;
  if (uniqueMoods >= 3)
    earned.push({ id:'explorer',   icon:'🌈', title:'Emotion Explorer',  desc:'Logged 3 different mood types',              tier:'bronze' });
  if (uniqueMoods >= 5)
    earned.push({ id:'full_range', icon:'🎭', title:'Full Spectrum',     desc:'Experienced and logged all 5 mood types',    tier:'silver' });

  return earned;
}