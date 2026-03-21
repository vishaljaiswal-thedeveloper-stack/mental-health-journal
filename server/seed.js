require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const CryptoJS = require('crypto-js');

const KEY = process.env.ENCRYPTION_KEY || 'fallback_key_32chars_minimum!!';
const encrypt = (text) => CryptoJS.AES.encrypt(text, KEY).toString();

// ── Models ──────────────────────────────────────────────────────────────────
const userSchema = new mongoose.Schema({
  name:      String,
  email:     String,
  password:  String,
  createdAt: { type: Date, default: Date.now }
});
const entrySchema = new mongoose.Schema({
  userId:    mongoose.Schema.Types.ObjectId,
  title:     String,
  content:   String,
  mood:      String,
  date:      Date,
  sentiment: { label: String, score: Number },
  triggers:  [String]
});

const User  = mongoose.model('User',  userSchema);
const Entry = mongoose.model('Entry', entrySchema);

// ── 45 Days of Real Journal Entries ─────────────────────────────────────────
const entries = [
  // JANUARY 2026
  {
    date: '2026-01-15', mood: 'Good', triggers: [],
    title: 'Fresh start to the new year',
    content: 'Finally sitting down to journal after weeks of telling myself I would. The new year feels like a genuine reset this time. Woke up early, made chai, and just sat with my thoughts for a while. Feeling motivated and hopeful about what this year might bring. Going to try to be more consistent with my habits — sleep, exercise, journaling. Small steps.'
  },
  {
    date: '2026-01-16', mood: 'Joyful', triggers: [],
    title: 'Called home and felt so much better',
    content: 'Had a long call with mom and dad today. We talked for almost two hours — about everything and nothing. Dad cracked his usual terrible jokes and I laughed harder than I have in weeks. Mom made me promise to eat properly. I feel so grateful for them. Also went for a morning walk which was refreshing. The air was cold but clean. Feeling genuinely happy and energized today.'
  },
  {
    date: '2026-01-17', mood: 'Okay', triggers: ['Work Stress'],
    title: 'Work picking up already',
    content: 'The project deadline is coming up faster than expected. Had three back to back meetings today and by the end I felt completely drained. My boss added two new tasks to my plate without removing anything. I am trying to stay calm but the workload is building. Had a decent evening though — cooked dinner myself and read for 30 minutes before bed. That helped a little.'
  },
  {
    date: '2026-01-18', mood: 'Good', triggers: [],
    title: 'Meditation is actually working',
    content: 'Did 10 minutes of guided meditation this morning before opening my laptop. It genuinely changed the tone of my whole day. Felt more focused, less reactive during meetings. Finished two pending tasks and left work on time. Had a healthy meal for dinner. I want to make meditation a daily non-negotiable. Today felt balanced and productive.'
  },
  {
    date: '2026-01-19', mood: 'Low', triggers: ['Sleep Issues', 'Work Stress'],
    title: 'Could not sleep and paid for it',
    content: 'Lay awake until 2am with my mind running through the project presentation. Every time I tried to sleep my brain would jump to something I forgot to do. Woke up at 6am exhausted. The whole day felt like I was moving through water. Made mistakes in a report that I had to redo. Feel guilty and frustrated with myself. Need to figure out how to switch off at night.'
  },
  {
    date: '2026-01-20', mood: 'Okay', triggers: ['Work Stress'],
    title: 'Getting through it',
    content: 'Still tired from yesterday but pushed through. Submitted the report on time. Boss seemed satisfied which was a relief. Did not do anything special in the evening — just watched something on Netflix and had an early dinner. Not a great day but not a terrible one either. Tomorrow I will try to sleep earlier and do some exercise.'
  },
  {
    date: '2026-01-21', mood: 'Good', triggers: [],
    title: 'Rest day well spent',
    content: 'No work today. Slept until 8am which felt luxurious. Went for a long walk in the morning, listened to a podcast about habits and got some good ideas. Read 40 pages of my book in the afternoon. Cooked a proper meal — dal, rice, sabzi. Called my friend Rahul and we talked for an hour. Feeling refreshed and grateful. These slow days are important.'
  },
  {
    date: '2026-01-22', mood: 'Good', triggers: [],
    title: 'Productive and calm',
    content: 'Good work day. Clear head, got through my task list efficiently. My colleague Priya complimented my presentation structure which felt really good. Had lunch away from my desk for once. Evening was calm — meditation, dinner, some reading. Streak of decent days building up. Feeling confident and content.'
  },
  {
    date: '2026-01-23', mood: 'Difficult', triggers: ['Work Stress', 'Sleep Issues', 'Social Anxiety'],
    title: 'Everything hit at once today',
    content: 'One of those days where everything goes wrong simultaneously. Missed an important deadline because of a miscommunication. Boss called me out in front of the team which was humiliating. Could not focus for the rest of the day. Then had to attend a team dinner in the evening and felt completely out of place — anxious the whole time, did not know what to say. Came home exhausted and could not sleep. Feeling worthless and overwhelmed. I know this will pass but right now it feels very heavy.'
  },
  {
    date: '2026-01-24', mood: 'Low', triggers: ['Work Stress'],
    title: 'Still recovering from yesterday',
    content: 'Woke up with that heavy feeling still sitting on my chest. Work was tense. My boss did not say much which somehow felt worse than if he had said something. I kept replaying the meeting in my head. Tried to meditate but could not focus. Had a small appetite. Watched TV in the evening without really watching it. Hoping tomorrow is lighter.'
  },
  {
    date: '2026-01-25', mood: 'Okay', triggers: [],
    title: 'Slowly coming back',
    content: 'A quieter day at work. No major incidents. Had a 1-on-1 with my manager and he was actually constructive rather than critical. That helped reset things a little. Ate properly today which I had not done in two days. Did a short walk in the evening. Not back to good yet but definitely moving in the right direction. Small wins.'
  },
  {
    date: '2026-01-26', mood: 'Joyful', triggers: [],
    title: 'Republic Day and a wonderful afternoon',
    content: 'National holiday so no work. Went to a local event with friends in the morning — lots of energy and patriotic spirit. Had a fantastic lunch together at a dhaba nearby. Laughed so much my stomach hurt. In the afternoon came home and just relaxed completely. Called my parents and wished them. Feeling so full of gratitude and joy today. Days like this remind me what life is about.'
  },
  {
    date: '2026-01-27', mood: 'Good', triggers: [],
    title: 'Riding the good energy',
    content: 'Still feeling the warmth from yesterday. Work felt manageable today. Completed everything on my list with time to spare. Did 20 minutes of exercise in the evening — first time in a week. Cooked a healthy dinner. Journaling has been really helpful this month. I can actually track how my mood shifts and what causes it. Going to keep this up.'
  },
  {
    date: '2026-01-28', mood: 'Good', triggers: ['Work Stress'],
    title: 'Busy but in control',
    content: 'Heavy workload today but I managed it well. Prioritized my tasks in the morning and worked through them systematically. Had one stressful client call but handled it calmly. Felt proud of how I managed my reactions. Evening was good — read, had dinner, did some stretching. Feeling capable and in control even when things get busy.'
  },
  {
    date: '2026-01-29', mood: 'Okay', triggers: ['Sleep Issues'],
    title: 'Sleep still not great',
    content: 'Woke up a few times in the night. Not sure why — no particular stress but my mind kept drifting. Felt groggy through the morning. Coffee helped but the afternoon slump was real. Work was fine, nothing dramatic. Need to be more disciplined about no screens before bed. Going to try reading instead of my phone tonight. Fingers crossed.'
  },
  {
    date: '2026-01-30', mood: 'Good', triggers: [],
    title: 'Better sleep, better day',
    content: 'Read before bed last night instead of scrolling and actually slept well. What a difference. Woke up refreshed for the first time in days. Work was productive, had a good collaboration session with my team. Evening walk was lovely — the weather was perfect. Feeling optimistic. Small habit changes really do compound.'
  },
  {
    date: '2026-01-31', mood: 'Good', triggers: [],
    title: 'Closing January strong',
    content: 'Last day of January. Reflecting on the month — it had real highs and some difficult lows. The journaling has been incredibly valuable. I can see my patterns now. Work stress and sleep are connected for me. Social situations still make me anxious sometimes. But overall I am more self-aware than I was 31 days ago. February, let us go.'
  },

  // FEBRUARY 2026
  {
    date: '2026-02-01', mood: 'Joyful', triggers: [],
    title: 'New month energy is real',
    content: 'February 1st and I feel genuinely excited. Something about a new month feels like a fresh page. Meditated for 15 minutes this morning. Had a great breakfast. Work was smooth. In the evening I started a new book that a colleague recommended. It is already brilliant. Called Rahul and we made plans for the weekend. Feeling grateful, hopeful and energized. This is the version of me I want to be consistently.'
  },
  {
    date: '2026-02-02', mood: 'Good', triggers: [],
    title: 'Consistent habits paying off',
    content: 'Third week of consistent morning meditation. I genuinely notice the difference on days I do it versus days I skip it. More patient in meetings, less reactive to small stressors. Work was busy but I handled it well. Had a healthy lunch. Evening was calm and restorative. Feeling steady and strong.'
  },
  {
    date: '2026-02-03', mood: 'Okay', triggers: ['Financial Worry'],
    title: 'Rent and expenses weighing on me',
    content: 'Looked at my finances today and felt that familiar anxiety creep in. Between rent, food, transport and trying to save — it feels tight. I know I am managing but the pressure of money is always there in the background. Did not sleep that well because of it. Need to make a proper budget and stick to it. At least acknowledging it is the first step.'
  },
  {
    date: '2026-02-04', mood: 'Good', triggers: ['Financial Worry'],
    title: 'Made a budget and feel better',
    content: 'Sat down for an hour and made a detailed monthly budget. Wrote everything out — income, fixed expenses, variable expenses, savings target. Seeing it clearly actually reduced the anxiety. I have more control than I thought. Work was normal. Evening was peaceful. Feeling more organized and less worried about money now that I have a plan.'
  },
  {
    date: '2026-02-05', mood: 'Good', triggers: [],
    title: 'Weekend plans with friends',
    content: 'Had dinner with Rahul and two other friends tonight. We went to a small restaurant near the market. Great food, even better conversation. Talked about our goals, our fears, our plans. It felt real and meaningful. These are the friendships that matter. Came home feeling connected and happy. Social energy can be so restorative when it is the right people.'
  },
  {
    date: '2026-02-06', mood: 'Joyful', triggers: [],
    title: 'Perfect slow Sunday',
    content: 'Did absolutely nothing productive today and it was perfect. Slept in, made a big breakfast, read for two hours, went for a long walk in the afternoon, called my parents, watched a film in the evening. No guilt, no hustle. Just rest and presence. Feeling completely recharged. Rest is not laziness — it is maintenance.'
  },
  {
    date: '2026-02-07', mood: 'Okay', triggers: ['Work Stress'],
    title: 'Monday blues hit hard',
    content: 'Coming back from a good weekend made Monday feel extra heavy. Inbox was full, three urgent requests waiting. Spent most of the day firefighting rather than doing focused work. Felt scattered and a bit overwhelmed. Did manage to meditate in the morning which helped me stay relatively calm. Evening was quiet. Tomorrow I will plan my week better from the start.'
  },
  {
    date: '2026-02-08', mood: 'Good', triggers: ['Work Stress'],
    title: 'Planned my week properly',
    content: 'Spent the first 30 minutes of work planning the entire week — tasks, priorities, deadlines. It made such a difference. Worked through my list efficiently. Had one stressful meeting but came out of it with clear action points. Feeling capable. Used the Pomodoro technique for the first time today and it genuinely helped with focus. Small systems make a big difference.'
  },
  {
    date: '2026-02-09', mood: 'Low', triggers: ['Health Concern'],
    title: 'Not feeling well physically',
    content: 'Woke up with a headache and sore throat. Felt feverish by the afternoon. Worked from bed for a few hours but eventually gave up. Feeling low — physically tired, mentally foggy. Took some medicine and drank lots of water. Body is clearly telling me to slow down. Frustrating because I had a good momentum going. Rest and recovery tonight.'
  },
  {
    date: '2026-02-10', mood: 'Low', triggers: ['Health Concern', 'Sleep Issues'],
    title: 'Sick day — forced rest',
    content: 'Took a sick day from work. Slept most of the morning. Still have the headache and my throat is worse. Could not eat much — just had some khichdi and soup. Feeling quite miserable and lonely being sick alone. Wished I had family nearby. Managed to read a little in the afternoon but mostly just rested. Tomorrow will be better hopefully.'
  },
  {
    date: '2026-02-11', mood: 'Okay', triggers: ['Health Concern'],
    title: 'Slowly recovering',
    content: 'Feeling about 60 percent better today. Fever has gone down. Throat still sore but manageable. Worked from home at half capacity — answered emails, joined one important meeting. Ate a proper meal for the first time in two days. Short walk in the evening for some fresh air. The body really does need time to heal. Being patient with myself.'
  },
  {
    date: '2026-02-12', mood: 'Good', triggers: [],
    title: 'Back to myself',
    content: 'Felt properly well today for the first time since Monday. Energy back, head clear. Caught up on work efficiently. Colleagues were understanding about the sick days. Had a proper meal, did a short workout in the evening. Grateful for good health — you really do not appreciate it until it goes. Feeling relieved and thankful.'
  },
  {
    date: '2026-02-13', mood: 'Good', triggers: [],
    title: 'Valentines eve — grateful for connections',
    content: 'Tomorrow is Valentines Day. Feeling reflective about the relationships in my life — family, friends, the bond with myself. Called mom and dad just to say I love them. They were surprised and touched. Sent a message to a few close friends. Feeling warm and connected. You do not need a romantic relationship to celebrate love. Contentment tonight.'
  },
  {
    date: '2026-02-14', mood: 'Joyful', triggers: [],
    title: 'Valentine\'s Day — self love and gratitude',
    content: 'Treated today as a day of gratitude. Made my favorite breakfast. Went to a beautiful park in the morning and just sat and appreciated the view. Bought myself a small plant for my desk — a reminder to grow. Had a video call with my whole family in the evening. Mom and dad looked so happy to see my face. Feeling so much love today. This is happiness.'
  },
  {
    date: '2026-02-15', mood: 'Good', triggers: ['Work Stress'],
    title: 'Post-holiday work rush',
    content: 'Back to a heavy workload after yesterday\'s break. Deadline for a major project feature is this Friday. Pressure is building but I feel equipped to handle it. Using the Pomodoro technique, planning my sessions, taking proper breaks. Meditation in the morning keeps me anchored. Feeling focused and determined even with the pressure.'
  },
  {
    date: '2026-02-16', mood: 'Okay', triggers: ['Work Stress', 'Sleep Issues'],
    title: 'Deadline stress affecting sleep',
    content: 'Friday deadline is getting closer and I can feel it in my body. Slept restlessly — kept thinking about tasks I might have missed. Work was intense — long hours, skipped my lunch break. Brain feels foggy by evening. Tried to meditate but my mind was too busy. Had a light dinner and went to bed early. Just need to get through Friday.'
  },
  {
    date: '2026-02-17', mood: 'Low', triggers: ['Work Stress', 'Sleep Issues'],
    title: 'Running on empty before the deadline',
    content: 'The worst pre-deadline day. Woke up at 5am with a jolt of panic, could not go back to sleep. Worked 11 hours straight. Made two errors that I caught late in the day — thankfully before submitting. Feeling exhausted, anxious and on edge. Snapped at a colleague over a small thing and felt terrible immediately. Headache by evening. Just need this deadline to pass.'
  },
  {
    date: '2026-02-18', mood: 'Joyful', triggers: [],
    title: 'DEADLINE DONE — feeling alive again',
    content: 'Submitted the project feature at 2pm and my entire body released tension I did not know I was holding. My manager reviewed it and said excellent work. The whole team celebrated with chai and snacks. I felt genuinely proud. Called home to tell my parents. Went out for dinner with Rahul in the evening. Laughed, relaxed, breathed. Life is good. I survived another crunch and came out stronger.'
  },
  {
    date: '2026-02-19', mood: 'Good', triggers: [],
    title: 'Recovery and reflection',
    content: 'Slept 9 hours last night — the best sleep in weeks. Woke up feeling human again. No work pressure today. Long walk in the morning. Journaling with tea. Afternoon was spent reading and just being. Reflecting on the last week — I pushed hard, maybe too hard. Need to build more buffer into deadlines next time. But I did it, and that feels good. Rest, restore, repeat.'
  },
  {
    date: '2026-02-20', mood: 'Good', triggers: [],
    title: 'Getting back to good habits',
    content: 'Back to the routine that works for me — morning meditation, structured work, evening walk. It is amazing how much better life feels when the basics are in place. Work was calm post-deadline. Had a productive 1-on-1 with my manager about next steps. Feeling optimistic and re-energized. Good habits are a superpower.'
  },
  {
    date: '2026-02-21', mood: 'Good', triggers: [],
    title: 'Creative outlet day',
    content: 'Spent two hours in the evening sketching — something I had not done in months. Did not care about the result, just the process. It was meditative and joyful. Also tried a new recipe for dinner that turned out surprisingly well. These small creative moments feed something important in me. Work was good too. Feeling balanced and fulfilled.'
  },
  {
    date: '2026-02-22', mood: 'Okay', triggers: ['Social Anxiety'],
    title: 'Office party anxiety',
    content: 'Office team event tonight. Knew about it for weeks and still felt the anxiety creeping in this morning. The crowds, the small talk, the pressure to seem okay and fun. Went anyway. It was actually fine — I found one corner to stand in, talked to a few people I like, left after an hour. Nobody noticed. I survived it. But god, social situations take so much energy out of me.'
  },
  {
    date: '2026-02-23', mood: 'Good', triggers: [],
    title: 'Sunday recharge complete',
    content: 'Perfect Sunday. Slept well, woke naturally without an alarm. Made a big breakfast with eggs and toast. Called Rahul and we went for a long walk together, talked about life. Came back and read for the afternoon. Made rajma chawal for dinner — comfort food at its finest. Feeling completely recharged and ready for the week. These days are essential.'
  },
  {
    date: '2026-02-24', mood: 'Good', triggers: ['Work Stress'],
    title: 'New project kickoff',
    content: 'New project kicked off today. Exciting but also nerve-wracking. Lots of unknowns still but the problem is interesting. My role is significant which is both motivating and scary. Had good conversations with teammates about approach. Came home energized but also slightly anxious about the scale of it. Going to break it into small pieces and trust the process.'
  },
  {
    date: '2026-02-25', mood: 'Joyful', triggers: [],
    title: 'Received unexpected praise',
    content: 'My senior manager mentioned my work on the last project during an all-hands meeting — in front of the whole team. I was not expecting it at all. Felt my face go red but also felt so proud and seen. Colleagues congratulated me. Called my parents immediately after work — they were so happy. This is what working hard feels like when it pays off. Grateful and motivated.'
  },
  {
    date: '2026-02-26', mood: 'Good', triggers: [],
    title: 'Riding the momentum',
    content: 'Still feeling the positive energy from yesterday. Work was productive. Had a clear focus and good energy throughout. Did a proper workout in the evening for the first time in a while. Cooked a healthy meal. Read before bed. Everything clicking into place. This is the rhythm I want to sustain.'
  },
  {
    date: '2026-02-27', mood: 'Okay', triggers: ['Family Tension'],
    title: 'Difficult call with family',
    content: 'Had a call with my parents that turned into a tense conversation about my future plans. They want me to consider moving back home or at least coming for an extended visit. I understand their worry but I also have a life and career building here. Felt frustrated and guilty at the same time. Could not focus well after the call. These conversations are hard because everyone is coming from love but it still stings.'
  },
  {
    date: '2026-02-28', mood: 'Good', triggers: [],
    title: 'Last day of February',
    content: 'Closing February on a good note. Reflecting on the month — had illness, a brutal deadline, family tension, but also genuine joy, recognition at work and beautiful days. The pattern is becoming clearer to me: sleep and work stress are my biggest triggers. Social anxiety is real but manageable. Meditation is genuinely helping. I am growing. March, let us see what you bring.'
  },

  // MARCH 2026
  {
    date: '2026-03-01', mood: 'Good', triggers: [],
    title: 'March begins with intention',
    content: 'Set three intentions for March this morning: journal every day, exercise three times a week, call family twice a week. Simple but meaningful. Work was smooth. Had a creative session on the new project that went really well. Evening was peaceful. Feeling clear-headed and purposeful. I am building something here, slowly and steadily.'
  },
  {
    date: '2026-03-02', mood: 'Joyful', triggers: [],
    title: 'Everything just clicked today',
    content: 'One of those rare days where everything just flows. Woke up refreshed, meditation felt deep, work was creative and focused, had a breakthrough on the new project that my team loved. Evening walk was beautiful — the weather is finally getting warmer. Called home and had a warm, easy conversation with my parents — no tension like last week. Made my favorite dinner. Journaling with a smile tonight. This is the life I am building.'
  },
  {
    date: '2026-03-03', mood: 'Good', triggers: ['Work Stress'],
    title: 'Busy but grounded',
    content: 'Heavy day at work with back to back meetings and decisions to make. But I noticed I handled it differently than I would have two months ago. I took breaks, I stayed calm in the difficult moments, I asked for help when I needed it. That growth feels real. Evening was restorative — short walk, light dinner, reading. Feeling grounded and capable.'
  },
  {
    date: '2026-03-04', mood: 'Good', triggers: [],
    title: '45 days of journaling — a milestone',
    content: 'Today marks 45 days since I started this journal. I want to pause and acknowledge that. Looking back at January 15th Vishal versus today — the difference is real. I understand my triggers now. I know that sleep and work stress are connected for me. I know social situations drain me but I can manage them. I know what restores me — walks, calls home, cooking, reading, creative work. This journal has been a mirror. I see myself more clearly. Here is to the next 45 days of growth.'
  },
  {
    date: '2026-03-05', mood: 'Joyful', triggers: [],
    title: 'Feeling genuinely well',
    content: 'Woke up today feeling genuinely, deeply well. Not just okay — actually well. Energized, grateful, optimistic. Meditated for 20 minutes. Had a brilliant work session. Called Rahul and made weekend plans. Went for an evening walk and watched the sunset — oranges and pinks across the whole sky. Cooked dinner with music playing. Journaled with gratitude. This is what consistent self-care looks like when it compounds. I am proud of myself. I am going to keep going.'
  },
];

// ── Sentiment mapping ─────────────────────────────────────────────────────
const MOOD_SENTIMENT = {
  Joyful:    { label:'POSITIVE', score:0.95 },
  Good:      { label:'POSITIVE', score:0.65 },
  Okay:      { label:'POSITIVE', score:0.10 },
  Low:       { label:'NEGATIVE', score:0.45 },
  Difficult: { label:'NEGATIVE', score:0.80 },
};

// ── Seed Function ─────────────────────────────────────────────────────────
async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');

    // Delete existing Vishal account
    const existing = await User.findOne({ email: 'vishal@mhjournal.com' });
    if (existing) {
      await Entry.deleteMany({ userId: existing._id });
      await User.deleteOne({ _id: existing._id });
      console.log('🗑️  Removed existing Vishal account');
    }

    // Create user
    const hashedPassword = await bcrypt.hash('Vishal2026', 12);
    const user = await User.create({
      name:      'Vishal Jaiswal',
      email:     'vishal@mhjournal.com',
      password:  hashedPassword,
      createdAt: new Date('2026-01-15')
    });
    console.log('👤 Created user: Vishal Jaiswal');

    // Create entries
    const entryDocs = entries.map(e => ({
      userId:    user._id,
      title:     e.title,
      content:   encrypt(e.content),
      mood:      e.mood,
      date:      new Date(e.date),
      sentiment: MOOD_SENTIMENT[e.mood],
      triggers:  e.triggers || []
    }));

    await Entry.insertMany(entryDocs);
    console.log(`📝 Created ${entryDocs.length} journal entries`);

    // Summary
    console.log('\n─────────────────────────────────');
    console.log('✅ SEED COMPLETE');
    console.log('─────────────────────────────────');
    console.log('📧 Email:    vishal@mhjournal.com');
    console.log('🔑 Password: Vishal2026');
    console.log(`📅 Entries:  Jan 15 → Mar 5, 2026`);
    console.log(`📊 Total:    ${entries.length} entries`);
    console.log('─────────────────────────────────');

    // Mood breakdown
    const moodCount = {};
    entries.forEach(e => { moodCount[e.mood] = (moodCount[e.mood]||0)+1; });
    console.log('\n📊 Mood Breakdown:');
    Object.entries(moodCount).forEach(([mood, count]) => {
      const bar = '█'.repeat(count);
      console.log(`  ${mood.padEnd(12)} ${bar} (${count})`);
    });

    // Trigger breakdown
    const triggerCount = {};
    entries.forEach(e => e.triggers.forEach(t => { triggerCount[t] = (triggerCount[t]||0)+1; }));
    console.log('\n⚡ Trigger Breakdown:');
    Object.entries(triggerCount).sort((a,b)=>b[1]-a[1]).forEach(([t, count]) => {
      console.log(`  ${t.padEnd(20)} ${count} entries`);
    });

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();