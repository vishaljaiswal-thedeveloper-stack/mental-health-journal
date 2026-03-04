import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useState, useEffect } from 'react';
import { createEntry, deleteEntry, getEntries } from '../services/api';
import { analyzeText } from '../utils/nlp';
import { Trash2, Download, Search, Brain } from 'lucide-react';

const MOODS = [
  { label:'Joyful',    emoji:'✨', score: 0.95, color:'#f4c542' },
  { label:'Good',      emoji:'🌿', score: 0.65, color:'#5dc89f' },
  { label:'Okay',      emoji:'🌊', score: 0.10, color:'#64b5d6' },
  { label:'Low',       emoji:'🍂', score:-0.45, color:'#d98c5f' },
  { label:'Difficult', emoji:'🌑', score:-0.80, color:'#7a6bbf' },
];

export default function Journal() {
  const [entries,     setEntries]     = useState([]);
  const [title,       setTitle]       = useState('');
  const [content,     setContent]     = useState('');
  const [mood,        setMood]        = useState(null);
  const [loading,     setLoading]     = useState(false);
  const [success,     setSuccess]     = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMood,  setFilterMood]  = useState('All');
  const [nlpPreview,  setNlpPreview]  = useState(null);

  const load = () => getEntries().then(r => setEntries(r.data)).catch(console.error);
  useEffect(() => { load(); }, []);

  // Live NLP preview as user types
  useEffect(() => {
    if (content.trim().length > 20) {
      const result = analyzeText(content);
      setNlpPreview(result);
      // Auto-suggest mood
      if (!mood) setMood(result.mood);
    } else {
      setNlpPreview(null);
    }
  }, [content]);

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const charCount = content.length;

  const handleSave = async () => {
    if (!title.trim() || !content.trim() || !mood) return;
    setLoading(true);
    try {
      const analysis = analyzeText(content);
      const moodObj  = MOODS.find(m => m.label === mood);
      await createEntry({
        title, content, mood,
        sentiment: { label: analysis.label, score: Math.abs(analysis.score) },
        triggers:  analysis.triggers,
      });
      setTitle(''); setContent(''); setMood(null); setNlpPreview(null);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      await load();
    } catch (err) {
      console.error('Save failed:', err);
      alert('Failed to save. Is your backend running on port 5000?');
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    try { await deleteEntry(id); await load(); }
    catch (err) { console.error('Delete failed:', err); }
  };

  // Filter + Search
  const filteredEntries = entries.filter(e => {
    const matchesMood   = filterMood === 'All' || e.mood === filterMood;
    const matchesSearch = !searchQuery ||
      e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesMood && matchesSearch;
  });

  // Therapist PDF Export
  const exportTherapistPDF = () => {
    const doc  = new jsPDF();
    const now  = new Date();
    const W    = doc.internal.pageSize.width;

    // ── Cover Header ──
    doc.setFillColor(14, 165, 233);
    doc.rect(0, 0, W, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.text('Mental Health Journal Report', 14, 16);
    doc.setFontSize(9);
    doc.text('Confidential — For Clinical Use', 14, 24);
    doc.text(`Generated: ${now.toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}`, 14, 31);
    doc.text(`Total Entries Analyzed: ${entries.length}`, 14, 37);

    // ── Section 1: Mood Summary ──
    doc.setTextColor(30, 30, 30);
    doc.setFontSize(13);
    doc.text('1. Mood Summary', 14, 52);
    doc.setDrawColor(14, 165, 233);
    doc.line(14, 54, W - 14, 54);

    const moodCounts = {};
    entries.forEach(e => { moodCounts[e.mood] = (moodCounts[e.mood] || 0) + 1; });
    const moodRows = Object.entries(moodCounts).map(([mood, count]) => [
      mood, count, `${((count / entries.length) * 100).toFixed(1)}%`
    ]);

    autoTable(doc, {
      startY: 58,
      head: [['Mood', 'Frequency', 'Percentage']],
      body: moodRows,
      headStyles: { fillColor: [14, 165, 233] },
      margin: { left: 14, right: 14 },
    });

    // ── Section 2: Trigger Analysis ──
    const triggerCounts = {};
    entries.forEach(e => (e.triggers || []).forEach(t => {
      triggerCounts[t] = (triggerCounts[t] || 0) + 1;
    }));
    const triggerRows = Object.entries(triggerCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([t, c]) => [t, c, `${((c / entries.length) * 100).toFixed(1)}% of entries`]);

    let afterY = doc.lastAutoTable.finalY + 12;
    doc.setFontSize(13);
    doc.setTextColor(30, 30, 30);
    doc.text('2. Stress Trigger Analysis', 14, afterY);
    doc.line(14, afterY + 2, W - 14, afterY + 2);

    if (triggerRows.length > 0) {
      autoTable(doc, {
        startY: afterY + 6,
        head: [['Trigger Category', 'Occurrences', 'Prevalence']],
        body: triggerRows,
        headStyles: { fillColor: [239, 68, 68] },
        margin: { left: 14, right: 14 },
      });
    } else {
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text('No significant stress triggers detected.', 14, afterY + 12);
    }

    // ── Section 3: Entry Log ──
    doc.addPage();
    doc.setFillColor(14, 165, 233);
    doc.rect(0, 0, W, 14, 'F');
    doc.setTextColor(255);
    doc.setFontSize(11);
    doc.text('3. Full Journal Entry Log', 14, 10);

    autoTable(doc, {
      startY: 20,
      head: [['Date', 'Title', 'Mood', 'Triggers', 'Entry']],
      body: entries.map(e => [
        new Date(e.date).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }),
        e.title,
        e.mood || 'N/A',
        (e.triggers || []).join(', ') || 'None',
        e.content.length > 120 ? e.content.slice(0, 120) + '...' : e.content
      ]),
      headStyles:  { fillColor: [51, 65, 85] },
      bodyStyles:  { fontSize: 8, textColor: 50 },
      alternateRowStyles: { fillColor: [245, 247, 250] },
      columnStyles: {
        0: { cellWidth: 22 },
        1: { cellWidth: 32 },
        2: { cellWidth: 20 },
        3: { cellWidth: 30 },
        4: { cellWidth: 'auto' }
      },
      margin: { left: 14, right: 14 },
    });

    // ── Section 4: Clinical Notes ──
    doc.addPage();
    doc.setFillColor(14, 165, 233);
    doc.rect(0, 0, W, 14, 'F');
    doc.setTextColor(255);
    doc.setFontSize(11);
    doc.text('4. Clinical Notes & Recommendations', 14, 10);

    const MOODS_LIST = [
      { label:'Joyful', score:0.95 }, { label:'Good', score:0.65 },
      { label:'Okay', score:0.10 },   { label:'Low', score:-0.45 },
      { label:'Difficult', score:-0.80 },
    ];
    const avgScore = entries.length
      ? entries.reduce((s, e) => s + (MOODS_LIST.find(m => m.label === e.mood)?.score ?? 0), 0) / entries.length
      : 0;

    doc.setTextColor(30);
    doc.setFontSize(10);
    const notes = [
      `Average mood score: ${avgScore.toFixed(2)} (range: -1.0 to +1.0)`,
      `Most frequent mood: ${Object.entries(moodCounts).sort((a,b)=>b[1]-a[1])[0]?.[0] || 'N/A'}`,
      `Top stress trigger: ${Object.entries(triggerCounts).sort((a,b)=>b[1]-a[1])[0]?.[0] || 'None detected'}`,
      `Journal consistency: ${entries.length} entries logged`,
      '',
      'Disclaimer: This report is generated by an automated journaling tool.',
      'It is not a substitute for professional mental health diagnosis or treatment.',
      'Please consult a licensed mental health professional for clinical assessment.',
    ];
    notes.forEach((note, i) => {
      doc.text(note, 14, 24 + i * 8);
    });

    // Footer on all pages
    const pages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i);
      doc.setFontSize(7);
      doc.setTextColor(180);
      doc.text(
        `MH Journal — Confidential Clinical Report · Page ${i} of ${pages}`,
        14, doc.internal.pageSize.height - 8
      );
    }

    doc.save(`mhj-therapist-report-${now.toISOString().slice(0,10)}.pdf`);
  };

  const canSave = title.trim() && content.trim() && mood && !loading;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:px-6 sm:py-8">

      {/* Success Banner */}
      {success && (
        <div className="bg-green-950 border border-green-700 rounded-xl p-4 mb-6 flex items-center gap-3">
          <span className="text-green-400 text-lg">✅</span>
          <p className="text-green-300 font-semibold">Entry saved & encrypted successfully!</p>
        </div>
      )}

      {/* New Entry Form */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 lg:p-8 mb-8 sm:mb-10">
        <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">New Entry</h2>

        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Give this moment a title..."
          className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white mb-4 outline-none focus:border-slate-600 transition-colors"
        />

        {/* Textarea */}
        <div className="relative mb-4">
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Write freely — NLP will auto-detect your mood as you type..."
            rows={7}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white outline-none resize-none leading-relaxed focus:border-slate-600 transition-colors"
          />
          {content.length > 0 && (
            <div className="absolute bottom-3 right-4 flex gap-3 text-xs text-slate-600 pointer-events-none">
              <span>{wordCount} words</span>
              <span>·</span>
              <span>{charCount} chars</span>
            </div>
          )}
        </div>

        {/* Live NLP Preview */}
        {nlpPreview && (
          <div className="bg-slate-950 border border-slate-700 rounded-xl p-4 mb-4">
            <div className="flex items-center gap-2 mb-3">
              <Brain size={15} className="text-sky-400" />
              <p className="text-sky-400 text-xs font-semibold uppercase tracking-widest">NLP Analysis</p>
              <span className="text-slate-600 text-xs ml-auto">Confidence: {nlpPreview.confidence}%</span>
            </div>
            <div className="flex flex-wrap gap-3 mb-3">
              <div className="bg-slate-900 rounded-lg px-3 py-2">
                <p className="text-slate-500 text-xs mb-1">Detected Mood</p>
                <p className="text-white font-semibold text-sm">
                  {MOODS.find(m => m.label === nlpPreview.mood)?.emoji} {nlpPreview.mood}
                </p>
              </div>
              <div className="bg-slate-900 rounded-lg px-3 py-2">
                <p className="text-slate-500 text-xs mb-1">Sentiment Score</p>
                <p className={`font-semibold text-sm ${nlpPreview.score >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {nlpPreview.score >= 0 ? '+' : ''}{nlpPreview.score.toFixed(2)}
                </p>
              </div>
              {nlpPreview.triggers.length > 0 && (
                <div className="bg-slate-900 rounded-lg px-3 py-2">
                  <p className="text-slate-500 text-xs mb-1">Stress Triggers</p>
                  <p className="text-orange-400 font-semibold text-sm">{nlpPreview.triggers.join(', ')}</p>
                </div>
              )}
            </div>
            {nlpPreview.summary && (
              <p className="text-slate-400 text-xs leading-relaxed">{nlpPreview.summary}</p>
            )}
          </div>
        )}

        {/* Mood Selector */}
        <div className="mb-4">
          <p className="text-slate-500 text-xs uppercase tracking-widest mb-3">
            Mood
            {nlpPreview && <span className="text-sky-600 ml-2 normal-case">(auto-suggested by NLP — you can override)</span>}
          </p>
          <div className="flex gap-2 sm:gap-3 flex-wrap">
            {MOODS.map(m => (
              <button
                key={m.label}
                onClick={() => setMood(m.label)}
                style={mood === m.label ? { borderColor: m.color, color: m.color, background: m.color + '22' } : {}}
                className={`px-4 py-2 rounded-full text-sm font-semibold border transition-all ${
                  mood === m.label ? 'scale-105' : 'border-slate-700 text-slate-400 hover:border-slate-500'
                }`}
              >
                {m.emoji} {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Encryption notice */}
        <p className="text-slate-700 text-xs mb-4">🔐 Your entry will be AES-encrypted before saving</p>

        {(!title.trim() || !content.trim() || !mood) && (
          <p className="text-slate-600 text-xs mb-4">
            {!title.trim() && '· Add a title  '}
            {!content.trim() && '· Add some content  '}
            {!mood && '· Select a mood'}
          </p>
        )}

        <button onClick={handleSave} disabled={!canSave} className="w-full sm:w-auto bg-sky-600 hover:bg-sky-700 disabled:opacity-40 disabled:cursor-not-allowed text-white px-6 sm:px-8 py-3 rounded-xl font-semibold transition-all text-sm sm:text-base">
          {loading ? 'Encrypting & Saving...' : 'Save Entry →'}
        </button>
      </div>

      {/* Entries Header */}
      <div className="flex flex-col gap-4 mb-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">
            All Entries
            <span className="text-slate-600 font-normal text-base ml-2">
              ({filteredEntries.length}{filteredEntries.length !== entries.length ? ` of ${entries.length}` : ''})
            </span>
          </h2>
          {entries.length > 0 && (
            <button
              onClick={exportTherapistPDF}
              className="flex items-center gap-2 bg-emerald-800 hover:bg-emerald-700 text-emerald-300 px-5 py-2 rounded-xl text-sm font-semibold transition-all"
            >
              <Download size={15} /> Therapist PDF
            </button>
          )}
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by title or content..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-white text-sm outline-none focus:border-slate-600 transition-colors"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white text-xs">✕</button>
          )}
        </div>

        {/* Mood filter */}
        <div className="flex gap-2 flex-wrap">
          {['All', ...MOODS.map(m => m.label)].map(label => {
            const moodObj = MOODS.find(m => m.label === label);
            const active  = filterMood === label;
            return (
              <button
                key={label}
                onClick={() => setFilterMood(label)}
                style={active && moodObj ? { borderColor: moodObj.color, color: moodObj.color, background: moodObj.color + '22' } : {}}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                  active && !moodObj ? 'bg-sky-600 border-sky-500 text-white' : !active ? 'border-slate-700 text-slate-500 hover:border-slate-500' : ''
                }`}
              >
                {moodObj ? `${moodObj.emoji} ${label}` : label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Entries List */}
      {filteredEntries.length === 0 ? (
        <div className="text-center py-20 text-slate-600">
          {entries.length === 0 ? (
            <><p className="text-4xl mb-3">✍️</p><p>No entries yet. Write your first one above.</p></>
          ) : (
            <><p className="text-4xl mb-3">🔍</p><p>No entries match your search or filter.</p>
              <button onClick={() => { setSearchQuery(''); setFilterMood('All'); }} className="mt-4 text-sky-400 hover:text-sky-300 text-sm">Clear filters</button>
            </>
          )}
        </div>
      ) : (
        filteredEntries.map(e => {
          const moodObj = MOODS.find(m => m.label === e.mood);
          const wc = e.content.trim().split(/\s+/).length;
          return (
            <div key={e._id}
              style={{ borderLeft: `3px solid ${moodObj?.color ?? '#334155'}` }}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-4"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    {moodObj && (
                      <span style={{ color: moodObj.color, background: moodObj.color + '18', borderColor: moodObj.color + '44' }}
                        className="text-xs font-semibold px-3 py-1 rounded-full border">
                        {moodObj.emoji} {e.mood}
                      </span>
                    )}
                    <span className="text-slate-500 text-xs">
                      {new Date(e.date).toLocaleDateString('en-US', { weekday:'short', month:'long', day:'numeric', hour:'numeric', minute:'2-digit' })}
                    </span>
                    <span className="text-slate-700 text-xs">{wc} words</span>
                    <span className="text-slate-700 text-xs">🔐 encrypted</span>
                  </div>
                  <p className="font-bold text-lg mb-2">{e.title}</p>
                  <p className="text-slate-400 text-sm leading-relaxed mb-3">{e.content}</p>

                  {/* Triggers */}
                  {(e.triggers || []).length > 0 && (
                    <div className="flex gap-2 flex-wrap">
                      {e.triggers.map(t => (
                        <span key={t} className="text-xs bg-orange-950 text-orange-400 border border-orange-900 px-2 py-1 rounded-full">
                          ⚡ {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <button onClick={() => handleDelete(e._id)} className="text-slate-600 hover:text-red-500 ml-6 mt-1 transition-colors flex-shrink-0">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}