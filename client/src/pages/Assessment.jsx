import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createEntry } from '../services/api';

// PHQ-9 inspired questions
const QUESTIONS = [
  { id:1,  category:'mood',    text:'Little interest or pleasure in doing things you normally enjoy?' },
  { id:2,  category:'mood',    text:'Feeling down, depressed, hopeless or empty?' },
  { id:3,  category:'sleep',   text:'Trouble falling asleep, staying asleep, or sleeping too much?' },
  { id:4,  category:'energy',  text:'Feeling tired, having little energy or feeling exhausted?' },
  { id:5,  category:'eating',  text:'Poor appetite, not eating enough, or overeating?' },
  { id:6,  category:'self',    text:'Feeling bad about yourself or that you are a failure?' },
  { id:7,  category:'focus',   text:'Trouble concentrating on things like reading, work or TV?' },
  { id:8,  category:'anxiety', text:'Feeling nervous, anxious, on edge or unable to relax?' },
  { id:9,  category:'anxiety', text:'Not being able to stop or control worrying?' },
  { id:10, category:'social',  text:'Avoiding social situations or people you care about?' },
];

const OPTIONS = [
  { label:'Not at all',        value:0 },
  { label:'Several days',      value:1 },
  { label:'More than half',    value:2 },
  { label:'Nearly every day',  value:3 },
];

const TIER_COLORS = {
  bronze:   '#cd7f32',
  silver:   '#c0c0c0',
  gold:     '#ffd700',
  platinum: '#e5e4e2',
};

function getResult(score) {
  if (score <= 4)  return { level:'Minimal',  color:'#5dc89f', emoji:'🌿', desc:'Your responses suggest minimal symptoms. Keep maintaining your healthy habits and journaling regularly.', advice:['Continue daily journaling','Maintain your current sleep schedule','Stay connected with friends and family'] };
  if (score <= 9)  return { level:'Mild',     color:'#64b5d6', emoji:'🌊', desc:'Your responses suggest mild symptoms. Self-care and lifestyle adjustments can make a big difference.', advice:['Try 10 minutes of meditation daily','Exercise at least 3 times a week','Limit screen time before bed','Journal your feelings daily'] };
  if (score <= 14) return { level:'Moderate', color:'#f4c542', emoji:'🍂', desc:'Your responses suggest moderate symptoms. Consider speaking with a mental health professional.', advice:['Speak with a trusted friend or family member','Consider consulting a counselor or therapist','Practice deep breathing exercises','Establish a consistent daily routine'] };
  if (score <= 19) return { level:'Moderately Severe', color:'#d98c5f', emoji:'🌑', desc:'Your responses suggest moderately severe symptoms. We strongly recommend professional support.', advice:['Please reach out to a mental health professional','Contact a helpline if you need immediate support','Tell someone you trust how you are feeling','India: iCall — 9152987821'] };
  return { level:'Severe', color:'#ef4444', emoji:'🆘', desc:'Your responses suggest severe symptoms. Please seek professional help as soon as possible.', advice:['Seek professional help immediately','India Helpline: Vandrevala Foundation — 1860-2662-345','iCall: 9152987821','Tell someone close to you right now'] };
}

export default function Assessment() {
  const [step,      setStep]      = useState('intro'); // intro | questions | result
  const [answers,   setAnswers]   = useState({});
  const [current,   setCurrent]   = useState(0);
  const [saving,    setSaving]    = useState(false);
  const navigate = useNavigate();

  const handleAnswer = (value) => {
    const newAnswers = { ...answers, [QUESTIONS[current].id]: value };
    setAnswers(newAnswers);
    if (current < QUESTIONS.length - 1) {
      setCurrent(current + 1);
    } else {
      setStep('result');
    }
  };

  const totalScore = Object.values(answers).reduce((a, b) => a + b, 0);
  const result     = getResult(totalScore);
  const progress   = ((current + 1) / QUESTIONS.length) * 100;

  const saveToJournal = async () => {
    setSaving(true);
    try {
      const categoryScores = {};
      QUESTIONS.forEach(q => {
        categoryScores[q.category] = (categoryScores[q.category] || 0) + (answers[q.id] || 0);
      });

      const moodMap = { Minimal:'Good', Mild:'Okay', Moderate:'Low', 'Moderately Severe':'Difficult', Severe:'Difficult' };

      await createEntry({
        title:   `Mental Health Assessment — ${result.level} (Score: ${totalScore}/30)`,
        content: `Completed a mental health self-assessment today.\n\nResult: ${result.level}\nTotal Score: ${totalScore}/30\n\n${result.desc}\n\nCategory breakdown:\n${Object.entries(categoryScores).map(([k,v]) => `- ${k}: ${v}`).join('\n')}`,
        mood:    moodMap[result.level] || 'Okay',
        sentiment: { label: totalScore <= 9 ? 'POSITIVE' : 'NEGATIVE', score: Math.abs((15 - totalScore) / 15) },
        triggers: totalScore > 9 ? ['Health Concern'] : []
      });
      navigate('/journal');
    } catch (err) {
      console.error(err);
    }
    setSaving(false);
  };

  // ── Intro Screen ──
  if (step === 'intro') return (
    <div className="max-w-2xl mx-auto px-4 py-8 sm:px-6">
      <div className="text-center mb-8">
        <p className="text-5xl mb-4">🧪</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3">Mental Health Assessment</h1>
        <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
          A PHQ-9 inspired self-assessment to help you understand your current mental health.
          Takes about 2 minutes. Your responses are private and encrypted.
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-8 mb-6">
        <p className="text-slate-500 text-xs uppercase tracking-widest mb-4">What this covers</p>
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon:'😔', label:'Mood & Depression' },
            { icon:'😰', label:'Anxiety & Worry' },
            { icon:'😴', label:'Sleep Quality' },
            { icon:'⚡', label:'Energy Levels' },
            { icon:'🎯', label:'Focus & Concentration' },
            { icon:'👥', label:'Social Wellbeing' },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-3 bg-slate-800 rounded-xl p-3">
              <span className="text-xl">{item.icon}</span>
              <span className="text-slate-300 text-sm font-medium">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-amber-950 border border-amber-800 rounded-xl p-4 mb-6">
        <p className="text-amber-400 text-xs font-semibold mb-1">⚠️ Disclaimer</p>
        <p className="text-amber-200 text-xs leading-relaxed">
          This is a self-screening tool only. It is not a clinical diagnosis.
          If you are in crisis, please contact a mental health professional immediately.
        </p>
      </div>

      <button onClick={() => setStep('questions')}
        className="w-full bg-sky-600 hover:bg-sky-700 text-white py-4 rounded-xl font-semibold text-base transition-all">
        Start Assessment →
      </button>
    </div>
  );

  // ── Questions Screen ──
  if (step === 'questions') {
    const q = QUESTIONS[current];
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 sm:px-6">

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-xs text-slate-500 mb-2">
            <span>Question {current + 1} of {QUESTIONS.length}</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div style={{ width:`${progress}%` }}
              className="h-full bg-sky-500 rounded-full transition-all duration-500" />
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 mb-6">
          <p className="text-slate-500 text-xs uppercase tracking-widest mb-4">
            Over the last 2 weeks, how often have you experienced...
          </p>
          <h2 className="text-lg sm:text-xl font-semibold text-white leading-relaxed mb-8">
            {q.text}
          </h2>

          <div className="flex flex-col gap-3">
            {OPTIONS.map(opt => (
              <button key={opt.value} onClick={() => handleAnswer(opt.value)}
                className="flex items-center justify-between p-4 rounded-xl border border-slate-700 hover:border-sky-500 hover:bg-sky-950 text-left transition-all group">
                <span className="text-slate-300 group-hover:text-white text-sm sm:text-base font-medium">
                  {opt.label}
                </span>
                <span className="text-slate-600 group-hover:text-sky-400 text-sm font-bold">
                  {opt.value}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Back button */}
        {current > 0 && (
          <button onClick={() => setCurrent(current - 1)}
            className="text-slate-500 hover:text-white text-sm transition-all">
            ← Previous question
          </button>
        )}
      </div>
    );
  }

  // ── Result Screen ──
  return (
    <div className="max-w-2xl mx-auto px-4 py-8 sm:px-6">
      <div className="text-center mb-8">
        <p className="text-5xl mb-3">{result.emoji}</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">Assessment Complete</h1>
        <p className="text-slate-400 text-sm">Here are your results</p>
      </div>

      {/* Score Card */}
      <div style={{ borderColor: result.color + '44', background: result.color + '11' }}
        className="border rounded-2xl p-6 sm:p-8 mb-6 text-center">
        <p className="text-slate-400 text-xs uppercase tracking-widest mb-2">Your Score</p>
        <p className="text-5xl sm:text-6xl font-bold mb-2" style={{ color: result.color }}>
          {totalScore}
          <span className="text-2xl text-slate-500">/30</span>
        </p>
        <p className="text-xl sm:text-2xl font-semibold mb-4" style={{ color: result.color }}>
          {result.level}
        </p>
        <p className="text-slate-300 text-sm sm:text-base leading-relaxed">{result.desc}</p>
      </div>

      {/* Score Breakdown */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 mb-6">
        <p className="text-slate-500 text-xs uppercase tracking-widest mb-4">Score Breakdown</p>
        <div className="flex flex-col gap-3">
          {QUESTIONS.map(q => {
            const val = answers[q.id] || 0;
            const opt = OPTIONS.find(o => o.value === val);
            return (
              <div key={q.id} className="flex items-start justify-between gap-4">
                <p className="text-slate-400 text-xs sm:text-sm flex-1 leading-relaxed">{q.text}</p>
                <span className={`text-xs font-semibold px-2 py-1 rounded-full flex-shrink-0 ${
                  val === 0 ? 'bg-green-950 text-green-400' :
                  val === 1 ? 'bg-sky-950 text-sky-400' :
                  val === 2 ? 'bg-amber-950 text-amber-400' :
                  'bg-red-950 text-red-400'
                }`}>
                  {opt?.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 mb-6">
        <p className="text-slate-500 text-xs uppercase tracking-widest mb-4">Recommendations</p>
        <div className="flex flex-col gap-3">
          {result.advice.map((a, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="text-sky-400 text-sm flex-shrink-0 mt-0.5">→</span>
              <p className="text-slate-300 text-sm leading-relaxed">{a}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button onClick={saveToJournal} disabled={saving}
          className="flex-1 bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white py-3 rounded-xl font-semibold text-sm sm:text-base transition-all">
          {saving ? 'Saving...' : '💾 Save to Journal'}
        </button>
        <button onClick={() => { setStep('intro'); setAnswers({}); setCurrent(0); }}
          className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-xl font-semibold text-sm sm:text-base transition-all">
          🔄 Retake Assessment
        </button>
        <button onClick={() => navigate('/')}
          className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-xl font-semibold text-sm sm:text-base transition-all">
          🏠 Dashboard
        </button>
      </div>
    </div>
  );
}