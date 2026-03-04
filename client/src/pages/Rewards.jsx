import { useState, useEffect, useMemo } from 'react';
import { getEntries } from '../services/api';
import { calculateBadges, predictNextMood } from '../utils/nlp';

const TIER_STYLES = {
  bronze:   { color:'#cd7f32', bg:'#3d2000', border:'#cd7f3244', label:'Bronze'   },
  silver:   { color:'#c0c0c0', bg:'#1e2133', border:'#c0c0c044', label:'Silver'   },
  gold:     { color:'#ffd700', bg:'#2d2500', border:'#ffd70044', label:'Gold'     },
  platinum: { color:'#e5e4e2', bg:'#1a1f2e', border:'#e5e4e244', label:'Platinum' },
};

const MOOD_COLORS = {
  Joyful:'#f4c542', Good:'#5dc89f', Okay:'#64b5d6', Low:'#d98c5f', Difficult:'#7a6bbf'
};

const ALL_BADGES = [
  { id:'first_entry',  icon:'🌱', title:'First Step',        tier:'bronze',   hint:'Write your first journal entry'          },
  { id:'streak_3',     icon:'🔥', title:'3 Day Streak',       tier:'bronze',   hint:'Journal 3 days in a row'                 },
  { id:'streak_7',     icon:'⚡', title:'Week Warrior',       tier:'silver',   hint:'Journal every day for a week'            },
  { id:'streak_14',    icon:'💎', title:'Fortnight Focus',    tier:'gold',     hint:'14 consecutive days of journaling'       },
  { id:'streak_30',    icon:'👑', title:'Monthly Master',     tier:'platinum', hint:'30 days straight'                        },
  { id:'entries_1',    icon:'✍️', title:'First Words',        tier:'bronze',   hint:'Create your first entry'                 },
  { id:'entries_10',   icon:'📖', title:'Storyteller',        tier:'bronze',   hint:'Write 10 journal entries'                },
  { id:'entries_25',   icon:'📚', title:'Dedicated Writer',   tier:'silver',   hint:'Log 25 entries'                          },
  { id:'entries_50',   icon:'🏆', title:'Journal Champion',   tier:'gold',     hint:'Log 50 entries'                          },
  { id:'entries_100',  icon:'🌟', title:'Century Club',       tier:'platinum', hint:'Log 100 entries'                         },
  { id:'improving',    icon:'📈', title:'On the Rise',        tier:'silver',   hint:'Improve mood over last week'             },
  { id:'positivity',   icon:'☀️', title:'Positivity Pro',    tier:'gold',     hint:'Maintain very positive mood average'     },
  { id:'good_streak',  icon:'🌿', title:'Green Days',         tier:'bronze',   hint:'Log 5 Good or better mood entries'       },
  { id:'aware_1',      icon:'🧠', title:'Self Aware',         tier:'bronze',   hint:'Identify your first stress trigger'      },
  { id:'aware_5',      icon:'🔍', title:'Pattern Finder',     tier:'silver',   hint:'Detect triggers in 5 entries'            },
  { id:'aware_10',     icon:'🎯', title:'Trigger Expert',     tier:'gold',     hint:'10 entries with trigger detection'       },
  { id:'explorer',     icon:'🌈', title:'Emotion Explorer',   tier:'bronze',   hint:'Log 3 different mood types'              },
  { id:'full_range',   icon:'🎭', title:'Full Spectrum',      tier:'silver',   hint:'Log all 5 mood types'                    },
];

export default function Rewards() {
  const [entries, setEntries] = useState([]);
  const [filter,  setFilter]  = useState('all'); // all | earned | locked

  useEffect(() => {
    getEntries().then(r => setEntries(r.data)).catch(console.error);
  }, []);

  const earned    = useMemo(() => calculateBadges(entries), [entries]);
  const earnedIds = new Set(earned.map(b => b.id));
  const prediction = useMemo(() => predictNextMood(entries), [entries]);

  const displayed = ALL_BADGES.filter(b => {
    if (filter === 'earned') return earnedIds.has(b.id);
    if (filter === 'locked') return !earnedIds.has(b.id);
    return true;
  });

  const tierCounts = ['bronze','silver','gold','platinum'].map(tier => ({
    tier,
    total:  ALL_BADGES.filter(b => b.tier === tier).length,
    earned: earned.filter(b => b.tier === tier).length,
    ...TIER_STYLES[tier]
  }));

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:px-6 sm:py-8">
      <h1 className="text-2xl sm:text-3xl font-bold mb-2">Rewards & Predictions</h1>
      <p className="text-slate-400 text-sm mb-6 sm:mb-8">
        Track your achievements and see what tomorrow might bring
      </p>

      {/* Mood Prediction Card */}
      {prediction ? (
        <div className="bg-slate-900 border border-sky-800 rounded-2xl p-5 sm:p-6 mb-6 sm:mb-8">
          <p className="text-sky-400 text-xs uppercase tracking-widest mb-4 font-semibold">
            🔮 Tomorrow's Mood Prediction
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-slate-500 text-xs mb-1">Predicted Mood</p>
              <p className="text-xl sm:text-2xl font-bold" style={{ color: MOOD_COLORS[prediction.mood] }}>
                {prediction.mood}
              </p>
            </div>
            <div>
              <p className="text-slate-500 text-xs mb-1">Score</p>
              <p className="text-xl sm:text-2xl font-bold text-white">
                {prediction.score > 0 ? '+' : ''}{prediction.score}
              </p>
            </div>
            <div>
              <p className="text-slate-500 text-xs mb-1">Confidence</p>
              <p className="text-xl sm:text-2xl font-bold text-white">{prediction.confidence}%</p>
            </div>
            <div>
              <p className="text-slate-500 text-xs mb-1">Trend</p>
              <p className="text-xl sm:text-2xl font-bold" style={{ color: prediction.trend==='rising'?'#5dc89f':prediction.trend==='falling'?'#ef4444':'#64b5d6' }}>
                {prediction.trend==='rising'?'📈 Rising':prediction.trend==='falling'?'📉 Falling':'➡️ Steady'}
              </p>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-800">
            <div className="w-full bg-slate-800 rounded-full h-2">
              <div style={{ width:`${prediction.confidence}%`, background: MOOD_COLORS[prediction.mood] }}
                className="h-full rounded-full transition-all duration-700" />
            </div>
            <p className="text-slate-600 text-xs mt-2">
              Based on {prediction.dataPoints} data points using linear regression
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 mb-6 sm:mb-8 text-center">
          <p className="text-4xl mb-2">🔮</p>
          <p className="text-slate-400 text-sm">Write at least 3 journal entries to unlock mood prediction</p>
        </div>
      )}

      {/* Tier Progress */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 sm:mb-8">
        {tierCounts.map(t => (
          <div key={t.tier} style={{ borderColor: t.border, background: t.bg }}
            className="border rounded-xl p-4 text-center">
            <p style={{ color: t.color }} className="text-xs uppercase tracking-widest font-bold mb-2">
              {t.label}
            </p>
            <p style={{ color: t.color }} className="text-2xl sm:text-3xl font-bold">
              {t.earned}<span className="text-slate-600 text-lg">/{t.total}</span>
            </p>
            <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2">
              <div style={{ width:`${(t.earned/t.total)*100}%`, background: t.color }}
                className="h-full rounded-full transition-all duration-700" />
            </div>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {[
          { key:'all',    label:`All (${ALL_BADGES.length})`    },
          { key:'earned', label:`Earned (${earned.length})`     },
          { key:'locked', label:`Locked (${ALL_BADGES.length - earned.length})` },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
              filter === f.key
                ? 'bg-sky-600 border-sky-500 text-white'
                : 'border-slate-700 text-slate-400 hover:border-slate-500'
            }`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {displayed.map(badge => {
          const isEarned  = earnedIds.has(badge.id);
          const earnedObj = earned.find(b => b.id === badge.id);
          const style     = TIER_STYLES[badge.tier];
          return (
            <div key={badge.id}
              style={isEarned ? { borderColor: style.border, background: style.bg } : {}}
              className={`border rounded-xl sm:rounded-2xl p-4 sm:p-5 text-center transition-all ${
                isEarned ? '' : 'border-slate-800 bg-slate-900 opacity-40 grayscale'
              }`}>
              <div className="text-3xl sm:text-4xl mb-2">
                {isEarned ? badge.icon : '🔒'}
              </div>
              <p style={{ color: isEarned ? style.color : '#475569' }}
                className="text-xs font-bold uppercase tracking-wider mb-1">
                {style.label}
              </p>
              <p className={`text-xs sm:text-sm font-semibold mb-1 ${isEarned ? 'text-white' : 'text-slate-600'}`}>
                {badge.title}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isEarned ? earnedObj?.desc : badge.hint}
              </p>
            </div>
          );
        })}
      </div>

      {earned.length === 0 && filter === 'earned' && (
        <div className="text-center py-16 text-slate-600">
          <p className="text-4xl mb-3">🔒</p>
          <p>No badges earned yet. Start journaling to unlock your first badge!</p>
        </div>
      )}
    </div>
  );
}