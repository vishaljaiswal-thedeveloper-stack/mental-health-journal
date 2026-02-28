import { useState, useEffect, useMemo } from 'react';
import { getEntries } from '../services/api';
import { analyzePatterns } from '../utils/nlp';
import { subDays, isAfter } from 'date-fns';

const MOODS = [
  { label:'Joyful', emoji:'✨', score:0.95, color:'#f4c542' },
  { label:'Good',   emoji:'🌿', score:0.65, color:'#5dc89f' },
  { label:'Okay',   emoji:'🌊', score:0.10, color:'#64b5d6' },
  { label:'Low',    emoji:'🍂', score:-0.45,color:'#d98c5f' },
  { label:'Difficult',emoji:'🌑',score:-0.80,color:'#7a6bbf'},
];

export default function Dashboard() {
  const [entries, setEntries] = useState([]);

  useEffect(() => { getEntries().then(r => setEntries(r.data)).catch(console.error); }, []);

  const avg = useMemo(() => {
    if (!entries.length) return null;
    return entries.reduce((s,e) => s+(MOODS.find(m=>m.label===e.mood)?.score??0), 0) / entries.length;
  }, [entries]);

  const streak = useMemo(() => {
    const days = new Set(entries.map(e => new Date(e.date).toDateString()));
    let count = 0, d = new Date();
    while (days.has(d.toDateString())) { count++; d.setDate(d.getDate()-1); }
    return count;
  }, [entries]);

  const patterns  = useMemo(() => analyzePatterns(entries), [entries]);
  const recent    = entries.slice(0, 4);
  const moodColor = avg === null ? '#8892a4' : avg > 0.3 ? '#5dc89f' : avg < -0.2 ? '#ef4444' : '#64b5d6';

  // Weekly entries count
  const weekCount = useMemo(() =>
    entries.filter(e => isAfter(new Date(e.date), subDays(new Date(), 7))).length
  , [entries]);

  return (
    <div className="max-w-5xl mx-auto p-8">
      <p className="text-slate-500 text-sm mb-1 uppercase tracking-widest">
        {new Date().toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' })}
      </p>
      <h1 className="text-4xl font-bold mb-8">
        Good {new Date().getHours()<12?'morning':new Date().getHours()<17?'afternoon':'evening'} ✦
      </h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label:'Total Entries',  value: entries.length,                   icon:'📝', color:'#e8e3d5' },
          { label:'Avg Mood',       value: avg!==null ? avg.toFixed(2) : '—', icon:'💫', color: moodColor },
          { label:'Current Streak', value: `${streak}d`,                     icon:'🔥', color:'#f97316' },
          { label:'This Week',      value: weekCount,                        icon:'📅', color:'#7dd3fc' },
        ].map(c => (
          <div key={c.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <div className="flex justify-between items-start mb-2">
              <p className="text-slate-500 text-xs uppercase tracking-widest">{c.label}</p>
              <span className="text-xl">{c.icon}</span>
            </div>
            <p className="text-3xl font-bold" style={{ color: c.color }}>{c.value}</p>
          </div>
        ))}
      </div>

      {/* Pattern Insight */}
      {entries.length >= 3 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8">
          <p className="text-slate-500 text-xs uppercase tracking-widest mb-4 font-semibold">🧠 Pattern Insights</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-slate-500 text-xs mb-1">Mood Trend</p>
              <p className="font-semibold" style={{ color: patterns.moodTrend==='improving'?'#5dc89f':patterns.moodTrend==='declining'?'#ef4444':'#64b5d6' }}>
                {patterns.moodTrend==='improving'?'📈 Improving':patterns.moodTrend==='declining'?'📉 Declining':'➡️ Stable'}
              </p>
            </div>
            {patterns.topTriggers.length > 0 && (
              <div>
                <p className="text-slate-500 text-xs mb-1">Top Stress Trigger</p>
                <p className="text-orange-400 font-semibold">⚡ {patterns.topTriggers[0]}</p>
              </div>
            )}
            {patterns.recommendations[0] && (
              <div>
                <p className="text-slate-500 text-xs mb-1">Top Recommendation</p>
                <p className="text-sky-300 text-sm">{patterns.recommendations[0].icon} {patterns.recommendations[0].text}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Recent Entries */}
      <h2 className="text-xl font-semibold mb-4">Recent Entries</h2>
      {recent.length === 0 ? (
        <div className="text-center py-16 text-slate-600">
          <p className="text-4xl mb-3">🌱</p>
          <p>Start your first journal entry to see it here.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {recent.map(e => {
            const m = MOODS.find(m => m.label === e.mood) || MOODS[2];
            return (
              <div key={e._id}
                style={{ borderLeft:`3px solid ${m.color}` }}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex justify-between items-center">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span style={{ color:m.color, background:m.color+'18', borderColor:m.color+'44' }}
                      className="text-xs font-semibold px-2 py-0.5 rounded-full border">
                      {m.emoji} {e.mood}
                    </span>
                    {(e.triggers||[]).slice(0,1).map(t => (
                      <span key={t} className="text-xs text-orange-400 bg-orange-950 px-2 py-0.5 rounded-full">⚡ {t}</span>
                    ))}
                  </div>
                  <p className="font-semibold text-white">{e.title}</p>
                  <p className="text-slate-500 text-xs mt-1">{new Date(e.date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</p>
                </div>
                <span className="text-2xl">{m.emoji}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}