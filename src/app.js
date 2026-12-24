/* ==========================================================================
   Wiz Code Karaoke Night — Hebrew Edition (Pure JS Engine + Live Save)
   ========================================================================== */

(function () {
  'use strict';

  const SONGS = window.KARAOKE_SONGS || [];
  const SONGS_BY_ID = new Map(SONGS.map((s) => [s.id, s]));
  const MAX_PICKS = 3;

  const GENRE_HE = {
    'Pop': 'פופ',
    'Rock': 'רוק',
    'Israeli Rock': 'רוק ישראלי',
    'Israeli Classic': 'קלאסיקה ישראלית',
    'Israeli Pop': 'פופ ישראלי',
    'Power Ballad': 'בלדת עוצמה',
    'Mizrahi & Party': 'מזרחית וחפלה',
    'Hip-Hop': 'היפ-הופ',
    'Disco & Funk': 'דיסקו ופאנק',
    'R&B & Soul': 'R&B וסול',
    'Indie & Alt': 'אינדי ואלטרנטיבי',
    'Israeli Hip-Hop': 'היפ-הופ ישראלי',
    'Musical & Disney': 'מחזות זמר ודיסני',
  };

  function genreLabel(g) {
    return GENRE_HE[g] || g;
  }

  // ---------------- QUIZ DEFINITION (6 שאלות קצרות ומצחיקות בווייב של Wiz Code) ----------------
  const QUESTIONS = [
    {
      id: 'mic_readiness',
      tag: '01 // רגע האישור',
      title: 'סוף סוף התקבל אישור הרולינג 🎉 — ירדת לביונדינג לחגוג ומישהו דחף לך מיקרופון ליד. התגובה?',
      hint: 'תבחר/י את התגובה שהכי מדויקת רוחנית.',
      options: [
        {
          id: 'p0_grab',
          emoji: '🎤',
          title: 'חוטף/ת אותו כמו P0',
          sub: 'נולדתי לרגע הזה. תנו לי פזמון שירעיד את לנדמרק.',
          weights: { energy: 5, sing_along: 5, drama: 4, styles: ['anthem', 'power_belt'], moods: ['hype', 'epic', 'iconic'] },
        },
        {
          id: 'squad_deploy',
          emoji: '👯',
          title: 'רק אם הצוות עולה איתי',
          sub: 'חוגגים בקלאסטר — לבד אני לא עולה לבמה.',
          weights: { energy: 4, sing_along: 5, danceability: 4, formats: ['group', 'duet'], moods: ['party', 'feelgood'] },
        },
        {
          id: 'smooth_cruise',
          emoji: '😎',
          title: 'זורם/ת על משהו קליל וסטייל',
          sub: 'תנו לי גרוב נעים בלי צורך לשבור כוסות בחדר.',
          weights: { energy: 3, sing_along: 4, drama: 2, difficulty: 'easy', styles: ['melodic', 'groovy'], moods: ['chill', 'feelgood'] },
        },
        {
          id: 'full_drama',
          emoji: '🎭',
          title: 'מכבה אורות ומביא/ה מקסימום דרמה',
          sub: 'הולך/ת לרגש פה ברמת פוסט ״איזה מרגששש״ בוואטסאפ.',
          weights: { energy: 4, drama: 5, sing_along: 5, styles: ['power_belt', 'melodic'], moods: ['emotional', 'epic', 'romantic'] },
        },
      ],
    },
    {
      id: 'genre_vibe',
      tag: '02 // ביקורת אוזניות',
      title: 'בכנות מוחלטת — מה באמת מתנגן לך באוזניות בזמן שכל ה-CRים מתעכבים?',
      hint: 'בלי שיפוטיות — הסורק שלנו הוא Read-Only.',
      options: [
        {
          id: 'pop_dance',
          emoji: '⚡',
          title: 'פופ ודאנס עם אפס דילוגים',
          sub: 'הוקים ענקיים, קצב גבוה, וייב של האפי האוור.',
          weights: { genres: ['Pop', 'Israeli Pop', 'Disco & Funk'], danceability: 5, energy: 5, moods: ['party', 'feelgood', 'hype'] },
        },
        {
          id: 'rock_guitar',
          emoji: '🎸',
          title: 'רוק, אינדי וגיטרות אוויר',
          sub: 'ריפים חזקים והנהונים דרמטיים מול המסך.',
          weights: { genres: ['Rock', 'Indie & Alt', 'Israeli Rock'], energy: 5, drama: 4, moods: ['rebellious', 'epic', 'hype'] },
        },
        {
          id: 'throwbacks',
          emoji: '📼',
          title: 'נוסטלגיה וקלאסיקות על-זמניות',
          sub: 'אם זה יצא לפני שקוברנטיס נולד — אני זוכר/ת כל מילה.',
          weights: { genres: ['Israeli Classic', 'Rock', 'Pop', 'Power Ballad', 'Disco & Funk'], nostalgia: 5, sing_along: 5, moods: ['nostalgic', 'iconic', 'feelgood'] },
        },
        {
          id: 'hiphop_groove',
          emoji: '🔥',
          title: 'היפ-הופ, ראפ וגרוב',
          sub: 'תנו לי פלואו, קצב וקצת פוזה.',
          weights: { genres: ['Hip-Hop', 'Israeli Hip-Hop', 'R&B & Soul'], styles: ['rap_talk', 'groovy'], danceability: 4, moods: ['hype', 'cheeky', 'iconic'] },
        },
        {
          id: 'party_hafla',
          emoji: '🎉',
          title: 'חפלה, דיסקו וסיבה למסיבה',
          sub: 'כפיים באוויר, אנרגיות של אפטר בטיול לתאילנד.',
          weights: { genres: ['Mizrahi & Party', 'Disco & Funk', 'Israeli Pop', 'Pop'], danceability: 5, energy: 5, sing_along: 5, moods: ['party', 'feelgood', 'cheeky'] },
        },
      ],
    },
    {
      id: 'era_pref',
      tag: '03 // לגאסי או גרסה אחרונה?',
      title: 'איזה עשור מוזיקלי עובר אצלך עם אפס CVEs?',
      hint: 'בחר/י את הבראנץ׳ המועדף עליך.',
      options: [
        {
          id: 'era_classic',
          emoji: '🕺',
          title: 'שנות ה-60 עד ה-80',
          sub: 'קלאסיקות שלא מתיישנות (בניגוד למעליות בלנדמרק).',
          weights: { decades: ['60s', '70s', '80s'], nostalgia: 5 },
        },
        {
          id: 'era_90s',
          emoji: '💿',
          title: 'שנות ה-90 הזהובות',
          sub: 'להקות בנים, רוק ישראלי ושיא הנוסטלגיה.',
          weights: { decades: ['90s'], nostalgia: 5 },
        },
        {
          id: 'era_2000s',
          emoji: '🎧',
          title: 'שנות ה-2000 הלוהטות',
          sub: 'עידן האייפוד, פופ-פאנק ולהיטי מסיבות.',
          weights: { decades: ['2000s'], nostalgia: 4 },
        },
        {
          id: 'era_modern',
          emoji: '🚀',
          title: '2010 ועד היום (Latest Release)',
          sub: 'רק להיטים חדשים וטריים.',
          weights: { decades: ['2010s', '2020s'], nostalgia: 2 },
        },
        {
          id: 'era_any',
          emoji: '🌈',
          title: 'תאימות לאחור מלאה',
          sub: 'תפתיעו אותי — שיר טוב זה שיר טוב בכל עשור.',
          weights: { decades: ['60s', '70s', '80s', '90s', '2000s', '2010s', '2020s'] },
        },
      ],
    },
    {
      id: 'vocal_spec',
      tag: '04 // מפרט טכני של הקול',
      title: 'בכנות — איך נגדיר את הארכיטקטורה הקולית שלך הערב?',
      hint: 'נתאים את רמת הקושי כדי שיישמע פגז.',
      options: [
        {
          id: 'vocal_easy',
          emoji: '😌',
          title: 'שירה קלילה ווייבים טובים',
          sub: 'טונים נוחים ופזמון קליט — שהקהל יחזיק את הגבוהים.',
          weights: { difficulty: 'easy', styles: ['melodic', 'anthem'], sing_along: 5 },
        },
        {
          id: 'vocal_rhythm',
          emoji: '🎙️',
          title: 'דיבור-שירה, ראפ וכריזמה',
          sub: 'לדייק בצליל זה אופציונלי; קצב ונוכחות זה המוצר.',
          weights: { difficulty: 'easy', styles: ['rap_talk', 'groovy'], humor: 4 },
        },
        {
          id: 'vocal_mid',
          emoji: '🎶',
          title: 'ביניים יציב ובטוח',
          sub: 'מלודיה נעימה עם כמה רגעים טובים להבריק.',
          weights: { difficulty: 'medium', styles: ['melodic', 'anthem', 'groovy'] },
        },
        {
          id: 'vocal_diva',
          emoji: '🌟',
          title: 'דיווה שוברת זכוכיות',
          sub: 'תנו לי וויטני / פרדי / ריטה ותחזיקו חזק.',
          weights: { difficulty: 'hard', styles: ['power_belt', 'anthem'], drama: 5 },
        },
      ],
    },
    {
      id: 'stage_mode',
      tag: '05 // אסטרטגיית פריסה על הבמה',
      title: 'איך עולים לבמה הערב?',
      hint: 'כמה וויזרדים עולים איתך?',
      options: [
        {
          id: 'mode_solo',
          emoji: '👑',
          title: 'סולו באור הזרקורים (Single-Tenant)',
          sub: 'רק אני, המיקרופון ואנרגיה של דמות ראשית.',
          weights: { formats: ['solo'] },
        },
        {
          id: 'mode_duet',
          emoji: '🤝',
          title: 'דואט Pair Programming',
          sub: 'גורר/ת איתי עוד וויזרד — חצי פחד במה, כפול כיף.',
          weights: { formats: ['duet'] },
        },
        {
          id: 'mode_group',
          emoji: '🌍',
          title: 'כל החדר שר איתי (Cluster)',
          sub: 'פזמון ענק שגורם אפילו לקומה 3 להצטרף.',
          weights: { formats: ['group'], sing_along: 5 },
        },
      ],
    },
    {
      id: 'room_vibe',
      tag: '06 // הפיילוד של הערב',
      title: 'שאלה אחרונה: איזה וייב את/ה משגר/ת לחדר הקריוקי?',
      hint: 'תיכף סורק הווייבים רץ!',
      options: [
        {
          id: 'vibe_party',
          emoji: '🪩',
          title: 'מסיבה, ריקודים והרמות',
          sub: 'אין ישיבה על כיסאות — ישר לקבוצת ״סיבה למסיבה״.',
          weights: { energy: 5, danceability: 5, moods: ['party', 'feelgood', 'hype'] },
        },
        {
          id: 'vibe_cheeky',
          emoji: '😂',
          title: 'מצחיק, קאמפי ואייקוני',
          sub: 'אפס אגו, מקסימום צחוקים וסטיקרים חדשים לוואטסאפ.',
          weights: { humor: 5, sing_along: 5, genres: ['Musical & Disney', 'Pop', 'Israeli Classic'], moods: ['cheeky', 'iconic', 'feelgood'] },
        },
        {
          id: 'vibe_drama',
          emoji: '🎻',
          title: 'דרמה, רגש וצמרמורות',
          sub: 'פלאשים של טלפונים באוויר, דמעות של התרגשות.',
          weights: { drama: 5, moods: ['emotional', 'epic', 'romantic'] },
        },
        {
          id: 'vibe_rock',
          emoji: '🤘',
          title: 'המנון רוק שובר קירות',
          sub: 'חזק, רועש, אגרופים באוויר כמו בגמר Wizbledon.',
          weights: { energy: 5, drama: 4, genres: ['Rock', 'Israeli Rock', 'Indie & Alt'], moods: ['hype', 'rebellious', 'epic'] },
        },
      ],
    },
  ];

  // ---------------- 8 פרסונות קריוקי בווייב של WIZ CODE ----------------
  const PERSONAS = {
    drama_officer: {
      emoji: '🎭',
      name: 'סמנכ״ל/ית דרמה ראשי/ת',
      desc: 'כל פזמון אצלך זה קיסריה בסולד-אאוט. אפס חצאי מידות, 100% צמרמורת ופוסט ״איזה מרגששש״.',
    },
    party_starter: {
      emoji: '🪩',
      name: 'מנוע ההרמות של הביונדינג',
      desc: 'בשנייה שאת/ה תופס/ת מיקרופון הכיסאות מיותרים. זמינות של 99.999% לסיבה למסיבה.',
    },
    duet_icon: {
      emoji: '🤝',
      name: 'אגדת ה-Pair Programming בדואט',
      desc: 'למה לשיר לבד כשאפשר לגרור עוד וויזרד לבמה ולגנוב יחד את כל ההצגה?',
    },
    nostalgia_architect: {
      emoji: '📼',
      name: 'ארכיטקט/ית נוסטלגיה וקוד לגאסי',
      desc: 'כבוד לקלאסיקות שלא נשברו מאז שנות ה-90 — ואיכשהו זוכר/ת כל מילה בעל פה.',
    },
    hype_cluster: {
      emoji: '⚡',
      name: 'מכונת הרמות ברמת גמר Wizbledon',
      desc: 'הופך/ת חדר קריוקי למקהלה מסונכרנת תוך פחות מ-15 שניות.',
    },
    cheeky_wizard: {
      emoji: '✨',
      name: 'וויזרד הקריוקי בלי אגו',
      desc: 'צחוקים, קסם ובחירות אייקוניות. באת לוודא שלצוות יהיו זיכרונות וסטיקרים לשנה שלמה.',
    },
    rock_deployer: {
      emoji: '🎸',
      name: 'רוקסטאר בלי רולבאק',
      desc: 'גיטרות חזקות, אנרגיה מטורפת, אפס רולבאקים — ותמיד ביום שלישי, לעולם לא בשישי.',
    },
    smooth_operator: {
      emoji: '😎',
      name: 'ארכיטקט/ית הגרוב השקט',
      desc: 'פלואו חלק, ביצוע רגוע וטעם מוזיקלי מושלם. הכי קול בחדר, באחריות.',
    },
  };

  // ---------------- STATE ----------------
  const state = {
    playerName: '',
    language: 'both', // 'both' | 'en' | 'he'
    currentQ: 0,
    isAdvancing: false,
    answers: {},
    rankedSongs: [],
    pageOffset: 0,
    selectedIds: [],
    persona: null,
    submissionId: null,
    apiBase: null,
    hostKey: (typeof localStorage !== 'undefined' && localStorage.getItem('wiz_karaoke_host_key')) || '',
    liveSubmissions: [],
    liveRows: [],
    compiledRows: [],
  };

  // ---------------- DOM REFERENCES ----------------
  const $ = (id) => document.getElementById(id);

  const screens = {
    welcome: $('screen-welcome'),
    quiz: $('screen-quiz'),
    scan: $('screen-scan'),
    results: $('screen-results'),
    done: $('screen-done'),
  };

  // ---------------- HELPERS ----------------
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function showScreen(name) {
    Object.entries(screens).forEach(([k, el]) => {
      el.classList.toggle('active', k === name);
    });
    const dock = $('selection-dock');
    dock.classList.toggle('hidden', name !== 'results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function createSparkles() {
    const container = $('sparkles');
    if (!container) return;
    const count = 18;
    const chars = ['✦', '✧', '·', '✦'];
    for (let i = 0; i < count; i++) {
      const span = document.createElement('span');
      span.className = 'sparkle-star';
      span.textContent = chars[i % chars.length];
      span.style.left = `${Math.random() * 100}%`;
      span.style.top = `${Math.random() * 100}%`;
      span.style.setProperty('--dur', `${3 + Math.random() * 4.5}s`);
      span.style.setProperty('--delay', `${Math.random() * 4}s`);
      span.style.fontSize = `${9 + Math.random() * 8}px`;
      container.appendChild(span);
    }
  }

  // ---------------- CONFETTI ----------------
  function launchConfetti() {
    const canvas = $('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#0254EC', '#38BDF8', '#7C3AED', '#FACC15', '#34D399', '#F472B6', '#FFFFFF'];
    const pieces = [];
    for (let i = 0; i < 110; i++) {
      pieces.push({
        x: canvas.width * (0.15 + Math.random() * 0.7),
        y: canvas.height * 0.35 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 14,
        vy: -6 - Math.random() * 11,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        color: colors[i % colors.length],
        life: 1,
      });
    }

    let frame = 0;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.34;
        p.vx *= 0.99;
        p.rot += p.vrot;
        if (frame > 48) p.life -= 0.022;
        if (p.life > 0 && p.y < canvas.height + 40) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }
      if (alive && frame < 140) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  // ---------------- BACKEND API DISCOVERY & CALLS ----------------
  let apiConfigPromise = null;
  function resolveApiBase() {
    if (state.apiBase !== null) return Promise.resolve(state.apiBase);
    if (window.location.protocol === 'file:') {
      state.apiBase = '';
      return Promise.resolve('');
    }
    if (!apiConfigPromise) {
      apiConfigPromise = fetch('./api-config.json?t=' + Date.now(), { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : { apiBase: '' }))
        .then((cfg) => {
          state.apiBase = typeof cfg.apiBase === 'string' ? cfg.apiBase.replace(/\/$/, '') : '';
          return state.apiBase;
        })
        .catch(() => {
          state.apiBase = '';
          return '';
        });
    }
    return apiConfigPromise;
  }

  async function saveSubmissionToBackend() {
    const pill = $('save-status-pill');
    if (window.location.protocol === 'file:') {
      pill.className = 'save-status-pill';
      pill.textContent = '📋 מצב קובץ מקומי — לחצו העתקה או וואטסאפ כדי לשלוח את הבחירות.';
      return;
    }

    pill.className = 'save-status-pill';
    pill.textContent = '⏳ שומר את הבחירות שלך לפלייליסט של Wiz Code…';

    try {
      const apiBase = await resolveApiBase();
      const res = await fetch(`${apiBase}/api/submissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: state.submissionId || undefined,
          name: state.playerName,
          persona: state.persona ? state.persona.name : '',
          language: state.language,
          song_ids: state.selectedIds,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      state.submissionId = data.id;
      pill.className = 'save-status-pill saved';
      pill.textContent = '✅ נשמר אוטומטית לפלייליסט הקריוקי של Wiz Code!';
    } catch (err) {
      pill.className = 'save-status-pill error';
      pill.textContent = '⚠️ השמירה האוטומטית נתקעה (כמו המעלית בלנדמרק) — שלחו בהעתקה או וואטסאפ!';
      console.warn('Auto-save failed:', err);
    }
  }

  async function loadLiveSubmissions() {
    const authBox = $('host-auth-box');
    const content = $('host-live-content');
    const emptyBox = $('live-empty');
    const tableWrap = $('live-table-wrap');

    if (window.location.protocol === 'file:') {
      authBox.classList.add('hidden');
      content.classList.remove('hidden');
      emptyBox.classList.remove('hidden');
      emptyBox.textContent = 'טאב התשובות החיות עובד בקישור האונליין. במצב קובץ מקומי השתמשו בטאב ההדבקה.';
      tableWrap.classList.add('hidden');
      return;
    }

    try {
      const apiBase = await resolveApiBase();
      const headers = {};
      if (state.hostKey) headers['X-Host-Key'] = state.hostKey;

      const res = await fetch(`${apiBase}/api/submissions`, { headers, cache: 'no-store' });
      if (res.status === 401) {
        authBox.classList.remove('hidden');
        content.classList.add('hidden');
        if (state.hostKey) {
          $('host-auth-error').textContent = 'קוד מארגן שגוי — נסו שוב.';
        }
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);

      authBox.classList.add('hidden');
      content.classList.remove('hidden');
      $('host-auth-error').textContent = '';
      if (state.hostKey) $('btn-host-logout').classList.remove('hidden');

      state.liveSubmissions = data.submissions || [];
      renderLiveSubmissions();
    } catch (err) {
      authBox.classList.add('hidden');
      content.classList.remove('hidden');
      emptyBox.classList.remove('hidden');
      emptyBox.textContent = 'לא הצלחנו להתחבר לשרת התשובות כרגע. נסו ללחוץ רענון בעוד רגע.';
      tableWrap.classList.add('hidden');
      console.warn('Load live submissions failed:', err);
    }
  }

  async function deleteSubmission(subId, singerName) {
    if (!confirm(`למחוק את הבחירות של ${singerName} מהפלייליסט?`)) return;
    try {
      const apiBase = await resolveApiBase();
      const headers = {};
      if (state.hostKey) headers['X-Host-Key'] = state.hostKey;
      const res = await fetch(`${apiBase}/api/submissions/${encodeURIComponent(subId)}`, {
        method: 'DELETE',
        headers,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      showToast(`הבחירות של ${singerName} נמחקו`);
      await loadLiveSubmissions();
    } catch (err) {
      showToast('מחיקה נכשלה');
      console.warn(err);
    }
  }

  function renderLiveSubmissions() {
    const rows = [];
    state.liveSubmissions.forEach((sub) => {
      (sub.song_ids || []).forEach((sid, idx) => {
        const song = SONGS_BY_ID.get(sid);
        if (song) {
          rows.push({
            subId: sub.id,
            singer: sub.name,
            persona: sub.persona,
            updatedAt: sub.updated_at,
            isFirstForSinger: idx === 0,
            song,
          });
        }
      });
    });
    state.liveRows = rows;

    const emptyBox = $('live-empty');
    const tableWrap = $('live-table-wrap');
    const dupeBox = $('live-dupes');

    $('btn-live-export-csv').disabled = rows.length === 0;
    $('btn-live-copy-lineup').disabled = rows.length === 0;

    if (rows.length === 0) {
      $('live-stats').innerHTML = '<span class="stat-pill">👥 0 וויזרדים</span><span class="stat-pill">🎵 0 שירים</span>';
      dupeBox.classList.add('hidden');
      emptyBox.classList.remove('hidden');
      tableWrap.classList.add('hidden');
      return;
    }

    emptyBox.classList.add('hidden');
    tableWrap.classList.remove('hidden');

    const singersCount = state.liveSubmissions.length;
    const enCount = rows.filter((r) => r.song.language === 'en').length;
    const heCount = rows.filter((r) => r.song.language === 'he').length;

    $('live-stats').innerHTML = `
      <span class="stat-pill">👥 ${singersCount} וויזרדים</span>
      <span class="stat-pill">🎵 ${rows.length} שירים שנשמרו</span>
      <span class="stat-pill">🇮🇱 ${heCount} עברית / 🇬🇧 ${enCount} אנגלית</span>
    `;

    const songCounts = new Map();
    rows.forEach((r) => songCounts.set(r.song.id, (songCounts.get(r.song.id) || 0) + 1));
    const dupes = [...songCounts.entries()].filter(([, c]) => c > 1);
    if (dupes.length > 0) {
      dupeBox.classList.remove('hidden');
      const items = dupes.map(([id, c]) => {
        const s = SONGS_BY_ID.get(id);
        const who = rows.filter((r) => r.song.id === id).map((r) => r.singer).join(' ו-');
        return `<strong>${escapeHtml(s.title)}</strong> (${c}× — ${escapeHtml(who)})`;
      });
      dupeBox.innerHTML = `👯 <strong>בחירות כפולות (הזדמנות לדואט!):</strong> ${items.join(' • ')}`;
    } else {
      dupeBox.classList.add('hidden');
    }

    const tbody = $('live-table-body');
    tbody.innerHTML = '';
    rows.forEach((r, idx) => {
      const isDupe = (songCounts.get(r.song.id) || 0) > 1;
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${idx + 1}</td>
        <td>
          <strong>${escapeHtml(r.singer)}</strong>
          ${r.persona ? `<div style="font-size:0.72rem;color:#64748b">${escapeHtml(r.persona)}</div>` : ''}
        </td>
        <td ${r.song.language === 'en' ? 'dir="ltr" style="text-align:right"' : ''}>
          ${escapeHtml(r.song.title)}${isDupe ? '<span class="dupe-badge" dir="rtl">דואט?</span>' : ''}
        </td>
        <td ${r.song.language === 'en' ? 'dir="ltr" style="text-align:right"' : ''}>${escapeHtml(r.song.artist)}</td>
        <td>${r.song.language === 'he' ? '🇮🇱 עברית' : '🇬🇧 אנגלית'}</td>
        <td>${escapeHtml(genreLabel(r.song.genre))}</td>
        <td>${formatDiffLabel(r.song.vocal_difficulty)} • ${formatStageLabel(r.song.format)}</td>
        <td><a href="${escapeHtml(r.song.youtube_karaoke_url)}" target="_blank" rel="noopener" class="yt-link">▶ יוטיוב</a></td>
        <td>${r.isFirstForSinger ? `<button type="button" class="btn-del-row" title="מחיקת הבחירות של ${escapeHtml(r.singer)}">🗑️</button>` : ''}</td>
      `;
      const delBtn = tr.querySelector('.btn-del-row');
      if (delBtn) {
        delBtn.addEventListener('click', () => deleteSubmission(r.subId, r.singer));
      }
      tbody.appendChild(tr);
    });
  }

  // ---------------- RECOMMENDATION ENGINE (PURE JS) ----------------
  function buildUserProfile(answers) {
    const profile = {
      genres: new Map(),
      moods: new Map(),
      styles: new Map(),
      formats: new Map(),
      decades: new Set(),
      preferredDiff: null,
      targets: { energy: [], danceability: [], sing_along: [], drama: [], nostalgia: [], humor: [] },
    };

    const addWeight = (map, arr, weight = 1) => {
      if (!arr) return;
      for (const item of arr) {
        map.set(item, (map.get(item) || 0) + weight);
      }
    };

    Object.entries(answers).forEach(([qId, opt]) => {
      const w = opt.weights || {};
      const genreMult = qId === 'genre_vibe' ? 2.2 : 0.7;
      addWeight(profile.genres, w.genres, genreMult);
      addWeight(profile.moods, w.moods, 1);
      const styleMult = qId === 'vocal_spec' ? 1.8 : 1;
      addWeight(profile.styles, w.styles, styleMult);
      addWeight(profile.formats, w.formats, 1);
      if (w.decades) w.decades.forEach((d) => profile.decades.add(d));
      if (w.difficulty) profile.preferredDiff = w.difficulty;

      ['energy', 'danceability', 'sing_along', 'drama', 'nostalgia', 'humor'].forEach((k) => {
        if (typeof w[k] === 'number') profile.targets[k].push(w[k]);
      });
    });

    if (answers.vocal_spec && answers.vocal_spec.weights.difficulty) {
      profile.preferredDiff = answers.vocal_spec.weights.difficulty;
    }

    const avg = (arr, fallback) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : fallback);
    profile.vec = {
      energy: avg(profile.targets.energy, 4),
      danceability: avg(profile.targets.danceability, 3.5),
      sing_along: avg(profile.targets.sing_along, 4.5),
      drama: avg(profile.targets.drama, 3.2),
      nostalgia: avg(profile.targets.nostalgia, 3.8),
      humor: avg(profile.targets.humor, 3),
    };

    return profile;
  }

  function pickPersona(answers) {
    const stage = answers.stage_mode?.id;
    const vibe = answers.room_vibe?.id;
    const vocal = answers.vocal_spec?.id;
    const genre = answers.genre_vibe?.id;
    const era = answers.era_pref?.id;
    const mic = answers.mic_readiness?.id;

    if (stage === 'mode_duet') return PERSONAS.duet_icon;
    if (vibe === 'vibe_cheeky') return PERSONAS.cheeky_wizard;
    if (vibe === 'vibe_drama' || vocal === 'vocal_diva' || mic === 'full_drama') return PERSONAS.drama_officer;
    if (vibe === 'vibe_rock' || genre === 'rock_guitar') return PERSONAS.rock_deployer;
    if (vibe === 'vibe_party' || genre === 'party_hafla') return PERSONAS.party_starter;
    if (era === 'era_classic' || era === 'era_90s' || genre === 'throwbacks') return PERSONAS.nostalgia_architect;
    if (vocal === 'vocal_rhythm' || mic === 'smooth_cruise') return PERSONAS.smooth_operator;
    return PERSONAS.hype_cluster;
  }

  function scoreSongs(answers, language) {
    const profile = buildUserProfile(answers);
    const pool = language === 'both' ? SONGS : SONGS.filter((s) => s.language === language);

    const diffOrder = { easy: 0, medium: 1, hard: 2 };
    const prefDiffRank = profile.preferredDiff ? diffOrder[profile.preferredDiff] : 1;

    const scored = pool.map((song) => {
      let score = 0;

      const gWeight = profile.genres.get(song.genre) || 0;
      if (gWeight > 0) score += Math.min(32, 10 + gWeight * 9);

      let moodHits = 0;
      for (const m of song.moods) {
        moodHits += profile.moods.get(m) || 0;
      }
      score += Math.min(24, moodHits * 6.5);

      if (profile.decades.size > 0 && profile.decades.size < 7) {
        if (profile.decades.has(song.decade)) {
          score += 15;
        } else {
          score -= 4;
        }
      } else {
        score += 7;
      }

      const songDiffRank = diffOrder[song.vocal_difficulty] ?? 1;
      const diffGap = Math.abs(songDiffRank - prefDiffRank);
      if (diffGap === 0) {
        score += 14;
      } else if (diffGap === 1) {
        score += 5;
      } else {
        score -= profile.preferredDiff === 'easy' ? 18 : 8;
      }

      const styleWeight = profile.styles.get(song.vocal_style) || 0;
      if (styleWeight > 0) score += Math.min(11, 7 + styleWeight * 3);

      const fmtWeight = profile.formats.get(song.format) || 0;
      if (fmtWeight > 0) {
        score += answers.stage_mode?.id === 'mode_duet' && song.format === 'duet' ? 22 : 15;
      } else if (answers.stage_mode?.id === 'mode_duet' && song.format === 'group') {
        score += 5;
      }

      let dist = 0;
      ['energy', 'danceability', 'sing_along', 'drama', 'nostalgia', 'humor'].forEach((k) => {
        dist += Math.abs((song[k] || 3) - profile.vec[k]);
      });
      score += Math.max(0, 18 - dist * 1.15);

      score += Math.random() * 2.2;

      return { song, score };
    });

    scored.sort((a, b) => b.score - a.score);

    const diversified = [];
    const remaining = [...scored];
    const recentArtists = [];

    const takeNext = (predicate) => {
      const idx = remaining.findIndex(predicate);
      if (idx === -1) return null;
      const item = remaining.splice(idx, 1)[0];
      recentArtists.push(item.song.artist);
      if (recentArtists.length > 6) recentArtists.shift();
      return item;
    };

    if (language === 'both') {
      for (let page = 0; page < 4; page++) {
        const pattern = ['he', 'en', 'he', 'en', 'he', 'en'];
        for (const lang of pattern) {
          const picked =
            takeNext((x) => x.song.language === lang && !recentArtists.includes(x.song.artist)) ||
            takeNext((x) => x.song.language === lang) ||
            takeNext(() => true);
          if (picked) diversified.push(picked);
        }
      }
    }

    while (remaining.length > 0 && diversified.length < 60) {
      const picked =
        takeNext((x) => !recentArtists.includes(x.song.artist)) ||
        takeNext(() => true);
      if (picked) diversified.push(picked);
    }

    const topScore = scored[0]?.score || 100;
    const floorScore = scored[Math.min(40, scored.length - 1)]?.score || 50;
    const span = Math.max(10, topScore - floorScore);

    return diversified.map((item, idx) => {
      const norm = Math.max(0, Math.min(1, (item.score - floorScore) / span));
      const pct = Math.min(99, Math.max(82, Math.round(83 + norm * 16 - Math.floor(idx / 12))));
      return { song: item.song, score: item.score, matchPct: pct };
    });
  }

  window.__wizKaraokeEngine = {
    QUESTIONS,
    scoreSongs,
    pickPersona,
    parseHostMessages,
  };

  // ---------------- RENDERING: QUIZ ----------------
  function renderQuestion() {
    state.isAdvancing = false;
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    const q = QUESTIONS[state.currentQ];
    const pct = Math.round(((state.currentQ + 1) / QUESTIONS.length) * 100);

    $('quiz-step-label').textContent = `שאלה ${state.currentQ + 1} מתוך ${QUESTIONS.length}`;
    $('progress-fill').style.width = `${pct}%`;
    $('question-tag').textContent = q.tag;
    $('question-title').textContent = q.title;
    $('question-hint').textContent = q.hint;

    const stage = $('question-stage');
    stage.classList.remove('slide-in');
    void stage.offsetWidth;
    stage.classList.add('slide-in');

    const grid = $('options-grid');
    grid.innerHTML = '';

    const chosen = state.answers[q.id]?.id;
    q.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `option-card${chosen === opt.id ? ' selected' : ''}`;
      btn.innerHTML = `
        <div class="option-emoji">${opt.emoji}</div>
        <div class="option-body">
          <span class="option-title">${escapeHtml(opt.title)}</span>
          <span class="option-sub">${escapeHtml(opt.sub)}</span>
        </div>
      `;
      btn.addEventListener('click', () => handleAnswer(q, opt, btn));
      grid.appendChild(btn);
    });
  }

  function handleAnswer(q, opt, btnEl) {
    if (state.isAdvancing) return;
    state.isAdvancing = true;
    state.answers[q.id] = opt;
    document.querySelectorAll('.option-card').forEach((el) => el.classList.remove('selected'));
    btnEl.classList.add('selected');
    btnEl.blur();

    setTimeout(() => {
      if (state.currentQ < QUESTIONS.length - 1) {
        state.currentQ++;
        renderQuestion();
      } else {
        state.isAdvancing = false;
        runVibeScan();
      }
    }, 220);
  }

  // ---------------- VIBE SCAN INTERSTITIAL ----------------
  function runVibeScan() {
    showScreen('scan');
    const log = $('scan-log');
    const langLabel = state.language === 'both' ? 'עברית + אנגלית' : state.language === 'he' ? 'עברית' : 'אנגלית';
    const lines = [
      `> מאתחל סורק AI-SAST מוזיקלי עבור ${state.playerName}...`,
      `> סורק ${SONGS.length} שירים [${langLabel}] (עדיין יותר מהיר מהמעלית בלנדמרק)...`,
      `> בודק אם זה קומה -2 בלנדמרק או -3 ב-Wiz...`,
      `> מוודא שהמיקרופון לא תקוע במערת החניונים של שרונה...`,
      `> ממתין שה-CR על הקול שלך יעבור Approve...`,
      `> בודק התאמה לפוסט בקבוצת ״סיבה למסיבה״...`,
      `> נמצאו 0 פגיעויות קרינג׳ קריטיות — הווייב שלך מאושר ✨`,
    ];

    log.innerHTML = '';
    const stepMs = 700;
    lines.forEach((text, i) => {
      setTimeout(() => {
        const div = document.createElement('div');
        div.className = `log-line${i === lines.length - 1 ? ' success' : ''}`;
        div.textContent = text;
        log.appendChild(div);
      }, i * stepMs);
    });

    setTimeout(() => {
      state.persona = pickPersona(state.answers);
      state.rankedSongs = scoreSongs(state.answers, state.language);
      state.pageOffset = 0;
      renderResults();
      showScreen('results');
    }, lines.length * stepMs + 850);
  }

  // ---------------- RENDERING: RESULTS & SONG CARDS ----------------
  function formatDiffLabel(diff) {
    if (diff === 'easy') return 'קליל';
    if (diff === 'hard') return 'ווקאל חזק';
    return 'בינוני';
  }

  function formatStageLabel(fmt) {
    if (fmt === 'duet') return '👯 דואט';
    if (fmt === 'group') return '🌍 כולם שרים';
    return '🎤 סולו';
  }

  function buildSongCard(song, matchPct, index) {
    const isSelected = state.selectedIds.includes(song.id);
    const isHe = song.language === 'he';

    const card = document.createElement('div');
    card.className = `song-card${isSelected ? ' selected' : ''}`;
    card.style.setProperty('--stagger', `${index * 55}ms`);
    card.dataset.songId = song.id;

    card.innerHTML = `
      <div class="song-top-row">
        <div class="song-badges-left">
          ${matchPct ? `<span class="match-pill">${matchPct}% התאמה</span>` : `<span class="match-pill">בחירה מהקטלוג</span>`}
          <span class="lang-pill ${isHe ? 'he' : ''}">${isHe ? '🇮🇱 עברית' : '🇬🇧 אנגלית'}</span>
        </div>
        <div class="pick-check" aria-hidden="true">${isSelected ? '✓' : ''}</div>
      </div>

      <div class="song-title-block ${isHe ? 'rtl' : 'ltr'}">
        <div class="song-title">${escapeHtml(song.title)}</div>
        <div class="song-artist">${escapeHtml(song.artist)}</div>
      </div>

      <p class="song-pitch">${escapeHtml(song.pitch)}</p>

      <div class="song-meta-row">
        <div class="meta-tags">
          <span class="meta-chip">${escapeHtml(genreLabel(song.genre))}</span>
          <span class="meta-chip">${song.year}</span>
          <span class="meta-chip diff-${song.vocal_difficulty}">${formatDiffLabel(song.vocal_difficulty)}</span>
          <span class="meta-chip">${formatStageLabel(song.format)}</span>
        </div>
        <a href="${escapeHtml(song.youtube_karaoke_url)}" target="_blank" rel="noopener" class="yt-link" title="צפייה בגרסת קריוקי ביוטיוב">▶ יוטיוב</a>
      </div>
    `;

    const yt = card.querySelector('.yt-link');
    yt.addEventListener('click', (e) => e.stopPropagation());

    card.addEventListener('click', () => toggleSongSelection(song.id));
    return card;
  }

  function renderResults() {
    $('persona-emoji').textContent = state.persona.emoji;
    $('persona-name').textContent = state.persona.name;
    $('persona-desc').textContent = state.persona.desc;
    $('results-player-name').textContent = state.playerName;

    const grid = $('songs-grid');
    grid.innerHTML = '';

    const pageSize = 6;
    const slice = state.rankedSongs.slice(state.pageOffset, state.pageOffset + pageSize);
    slice.forEach((item, idx) => {
      grid.appendChild(buildSongCard(item.song, item.matchPct, idx));
    });

    const visibleIds = new Set(slice.map((x) => x.song.id));
    const wildcards = state.selectedIds.filter((id) => !visibleIds.has(id));
    const wildcardSec = $('wildcard-section');
    const wildcardGrid = $('wildcard-grid');
    if (wildcards.length > 0) {
      wildcardSec.classList.remove('hidden');
      wildcardGrid.innerHTML = '';
      wildcards.forEach((id, idx) => {
        const s = SONGS_BY_ID.get(id);
        if (s) wildcardGrid.appendChild(buildSongCard(s, null, idx));
      });
    } else {
      wildcardSec.classList.add('hidden');
    }

    updateDock();
  }

  function toggleSongSelection(songId) {
    const idx = state.selectedIds.indexOf(songId);
    if (idx >= 0) {
      state.selectedIds.splice(idx, 1);
    } else {
      if (state.selectedIds.length >= MAX_PICKS) {
        showToast(`עד ${MAX_PICKS} שירים — בטלו סימון של שיר אחד כדי להחליף!`);
        return;
      }
      state.selectedIds.push(songId);
    }
    if (state.rankedSongs.length > 0 && state.persona) {
      renderResults();
    } else {
      updateDock();
    }
    if (!$('modal-browse').classList.contains('hidden')) {
      renderBrowseList();
    }
  }

  function updateDock() {
    const count = state.selectedIds.length;
    $('dock-count').textContent = `${count} / ${MAX_PICKS}`;
    const btn = $('btn-lock-in');
    btn.disabled = count === 0;

    if (count === 0) {
      $('dock-text').textContent = 'בחרו 1–3 שירים כדי להמשיך';
    } else {
      const names = state.selectedIds.map((id) => SONGS_BY_ID.get(id)?.title).filter(Boolean);
      $('dock-text').textContent = names.join(' • ');
    }
    $('browse-selected-info').textContent = `נבחרו ${count} / ${MAX_PICKS} שירים`;
  }

  // ---------------- LOCKED-IN PASS & SHARING ----------------
  function buildShareMessage() {
    const picks = state.selectedIds.map((id) => SONGS_BY_ID.get(id)).filter(Boolean);
    const lines = [
      `🎤 *בחירות הקריוקי של ${state.playerName} — Wiz Code*`,
      `${state.persona.emoji} פרסונה: ${state.persona.name}`,
      '',
      ...picks.map((s, i) => `${i + 1}. ${s.title} — ${s.artist} (${s.language === 'he' ? 'עברית' : 'אנגלית'}, ${genreLabel(s.genre)})`),
      '',
      `[WC-PICKS::${state.playerName}|${picks.map((s) => s.id).join(',')}]`,
    ];
    return lines.join('\n');
  }

  function renderDoneScreen() {
    const picks = state.selectedIds.map((id) => SONGS_BY_ID.get(id)).filter(Boolean);
    $('done-emoji').textContent = state.persona.emoji;
    $('done-player-name').textContent = state.playerName;
    $('done-persona').textContent = state.persona.name;

    const list = $('done-picks-list');
    list.innerHTML = '';
    picks.forEach((s) => {
      const li = document.createElement('li');
      li.className = 'pass-pick-item';
      li.innerHTML = `
        <div ${s.language === 'en' ? 'dir="ltr" style="text-align:right"' : ''}>
          <div class="pass-pick-title">${escapeHtml(s.title)}</div>
          <div class="pass-pick-artist" dir="rtl">${escapeHtml(s.artist)} • ${escapeHtml(genreLabel(s.genre))} (${s.year})</div>
        </div>
        <a href="${escapeHtml(s.youtube_karaoke_url)}" target="_blank" rel="noopener" class="pass-pick-yt">▶ קריוקי</a>
      `;
      list.appendChild(li);
    });

    const msg = buildShareMessage();
    $('share-preview').textContent = msg;
    $('btn-share-wa').href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
  }

  // ---------------- BROWSE ALL 287 SONGS MODAL ----------------
  function initBrowseFilters() {
    const genres = [...new Set(SONGS.map((s) => s.genre))].sort((a, b) =>
      genreLabel(a).localeCompare(genreLabel(b), 'he')
    );
    const sel = $('filter-genre');
    genres.forEach((g) => {
      const opt = document.createElement('option');
      opt.value = g;
      opt.textContent = genreLabel(g);
      sel.appendChild(opt);
    });
    $('browse-total').textContent = SONGS.length;
    $('host-catalog-total').textContent = SONGS.length;
    $('catalog-count-pill').textContent = SONGS.length;
    $('header-song-count').textContent = SONGS.length;
    $('welcome-browse-count').textContent = SONGS.length;
  }

  function updateBrowseFooterActions() {
    const count = state.selectedIds.length;
    const lockBtn = $('btn-browse-lock-in');
    const quickName = $('browse-quick-name');
    const onDone = screens.done.classList.contains('active');

    if (count > 0) {
      lockBtn.classList.remove('hidden');
      lockBtn.textContent = onDone ? 'עדכון ושמירה 🎉' : 'לנעול בחירות 🎉';
      const hasName = Boolean((state.playerName || $('player-name').value || '').trim());
      quickName.classList.toggle('hidden', hasName);
    } else {
      lockBtn.classList.add('hidden');
      quickName.classList.add('hidden');
    }
  }

  function renderBrowseList() {
    const q = $('browse-search').value.trim().toLowerCase();
    const lang = $('filter-lang').value;
    const genre = $('filter-genre').value;
    const diff = $('filter-diff').value;
    const fmt = $('filter-format').value;

    const matches = SONGS.filter((s) => {
      if (lang !== 'all' && s.language !== lang) return false;
      if (genre !== 'all' && s.genre !== genre) return false;
      if (diff !== 'all' && s.vocal_difficulty !== diff) return false;
      if (fmt !== 'all' && s.format !== fmt) return false;
      if (q) {
        const hay = `${s.title} ${s.artist} ${s.transliteration} ${s.artist_en} ${s.genre} ${genreLabel(s.genre)} ${s.subgenre} ${s.decade} ${s.moods.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    $('browse-count-bar').textContent = `מציג ${matches.length} מתוך ${SONGS.length} שירים`;
    const list = $('browse-list');
    list.innerHTML = '';

    if (matches.length === 0) {
      list.innerHTML = '<div style="padding:24px;text-align:center;color:#64748b;">לא נמצאו שירים בסינון הזה — נסו לנקות את החיפוש!</div>';
      return;
    }

    const frag = document.createDocumentFragment();
    matches.forEach((s) => {
      const isSelected = state.selectedIds.includes(s.id);
      const isHe = s.language === 'he';
      const row = document.createElement('div');
      row.className = `browse-row${isSelected ? ' selected' : ''}`;
      row.innerHTML = `
        <div class="browse-row-main">
          <div class="browse-row-title">${escapeHtml(s.title)} — <span style="font-weight:500;color:#475569">${escapeHtml(s.artist)}</span></div>
          <div class="browse-row-meta">
            ${isHe ? '🇮🇱 עברית' : '🇬🇧 אנגלית'} • ${escapeHtml(genreLabel(s.genre))} • ${s.year} • ${formatDiffLabel(s.vocal_difficulty)} • ${formatStageLabel(s.format)}
          </div>
        </div>
        <div class="browse-row-right">
          <a href="${escapeHtml(s.youtube_karaoke_url)}" target="_blank" rel="noopener" class="yt-link" title="צפייה ביוטיוב קריוקי">▶ יוטיוב</a>
          <div class="pick-check" aria-hidden="true">${isSelected ? '✓' : ''}</div>
        </div>
      `;
      const yt = row.querySelector('.yt-link');
      yt.addEventListener('click', (e) => e.stopPropagation());
      row.addEventListener('click', () => toggleSongSelection(s.id));
      frag.appendChild(row);
    });
    list.appendChild(frag);
    updateDock();
    updateBrowseFooterActions();
  }

  // ---------------- HOST PLAYLIST COMPILER (PASTE FALLBACK) ----------------
  function parseHostMessages(rawText) {
    const entries = [];
    const seenPairs = new Set();

    const tagRe = /\[?WC-PICKS::([^|\]]+)\|([a-z0-9,\-\s]+)\]?/gi;
    let m;
    while ((m = tagRe.exec(rawText)) !== null) {
      const singer = m[1].trim();
      const ids = m[2].split(',').map((x) => x.trim()).filter(Boolean);
      for (const id of ids) {
        const song = SONGS_BY_ID.get(id);
        const key = `${singer.toLowerCase()}::${id}`;
        if (song && !seenPairs.has(key)) {
          seenPairs.add(key);
          entries.push({ singer, song });
        }
      }
    }

    if (entries.length === 0 && rawText.trim()) {
      let currentSinger = 'אורח/ת';
      const lines = rawText.split(/\r?\n/);
      for (const line of lines) {
        const nameMatch = line.match(/(?:Wiz Code Karaoke Picks\s*[—–-]\s*([^*]+)|בחירות הקריוקי של\s+([^—–\-*]+))/i);
        if (nameMatch) {
          currentSinger = (nameMatch[1] || nameMatch[2] || '').trim();
          continue;
        }
        const itemMatch = line.match(/^\s*\d+[.)]\s*(.+?)\s*[—–-]\s*(.+?)(?:\s*\([^)]*\))?\s*$/);
        if (itemMatch) {
          const titleRaw = itemMatch[1].trim().toLowerCase();
          const song = SONGS.find(
            (s) => s.title.toLowerCase() === titleRaw || s.transliteration.toLowerCase() === titleRaw
          );
          if (song) {
            const key = `${currentSinger.toLowerCase()}::${song.id}`;
            if (!seenPairs.has(key)) {
              seenPairs.add(key);
              entries.push({ singer: currentSinger, song });
            }
          }
        }
      }
    }

    return entries;
  }

  function renderHostCompiled(rows) {
    state.compiledRows = rows;
    const container = $('host-results');
    if (rows.length === 0) {
      container.classList.add('hidden');
      showToast('לא זוהו בחירות — הדביקו הודעות עם תגיות WC-PICKS או שורות שירים.');
      return;
    }

    container.classList.remove('hidden');
    const singers = new Set(rows.map((r) => r.singer));
    const songCounts = new Map();
    rows.forEach((r) => songCounts.set(r.song.id, (songCounts.get(r.song.id) || 0) + 1));

    const dupes = [...songCounts.entries()].filter(([, c]) => c > 1);
    const enCount = rows.filter((r) => r.song.language === 'en').length;
    const heCount = rows.filter((r) => r.song.language === 'he').length;

    $('host-stats').innerHTML = `
      <span class="stat-pill">👥 ${singers.size} וויזרדים</span>
      <span class="stat-pill">🎵 ${rows.length} שירים</span>
      <span class="stat-pill">🇮🇱 ${heCount} עברית / 🇬🇧 ${enCount} אנגלית</span>
    `;

    const dupeBox = $('host-dupes');
    if (dupes.length > 0) {
      dupeBox.classList.remove('hidden');
      const items = dupes.map(([id, c]) => {
        const s = SONGS_BY_ID.get(id);
        const who = rows.filter((r) => r.song.id === id).map((r) => r.singer).join(' ו-');
        return `<strong>${escapeHtml(s.title)}</strong> (${c}× — ${escapeHtml(who)})`;
      });
      dupeBox.innerHTML = `👯 <strong>בחירות כפולות (הזדמנות לדואט!):</strong> ${items.join(' • ')}`;
    } else {
      dupeBox.classList.add('hidden');
    }

    const tbody = $('host-table-body');
    tbody.innerHTML = '';
    rows.forEach((r, idx) => {
      const isDupe = (songCounts.get(r.song.id) || 0) > 1;
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${idx + 1}</td>
        <td><strong>${escapeHtml(r.singer)}</strong></td>
        <td ${r.song.language === 'en' ? 'dir="ltr" style="text-align:right"' : ''}>
          ${escapeHtml(r.song.title)}${isDupe ? '<span class="dupe-badge" dir="rtl">דואט?</span>' : ''}
        </td>
        <td ${r.song.language === 'en' ? 'dir="ltr" style="text-align:right"' : ''}>${escapeHtml(r.song.artist)}</td>
        <td>${r.song.language === 'he' ? '🇮🇱 עברית' : '🇬🇧 אנגלית'}</td>
        <td>${escapeHtml(genreLabel(r.song.genre))}</td>
        <td>${formatDiffLabel(r.song.vocal_difficulty)} • ${formatStageLabel(r.song.format)}</td>
        <td><a href="${escapeHtml(r.song.youtube_karaoke_url)}" target="_blank" rel="noopener" class="yt-link">▶ יוטיוב</a></td>
      `;
      tbody.appendChild(tr);
    });
  }

  function csvCell(val) {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
    return str;
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportPlaylistCsv(rowsToExport) {
    const rows = rowsToExport || state.compiledRows;
    if (!rows.length) return;
    const header = ['סדר', 'זמר/ת', 'שם שיר', 'אמן', 'תעתיק', 'שפה', 'שנה', 'ז׳אנר', 'קושי', 'פורמט', 'קישור קריוקי ביוטיוב'];
    const lines = [header.map(csvCell).join(',')];
    rows.forEach((r, idx) => {
      const s = r.song;
      lines.push([
        idx + 1, r.singer, s.title, s.artist, s.transliteration,
        s.language === 'he' ? 'עברית' : 'אנגלית', s.year, genreLabel(s.genre),
        formatDiffLabel(s.vocal_difficulty), s.format, s.youtube_karaoke_url,
      ].map(csvCell).join(','));
    });
    downloadFile('wiz-code-karaoke-playlist.csv', '\uFEFF' + lines.join('\r\n'), 'text/csv;charset=utf-8');
    showToast('קובץ הפלייליסט (CSV) ירד למחשב!');
  }

  async function copyLineupText(rows) {
    if (!rows.length) return;
    const text = [
      '🎤 ערב הקריוקי של Wiz Code — ליינאפ מלא',
      '',
      ...rows.map((r, i) => `${i + 1}. ${r.singer}: ${r.song.title} — ${r.song.artist} (${r.song.youtube_karaoke_url})`),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast('הרשימה הועתקה ללוח!');
  }

  function exportFullCatalogCsv() {
    const header = [
      'id', 'title', 'artist', 'transliteration', 'artist_en', 'language',
      'year', 'decade', 'genre', 'subgenre', 'bpm', 'tempo',
      'energy', 'danceability', 'sing_along', 'drama', 'nostalgia', 'humor',
      'vocal_difficulty', 'vocal_style', 'format', 'moods', 'pitch', 'youtube_karaoke_url',
    ];
    const lines = [header.map(csvCell).join(',')];
    SONGS.forEach((s) => {
      lines.push([
        s.id, s.title, s.artist, s.transliteration, s.artist_en, s.language,
        s.year, s.decade, genreLabel(s.genre), s.subgenre, s.bpm, s.tempo,
        s.energy, s.danceability, s.sing_along, s.drama, s.nostalgia, s.humor,
        s.vocal_difficulty, s.vocal_style, s.format, (s.moods || []).join(', '), s.pitch, s.youtube_karaoke_url,
      ].map(csvCell).join(','));
    });
    downloadFile('wiz-code-karaoke-songs-catalog.csv', '\uFEFF' + lines.join('\r\n'), 'text/csv;charset=utf-8');
    showToast(`יוצאו כל ${SONGS.length} השירים ל-CSV!`);
  }

  // ---------------- EVENT WIRING ----------------
  function init() {
    createSparkles();
    initBrowseFilters();

    document.querySelectorAll('.lang-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.lang-option').forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        state.language = btn.dataset.lang;
      });
    });

    $('welcome-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('player-name').value.trim();
      if (!name) {
        $('name-error').textContent = 'תכתבו איך קוראים לכם כדי שנדע למי שייכים השירים!';
        $('player-name').focus();
        return;
      }
      $('name-error').textContent = '';
      state.playerName = name;
      state.currentQ = 0;
      state.answers = {};
      state.selectedIds = [];
      state.submissionId = null;
      renderQuestion();
      showScreen('quiz');
    });

    $('btn-back').addEventListener('click', () => {
      if (state.currentQ > 0) {
        state.currentQ--;
        renderQuestion();
      } else {
        showScreen('welcome');
      }
    });

    $('btn-more-matches').addEventListener('click', () => {
      state.pageOffset += 6;
      if (state.pageOffset >= Math.min(36, state.rankedSongs.length)) {
        state.pageOffset = 0;
        showToast('חזרנו להתאמות הכי חזקות שלך!');
      }
      renderResults();
    });

    const openBrowseModal = () => {
      $('modal-browse').classList.remove('hidden');
      renderBrowseList();
      $('browse-search').focus();
    };
    ['btn-open-browse', 'btn-header-browse', 'btn-welcome-browse', 'btn-quiz-browse', 'btn-done-browse'].forEach((id) => {
      const el = $(id);
      if (el) el.addEventListener('click', openBrowseModal);
    });

    $('btn-browse-lock-in').addEventListener('click', () => {
      if (state.selectedIds.length === 0) return;
      const typedName = (
        state.playerName ||
        $('player-name').value ||
        $('browse-quick-name').value ||
        ''
      ).trim();
      if (!typedName) {
        $('browse-quick-name').classList.remove('hidden');
        $('browse-quick-name').focus();
        showToast('כתבו את השם שלכם כדי שנשמור את הבחירות!');
        return;
      }
      state.playerName = typedName;
      $('player-name').value = typedName;
      if (!state.persona) {
        state.persona = {
          emoji: '🎯',
          name: 'בוחר/ת ישיר/ה מהקטלוג',
          desc: 'יודע/ת בדיוק מה בא לך לשיר — בלי הקדמות, ישר לבמה.',
        };
      }
      $('modal-browse').classList.add('hidden');
      renderDoneScreen();
      showScreen('done');
      launchConfetti();
      saveSubmissionToBackend();
    });

    $('browse-search').addEventListener('input', renderBrowseList);
    ['filter-lang', 'filter-genre', 'filter-diff', 'filter-format'].forEach((id) => {
      $(id).addEventListener('change', renderBrowseList);
    });

    $('btn-lock-in').addEventListener('click', () => {
      if (state.selectedIds.length === 0) return;
      renderDoneScreen();
      showScreen('done');
      launchConfetti();
      saveSubmissionToBackend();
    });

    $('btn-copy-slack').addEventListener('click', async () => {
      const msg = buildShareMessage();
      try {
        await navigator.clipboard.writeText(msg);
        showToast('הועתק! אפשר להדביק ישר בסלאק או בוואטסאפ ✨');
      } catch {
        const ta = document.createElement('textarea');
        ta.value = msg;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast('הועתק! אפשר להדביק ישר בסלאק או בוואטסאפ ✨');
      }
    });

    $('btn-edit-picks').addEventListener('click', () => {
      if (state.rankedSongs.length > 0) {
        showScreen('results');
      } else {
        openBrowseModal();
      }
    });
    $('btn-retake').addEventListener('click', () => {
      state.currentQ = 0;
      state.answers = {};
      renderQuestion();
      showScreen('quiz');
    });
    $('btn-new-player').addEventListener('click', () => {
      state.playerName = '';
      state.answers = {};
      state.selectedIds = [];
      state.submissionId = null;
      $('player-name').value = '';
      showScreen('welcome');
    });

    const openHostModal = () => {
      $('modal-host').classList.remove('hidden');
      loadLiveSubmissions();
    };
    $('btn-open-host').addEventListener('click', openHostModal);

    $('host-auth-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const key = $('host-key-input').value.trim();
      if (!key) return;
      state.hostKey = key;
      try { localStorage.setItem('wiz_karaoke_host_key', key); } catch {}
      loadLiveSubmissions();
    });

    $('btn-host-logout').addEventListener('click', () => {
      state.hostKey = '';
      try { localStorage.removeItem('wiz_karaoke_host_key'); } catch {}
      $('host-key-input').value = '';
      $('btn-host-logout').classList.add('hidden');
      loadLiveSubmissions();
    });

    $('btn-live-refresh').addEventListener('click', () => {
      loadLiveSubmissions();
      showToast('הרשימה רועננה');
    });
    $('btn-live-export-csv').addEventListener('click', () => exportPlaylistCsv(state.liveRows));
    $('btn-live-copy-lineup').addEventListener('click', () => copyLineupText(state.liveRows));

    document.querySelectorAll('.host-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.host-tab').forEach((t) => t.classList.remove('active'));
        document.querySelectorAll('.host-pane').forEach((p) => p.classList.remove('active'));
        tab.classList.add('active');
        $(`host-pane-${tab.dataset.tab}`).classList.add('active');
      });
    });

    $('btn-parse-picks').addEventListener('click', () => {
      const rows = parseHostMessages($('host-paste-box').value);
      renderHostCompiled(rows);
    });

    $('btn-load-sample').addEventListener('click', () => {
      const findByTitle = (t) => SONGS.find((s) => s.title === t) || SONGS[0];
      const s1 = findByTitle('Mr. Brightside');
      const s2 = findByTitle('רכבת לילה לקהיר');
      const s3 = findByTitle("Don't Stop Me Now");
      const s4 = findByTitle('Dancing Queen');
      const s5 = findByTitle('תל אביב');
      $('host-paste-box').value = [
        '🎤 *בחירות הקריוקי של מאיה — Wiz Code*',
        `1. ${s1.title} — ${s1.artist}`,
        `2. ${s2.title} — ${s2.artist}`,
        `[WC-PICKS::מאיה|${s1.id},${s2.id}]`,
        '',
        '🎤 *בחירות הקריוקי של דן — Wiz Code*',
        `1. ${s3.title} — ${s3.artist}`,
        `2. ${s2.title} — ${s2.artist}`,
        `[WC-PICKS::דן|${s3.id},${s2.id}]`,
        '',
        '🎤 *בחירות הקריוקי של נועה — Wiz Code*',
        `1. ${s4.title} — ${s4.artist}`,
        `2. ${s5.title} — ${s5.artist}`,
        `[WC-PICKS::נועה|${s4.id},${s5.id}]`,
      ].join('\n');
      const rows = parseHostMessages($('host-paste-box').value);
      renderHostCompiled(rows);
    });

    $('btn-clear-host').addEventListener('click', () => {
      $('host-paste-box').value = '';
      $('host-results').classList.add('hidden');
      state.compiledRows = [];
    });

    $('btn-export-playlist-csv').addEventListener('click', () => exportPlaylistCsv(state.compiledRows));
    $('btn-copy-lineup').addEventListener('click', () => copyLineupText(state.compiledRows));

    $('btn-export-catalog-csv').addEventListener('click', exportFullCatalogCsv);
    $('btn-export-catalog-json').addEventListener('click', () => {
      downloadFile('wiz-code-karaoke-songs-catalog.json', JSON.stringify(SONGS, null, 2), 'application/json;charset=utf-8');
      showToast(`יוצאו כל ${SONGS.length} השירים ל-JSON!`);
    });

    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => $(btn.dataset.close).classList.add('hidden'));
    });

    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) bd.classList.add('hidden');
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop').forEach((m) => m.classList.add('hidden'));
      }
    });

    if (new URLSearchParams(window.location.search).get('host') === '1') {
      openHostModal();
    }
    resolveApiBase();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
