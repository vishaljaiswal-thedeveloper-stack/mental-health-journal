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

  useEffect(() => {
    getEntries().then(r => setEntries(r.data)).catch(console.error);
  }, []);

  const avg = useMemo(() => {
    if (!entries.length) return null;
    return entries.reduce((s,e) => s+(MOODS.find(m=>m.label===e.mood)?.score??0),0) / entries.length;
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

  const weekCount = useMemo(() =>
    entries.filter(e => isAfter(new Date(e.date), subDays(new Date(), 7))).length
  , [entries]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:px-6 sm:py-8">
      <p className="text-slate-500 text-xs sm:text-sm mb-1 uppercase tracking-widest">
        {new Date().toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' })}
      </p>
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-6 sm:mb-8">
        Good {new Date().getHours()<12?'morning':new Date().getHours()<17?'afternoon':'evening'} ✦
      </h1>

      {/* Stats Grid — 2 cols mobile, 4 cols desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
        {[
          { label:'Total Entries',  value: entries.length,                    icon:'📝', color:'#e8e3d5' },
          { label:'Avg Mood',       value: avg!==null ? avg.toFixed(2) : '—', icon:'💫', color: moodColor },
          { label:'Streak',         value: `${streak}d`,                      icon:'🔥', color:'#f97316' },
          { label:'This Week',      value: weekCount,                         icon:'📅', color:'#7dd3fc' },
        ].map(c => (
          <div key={c.label} className="bg-slate-900 border border-slate-800 rounded-xl sm:rounded-2xl p-4 sm:p-5">
            <div className="flex justify-between items-start mb-2">
              <p className="text-slate-500 text-xs uppercase tracking-widest leading-tight">{c.label}</p>
              <span className="text-lg sm:text-xl">{c.icon}</span>
            </div>
            <p className="text-2xl sm:text-3xl font-bold" style={{ color: c.color }}>{c.value}</p>
          </div>
        ))}
      </div>

      {/* Pattern Insights */}
      {entries.length >= 3 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8">
          <p className="text-slate-500 text-xs uppercase tracking-widest mb-4 font-semibold">🧠 Pattern Insights</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <p className="text-slate-500 text-xs mb-1">Mood Trend</p>
              <p className="font-semibold text-sm sm:text-base" style={{ color: patterns.moodTrend==='improving'?'#5dc89f':patterns.moodTrend==='declining'?'#ef4444':'#64b5d6' }}>
                {patterns.moodTrend==='improving'?'📈 Improving':patterns.moodTrend==='declining'?'📉 Declining':'➡️ Stable'}
              </p>
            </div>
            {patterns.topTriggers.length > 0 && (
              <div>
                <p className="text-slate-500 text-xs mb-1">Top Stress Trigger</p>
                <p className="text-orange-400 font-semibold text-sm sm:text-base">⚡ {patterns.topTriggers[0]}</p>
              </div>
            )}
            {patterns.recommendations[0] && (
              <div>
                <p className="text-slate-500 text-xs mb-1">Top Recommendation</p>
                <p className="text-sky-300 text-xs sm:text-sm leading-relaxed">
                  {patterns.recommendations[0].icon} {patterns.recommendations[0].text}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Recent Entries */}
      <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Recent Entries</h2>
      {recent.length === 0 ? (
        <div className="text-center py-12 sm:py-16 text-slate-600">
          <p className="text-4xl mb-3">🌱</p>
          <p className="text-sm sm:text-base">Start your first journal entry to see it here.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {recent.map(e => {
            const m = MOODS.find(m => m.label === e.mood) || MOODS[2];
            return (
              <div key={e._id}
                style={{ borderLeft:`3px solid ${m.color}` }}
                className="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-4 flex justify-between items-center gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span style={{ color:m.color, background:m.color+'18', borderColor:m.color+'44' }}
                      className="text-xs font-semibold px-2 py-0.5 rounded-full border flex-shrink-0">
                      {m.emoji} {e.mood}
                    </span>
                    {(e.triggers||[]).slice(0,1).map(t => (
                      <span key={t} className="text-xs text-orange-400 bg-orange-950 px-2 py-0.5 rounded-full flex-shrink-0">
                        ⚡ {t}
                      </span>
                    ))}
                  </div>
                  <p className="font-semibold text-white text-sm sm:text-base truncate">{e.title}</p>
                  <p className="text-slate-500 text-xs mt-1">
                    {new Date(e.date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
                  </p>
                </div>
                <span className="text-xl sm:text-2xl flex-shrink-0">{m.emoji}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}