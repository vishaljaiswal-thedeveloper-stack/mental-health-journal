import { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { getEntries } from '../services/api';
import { format, subDays, isAfter } from 'date-fns';

const MOODS = [
  { label:'Joyful', score:0.95, color:'#f4c542' },
  { label:'Good',   score:0.65, color:'#5dc89f' },
  { label:'Okay',   score:0.10, color:'#64b5d6' },
  { label:'Low',    score:-0.45,color:'#d98c5f' },
  { label:'Difficult',score:-0.80,color:'#7a6bbf'},
];

export default function Analytics() {
  const [entries, setEntries] = useState([]);
  const [range,   setRange]   = useState(30);

  useEffect(() => { getEntries().then(r => setEntries(r.data)).catch(console.error); }, []);

  // Filter to selected range
  const rangeEntries = useMemo(() => {
    const cutoff = subDays(new Date(), range);
    return entries.filter(e => isAfter(new Date(e.date), cutoff));
  }, [entries, range]);

  // Daily averages for line chart
  const chartData = useMemo(() => {
    const byDay = {};
    rangeEntries.forEach(e => {
      const day   = format(new Date(e.date), 'dd MMM');
      const score = MOODS.find(m => m.label === e.mood)?.score ?? 0;
      if (!byDay[day]) byDay[day] = { scores:[], date: new Date(e.date) };
      byDay[day].scores.push(score);
    });
    return Object.entries(byDay)
      .sort((a, b) => a[1].date - b[1].date)
      .map(([date, { scores }]) => ({
        date,
        mood: parseFloat((scores.reduce((a,b)=>a+b,0) / scores.length).toFixed(2)),
        entries: scores.length
      }));
  }, [rangeEntries]);

  // Trigger frequency for bar chart
  const triggerData = useMemo(() => {
    const counts = {};
    rangeEntries.forEach(e => (e.triggers||[]).forEach(t => { counts[t] = (counts[t]||0)+1; }));
    return Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([name, count]) => ({ name, count }));
  }, [rangeEntries]);

  // Mood distribution
  const moodDist = useMemo(() => {
    const counts = {};
    rangeEntries.forEach(e => { counts[e.mood] = (counts[e.mood]||0)+1; });
    return MOODS.map(m => ({ ...m, count: counts[m.label]||0 }));
  }, [rangeEntries]);

  const avg = chartData.length
    ? (chartData.reduce((s,d) => s+d.mood, 0) / chartData.length).toFixed(2)
    : null;

  // Weekly insight
  const weeklyInsight = useMemo(() => {
    const last7 = entries.filter(e => isAfter(new Date(e.date), subDays(new Date(), 7)));
    if (!last7.length) return null;
    const moodCounts = {};
    last7.forEach(e => { moodCounts[e.mood] = (moodCounts[e.mood]||0)+1; });
    const top = Object.entries(moodCounts).sort((a,b)=>b[1]-a[1])[0];
    const triggers = {};
    last7.forEach(e => (e.triggers||[]).forEach(t => { triggers[t] = (triggers[t]||0)+1; }));
    const topTrigger = Object.entries(triggers).sort((a,b)=>b[1]-a[1])[0];
    return { mood: top?.[0], moodCount: top?.[1], trigger: topTrigger?.[0], total: last7.length };
  }, [entries]);

  return (
   <div className="max-w-5xl mx-auto px-4 py-6 sm:px-6 sm:py-8">
      <h1 className="text-2xl sm:text-3xl font-bold mb-2">Mood Analytics</h1>
      <p className="text-slate-500 mb-6 sm:mb-8 text-sm sm:text-base">Emotional trend analysis based on your journal entries</p>

      {/* Weekly Insight Card */}
      {weeklyInsight && (
        <div className="bg-sky-950 border border-sky-800 rounded-2xl p-6 mb-8">
          <p className="text-sky-400 text-xs uppercase tracking-widest mb-2 font-semibold">📊 Weekly Insight</p>
          <p className="text-white text-lg font-semibold mb-1">
            This week you felt <span className="text-sky-300">{weeklyInsight.mood}</span> most often
            ({weeklyInsight.moodCount} of {weeklyInsight.total} entries)
          </p>
          {weeklyInsight.trigger && (
            <p className="text-slate-400 text-sm">
              Top stress trigger: <span className="text-orange-400 font-semibold">{weeklyInsight.trigger}</span>
            </p>
          )}
        </div>
      )}

      {/* Range Selector */}
       <div className="flex gap-2 sm:gap-3 mb-6 sm:mb-8 flex-wrap">
        {[7, 14, 30, 90].map(d => (
          <button key={d} onClick={() => setRange(d)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
              range === d ? 'bg-sky-600 border-sky-500 text-white' : 'border-slate-700 text-slate-400 hover:border-slate-500'
            }`}>
            {d} days
          </button>
        ))}
      </div>

      {rangeEntries.length < 2 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center text-slate-500">
          <p className="text-4xl mb-3">◎</p>
          <p>Add at least 2 entries in this range to see trends.</p>
        </div>
      ) : (
        <>
          {/* Happiness Line Chart */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-4 sm:mb-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-widest mb-1">Happiness Over {range} Days</p>
                {avg && (
                  <p className="text-2xl font-bold" style={{ color: avg > 0 ? '#5dc89f' : '#d98c5f' }}>
                    Avg: {avg > 0 ? '+' : ''}{avg}
                  </p>
                )}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={220} className="sm:!h-72">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#475569" tick={{ fontSize:11 }} />
                <YAxis domain={[-1, 1]} stroke="#475569" tick={{ fontSize:11 }} />
                <Tooltip
                  contentStyle={{ background:'#0f172a', border:'1px solid #1e293b', borderRadius:8 }}
                  formatter={(v) => [v, 'Mood Score']}
                />
                <Line type="monotone" dataKey="mood" stroke="#38bdf8" strokeWidth={2.5}
                  dot={{ r:4, fill:'#38bdf8', stroke:'#0f172a', strokeWidth:2 }}
                  activeDot={{ r:6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Anxiety Triggers Bar Chart */}
          {triggerData.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-4 sm:mb-6">
              <p className="text-slate-500 text-xs uppercase tracking-widest mb-1">Anxiety Trigger Frequency</p>
              <p className="text-white font-semibold mb-6">What's stressing you most?</p>
              <ResponsiveContainer width="100%" height={180} className="sm:!h-56">
                <BarChart data={triggerData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#475569" tick={{ fontSize:10 }} />
                  <YAxis stroke="#475569" tick={{ fontSize:10 }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ background:'#0f172a', border:'1px solid #1e293b', borderRadius:8 }}
                    formatter={(v) => [v, 'Occurrences']}
                  />
                  <Bar dataKey="count" fill="#f97316" radius={[6,6,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Mood Distribution */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <p className="text-slate-500 text-xs uppercase tracking-widest mb-4">Mood Distribution</p>
            <div className="flex flex-col gap-3">
              {moodDist.map(m => (
                <div key={m.label} className="flex items-center gap-3">
                  <span className="w-24 text-xs font-semibold" style={{ color:m.color }}>{m.emoji} {m.label}</span>
                  <div className="flex-1 h-3 bg-slate-800 rounded-full overflow-hidden">
                    <div style={{ width: rangeEntries.length ? `${(m.count/rangeEntries.length)*100}%` : '0%', background: m.color }}
                      className="h-full rounded-full transition-all duration-700" />
                  </div>
                  <span className="text-slate-500 text-xs w-6 text-right">{m.count}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}