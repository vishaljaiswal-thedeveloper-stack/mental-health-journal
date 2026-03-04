import { useState, useEffect, useMemo } from 'react';
import { getEntries, createEntry } from '../services/api';
import { analyzePatterns } from '../utils/nlp';

const MOODS = [
  { label:'Joyful',    emoji:'✨', score: 0.95 },
  { label:'Good',      emoji:'🌿', score: 0.65 },
  { label:'Okay',      emoji:'🌊', score: 0.10 },
  { label:'Low',       emoji:'🍂', score:-0.45 },
  { label:'Difficult', emoji:'🌑', score:-0.80 },
];

const ACTIVITIES = [
  { name:'Morning walk',    boost:0.40, icon:'🚶' },
  { name:'Meditation',      boost:0.35, icon:'🧘' },
  { name:'Reading',         boost:0.25, icon:'📖' },
  { name:'Call a friend',   boost:0.40, icon:'📞' },
  { name:'Healthy meal',    boost:0.30, icon:'🥗' },
  { name:'Creative outlet', boost:0.35, icon:'🎨' },
];

function getMoodAfterBoost(currentScore, boost) {
  const newScore = Math.min(0.95, currentScore + boost);
  return MOODS.reduce((best, m) =>
    Math.abs(m.score - newScore) < Math.abs(best.score - newScore) ? m : best
  );
}

function findCombinations(items, target, start=0, path=[], result=[]) {
  if (path.reduce((a,i)=>a+i.boost,0) >= target && path.length > 0) result.push([...path]);
  if (result.length >= 6) return result;
  for (let i=start; i<items.length; i++) {
    path.push(items[i]);
    findCombinations(items, target, i+1, path, result);
    path.pop();
  }
  return result;
}

const PRIORITY_COLORS = { high:'#ef4444', medium:'#f97316', low:'#22c55e' };

export default function Goals() {
  const [entries,   setEntries]   = useState([]);
  const [done,      setDone]      = useState({});
  const [completed, setCompleted] = useState({});
  const [saving,    setSaving]    = useState(null);
  const [justSaved, setJustSaved] = useState(null);
  const [tab,       setTab]       = useState('plans'); // 'plans' | 'ai'

  const load = () => getEntries().then(r => setEntries(r.data)).catch(console.error);
  useEffect(() => { load(); }, []);

  const recentMood = useMemo(() => {
    if (!entries.length) return 0;
    const last7 = entries.slice(0, 7);
    return last7.reduce((a,e) => a+(MOODS.find(m=>m.label===e.mood)?.score??0), 0) / last7.length;
  }, [entries]);

  const patterns = useMemo(() => analyzePatterns(entries), [entries]);
  const needed   = Math.max(0.5, -recentMood + 0.3);
  const plans    = findCombinations(ACTIVITIES, needed);

  const toggle = (pi, ai) => {
    const key = `${pi}-${ai}`;
    setDone(d => ({ ...d, [key]: !d[key] }));
  };

  const isPlanComplete = (plan, pi) => plan.every((_, ai) => done[`${pi}-${ai}`]);

  const handleCompletePlan = async (plan, pi) => {
    if (completed[pi]) return;
    setSaving(pi);
    const boost   = plan.reduce((s,a) => s+a.boost, 0);
    const newMood = getMoodAfterBoost(recentMood, boost);
    const acts    = plan.map(a => `${a.icon} ${a.name}`).join(', ');
    try {
      await createEntry({
        title:   `Completed Goal Plan #${pi+1}`,
        content: `Completed activities: ${acts}. Feeling better after this plan!`,
        mood:    newMood.label,
        sentiment: { label: newMood.score>=0?'POSITIVE':'NEGATIVE', score: Math.abs(newMood.score) },
        triggers: []
      });
      setCompleted(c => ({ ...c, [pi]: true }));
      setJustSaved(pi);
      setTimeout(() => setJustSaved(null), 4000);
      await load();
    } catch { alert('Could not save. Is your backend running?'); }
    setSaving(null);
  };

  const moodColor = recentMood > 0.3 ? '#5dc89f' : recentMood < -0.2 ? '#ef4444' : '#64b5d6';

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:px-6 sm:py-8">
      <h1 className="text-3xl font-bold mb-2">Personalized Goals</h1>

      {/* Mood Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-slate-500 text-xs uppercase tracking-widest mb-1">Recent Mood</p>
          <p className="text-2xl font-bold" style={{ color: moodColor }}>{recentMood.toFixed(2)}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-slate-500 text-xs uppercase tracking-widest mb-1">Trend</p>
          <p className="text-2xl font-bold" style={{ color: patterns.moodTrend==='improving'?'#5dc89f':patterns.moodTrend==='declining'?'#ef4444':'#64b5d6' }}>
            {patterns.moodTrend === 'improving' ? '📈 Improving' : patterns.moodTrend === 'declining' ? '📉 Declining' : '➡️ Stable'}
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-slate-500 text-xs uppercase tracking-widest mb-1">Top Trigger</p>
          <p className="text-lg font-bold text-orange-400">{patterns.topTriggers[0] || 'None yet'}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 sm:gap-3 mb-6 sm:mb-8 flex-wrap">
        <button onClick={() => setTab('plans')}
          className={`px-5 py-2 rounded-xl text-sm font-semibold border transition-all ${tab==='plans'?'bg-sky-600 border-sky-500 text-white':'border-slate-700 text-slate-400'}`}>
          🎯 Activity Plans
        </button>
        <button onClick={() => setTab('ai')}
          className={`px-5 py-2 rounded-xl text-sm font-semibold border transition-all ${tab==='ai'?'bg-sky-600 border-sky-500 text-white':'border-slate-700 text-slate-400'}`}>
          🤖 AI Recommendations
        </button>
      </div>

      {/* Activity Plans Tab */}
      {tab === 'plans' && (
        plans.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">🎉</p>
            <p className="text-green-400 text-2xl font-semibold">You're doing great today!</p>
            <p className="text-slate-500 mt-2">Your mood is already in a great place.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {plans.map((plan, pi) => {
              const boost       = plan.reduce((s,a) => s+a.boost, 0);
              const allChecked  = isPlanComplete(plan, pi);
              const isCompleted = completed[pi];
              const newMood     = getMoodAfterBoost(recentMood, boost);
              return (
                <div key={pi}
                  style={{ border:`1px solid ${isCompleted?'#166534':allChecked?'#0369a1':'#1e293b'}` }}
                  className={`rounded-xl sm:rounded-2xl p-4 sm:p-6 transition-all ${isCompleted?'bg-green-950':'bg-slate-900'}`}>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-slate-500 text-xs uppercase tracking-widest">Plan {pi+1}</span>
                    <span className="text-sky-400 text-xs font-bold">+{boost.toFixed(2)}</span>
                  </div>
                  <div className="bg-slate-800 rounded-xl p-3 mb-4 flex justify-between">
                    <div>
                      <p className="text-slate-500 text-xs mb-1">After completing</p>
                      <p className="text-white font-semibold text-sm">{newMood.emoji} {newMood.label}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-500 text-xs mb-1">Score</p>
                      <p className="text-sky-400 font-bold text-sm">{Math.min(0.95, recentMood+boost).toFixed(2)}</p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-3 mb-5">
                    {plan.map((act, ai) => {
                      const checked = done[`${pi}-${ai}`] || isCompleted;
                      return (
                        <div key={ai} onClick={() => !isCompleted && toggle(pi, ai)}
                          className={`flex items-center gap-3 ${!isCompleted?'cursor-pointer':''}`}>
                          <div className={`w-5 h-5 rounded border flex items-center justify-center text-xs flex-shrink-0 transition-all ${checked?'bg-green-600 border-green-500':'border-slate-600'}`}>
                            {checked && <span className="text-white">✓</span>}
                          </div>
                          <span className={`text-sm ${checked?'line-through text-slate-600':'text-slate-300'}`}>{act.icon} {act.name}</span>
                        </div>
                      );
                    })}
                  </div>
                  {!isCompleted ? (
                    <button onClick={() => handleCompletePlan(plan, pi)} disabled={!allChecked || saving===pi}
                      className={`w-full py-2 rounded-xl text-sm font-semibold transition-all ${allChecked?'bg-sky-600 hover:bg-sky-500 text-white':'bg-slate-800 text-slate-600 cursor-not-allowed'}`}>
                      {saving===pi ? 'Saving...' : allChecked ? '🎯 Complete & Update Mood' : `Check all ${plan.length} activities`}
                    </button>
                  ) : (
                    <div className="w-full py-2 rounded-xl text-sm font-semibold text-center bg-green-900 text-green-400">
                      ✅ Mood updated to {newMood.emoji} {newMood.label}
                    </div>
                  )}
                  {justSaved === pi && (
                    <p className="text-green-400 text-xs text-center mt-2 animate-pulse">Journal entry saved!</p>
                  )}
                </div>
              );
            })}
          </div>
        )
      )}

      {/* AI Recommendations Tab */}
      {tab === 'ai' && (
        <div>
          {patterns.recommendations.length === 0 ? (
            <div className="text-center py-20 text-slate-500">
              <p className="text-4xl mb-3">🤖</p>
              <p>Write more journal entries to unlock AI recommendations.</p>
            </div>
          ) : (
            <>
              <p className="text-slate-400 text-sm mb-6">
                Based on your last <strong>{entries.length}</strong> entries and detected patterns:
              </p>
              <div className="flex flex-col gap-4">
                {patterns.recommendations.map((rec, i) => (
                  <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-start gap-4">
                    <span className="text-3xl flex-shrink-0">{rec.icon}</span>
                    <div className="flex-1">
                      <p className="text-white font-semibold">{rec.text}</p>
                    </div>
                    <span style={{ color: PRIORITY_COLORS[rec.priority], background: PRIORITY_COLORS[rec.priority]+'22', borderColor: PRIORITY_COLORS[rec.priority]+'44' }}
                      className="text-xs font-bold px-3 py-1 rounded-full border flex-shrink-0 capitalize">
                      {rec.priority}
                    </span>
                  </div>
                ))}
              </div>
              {patterns.topTriggers.length > 0 && (
                <div className="mt-8 bg-orange-950 border border-orange-800 rounded-2xl p-6">
                  <p className="text-orange-400 font-semibold mb-2">⚡ Your Top Stress Triggers</p>
                  <p className="text-slate-400 text-sm mb-4">Detected from your journal entries using NLP analysis:</p>
                  <div className="flex gap-3 flex-wrap">
                    {patterns.topTriggers.map(t => (
                      <span key={t} className="bg-orange-900 text-orange-300 border border-orange-700 px-4 py-2 rounded-full text-sm font-semibold">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}