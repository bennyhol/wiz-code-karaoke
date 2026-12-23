/* ==========================================================================
   Wiz Code Karaoke Night — Pure Client-Side Game & Recommendation Engine
   ========================================================================== */

(function () {
  'use strict';

  const SONGS = window.KARAOKE_SONGS || [];
  const SONGS_BY_ID = new Map(SONGS.map((s) => [s.id, s]));
  const MAX_PICKS = 3;

  // ---------------- QUIZ DEFINITION (6 Short, Funny Wiz Code Questions) ----------------
  const QUESTIONS = [
    {
      id: 'mic_readiness',
      tag: '01 // MIC READINESS',
      title: "It's karaoke night after shipping a big release (on a Tuesday — obviously never Friday). Someone hands you the mic — your move?",
      hint: 'Pick the response that feels spiritually accurate.',
      options: [
        {
          id: 'p0_grab',
          emoji: '🎤',
          title: 'Grab it like a P0 incident',
          sub: 'Born ready. Point me to the biggest chorus in the building.',
          weights: { energy: 5, sing_along: 5, drama: 4, styles: ['anthem', 'power_belt'], moods: ['hype', 'epic', 'iconic'] },
        },
        {
          id: 'squad_deploy',
          emoji: '👯',
          title: 'Only if my squad deploys with me',
          sub: 'I run best in a high-availability cluster on stage.',
          weights: { energy: 4, sing_along: 5, danceability: 4, formats: ['group', 'duet'], moods: ['party', 'feelgood'] },
        },
        {
          id: 'smooth_cruise',
          emoji: '😎',
          title: 'Keep it smooth & effortless',
          sub: 'Give me a cool groove where nobody has to shatter glass.',
          weights: { energy: 3, sing_along: 4, drama: 2, difficulty: 'easy', styles: ['melodic', 'groovy'], moods: ['chill', 'feelgood'] },
        },
        {
          id: 'full_drama',
          emoji: '🎭',
          title: 'Unleash maximum theatrical drama',
          sub: 'Dim the lights. This room is about to feel emotions.',
          weights: { energy: 4, drama: 5, sing_along: 5, styles: ['power_belt', 'melodic'], moods: ['emotional', 'epic', 'romantic'] },
        },
      ],
    },
    {
      id: 'genre_vibe',
      tag: '02 // HEADPHONES AUDIT',
      title: "What's actually playing in your noise-canceling headphones during deep coding?",
      hint: 'No judgment — our scanner is read-only.',
      options: [
        {
          id: 'pop_dance',
          emoji: '⚡',
          title: 'Pop & Dance Bangers',
          sub: 'Giant hooks, bright synths, zero skips.',
          weights: { genres: ['Pop', 'Israeli Pop', 'Disco & Funk'], danceability: 5, energy: 5, moods: ['party', 'feelgood', 'hype'] },
        },
        {
          id: 'rock_guitar',
          emoji: '🎸',
          title: 'Rock, Indie & Air-Guitar Classics',
          sub: 'Big riffs, loud drums, dramatic head-nods at the desk.',
          weights: { genres: ['Rock', 'Indie & Alt', 'Israeli Rock'], energy: 5, drama: 4, moods: ['rebellious', 'epic', 'hype'] },
        },
        {
          id: 'throwbacks',
          emoji: '📼',
          title: 'Timeless Classics & Nostalgia',
          sub: 'If it peaked before Kubernetes existed, I know every word.',
          weights: { genres: ['Israeli Classic', 'Rock', 'Pop', 'Power Ballad', 'Disco & Funk'], nostalgia: 5, sing_along: 5, moods: ['nostalgic', 'iconic', 'feelgood'] },
        },
        {
          id: 'hiphop_groove',
          emoji: '🔥',
          title: 'Hip-Hop, Rap & Soulful Grooves',
          sub: 'Give me rhythm, flow, and effortless swagger.',
          weights: { genres: ['Hip-Hop', 'Israeli Hip-Hop', 'R&B & Soul'], styles: ['rap_talk', 'groovy'], danceability: 4, moods: ['hype', 'cheeky', 'iconic'] },
        },
        {
          id: 'party_hafla',
          emoji: '🎉',
          title: 'Pure Party, Disco & Hafla',
          sub: 'Instant celebration mode — clapping is mandatory.',
          weights: { genres: ['Mizrahi & Party', 'Disco & Funk', 'Israeli Pop', 'Pop'], danceability: 5, energy: 5, sing_along: 5, moods: ['party', 'feelgood', 'cheeky'] },
        },
      ],
    },
    {
      id: 'era_pref',
      tag: '03 // LEGACY VS. MODERN',
      title: 'Which musical era has zero bugs in your book?',
      hint: 'Choose your favorite release branch.',
      options: [
        {
          id: 'era_classic',
          emoji: '🕺',
          title: '60s – 80s Legends',
          sub: 'Battle-tested anthems that never get deprecated.',
          weights: { decades: ['60s', '70s', '80s'], nostalgia: 5 },
        },
        {
          id: 'era_90s',
          emoji: '💿',
          title: 'The 90s Golden Age',
          sub: 'Boybands, Britpop, Israeli rock legends & peak nostalgia.',
          weights: { decades: ['90s'], nostalgia: 5 },
        },
        {
          id: 'era_2000s',
          emoji: '🎧',
          title: '2000s Peak Throwbacks',
          sub: 'The era of iPods, pop-punk & unstoppable club hits.',
          weights: { decades: ['2000s'], nostalgia: 4 },
        },
        {
          id: 'era_modern',
          emoji: '🚀',
          title: '2010s – Now (Latest Release)',
          sub: 'Fresh chart-toppers and modern crowd favorites.',
          weights: { decades: ['2010s', '2020s'], nostalgia: 2 },
        },
        {
          id: 'era_any',
          emoji: '🌈',
          title: 'Full Backward Compatibility',
          sub: 'Surprise me — great songs are great songs in any decade.',
          weights: { decades: ['60s', '70s', '80s', '90s', '2000s', '2010s', '2020s'] },
        },
      ],
    },
    {
      id: 'vocal_spec',
      tag: '04 // VOCAL ARCHITECTURE',
      title: "Be honest — what's your vocal spec sheet tonight?",
      hint: "We'll match song difficulty so you sound awesome.",
      options: [
        {
          id: 'vocal_easy',
          emoji: '😌',
          title: 'Easy Sing-Along & Good Vibes',
          sub: 'Friendly range, catchy chorus — let the crowd carry the high notes.',
          weights: { difficulty: 'easy', styles: ['melodic', 'anthem'], sing_along: 5 },
        },
        {
          id: 'vocal_rhythm',
          emoji: '🎙️',
          title: 'Talk-Sing, Rap & Groove Pro',
          sub: 'Pitch is a suggestion; rhythm and charisma are the real product.',
          weights: { difficulty: 'easy', styles: ['rap_talk', 'groovy'], humor: 4 },
        },
        {
          id: 'vocal_mid',
          emoji: '🎶',
          title: 'Solid Mid-Range Performer',
          sub: 'Comfortable melodies with a few moments to shine.',
          weights: { difficulty: 'medium', styles: ['melodic', 'anthem', 'groovy'] },
        },
        {
          id: 'vocal_diva',
          emoji: '🌟',
          title: 'Full Glass-Shattering Powerhouse',
          sub: 'Hand me the Whitney / Freddie / Rita notes and watch me risk it all.',
          weights: { difficulty: 'hard', styles: ['power_belt', 'anthem'], drama: 5 },
        },
      ],
    },
    {
      id: 'stage_mode',
      tag: '05 // STAGE DEPLOYMENT',
      title: 'Pick your ideal deployment strategy on stage:',
      hint: 'How many teammates are coming up with you?',
      options: [
        {
          id: 'mode_solo',
          emoji: '👑',
          title: 'Solo Spotlight (Single-Tenant)',
          sub: 'Just me, the mic, and main-character energy.',
          weights: { formats: ['solo'] },
        },
        {
          id: 'mode_duet',
          emoji: '🤝',
          title: 'Pair Programming (Duet)',
          sub: 'Two mics, double the fun, half the stage fright.',
          weights: { formats: ['duet'] },
        },
        {
          id: 'mode_group',
          emoji: '🌍',
          title: 'Distributed Cluster (Full-Room Sing-Along)',
          sub: 'A giant chorus where the entire Wiz Code room sings with me.',
          weights: { formats: ['group'], sing_along: 5 },
        },
      ],
    },
    {
      id: 'room_vibe',
      tag: '06 // FINAL PAYLOAD',
      title: 'What vibe are you shipping to the karaoke room tonight?',
      hint: 'Last question before the Vibe Scanner runs!',
      options: [
        {
          id: 'vibe_party',
          emoji: '🪩',
          title: 'Pure Party & Dancing',
          sub: 'Hands up, zero sitting down, instant weekend energy.',
          weights: { energy: 5, danceability: 5, moods: ['party', 'feelgood', 'hype'] },
        },
        {
          id: 'vibe_cheeky',
          emoji: '😂',
          title: 'Cheeky, Funny & Iconic',
          sub: 'Zero ego, maximum laughs, unforgettable crowd moments.',
          weights: { humor: 5, sing_along: 5, genres: ['Musical & Disney', 'Pop', 'Israeli Classic'], moods: ['cheeky', 'iconic', 'feelgood'] },
        },
        {
          id: 'vibe_drama',
          emoji: '🎻',
          title: 'Maximum Drama & Goosebumps',
          sub: 'Phone flashlights up. Big soaring choruses and all the feels.',
          weights: { drama: 5, moods: ['emotional', 'epic', 'romantic'] },
        },
        {
          id: 'vibe_rock',
          emoji: '🤘',
          title: 'Epic Rock-Out Anthem',
          sub: 'Loud, electric, fist-pumping glory from start to finish.',
          weights: { energy: 5, drama: 4, genres: ['Rock', 'Israeli Rock', 'Indie & Alt'], moods: ['hype', 'rebellious', 'epic'] },
        },
      ],
    },
  ];

  // ---------------- 8 WIZ CODE KARAOKE PERSONAS ----------------
  const PERSONAS = {
    drama_officer: {
      emoji: '🎭',
      name: 'The Chief Drama Officer',
      desc: 'You treat every chorus like a sold-out stadium encore. Zero half-measures, 100% goosebumps.',
    },
    party_starter: {
      emoji: '🪩',
      name: 'The Full-Stack Party Starter',
      desc: 'The second you grab the mic, chairs become obsolete. Your SLA for good vibes is 99.999%.',
    },
    duet_icon: {
      emoji: '🤝',
      name: 'The Pair-Programming Duet Legend',
      desc: 'Why sing alone when you can recruit a teammate and steal the entire show together?',
    },
    nostalgia_architect: {
      emoji: '📼',
      name: 'The Legacy-Code Nostalgist',
      desc: 'You respect timeless classics that never broke production—and somehow know every single lyric.',
    },
    hype_cluster: {
      emoji: '⚡',
      name: 'The High-Availability Hype Machine',
      desc: 'You turn a karaoke room into a synchronized crowd choir in under 15 seconds.',
    },
    cheeky_wizard: {
      emoji: '✨',
      name: 'The Zero-Ego Karaoke Wizard',
      desc: 'Pure comedy, charm, and iconic picks. You are here to make the entire team laugh and cheer.',
    },
    rock_deployer: {
      emoji: '🎸',
      name: 'The Zero-Rollback Rockstar',
      desc: 'Big guitars, bigger energy, zero rollbacks. Air-guitar solos are a core feature, not a bug.',
    },
    smooth_operator: {
      emoji: '😎',
      name: 'The Low-Latency Groove Architect',
      desc: 'Effortless flow, smooth delivery, and immaculate taste. Coolest person in the room, guaranteed.',
    },
  };

  // ---------------- STATE ----------------
  const state = {
    playerName: '',
    language: 'both', // 'both' | 'en' | 'he'
    currentQ: 0,
    answers: {}, // { qId: optionObj }
    rankedSongs: [], // [{ song, score, matchPct }]
    pageOffset: 0,
    selectedIds: [], // up to 3 song IDs
    persona: null,
    submissionId: null,
    apiBase: null, // resolved asynchronously via api-config.json
    hostKey: (typeof localStorage !== 'undefined' && localStorage.getItem('wiz_karaoke_host_key')) || '',
    liveSubmissions: [],
    liveRows: [],
    compiledRows: [],
  };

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
      pill.textContent = '📋 Offline file mode — use Copy or WhatsApp below to send your picks.';
      return;
    }

    pill.className = 'save-status-pill';
    pill.textContent = '⏳ Saving your picks to the Wiz Code playlist…';

    try {
      const apiBase = await resolveApiBase();
      const url = `${apiBase}/api/submissions`;
      const res = await fetch(url, {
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
      pill.textContent = '✅ Saved automatically to the Wiz Code Karaoke Playlist!';
    } catch (err) {
      pill.className = 'save-status-pill error';
      pill.textContent = '⚠️ Auto-save unavailable right now — tap Copy or WhatsApp below to send your picks!';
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
      emptyBox.textContent = 'Live Saved Replies requires the hosted link. Use the "Paste Slack/WhatsApp" tab when offline!';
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
          $('host-auth-error').textContent = 'Incorrect host passcode — please try again.';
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
      emptyBox.textContent = 'Could not reach the saved replies backend right now. Tap Refresh or check the server.';
      tableWrap.classList.add('hidden');
      console.warn('Load live submissions failed:', err);
    }
  }

  async function deleteSubmission(subId, singerName) {
    if (!confirm(`Remove ${singerName}'s saved picks from the playlist?`)) return;
    try {
      const apiBase = await resolveApiBase();
      const headers = {};
      if (state.hostKey) headers['X-Host-Key'] = state.hostKey;
      const res = await fetch(`${apiBase}/api/submissions/${encodeURIComponent(subId)}`, {
        method: 'DELETE',
        headers,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      showToast(`Removed ${singerName}'s picks`);
      await loadLiveSubmissions();
    } catch (err) {
      showToast('Failed to delete entry');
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
      $('live-stats').innerHTML = '<span class="stat-pill">👥 0 Singers</span><span class="stat-pill">🎵 0 Picks</span>';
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
      <span class="stat-pill">👥 ${singersCount} Singer${singersCount === 1 ? '' : 's'}</span>
      <span class="stat-pill">🎵 ${rows.length} Saved Picks</span>
      <span class="stat-pill">🇬🇧 ${enCount} EN / 🇮🇱 ${heCount} HE</span>
    `;

    const songCounts = new Map();
    rows.forEach((r) => songCounts.set(r.song.id, (songCounts.get(r.song.id) || 0) + 1));
    const dupes = [...songCounts.entries()].filter(([, c]) => c > 1);
    if (dupes.length > 0) {
      dupeBox.classList.remove('hidden');
      const items = dupes.map(([id, c]) => {
        const s = SONGS_BY_ID.get(id);
        const who = rows.filter((r) => r.song.id === id).map((r) => r.singer).join(' & ');
        return `<strong>${escapeHtml(s.title)}</strong> (${c}× — ${escapeHtml(who)})`;
      });
      dupeBox.innerHTML = `👯 <strong>Duplicate Picks (Duet Opportunity!):</strong> ${items.join(' • ')}`;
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
        <td ${r.song.language === 'he' ? 'dir="rtl"' : ''}>
          ${escapeHtml(r.song.title)}${isDupe ? '<span class="dupe-badge" dir="ltr">DUET?</span>' : ''}
        </td>
        <td ${r.song.language === 'he' ? 'dir="rtl"' : ''}>${escapeHtml(r.song.artist)}</td>
        <td>${r.song.language === 'he' ? '🇮🇱 HE' : '🇬🇧 EN'}</td>
        <td>${escapeHtml(r.song.genre)}</td>
        <td>${formatDiffLabel(r.song.vocal_difficulty)} • ${r.song.format}</td>
        <td><a href="${escapeHtml(r.song.youtube_karaoke_url)}" target="_blank" rel="noopener" class="yt-link">▶ YouTube</a></td>
        <td>${r.isFirstForSinger ? `<button type="button" class="btn-del-row" title="Delete ${escapeHtml(r.singer)}'s picks">🗑️</button>` : ''}</td>
      `;
      const delBtn = tr.querySelector('.btn-del-row');
      if (delBtn) {
        delBtn.addEventListener('click', () => deleteSubmission(r.subId, r.singer));
      }
      tbody.appendChild(tr);
    });
  }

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
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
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

    // Explicit vocal_spec overrides earlier soft difficulty hints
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

      // 1. Genre match (up to +32; primary Q2 genre outweighs secondary vibe hints)
      const gWeight = profile.genres.get(song.genre) || 0;
      if (gWeight > 0) score += Math.min(32, 10 + gWeight * 9);

      // 2. Mood overlap (up to +24)
      let moodHits = 0;
      for (const m of song.moods) {
        moodHits += profile.moods.get(m) || 0;
      }
      score += Math.min(24, moodHits * 6.5);

      // 3. Era / decade match (+15 if matched, small bonus if adjacent)
      if (profile.decades.size > 0 && profile.decades.size < 7) {
        if (profile.decades.has(song.decade)) {
          score += 15;
        } else {
          score -= 4;
        }
      } else {
        score += 7; // "Mix everything" gives even playing field
      }

      // 4. Vocal difficulty & style (+22)
      const songDiffRank = diffOrder[song.vocal_difficulty] ?? 1;
      const diffGap = Math.abs(songDiffRank - prefDiffRank);
      if (diffGap === 0) {
        score += 14;
      } else if (diffGap === 1) {
        score += 5;
      } else {
        // Strongly avoid giving hard belters to "Easy Sing-Along" users
        score -= profile.preferredDiff === 'easy' ? 18 : 8;
      }

      const styleWeight = profile.styles.get(song.vocal_style) || 0;
      if (styleWeight > 0) score += Math.min(11, 7 + styleWeight * 3);

      // 5. Stage format (Solo / Duet / Group) (+18)
      const fmtWeight = profile.formats.get(song.format) || 0;
      if (fmtWeight > 0) {
        score += answers.stage_mode?.id === 'mode_duet' && song.format === 'duet' ? 22 : 15;
      } else if (answers.stage_mode?.id === 'mode_duet' && song.format === 'group') {
        score += 5; // Group anthems work well for pairs too
      }

      // 6. Continuous attribute closeness (up to +18)
      let dist = 0;
      ['energy', 'danceability', 'sing_along', 'drama', 'nostalgia', 'humor'].forEach((k) => {
        dist += Math.abs((song[k] || 3) - profile.vec[k]);
      });
      // Max dist ~ 24; lower dist = higher score
      score += Math.max(0, 18 - dist * 1.15);

      // Small subtle jitter so fresh runs feel lively without hurting relevance
      score += Math.random() * 2.2;

      return { song, score };
    });

    scored.sort((a, b) => b.score - a.score);

    // Diversity pass: prevent repeating the same artist within a batch of 6,
    // and when language === 'both', balance EN + HE in the top picks.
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
      // Interleave top 18 with ~3 EN + ~3 HE per page of 6
      for (let page = 0; page < 4; page++) {
        const pattern = ['en', 'he', 'en', 'he', 'en', 'he'];
        for (const lang of pattern) {
          const picked =
            takeNext((x) => x.song.language === lang && !recentArtists.includes(x.song.artist)) ||
            takeNext((x) => x.song.language === lang) ||
            takeNext(() => true);
          if (picked) diversified.push(picked);
        }
      }
    }

    // Fill the rest with artist diversity
    while (remaining.length > 0 && diversified.length < 60) {
      const picked =
        takeNext((x) => !recentArtists.includes(x.song.artist)) ||
        takeNext(() => true);
      if (picked) diversified.push(picked);
    }

    // Compute clean 82%–99% match badges relative to top score
    const topScore = scored[0]?.score || 100;
    const floorScore = scored[Math.min(40, scored.length - 1)]?.score || 50;
    const span = Math.max(10, topScore - floorScore);

    return diversified.map((item, idx) => {
      const norm = Math.max(0, Math.min(1, (item.score - floorScore) / span));
      const pct = Math.min(99, Math.max(82, Math.round(83 + norm * 16 - Math.floor(idx / 12))));
      return { song: item.song, score: item.score, matchPct: pct };
    });
  }

  // Exposed for automated verification tests
  window.__wizKaraokeEngine = {
    QUESTIONS,
    scoreSongs,
    pickPersona,
    parseHostMessages,
  };

  // ---------------- RENDERING: QUIZ ----------------
  function renderQuestion() {
    const q = QUESTIONS[state.currentQ];
    const pct = Math.round(((state.currentQ + 1) / QUESTIONS.length) * 100);

    $('quiz-step-label').textContent = `Question ${state.currentQ + 1} of ${QUESTIONS.length}`;
    $('progress-fill').style.width = `${pct}%`;
    $('question-tag').textContent = q.tag;
    $('question-title').textContent = q.title;
    $('question-hint').textContent = q.hint;

    const stage = $('question-stage');
    stage.classList.remove('slide-in');
    void stage.offsetWidth; // trigger reflow for slide animation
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
    state.answers[q.id] = opt;
    document.querySelectorAll('.option-card').forEach((el) => el.classList.remove('selected'));
    btnEl.classList.add('selected');

    setTimeout(() => {
      if (state.currentQ < QUESTIONS.length - 1) {
        state.currentQ++;
        renderQuestion();
      } else {
        runVibeScan();
      }
    }, 220);
  }

  // ---------------- VIBE SCAN INTERSTITIAL ----------------
  function runVibeScan() {
    showScreen('scan');
    const log = $('scan-log');
    const langLabel = state.language === 'both' ? 'EN + HE' : state.language.toUpperCase();
    const lines = [
      `> Initializing Wiz Code Vibe Scanner for ${state.playerName}...`,
      `> Indexing ${SONGS.length} songs [${langLabel} catalog]...`,
      `> Auditing vocal blast radius & chorus sing-along graph...`,
      `> 0 critical cringe vulnerabilities found ✨`,
    ];

    log.innerHTML = '';
    lines.forEach((text, i) => {
      setTimeout(() => {
        const div = document.createElement('div');
        div.className = `log-line${i === lines.length - 1 ? ' success' : ''}`;
        div.textContent = text;
        log.appendChild(div);
      }, i * 310);
    });

    setTimeout(() => {
      state.persona = pickPersona(state.answers);
      state.rankedSongs = scoreSongs(state.answers, state.language);
      state.pageOffset = 0;
      renderResults();
      showScreen('results');
    }, 1450);
  }

  // ---------------- RENDERING: RESULTS & SONG CARDS ----------------
  function formatDiffLabel(diff) {
    if (diff === 'easy') return 'Easy';
    if (diff === 'hard') return 'Power';
    return 'Medium';
  }

  function formatStageLabel(fmt) {
    if (fmt === 'duet') return '👯 Duet';
    if (fmt === 'group') return '🌍 Group';
    return '🎤 Solo';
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
          ${matchPct ? `<span class="match-pill">${matchPct}% Match</span>` : `<span class="match-pill">Catalog Pick</span>`}
          <span class="lang-pill ${isHe ? 'he' : ''}">${isHe ? '🇮🇱 עברית' : '🇬🇧 EN'}</span>
        </div>
        <div class="pick-check" aria-hidden="true">${isSelected ? '✓' : ''}</div>
      </div>

      <div class="song-title-block ${isHe ? 'rtl' : ''}">
        <div class="song-title">${escapeHtml(song.title)}</div>
        <div class="song-artist">${escapeHtml(song.artist)}</div>
        ${isHe && song.transliteration ? `<div class="song-translit">${escapeHtml(song.transliteration)} • ${escapeHtml(song.artist_en)}</div>` : ''}
      </div>

      <p class="song-pitch">${escapeHtml(song.pitch)}</p>

      <div class="song-meta-row">
        <div class="meta-tags">
          <span class="meta-chip">${escapeHtml(song.genre)}</span>
          <span class="meta-chip">${song.year}</span>
          <span class="meta-chip diff-${song.vocal_difficulty}">${formatDiffLabel(song.vocal_difficulty)}</span>
          <span class="meta-chip">${formatStageLabel(song.format)}</span>
        </div>
        <a href="${escapeHtml(song.youtube_karaoke_url)}" target="_blank" rel="noopener" class="yt-link" title="Preview Karaoke on YouTube">▶ YT</a>
      </div>
    `;

    // Prevent clicking YT link from toggling selection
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

    // Show any selected songs not currently visible in the 6 recommended cards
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
        showToast(`Max ${MAX_PICKS} songs — uncheck one to swap!`);
        return;
      }
      state.selectedIds.push(songId);
    }
    renderResults();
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
      $('dock-text').textContent = 'Pick 1–3 songs to continue';
    } else {
      const names = state.selectedIds.map((id) => SONGS_BY_ID.get(id)?.title).filter(Boolean);
      $('dock-text').textContent = names.join(' • ');
    }
    $('browse-selected-info').textContent = `${count} / ${MAX_PICKS} songs selected`;
  }

  // ---------------- LOCKED-IN PASS & SHARING ----------------
  function buildShareMessage() {
    const picks = state.selectedIds.map((id) => SONGS_BY_ID.get(id)).filter(Boolean);
    const lines = [
      `🎤 *Wiz Code Karaoke Picks — ${state.playerName}*`,
      `${state.persona.emoji} Persona: ${state.persona.name}`,
      '',
      ...picks.map((s, i) => `${i + 1}. ${s.title} — ${s.artist} (${s.language === 'he' ? 'HE' : 'EN'}, ${s.genre})`),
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
        <div ${s.language === 'he' ? 'dir="rtl"' : ''}>
          <div class="pass-pick-title">${escapeHtml(s.title)}</div>
          <div class="pass-pick-artist">${escapeHtml(s.artist)} • ${escapeHtml(s.genre)} (${s.year})</div>
        </div>
        <a href="${escapeHtml(s.youtube_karaoke_url)}" target="_blank" rel="noopener" class="pass-pick-yt">▶ Karaoke</a>
      `;
      list.appendChild(li);
    });

    const msg = buildShareMessage();
    $('share-preview').textContent = msg;
    $('btn-share-wa').href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
  }

  // ---------------- BROWSE ALL 287 SONGS MODAL ----------------
  function initBrowseFilters() {
    const genres = [...new Set(SONGS.map((s) => s.genre))].sort();
    const sel = $('filter-genre');
    genres.forEach((g) => {
      const opt = document.createElement('option');
      opt.value = g;
      opt.textContent = g;
      sel.appendChild(opt);
    });
    $('browse-total').textContent = SONGS.length;
    $('host-catalog-total').textContent = SONGS.length;
    $('catalog-count-pill').textContent = SONGS.length;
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
        const hay = `${s.title} ${s.artist} ${s.transliteration} ${s.artist_en} ${s.genre} ${s.subgenre} ${s.decade} ${s.moods.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    $('browse-count-bar').textContent = `Showing ${matches.length} of ${SONGS.length} songs`;
    const list = $('browse-list');
    list.innerHTML = '';

    if (matches.length === 0) {
      list.innerHTML = '<div style="padding:24px;text-align:center;color:#64748b;">No songs match that filter. Try clearing your search!</div>';
      return;
    }

    const frag = document.createDocumentFragment();
    matches.forEach((s) => {
      const isSelected = state.selectedIds.includes(s.id);
      const isHe = s.language === 'he';
      const row = document.createElement('div');
      row.className = `browse-row${isSelected ? ' selected' : ''}`;
      row.innerHTML = `
        <div class="browse-row-main" ${isHe ? 'dir="rtl"' : ''}>
          <div class="browse-row-title">${escapeHtml(s.title)} — <span style="font-weight:500;color:#475569">${escapeHtml(s.artist)}</span></div>
          <div class="browse-row-meta" dir="ltr">
            ${isHe ? '🇮🇱 HE' : '🇬🇧 EN'} • ${escapeHtml(s.genre)} • ${s.year} • ${formatDiffLabel(s.vocal_difficulty)} • ${formatStageLabel(s.format)}${s.transliteration ? ` • ${escapeHtml(s.transliteration)}` : ''}
          </div>
        </div>
        <div class="pick-check" aria-hidden="true">${isSelected ? '✓' : ''}</div>
      `;
      row.addEventListener('click', () => toggleSongSelection(s.id));
      frag.appendChild(row);
    });
    list.appendChild(frag);
    updateDock();
  }

  // ---------------- HOST PLAYLIST COMPILER (ZERO BACKEND) ----------------
  function parseHostMessages(rawText) {
    const entries = [];
    const seenPairs = new Set();

    // Strategy 1: Structured [WC-PICKS::Name|en-001,he-002] tags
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

    // Strategy 2: Fallback parser for manually typed / edited blocks without tag
    if (entries.length === 0 && rawText.trim()) {
      let currentSinger = 'Guest';
      const lines = rawText.split(/\r?\n/);
      for (const line of lines) {
        const nameMatch = line.match(/Wiz Code Karaoke Picks\s*[—–-]\s*([^*]+)\*?/i);
        if (nameMatch) {
          currentSinger = nameMatch[1].trim();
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
      showToast('No picks detected — paste messages containing WC-PICKS tags or song lines.');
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
      <span class="stat-pill">👥 ${singers.size} Singers</span>
      <span class="stat-pill">🎵 ${rows.length} Total Picks</span>
      <span class="stat-pill">🇬🇧 ${enCount} EN / 🇮🇱 ${heCount} HE</span>
    `;

    const dupeBox = $('host-dupes');
    if (dupes.length > 0) {
      dupeBox.classList.remove('hidden');
      const items = dupes.map(([id, c]) => {
        const s = SONGS_BY_ID.get(id);
        const who = rows.filter((r) => r.song.id === id).map((r) => r.singer).join(' & ');
        return `<strong>${escapeHtml(s.title)}</strong> (${c}× — ${escapeHtml(who)})`;
      });
      dupeBox.innerHTML = `👯 <strong>Duplicate Picks (Duet Opportunity!):</strong> ${items.join(' • ')}`;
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
        <td ${r.song.language === 'he' ? 'dir="rtl"' : ''}>
          ${escapeHtml(r.song.title)}${isDupe ? '<span class="dupe-badge" dir="ltr">DUET?</span>' : ''}
        </td>
        <td ${r.song.language === 'he' ? 'dir="rtl"' : ''}>${escapeHtml(r.song.artist)}</td>
        <td>${r.song.language === 'he' ? '🇮🇱 HE' : '🇬🇧 EN'}</td>
        <td>${escapeHtml(r.song.genre)}</td>
        <td>${formatDiffLabel(r.song.vocal_difficulty)} • ${r.song.format}</td>
        <td><a href="${escapeHtml(r.song.youtube_karaoke_url)}" target="_blank" rel="noopener" class="yt-link">▶ YouTube</a></td>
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
    const header = ['Order', 'Singer', 'Song Title', 'Artist', 'Transliteration', 'Language', 'Year', 'Genre', 'Difficulty', 'Format', 'YouTube Karaoke URL'];
    const lines = [header.map(csvCell).join(',')];
    rows.forEach((r, idx) => {
      const s = r.song;
      lines.push([
        idx + 1, r.singer, s.title, s.artist, s.transliteration,
        s.language.toUpperCase(), s.year, s.genre, s.vocal_difficulty, s.format, s.youtube_karaoke_url,
      ].map(csvCell).join(','));
    });
    // Add UTF-8 BOM for clean Hebrew rendering in Excel
    downloadFile('wiz-code-karaoke-playlist.csv', '\uFEFF' + lines.join('\r\n'), 'text/csv;charset=utf-8');
    showToast('Playlist CSV downloaded!');
  }

  async function copyLineupText(rows) {
    if (!rows.length) return;
    const text = [
      '🎤 Wiz Code Karaoke Night — Master Lineup',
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
    showToast('Master lineup copied to clipboard!');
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
        s.year, s.decade, s.genre, s.subgenre, s.bpm, s.tempo,
        s.energy, s.danceability, s.sing_along, s.drama, s.nostalgia, s.humor,
        s.vocal_difficulty, s.vocal_style, s.format, (s.moods || []).join(', '), s.pitch, s.youtube_karaoke_url,
      ].map(csvCell).join(','));
    });
    downloadFile('wiz-code-karaoke-songs-catalog.csv', '\uFEFF' + lines.join('\r\n'), 'text/csv;charset=utf-8');
    showToast(`Exported all ${SONGS.length} songs to CSV!`);
  }

  // ---------------- EVENT WIRING ----------------
  function init() {
    createSparkles();
    initBrowseFilters();

    // Language toggle buttons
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

    // Welcome form submit
    $('welcome-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('player-name').value.trim();
      if (!name) {
        $('name-error').textContent = 'Enter your name so we know whose song picks these are!';
        $('player-name').focus();
        return;
      }
      $('name-error').textContent = '';
      state.playerName = name;
      state.currentQ = 0;
      state.answers = {};
      state.selectedIds = [];
      renderQuestion();
      showScreen('quiz');
    });

    // Quiz back button
    $('btn-back').addEventListener('click', () => {
      if (state.currentQ > 0) {
        state.currentQ--;
        renderQuestion();
      } else {
        showScreen('welcome');
      }
    });

    // Next 6 matches button
    $('btn-more-matches').addEventListener('click', () => {
      state.pageOffset += 6;
      if (state.pageOffset >= Math.min(36, state.rankedSongs.length)) {
        state.pageOffset = 0;
        showToast('Back to your top matches!');
      }
      renderResults();
    });

    // Browse modal open
    $('btn-open-browse').addEventListener('click', () => {
      $('modal-browse').classList.remove('hidden');
      renderBrowseList();
      $('browse-search').focus();
    });

    $('browse-search').addEventListener('input', renderBrowseList);
    ['filter-lang', 'filter-genre', 'filter-diff', 'filter-format'].forEach((id) => {
      $(id).addEventListener('change', renderBrowseList);
    });

    // Lock in picks
    $('btn-lock-in').addEventListener('click', () => {
      if (state.selectedIds.length === 0) return;
      renderDoneScreen();
      showScreen('done');
      launchConfetti();
      saveSubmissionToBackend();
    });

    // Copy for Slack / Teams
    $('btn-copy-slack').addEventListener('click', async () => {
      const msg = buildShareMessage();
      try {
        await navigator.clipboard.writeText(msg);
        showToast('Copied! Paste it right into Slack or WhatsApp ✨');
      } catch {
        // Fallback for file:// environments without clipboard API permission
        const ta = document.createElement('textarea');
        ta.value = msg;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast('Copied! Paste it right into Slack or WhatsApp ✨');
      }
    });

    // Edit picks / Retake / New player
    $('btn-edit-picks').addEventListener('click', () => showScreen('results'));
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

    // Host modal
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
      showToast('Refreshed saved replies');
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
        '🎤 *Wiz Code Karaoke Picks — Maya*',
        `1. ${s1.title} — ${s1.artist} (EN, ${s1.genre})`,
        `2. ${s2.title} — ${s2.artist} (HE, ${s2.genre})`,
        `[WC-PICKS::Maya|${s1.id},${s2.id}]`,
        '',
        '🎤 *Wiz Code Karaoke Picks — Dan*',
        `1. ${s3.title} — ${s3.artist} (EN, ${s3.genre})`,
        `2. ${s2.title} — ${s2.artist} (HE, ${s2.genre})`,
        `[WC-PICKS::Dan|${s3.id},${s2.id}]`,
        '',
        '🎤 *Wiz Code Karaoke Picks — Noa*',
        `1. ${s4.title} — ${s4.artist} (EN, ${s4.genre})`,
        `2. ${s5.title} — ${s5.artist} (HE, ${s5.genre})`,
        `[WC-PICKS::Noa|${s4.id},${s5.id}]`,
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
      showToast(`Exported all ${SONGS.length} songs to JSON!`);
    });

    // Modal close buttons & backdrop clicks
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

    // Optional URL trigger: ?host=1 opens Host Playlist Builder automatically
    if (new URLSearchParams(window.location.search).get('host') === '1') {
      openHostModal();
    }
    // Pre-fetch api-config.json in background so Save is instant
    resolveApiBase();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
