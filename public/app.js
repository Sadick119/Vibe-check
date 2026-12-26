(function () {
  const I = window.VibeIcons;
  const Q = window.VibeQuestions;
  const A = window.VibeAudio;
  const appEl = document.getElementById('app');
  const modalRoot = document.getElementById('modal-root');
  const chatRoot = document.getElementById('chat-root');
  const notifRoot = document.getElementById('notif-root');
  const toastRoot = document.getElementById('toast-root');
  const metaTheme = document.getElementById('meta-theme-color');

  const STORAGE_PROFILE = 'vc_profile_v1';
  const STORAGE_PROFILE_2 = 'vc_profile2_v1';
  const STORAGE_PLAY_MODE = 'vc_playmode_v1';
  const STORAGE_QCOUNT = 'vc_qcount_v1';
  const STORAGE_SESSION = 'vc_session_v1';
  const STORAGE_ADULT = 'vc_adult_ok_v1';
  const STORAGE_WELCOME = 'vc_onboarding_seen_v1';
  const MAX_CUSTOM_QUESTIONS = 7;
  const MAX_IMMUNITY = 2;
  const IMMUNITY_CHOICE = -1;
  const QUESTION_COUNT_OPTIONS = [
    { value: 10, label: '10' },
    { value: 30, label: '30' },
    { value: 60, label: '60' },
    { value: 0, label: 'No Limit' },
  ];

  const DEFAULT_COLORS = [
    '#D85745', // terracotta
    '#DFA031', // honey amber
    '#5F8CB3', // slate blue
    '#5B9279', // sage green
    '#8C5B85', // plum
    '#DC7356', // coral
  ];

  const THEME_COLORS = {
    picker: '#F6F3EC',
    chill: '#CFE3F7',
    party: '#FCE99F',
    spicy: '#F7B596',
    extreme: '#3B0E18',
  };

  const QUICK_REPLIES = [
    'literally us',
    'no way haha',
    'so true',
    'plot twist!',
  ];

  const CHAT_EMOJIS = ['😂', '😭', '🔥', '👀', '❤️', '💀', '😏', '✨'];

  const state = {
    modes: [
      { id: 'chill', name: 'Chill', pillLabel: 'Chill Mode', tagline: 'Friendly & calm', icon: 'teacup', badge: null, isAdult: false, pickerBg: '#CBE1F7' },
      { id: 'party', name: 'Party', pillLabel: 'Party Mode', tagline: 'Fun & chaotic', icon: 'disco', badge: null, isAdult: false, pickerBg: '#FCE99F' },
      { id: 'spicy', name: 'Spicy', pillLabel: 'Spicy Mode', tagline: 'Bold & flirty', icon: 'chili', badge: null, isAdult: false, pickerBg: '#F9BCA0' },
      { id: 'extreme', name: 'Extreme', pillLabel: 'Extreme 18+', tagline: 'No holds barred', icon: 'bolt-warn', badge: '18+', isAdult: true, pickerBg: '#F3D1D6' },
    ],
    avatarColors: DEFAULT_COLORS,
    playMode: localStorage.getItem(STORAGE_PLAY_MODE) === 'offline' ? 'offline' : 'multiplayer',
    profile: loadProfile(),
    profile2: loadProfile2(),
    selectedModeId: 'chill',
    questionCount: loadQuestionCount(), // 10 | 30 | 60 | 0 (No Limit)
    adultConfirmedLocal: localStorage.getItem(STORAGE_ADULT) === '1',
    roomCode: null,
    playerId: null,
    room: null,
    offlineGame: null, // Active local pass-and-play session
    inviteRoom: null, // Preview when entering via invite link/code before joining
    pendingInviteCode: null,
    sse: null,
    modal: null, // { type: 'adult'|'profile'|'join'|'leave'|'closed', ... }
    commentDraft: '',
    showQuickReplies: false,
    recording: false,
    recognition: null,
    toastTimer: null,
    lastRenderedKey: '',
    meterAnimatedFor: null,
    autoStartingCountdown: null,
    nameError: false,
    nameError2: false,
    busy: false,
    secretDeck: null, // { modeId, isOffline, items: [], draftText: '', draftOpts: ['','','',''], error: '' }
    chatOpen: false,
    chatDraft: '',
    chatImage: null, // pending compressed data URL
    chatReplyTo: null, // { id, name, text } | null
    chatLastSeenCount: 0,
    chatSpeaker: 'p1', // Used in Offline mode
    lightboxImg: null,
    notifTimer: null,
  };

  function loadProfile() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_PROFILE) || 'null');
      if (saved && typeof saved.name === 'string') return saved;
    } catch {}
    return {
      name: '',
      color: DEFAULT_COLORS[0],
    };
  }

  function loadProfile2() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_PROFILE_2) || 'null');
      if (saved && typeof saved.name === 'string') return saved;
    } catch {}
    return {
      name: '',
      color: DEFAULT_COLORS[1],
    };
  }

  function saveProfile(profile) {
    state.profile = { ...state.profile, ...profile };
    try {
      localStorage.setItem(STORAGE_PROFILE, JSON.stringify(state.profile));
    } catch {}
  }

  function saveProfile2(profile) {
    state.profile2 = { ...state.profile2, ...profile };
    try {
      localStorage.setItem(STORAGE_PROFILE_2, JSON.stringify(state.profile2));
    } catch {}
  }

  function loadQuestionCount() {
    const raw = localStorage.getItem(STORAGE_QCOUNT);
    const n = raw === null ? 10 : Number(raw);
    return [10, 30, 60, 0].includes(n) ? n : 10;
  }

  function saveQuestionCount(val) {
    const n = [10, 30, 60, 0].includes(Number(val)) ? Number(val) : 10;
    state.questionCount = n;
    try {
      localStorage.setItem(STORAGE_QCOUNT, String(n));
    } catch {}
  }

  function setPlayMode(nextMode) {
    state.playMode = nextMode === 'offline' ? 'offline' : 'multiplayer';
    state.nameError = false;
    state.nameError2 = false;
    try {
      localStorage.setItem(STORAGE_PLAY_MODE, state.playMode);
    } catch {}
  }

  function isOfflineActive() {
    return Boolean(state.offlineGame);
  }

  function supportsSecretQuestions(modeId) {
    return modeId === 'spicy' || modeId === 'extreme';
  }

  function buildOfflineDeck(modeId, customQuestions, questionCount = 10) {
    const modeIcons = {
      chill: ['sparkle', 'star', 'message', 'sun-coffee'],
      party: ['confetti', 'disco', 'zap', 'star'],
      spicy: ['heart', 'flame', 'eyes', 'lips'],
      extreme: ['lock', 'flame', 'bolt-warn', 'eyes'],
    };
    const modeCategories = {
      chill: 'Daily Vibe',
      party: 'Wildcard',
      spicy: 'Chemistry',
      extreme: 'Unfiltered',
    };
    const icons = modeIcons[modeId] || modeIcons.chill;
    const custom = supportsSecretQuestions(modeId)
      ? (customQuestions || []).slice(0, MAX_CUSTOM_QUESTIONS).map((item, i) => ({
          id: `local_c_${i}_${Date.now()}`,
          category: modeCategories[modeId] || 'Vibe Check',
          icon: icons[i % icons.length],
          text: item.text,
          options: [...item.options],
        }))
      : [];
    const count = [10, 30, 60, 0].includes(Number(questionCount)) ? Number(questionCount) : 10;
    const base = count === 0
      ? (Q ? Q.pickRoundQuestions(modeId, 0) : [])
      : (Q ? Q.pickRoundQuestions(modeId, Math.max(0, count - custom.length)) : []);
    const deck = [...base, ...custom];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }

  function startOfflineGame(modeId, customQuestions = [], questionCount = state.questionCount) {
    const mode = (Q && Q.MODES && Q.MODES[modeId]) || state.modes.find((m) => m.id === modeId) || state.modes[0];
    const p1Name = (state.profile.name || '').trim() || 'Player 1';
    const p2Name = (state.profile2.name || '').trim() || 'Player 2';
    const qCount = [10, 30, 60, 0].includes(Number(questionCount)) ? Number(questionCount) : 10;
    const isUnlimited = qCount === 0;
    const questions = buildOfflineDeck(mode.id, customQuestions, qCount);
    state.secretDeck = null;
    state.offlineGame = {
      code: 'LOCAL',
      modeId: mode.id,
      mode,
      questionCount: qCount,
      isUnlimited,
      phase: 'question', // 'question' | 'handoff' | 'reveal' | 'results'
      turn: 'p1', // 'p1' | 'p2'
      questionIndex: 0,
      totalQuestions: isUnlimited ? 0 : questions.length,
      perQuestionPoints: isUnlimited ? null : (questions.length > 0 ? Math.max(1, Math.round(100 / questions.length)) : 10),
      questions,
      answers: {}, // { [qIdx]: { p1?: number | IMMUNITY_CHOICE, p2?: number | IMMUNITY_CHOICE } }
      comments: {}, // { [qIdx]: [{ id, name, color, text }] }
      chat: [], // [{ id, playerId, name, color, text, replyTo }]
      roundHistory: [],
      matchCount: 0,
      matchPercent: 0,
      lastRoundMatch: null,
      commentSpeaker: 'p1',
      players: {
        host: { id: 'p1', role: 'host', name: p1Name, color: state.profile.color || DEFAULT_COLORS[0], immunityLeft: MAX_IMMUNITY },
        guest: { id: 'p2', role: 'guest', name: p2Name, color: state.profile2.color || DEFAULT_COLORS[1], immunityLeft: MAX_IMMUNITY },
      },
      results: null,
    };
    state.commentDraft = '';
    state.showQuickReplies = false;
    state.meterAnimatedFor = null;
    state.chatOpen = false;
    state.chatDraft = '';
    state.chatImage = null;
    state.chatReplyTo = null;
    state.chatLastSeenCount = 0;
    state.chatSpeaker = 'p1';
    state.lightboxImg = null;
    render(true);
  }

  function offlineBiggestAgreement(g) {
    const counts = {};
    const icons = {};
    for (const item of g.roundHistory) {
      if (item.matched) {
        counts[item.category] = (counts[item.category] || 0) + 1;
        icons[item.category] = item.icon;
      }
    }
    const entries = Object.entries(counts);
    if (!entries.length) {
      return {
        category: 'Unpredictable Duo',
        icon: g.questions[0] ? g.questions[0].icon : 'sparkle',
      };
    }
    entries.sort((a, b) => b[1] - a[1]);
    return { category: entries[0][0], icon: icons[entries[0][0]] || 'sparkle' };
  }

  function lockOfflineAnswer(optIdx, useImmunity = false) {
    const g = state.offlineGame;
    if (!g || g.phase !== 'question') return;
    const qIdx = g.questionIndex;
    const q = g.questions[qIdx];
    if (!q) return;
    if (!g.answers[qIdx]) g.answers[qIdx] = {};
    if (typeof g.answers[qIdx][g.turn] === 'number') return;

    const activePlayer = g.turn === 'p1' ? g.players.host : g.players.guest;
    let storedChoice = optIdx;
    if (useImmunity) {
      if ((activePlayer.immunityLeft ?? MAX_IMMUNITY) <= 0) {
        showToast('No immunity passes left!');
        return;
      }
      activePlayer.immunityLeft -= 1;
      storedChoice = IMMUNITY_CHOICE;
    } else if (!Number.isInteger(optIdx) || optIdx < 0 || optIdx >= q.options.length) {
      return;
    }

    if (g.turn === 'p1') {
      g.answers[qIdx].p1 = storedChoice;
      render(true);
      setTimeout(() => {
        if (!state.offlineGame || state.offlineGame.phase !== 'question' || state.offlineGame.questionIndex !== qIdx) return;
        state.offlineGame.turn = 'p2';
        state.offlineGame.phase = 'handoff';
        render(true);
      }, 280);
    } else {
      g.answers[qIdx].p2 = storedChoice;
      const immunityPlayed = g.answers[qIdx].p1 === IMMUNITY_CHOICE || storedChoice === IMMUNITY_CHOICE;
      const matched = !immunityPlayed && g.answers[qIdx].p1 === storedChoice;
      g.roundHistory.push({
        questionIndex: qIdx,
        category: q.category,
        icon: q.icon,
        matched,
        immunityPlayed,
        hostOption: g.answers[qIdx].p1,
        guestOption: storedChoice,
      });
      if (matched) g.matchCount += 1;
      const denom = g.isUnlimited ? g.roundHistory.length : g.totalQuestions;
      g.matchPercent = denom > 0 ? Math.round((g.matchCount / denom) * 100) : 0;
      g.lastRoundMatch = matched;
      g.commentSpeaker = 'p1';
      g.phase = 'reveal';
      state.commentDraft = '';
      state.showQuickReplies = false;
      render(true);
    }
  }

  function addOfflineComment(textOverride) {
    const g = state.offlineGame;
    if (!g || g.phase !== 'reveal') return;
    const text = String(textOverride ?? state.commentDraft ?? '').trim();
    if (!text) return;
    const speaker = g.commentSpeaker === 'p2' ? g.players.guest : g.players.host;
    if (!g.comments[g.questionIndex]) g.comments[g.questionIndex] = [];
    g.comments[g.questionIndex].push({
      id: String(Date.now()),
      name: speaker.name,
      color: speaker.color,
      text: text.slice(0, 200),
    });
    state.commentDraft = '';
    state.showQuickReplies = false;
    render(true);
  }

  function finishOfflineGame() {
    const g = state.offlineGame;
    if (!g) return;
    const verdict = Q.getVerdict(g.matchPercent, g.modeId);
    const biggest = offlineBiggestAgreement(g);
    const immunityUsed =
      (MAX_IMMUNITY - (g.players.host.immunityLeft ?? MAX_IMMUNITY)) +
      (MAX_IMMUNITY - (g.players.guest.immunityLeft ?? MAX_IMMUNITY));
    g.results = {
      sameCount: g.matchCount,
      totalQuestions: g.isUnlimited ? g.roundHistory.length : g.totalQuestions,
      isUnlimited: Boolean(g.isUnlimited),
      matchPercent: g.matchPercent,
      verdictTitle: verdict.title,
      verdictSubtitle: verdict.subtitle,
      biggestAgreement: biggest.category,
      biggestAgreementIcon: biggest.icon,
      modeName: g.mode.name,
      modeIcon: g.mode.icon,
      modeIsAdult: g.mode.isAdult,
      immunityUsed,
      isOffline: true,
    };
    g.phase = 'results';
    state.commentDraft = '';
    state.showQuickReplies = false;
    render(true);
  }

  function advanceOffline() {
    const g = state.offlineGame;
    if (!g || g.phase !== 'reveal') return;
    if (g.isUnlimited) {
      if (g.questionIndex + 1 >= g.questions.length && Q) {
        g.questions.push(...Q.pickRoundQuestions(g.modeId, 0));
      }
      g.questionIndex += 1;
      g.turn = 'p1';
      g.lastRoundMatch = null;
      g.phase = 'question';
      state.commentDraft = '';
      state.showQuickReplies = false;
      render(true);
      return;
    }
    if (g.questionIndex + 1 >= g.totalQuestions) {
      finishOfflineGame();
    } else {
      g.questionIndex += 1;
      g.turn = 'p1';
      g.lastRoundMatch = null;
      g.phase = 'question';
      state.commentDraft = '';
      state.showQuickReplies = false;
      render(true);
    }
  }

  function saveSession(code, playerId) {
    state.roomCode = code;
    state.playerId = playerId;
    try {
      if (code && playerId) {
        sessionStorage.setItem(STORAGE_SESSION, JSON.stringify({ code, playerId }));
        const nextUrl = `/?room=${encodeURIComponent(code)}`;
        window.history.replaceState({}, '', nextUrl);
      } else {
        sessionStorage.removeItem(STORAGE_SESSION);
        window.history.replaceState({}, '', '/');
      }
    } catch {}
  }

  function loadSession() {
    try {
      return JSON.parse(sessionStorage.getItem(STORAGE_SESSION) || 'null');
    } catch {
      return null;
    }
  }

  function getDisplayName(fallback = '') {
    const clean = (state.profile.name || '').trim();
    return clean || fallback;
  }

  function getInitial(name) {
    const clean = (name || '?').trim();
    return clean ? clean[0].toUpperCase() : '?';
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    toastRoot.innerHTML = `<div class="vc-toast">${esc(msg)}</div>`;
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      toastRoot.innerHTML = '';
    }, 2200);
  }

  function setTheme(theme) {
    const resolved = THEME_COLORS[theme] ? theme : 'picker';
    if (document.body.getAttribute('data-theme') !== resolved) {
      document.body.setAttribute('data-theme', resolved);
    }
    if (metaTheme) {
      metaTheme.setAttribute('content', THEME_COLORS[resolved]);
    }
    if (A && typeof A.setMood === 'function') {
      A.setMood(resolved);
    }
  }

  function renderSoundButton() {
    const muted = A ? A.isMuted() : true;
    return `<button type="button" class="vc-sound-btn ${muted ? 'muted' : ''}" data-action="toggle-sound" aria-label="${muted ? 'Unmute background music' : 'Mute background music'}" title="${muted ? 'Play soft music' : 'Mute music'}">
      ${I.get(muted ? 'volume-off' : 'volume')}
    </button>`;
  }

  function showChatNotification(msg) {
    if (!msg || !notifRoot) return;
    if (state.chatOpen) return;
    notifRoot.innerHTML = `
      <button type="button" class="vc-notif-banner" data-action="open-chat-from-notif" aria-label="New message from ${esc(msg.name)}">
        <div class="vc-avatar sm" style="background:${esc(msg.color)}">${esc(getInitial(msg.name))}</div>
        <div class="vc-notif-body">
          <div class="vc-notif-head">
            <span>${esc(msg.name)}</span>
            <span class="vc-notif-tag">Tap to reply</span>
          </div>
          <div class="vc-notif-text">${esc(msg.text || (msg.image ? '📷 Sent a photo' : ''))}</div>
        </div>
      </button>
    `;
    if (A && typeof A.playMessageChime === 'function') {
      A.playMessageChime();
    }
    if (state.notifTimer) clearTimeout(state.notifTimer);
    state.notifTimer = setTimeout(() => {
      if (notifRoot) notifRoot.innerHTML = '';
    }, 4200);
  }

  function clearChatNotification() {
    if (state.notifTimer) {
      clearTimeout(state.notifTimer);
      state.notifTimer = null;
    }
    if (notifRoot) notifRoot.innerHTML = '';
  }

  function patchChatButtonBadge() {
    const btn = document.querySelector('[data-action="toggle-chat"]');
    if (!btn) return;
    const unread = getChatUnreadCount();
    let badge = btn.querySelector('.vc-chat-badge');
    if (unread > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'vc-chat-badge';
        btn.appendChild(badge);
      }
      badge.textContent = unread > 9 ? '9+' : String(unread);
      btn.classList.remove('pulse-pop');
      void btn.offsetWidth;
      btn.classList.add('pulse-pop');
    } else if (badge) {
      badge.remove();
    }
  }

  async function api(path, options = {}) {
    const res = await fetch(path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || 'Request failed');
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  function getInviteUrl(code) {
    return `${window.location.origin}/?room=${encodeURIComponent(code)}`;
  }

  function getMe() {
    if (!state.room || !state.room.players) return null;
    if (state.room.viewerRole === 'host') return state.room.players.host;
    if (state.room.viewerRole === 'guest') return state.room.players.guest;
    return null;
  }

  function getPartner() {
    if (!state.room || !state.room.players) return null;
    if (state.room.viewerRole === 'host') return state.room.players.guest;
    if (state.room.viewerRole === 'guest') return state.room.players.host;
    return null;
  }

  function isHost() {
    return Boolean(state.room && state.room.viewerRole === 'host');
  }

  function closeStream() {
    if (state.sse) {
      state.sse.close();
      state.sse = null;
    }
  }

  function connectStream(code, playerId) {
    closeStream();
    const url = `/api/rooms/${encodeURIComponent(code)}/stream?playerId=${encodeURIComponent(playerId)}`;
    const es = new EventSource(url);
    state.sse = es;

    es.addEventListener('state', (evt) => {
      try {
        const room = JSON.parse(evt.data);
        handleRoomUpdate(room);
      } catch {}
    });

    es.onerror = () => {
      // EventSource auto-reconnects; keep quiet unless room disappears
    };
  }

  function handleRoomUpdate(room) {
    const prevRoom = state.room;
    const prevPhase = prevRoom ? prevRoom.phase : null;
    const prevQIdx = prevRoom ? prevRoom.questionIndex : null;
    const prevChatLen = prevRoomChatCount(prevRoom);
    const nextChatLen = Array.isArray(room.chat) ? room.chat.length : 0;
    const isInitialJoin = !prevRoom;
    state.room = room;

    if (room.phase === 'closed') {
      closeStream();
      saveSession(null, null);
      state.room = null;
      state.chatOpen = false;
      clearChatNotification();
      state.modal = { type: 'closed', message: 'The host closed this room.' };
      render(true);
      return;
    }

    // Clear comment draft when moving to a new question
    if (prevQIdx !== room.questionIndex || prevPhase !== room.phase) {
      if (room.phase === 'question' || room.phase === 'results' || room.phase === 'picker') {
        state.commentDraft = '';
        state.showQuickReplies = false;
      }
      if (room.phase === 'reveal') {
        state.meterAnimatedFor = null;
      }
    }

    // Sync selected mode & question count when in shared picker
    if (room.phase === 'picker') {
      if (room.selectedModeId) state.selectedModeId = room.selectedModeId;
      if (room.questionCount !== undefined) state.questionCount = room.questionCount;
    }

    // Ensure Extreme 18+ confirmation for ANY player before showing mature prompts
    const me = getMe();
    const needsAdult =
      room.mode &&
      room.mode.isAdult &&
      (room.phase === 'question' || room.phase === 'reveal' || room.phase === 'results' || room.phase === 'lobby') &&
      me &&
      !me.adultConfirmed;

    if (needsAdult) {
      if (!state.modal || state.modal.type !== 'adult-room') {
        state.modal = { type: 'adult-room', modeId: room.modeId };
      }
    } else if (state.modal && state.modal.type === 'adult-room') {
      state.modal = null;
    }

    // Real-time chat notifications + unread badge
    if (state.chatOpen) {
      state.chatLastSeenCount = nextChatLen;
      patchChatMessages();
    } else if (!isInitialJoin && nextChatLen > prevChatLen) {
      const latest = room.chat[nextChatLen - 1];
      if (latest && latest.playerId !== state.playerId) {
        showChatNotification(latest);
      }
    }

    // Smooth partial update for comments while typing on Reveal screen
    const activeEl = document.activeElement;
    const typingInChat = activeEl && activeEl.id === 'vc-chat-input';
    const typingComment = activeEl && activeEl.id === 'comment-input';
    if (typingInChat) {
      if (prevChatLen !== nextChatLen) patchChatMessages();
      return;
    }
    if (
      typingComment &&
      prevPhase === 'reveal' &&
      room.phase === 'reveal' &&
      prevQIdx === room.questionIndex
    ) {
      patchRevealComments(room);
      patchChatButtonBadge();
      return;
    }

    render();
    if (!state.chatOpen && !isInitialJoin && nextChatLen > prevChatLen) {
      const btn = document.querySelector('[data-action="toggle-chat"]');
      if (btn) {
        btn.classList.remove('pulse-pop');
        void btn.offsetWidth;
        btn.classList.add('pulse-pop');
      }
    }
  }

  function prevRoomChatCount(room) {
    return room && Array.isArray(room.chat) ? room.chat.length : 0;
  }

  function getActiveChatObj() {
    return state.offlineGame || state.room || null;
  }

  function getActiveChatMessages() {
    const obj = getActiveChatObj();
    return obj && Array.isArray(obj.chat) ? obj.chat : [];
  }

  function getChatUnreadCount() {
    if (state.chatOpen) return 0;
    const msgs = getActiveChatMessages();
    return Math.max(0, msgs.length - state.chatLastSeenCount);
  }

  function renderChatButton() {
    const unread = getChatUnreadCount();
    return `<button type="button" class="vc-circle-btn vc-chat-btn" data-action="toggle-chat" aria-label="Open chat">
      ${I.get('chat')}
      ${unread > 0 ? `<span class="vc-chat-badge">${unread > 9 ? '9+' : unread}</span>` : ''}
    </button>`;
  }

  function isMyChatMessage(msg) {
    if (state.offlineGame) {
      return msg.playerId === state.chatSpeaker;
    }
    return Boolean(state.playerId && msg.playerId === state.playerId);
  }

  function renderChatMessageItems(messages) {
    if (!messages.length) {
      return `<div class="vc-chat-empty">Say hi or drop an emoji 👋<br/>Swipe any message right to reply to it.</div>`;
    }
    return messages
      .map((m) => {
        const mine = isMyChatMessage(m);
        const quoteHtml = m.replyTo
          ? `<div class="vc-msg-quote">
               <div class="vc-msg-quote-name">${esc(m.replyTo.name)}</div>
               <div>${esc(m.replyTo.text)}</div>
             </div>`
          : '';
        const imgHtml = m.image
          ? `<button type="button" class="vc-msg-img-btn" data-action="open-lightbox" data-img="${esc(m.image)}" aria-label="View photo">
               <img class="vc-msg-img" src="${esc(m.image)}" alt="Shared photo" loading="lazy" />
             </button>`
          : '';
        const textHtml = m.text
          ? `<div class="${m.image ? 'vc-msg-img-caption' : ''}">${esc(m.text)}</div>`
          : '';
        return `
        <div class="vc-msg-wrap" data-msg-id="${esc(m.id)}">
          <div class="vc-msg-swipe-hint">${I.get('reply')}</div>
          <div class="vc-msg-row ${mine ? 'mine' : 'theirs'}" data-swipe-msg="${esc(m.id)}">
            ${!mine ? `<div class="vc-avatar xs" style="background:${esc(m.color)}" title="${esc(m.name)}">${esc(getInitial(m.name))}</div>` : ''}
            <div class="vc-msg-bubble">
              ${!mine ? `<div class="vc-msg-sender">${esc(m.name)}</div>` : ''}
              ${quoteHtml}
              ${imgHtml}
              ${textHtml}
            </div>
          </div>
        </div>`;
      })
      .join('');
  }

  function patchChatMessages() {
    const listEl = document.getElementById('vc-chat-messages');
    if (!listEl) return;
    listEl.innerHTML = renderChatMessageItems(getActiveChatMessages());
    listEl.scrollTop = listEl.scrollHeight;
  }

  function renderChatDrawer() {
    const obj = getActiveChatObj();
    if (!state.chatOpen || !obj) {
      chatRoot.innerHTML = '';
      return;
    }
    const isOff = Boolean(state.offlineGame);
    const p1 = obj.players && obj.players.host;
    const p2 = obj.players && obj.players.guest;
    const partner = isOff ? null : getPartner();
    const messages = getActiveChatMessages();
    state.chatLastSeenCount = messages.length;

    const headerSub = isOff
      ? 'Swipe any message right to reply'
      : partner
      ? `Chatting with ${partner.name} · swipe to reply`
      : 'Room chat · swipe any message to reply';

    chatRoot.innerHTML = `
      <div class="vc-chat-backdrop" data-action="close-chat-bg">
        <div class="vc-chat-sheet" role="dialog" aria-modal="true" aria-label="In-game chat">
          <div class="vc-chat-header">
            <div class="vc-chat-header-left">
              <div class="vc-avatar-stack">
                ${p1 ? renderAvatar(p1, 'xs') : ''}
                ${p2 ? renderAvatar(p2, 'xs') : ''}
              </div>
              <div>
                <h3 class="vc-chat-title">Chat</h3>
                <div class="vc-chat-sub">${esc(headerSub)}</div>
              </div>
            </div>
            ${
              isOff && p1 && p2
                ? `<div class="comment-speaker-row" style="margin-left:auto;margin-right:4px">
                     <button type="button" class="speaker-chip ${state.chatSpeaker === 'p1' ? 'active' : ''}" data-action="chat-speaker" data-speaker="p1">
                       <span class="speaker-dot" style="background:${esc(p1.color)}"></span>
                       <span>${esc(getInitial(p1.name))}</span>
                     </button>
                     <button type="button" class="speaker-chip ${state.chatSpeaker === 'p2' ? 'active' : ''}" data-action="chat-speaker" data-speaker="p2">
                       <span class="speaker-dot" style="background:${esc(p2.color)}"></span>
                       <span>${esc(getInitial(p2.name))}</span>
                     </button>
                   </div>`
                : ''
            }
            <button type="button" class="vc-sound-btn ${A && A.isMuted() ? 'muted' : ''}" style="width:34px;height:34px" data-action="toggle-sound" aria-label="Toggle music">
              ${I.get(A && A.isMuted() ? 'volume-off' : 'volume')}
            </button>
            <button type="button" class="vc-circle-btn" style="width:34px;height:34px" data-action="close-chat" aria-label="Close chat">
              ${I.get('close')}
            </button>
          </div>

          <div class="vc-chat-messages" id="vc-chat-messages">
            ${renderChatMessageItems(messages)}
          </div>

          ${
            state.chatImage
              ? `<div class="vc-chat-img-preview">
                   <img class="vc-chat-img-thumb" src="${esc(state.chatImage)}" alt="Selected photo preview" />
                   <span class="vc-chat-img-meta">Photo ready to send</span>
                   <button type="button" class="vc-chat-reply-cancel" data-action="remove-chat-image" aria-label="Remove photo">${I.get('close')}</button>
                 </div>`
              : ''
          }

          ${
            state.chatReplyTo
              ? `<div class="vc-chat-reply-bar">
                   ${I.get('reply')}
                   <span class="vc-chat-reply-text">Replying to <strong>${esc(state.chatReplyTo.name)}</strong>: ${esc(state.chatReplyTo.text)}</span>
                   <button type="button" class="vc-chat-reply-cancel" data-action="cancel-chat-reply" aria-label="Cancel reply">${I.get('close')}</button>
                 </div>`
              : ''
          }

          <div class="vc-chat-emojis" aria-label="Quick emojis">
            ${CHAT_EMOJIS.map((em) => `<button type="button" class="vc-emoji-btn" data-action="chat-emoji" data-emoji="${esc(em)}" aria-label="Insert ${esc(em)}">${esc(em)}</button>`).join('')}
          </div>

          <form class="vc-chat-form" id="vc-chat-form">
            <input type="file" id="vc-chat-image-input" accept="image/*" hidden />
            <button type="button" class="vc-chat-photo-btn" data-action="pick-chat-image" aria-label="Send photo" title="Send photo">
              ${I.get('image')}
            </button>
            <input
              id="vc-chat-input"
              class="vc-chat-input"
              type="text"
              maxlength="240"
              placeholder="${state.chatImage ? 'Add a caption (optional)...' : isOff ? `Message as ${esc((state.chatSpeaker === 'p2' ? p2?.name : p1?.name) || 'Player')}...` : 'Message...'}"
              value="${esc(state.chatDraft)}"
              autocomplete="off"
            />
            <button type="submit" class="vc-chat-send" aria-label="Send message">
              ${I.get('send')}
            </button>
          </form>
        </div>
      </div>
      ${
        state.lightboxImg
          ? `<div class="vc-lightbox" data-action="close-lightbox">
               <button type="button" class="vc-circle-btn vc-lightbox-close" data-action="close-lightbox" aria-label="Close photo">${I.get('close')}</button>
               <img src="${esc(state.lightboxImg)}" alt="Full photo" />
             </div>`
          : ''
      }
    `;

    const listEl = document.getElementById('vc-chat-messages');
    if (listEl) listEl.scrollTop = listEl.scrollHeight;
  }

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith('image/')) {
        return reject(new Error('Please pick an image file.'));
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read image.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Unsupported image format.'));
        img.onload = () => {
          const maxDim = 800;
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > maxDim || h > maxDim) {
            const scale = maxDim / Math.max(w, h);
            w = Math.round(w * scale);
            h = Math.round(h * scale);
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          let dataUrl = canvas.toDataURL('image/jpeg', 0.78);
          if (dataUrl.length > 620 * 1024) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.56);
          }
          if (dataUrl.length > 680 * 1024) {
            return reject(new Error('Image is still too large. Try a smaller photo.'));
          }
          resolve(dataUrl);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function sendChatMessage(textOverride) {
    const raw = textOverride !== undefined ? textOverride : state.chatDraft;
    const text = String(raw || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 240);
    const image = state.chatImage || null;
    if (!text && !image) return;
    const replyTo = state.chatReplyTo;
    state.chatDraft = '';
    state.chatImage = null;
    state.chatReplyTo = null;
    const input = document.getElementById('vc-chat-input');
    if (input) input.value = '';

    if (state.offlineGame) {
      const g = state.offlineGame;
      const speaker = state.chatSpeaker === 'p2' ? g.players.guest : g.players.host;
      if (!Array.isArray(g.chat)) g.chat = [];
      const msgObj = {
        id: 'lc_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        playerId: state.chatSpeaker,
        name: speaker.name,
        color: speaker.color,
        text,
        image,
        replyTo: replyTo ? { id: replyTo.id, name: replyTo.name, text: (replyTo.text || '📷 Photo').slice(0, 90) } : null,
        createdAt: Date.now(),
      };
      g.chat.push(msgObj);
      state.chatLastSeenCount = g.chat.length;
      if (A && typeof A.playMessageChime === 'function') A.playMessageChime();
      renderChatDrawer();
      const inp = document.getElementById('vc-chat-input');
      if (inp) inp.focus();
      return;
    }

    if (!state.room) return;
    try {
      const data = await api(`/api/rooms/${state.room.code}/chat`, {
        method: 'POST',
        body: JSON.stringify({
          playerId: state.playerId,
          text,
          image,
          replyToId: replyTo ? replyTo.id : null,
        }),
      });
      state.room = data.room;
      state.chatLastSeenCount = Array.isArray(data.room.chat) ? data.room.chat.length : 0;
      if (A && typeof A.playMessageChime === 'function') A.playMessageChime();
      renderChatDrawer();
      const inp = document.getElementById('vc-chat-input');
      if (inp) inp.focus();
    } catch (err) {
      showToast(err.message || 'Could not send message');
    }
  }

  function patchRevealComments(room) {
    const countEl = document.getElementById('comments-count-label');
    const listEl = document.getElementById('comments-list');
    if (!countEl || !listEl) return;
    countEl.textContent = `Comments (${room.comments.length})`;
    listEl.innerHTML = renderCommentItems(room.comments);
    listEl.scrollTop = listEl.scrollHeight;
  }

  async function copyText(text, successMsg = 'Copied!') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
      return true;
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(successMsg);
        return true;
      } catch {
        showToast('Could not copy');
        return false;
      }
    }
  }

  async function shareContent(title, text, url) {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    await copyText(url ? `${text} ${url}` : text, 'Copied invite to share!');
  }

  function openAdultGate(onConfirm, modeId = 'extreme') {
    state.modal = { type: 'adult', modeId, onConfirm };
    renderModal();
  }

  function openSecretDeck(modeId, isOffline) {
    state.secretDeck = {
      modeId,
      isOffline: Boolean(isOffline),
      questionCount: state.questionCount,
      items: [],
      draftText: '',
      draftOpts: ['', '', '', ''],
      error: '',
    };
    render(true);
  }

  function proceedAfterModeCheck(mode, isOffline) {
    if (supportsSecretQuestions(mode.id)) {
      openSecretDeck(mode.id, isOffline);
    } else if (isOffline) {
      startOfflineGame(mode.id, [], state.questionCount);
    } else {
      launchRoomWithMode(mode.id, state.adultConfirmedLocal, [], state.questionCount);
    }
  }

  async function startGameFromPicker() {
    if (state.busy) return;
    const inSharedRoom = Boolean(state.room && state.room.phase === 'picker');
    const currentName = (state.profile.name || '').trim();
    const currentName2 = (state.profile2.name || '').trim();

    if (!inSharedRoom && state.playMode === 'offline') {
      state.nameError = !currentName;
      state.nameError2 = !currentName2;
      if (state.nameError || state.nameError2) {
        render();
        const targetId = state.nameError ? 'picker-name-input' : 'picker-name2-input';
        const inp = document.getElementById(targetId);
        if (inp) inp.focus();
        showToast('Enter both names to start!');
        return;
      }
      const mode = state.modes.find((m) => m.id === state.selectedModeId) || state.modes[0];
      if (mode.isAdult && !state.adultConfirmedLocal) {
        openAdultGate(async () => {
          state.adultConfirmedLocal = true;
          try { localStorage.setItem(STORAGE_ADULT, '1'); } catch {}
          state.modal = null;
          proceedAfterModeCheck(mode, true);
        }, mode.id);
        return;
      }
      proceedAfterModeCheck(mode, true);
      return;
    }

    // Always let the user enter their own name before starting a new multiplayer room
    if (!inSharedRoom && !currentName) {
      state.nameError = true;
      render();
      const inp = document.getElementById('picker-name-input');
      if (inp) inp.focus();
      showToast('Enter your name to start!');
      return;
    }
    state.nameError = false;
    state.nameError2 = false;

    const mode = state.modes.find((m) => m.id === state.selectedModeId) || state.modes[0];

    // Enforce 18+ confirmation before Extreme mode
    if (mode.isAdult && !state.adultConfirmedLocal) {
      openAdultGate(async () => {
        state.adultConfirmedLocal = true;
        try { localStorage.setItem(STORAGE_ADULT, '1'); } catch {}
        state.modal = null;
        proceedAfterModeCheck(mode, false);
      }, mode.id);
      return;
    }

    proceedAfterModeCheck(mode, false);
  }

  async function launchRoomWithMode(modeId, adultConfirmed, customQuestions = [], questionCount = state.questionCount) {
    state.busy = true;
    state.secretDeck = null;
    render();
    try {
      if (state.room && state.room.viewerRole === 'host') {
        const data = await api(`/api/rooms/${state.room.code}/play-again`, {
          method: 'POST',
          body: JSON.stringify({
            playerId: state.playerId,
            modeId,
            adultConfirmed: Boolean(adultConfirmed),
            customQuestions,
            questionCount,
          }),
        });
        handleRoomUpdate(data.room);
      } else {
        const data = await api('/api/rooms', {
          method: 'POST',
          body: JSON.stringify({
            modeId,
            name: getDisplayName('Player 1'),
            color: state.profile.color || DEFAULT_COLORS[0],
            adultConfirmed: Boolean(adultConfirmed),
            customQuestions,
            questionCount,
          }),
        });
        saveSession(data.code, data.playerId);
        state.inviteRoom = null;
        state.pendingInviteCode = null;
        handleRoomUpdate(data.room);
        connectStream(data.code, data.playerId);
      }
    } catch (err) {
      showToast(err.message || 'Could not start game');
    } finally {
      state.busy = false;
      render();
    }
  }

  async function joinRoomByCode(rawCode, adultConfirmed = false) {
    const code = String(rawCode || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    if (code.length !== 4) {
      return 'Enter a 4-character room code.';
    }

    try {
      // Inspect room first so we can enforce 18+ gate cleanly before joining Extreme
      const preview = await api(`/api/rooms/${code}`);
      const room = preview.room;
      if (room.phase === 'closed') {
        return 'That room has been closed.';
      }
      if (room.mode && room.mode.isAdult && !adultConfirmed && !state.adultConfirmedLocal) {
        state.pendingInviteCode = code;
        state.inviteRoom = room;
        state.modal = null;
        render(true);
        openAdultGate(async () => {
          state.adultConfirmedLocal = true;
          try { localStorage.setItem(STORAGE_ADULT, '1'); } catch {}
          state.modal = null;
          const errMsg = await joinRoomByCode(code, true);
          if (errMsg) showToast(errMsg);
        }, 'extreme');
        return null;
      }

      if (!(state.profile.name || '').trim()) {
        state.pendingInviteCode = code;
        state.inviteRoom = room;
        state.modal = null;
        render(true);
        const inp = document.getElementById('invite-name-input');
        if (inp) inp.focus();
        return null;
      }

      const defaultGuestColor =
        room.players.host && room.players.host.color === DEFAULT_COLORS[1]
          ? DEFAULT_COLORS[0]
          : DEFAULT_COLORS[1];

      const joined = await api(`/api/rooms/${code}/join`, {
        method: 'POST',
        body: JSON.stringify({
          name: state.profile.name.trim(),
          color: state.profile.color || defaultGuestColor,
          adultConfirmed: Boolean(adultConfirmed || state.adultConfirmedLocal),
        }),
      });
      saveSession(joined.code, joined.playerId);
      state.inviteRoom = null;
      state.pendingInviteCode = null;
      state.modal = null;
      handleRoomUpdate(joined.room);
      connectStream(joined.code, joined.playerId);
      return null;
    } catch (err) {
      if (err.data && err.data.needsAdultConfirmation) {
        openAdultGate(async () => {
          state.adultConfirmedLocal = true;
          try { localStorage.setItem(STORAGE_ADULT, '1'); } catch {}
          state.modal = null;
          await joinRoomByCode(code, true);
        }, 'extreme');
        return null;
      }
      return err.message || 'Could not join room.';
    }
  }

  async function lockAnswer(optionIndex, useImmunity = false) {
    if (!state.room || state.room.phase !== 'question') return;
    const me = getMe();
    if (!me) return;
    const myLocked =
      me.role === 'host'
        ? state.room.answerStatus.hostAnswered
        : state.room.answerStatus.guestAnswered;
    if (myLocked) return;

    try {
      const data = await api(`/api/rooms/${state.room.code}/answer`, {
        method: 'POST',
        body: JSON.stringify({
          playerId: state.playerId,
          questionIndex: state.room.questionIndex,
          optionIndex,
          useImmunity: Boolean(useImmunity),
        }),
      });
      handleRoomUpdate(data.room);
    } catch (err) {
      showToast(err.message || 'Could not lock answer');
    }
  }

  async function sendComment(textOverride) {
    const text = String(textOverride ?? state.commentDraft ?? '').trim();
    if (!text || !state.room) return;
    state.commentDraft = '';
    state.showQuickReplies = false;
    const input = document.getElementById('comment-input');
    if (input) input.value = '';
    try {
      const data = await api(`/api/rooms/${state.room.code}/comment`, {
        method: 'POST',
        body: JSON.stringify({
          playerId: state.playerId,
          questionIndex: state.room.questionIndex,
          text,
        }),
      });
      handleRoomUpdate(data.room);
    } catch (err) {
      showToast(err.message || 'Could not send comment');
    }
  }

  async function hostNext() {
    if (!state.room || !isHost()) return;
    try {
      const data = await api(`/api/rooms/${state.room.code}/next`, {
        method: 'POST',
        body: JSON.stringify({ playerId: state.playerId }),
      });
      handleRoomUpdate(data.room);
    } catch (err) {
      showToast(err.message || 'Could not advance');
    }
  }

  async function hostEndRound() {
    if (!state.room || !isHost()) return;
    try {
      const data = await api(`/api/rooms/${state.room.code}/end`, {
        method: 'POST',
        body: JSON.stringify({ playerId: state.playerId }),
      });
      handleRoomUpdate(data.room);
    } catch (err) {
      showToast(err.message || 'Could not finish round');
    }
  }

  async function hostPlayAgain() {
    if (!state.room || !isHost()) return;
    const mode = state.room.mode;
    if (mode && mode.isAdult && !state.adultConfirmedLocal) {
      openAdultGate(async () => {
        state.adultConfirmedLocal = true;
        try { localStorage.setItem(STORAGE_ADULT, '1'); } catch {}
        state.modal = null;
        await hostPlayAgain();
      }, mode.id);
      return;
    }
    try {
      const data = await api(`/api/rooms/${state.room.code}/play-again`, {
        method: 'POST',
        body: JSON.stringify({
          playerId: state.playerId,
          modeId: state.room.modeId,
          questionCount: state.room.questionCount,
          adultConfirmed: state.adultConfirmedLocal,
        }),
      });
      handleRoomUpdate(data.room);
    } catch (err) {
      showToast(err.message || 'Could not restart');
    }
  }

  async function hostSwitchMode() {
    if (!state.room || !isHost()) return;
    try {
      const data = await api(`/api/rooms/${state.room.code}/switch-mode`, {
        method: 'POST',
        body: JSON.stringify({ playerId: state.playerId }),
      });
      handleRoomUpdate(data.room);
    } catch (err) {
      showToast(err.message || 'Could not switch mode');
    }
  }

  async function leaveRoom() {
    const code = state.roomCode;
    const playerId = state.playerId;
    closeStream();
    if (code && playerId) {
      api(`/api/rooms/${code}/leave`, {
        method: 'POST',
        body: JSON.stringify({ playerId }),
      }).catch(() => {});
    }
    saveSession(null, null);
    state.room = null;
    state.inviteRoom = null;
    state.pendingInviteCode = null;
    state.modal = null;
    render(true);
  }

  function toggleVoiceOrQuick() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      state.showQuickReplies = !state.showQuickReplies;
      render(true);
      return;
    }
    if (state.recording && state.recognition) {
      state.recognition.stop();
      return;
    }
    try {
      const rec = new SR();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      state.recording = true;
      state.recognition = rec;
      render(true);
      rec.onresult = (e) => {
        const transcript = e.results[0] && e.results[0][0] ? e.results[0][0].transcript : '';
        if (transcript) {
          state.commentDraft = (state.commentDraft ? state.commentDraft + ' ' : '') + transcript.trim();
        }
      };
      rec.onend = () => {
        state.recording = false;
        state.recognition = null;
        render(true);
      };
      rec.onerror = () => {
        state.recording = false;
        state.recognition = null;
        state.showQuickReplies = true;
        render(true);
      };
      rec.start();
    } catch {
      state.recording = false;
      state.showQuickReplies = !state.showQuickReplies;
      render(true);
    }
  }

  // ============================
  // RENDERERS
  // ============================

  function renderAvatar(player, cls = '', extra = '') {
    if (!player) {
      return `<div class="vc-avatar waiting ${cls}">?</div>`;
    }
    return `<div class="vc-avatar ${cls}" style="background:${esc(player.color)}" title="${esc(player.name)}">${esc(getInitial(player.name))}${extra}</div>`;
  }

  function renderCommentItems(comments) {
    if (!comments || comments.length === 0) {
      return `<div class="comments-empty">Drop a live reaction below...</div>`;
    }
    return comments
      .map(
        (c) => `
      <div class="comment-row">
        <div class="vc-avatar xs" style="background:${esc(c.color)}" title="${esc(c.name)}">${esc(getInitial(c.name))}</div>
        <div class="comment-text">${esc(c.text)}</div>
      </div>`
      )
      .join('');
  }

  function renderModePicker() {
    setTheme('picker');
    const inSharedRoom = Boolean(state.room && state.room.phase === 'picker');
    const isOffline = !inSharedRoom && state.playMode === 'offline';
    const hostPlayer = inSharedRoom ? state.room.players.host : null;
    const guestPlayer = inSharedRoom ? state.room.players.guest : null;
    const playerCount = inSharedRoom ? (hostPlayer ? 1 : 0) + (guestPlayer ? 1 : 0) : 1;
    const canPick = !inSharedRoom || isHost();
    const myName = (state.profile.name || '').trim();
    const myInitial = myName ? getInitial(myName) : '?';
    const p2Name = (state.profile2.name || '').trim();
    const p2Initial = p2Name ? getInitial(p2Name) : '?';

    const readyControl = inSharedRoom
      ? `<div class="picker-ready-row">
           <button type="button" class="vc-ready-pill" data-action="open-profile" aria-label="Edit your name and color">
             <span>${playerCount} player${playerCount === 1 ? '' : 's'} ready</span>
             <div class="vc-avatar-stack">
               ${renderAvatar(hostPlayer, 'xs')}
               ${guestPlayer ? renderAvatar(guestPlayer, 'xs', '<span class="vc-online-dot"></span>') : ''}
             </div>
           </button>
         </div>`
      : isOffline
      ? `<div class="offline-names-grid">
           <div class="vc-name-pill ${state.nameError ? 'needs-name' : ''}">
             <button type="button" class="vc-color-cycle" data-action="cycle-color" title="Tap to change Player 1 color" aria-label="Change Player 1 avatar color">
               <div class="vc-avatar xs" style="background:${esc(state.profile.color)}">${esc(myInitial)}</div>
             </button>
             <input
               id="picker-name-input"
               class="vc-name-pill-input"
               type="text"
               maxlength="18"
               placeholder="Player 1"
               value="${esc(state.profile.name || '')}"
               autocomplete="given-name"
               aria-label="Player 1 name"
             />
           </div>
           <div class="vc-name-pill ${state.nameError2 ? 'needs-name' : ''}">
             <button type="button" class="vc-color-cycle" data-action="cycle-color-2" title="Tap to change Player 2 color" aria-label="Change Player 2 avatar color">
               <div class="vc-avatar xs" style="background:${esc(state.profile2.color)}">${esc(p2Initial)}</div>
             </button>
             <input
               id="picker-name2-input"
               class="vc-name-pill-input"
               type="text"
               maxlength="18"
               placeholder="Player 2"
               value="${esc(state.profile2.name || '')}"
               autocomplete="off"
               aria-label="Player 2 name"
             />
           </div>
         </div>
         <div class="play-mode-caption">Same room · pass the phone to answer privately</div>`
      : `<div class="picker-action-row">
           <div class="vc-name-pill ${state.nameError ? 'needs-name' : ''}" style="width:100%">
             <button type="button" class="vc-color-cycle" data-action="cycle-color" title="Tap to change avatar color" aria-label="Change avatar color">
               <div class="vc-avatar xs" style="background:${esc(state.profile.color)}">${esc(myInitial)}<span class="vc-online-dot"></span></div>
             </button>
             <input
               id="picker-name-input"
               class="vc-name-pill-input"
               style="flex:1;width:100%"
               type="text"
               maxlength="18"
               placeholder="Enter your name"
               value="${esc(state.profile.name || '')}"
               autocomplete="given-name"
               aria-label="Your first name"
             />
           </div>
           <button type="button" class="vc-btn vc-btn-secondary vc-mini-cta" data-action="open-join">
             <span>Join Room</span>
           </button>
         </div>`;

    const activeModeId = inSharedRoom ? state.room.selectedModeId || state.selectedModeId : state.selectedModeId;

    return `
      <section class="screen">
        <header class="picker-header">
          <div class="picker-top-row">
            <h1 class="picker-title-row">
              <span class="picker-title">Vibe Check</span>
              ${I.get('brand-smile-xmas')}
            </h1>
            <div class="picker-top-actions">
              <button type="button" class="vc-sound-btn vc-help-btn" data-action="open-welcome" aria-label="How to play" title="How to play">?</button>
              ${renderSoundButton()}
            </div>
          </div>
          <p class="picker-subtitle">${inSharedRoom && !isHost() ? `Waiting for ${esc(hostPlayer?.name || 'Host')} to pick the next mood` : 'Pick how you’re playing'}</p>
          ${
            !inSharedRoom
              ? `<div class="play-mode-toggle" role="tablist" aria-label="Play mode">
                   <button type="button" class="play-mode-btn ${!isOffline ? 'active' : ''}" role="tab" aria-selected="${!isOffline}" data-action="set-play-mode" data-play-mode="multiplayer">
                     ${I.get('link')}
                     <span>Multiplayer</span>
                   </button>
                   <button type="button" class="play-mode-btn ${isOffline ? 'active' : ''}" role="tab" aria-selected="${isOffline}" data-action="set-play-mode" data-play-mode="offline">
                     ${I.get('heart')}
                     <span>Offline</span>
                   </button>
                 </div>`
              : ''
          }
          ${readyControl}
          ${(state.nameError || state.nameError2) && !inSharedRoom ? `<div class="vc-name-hint">${isOffline ? 'Type both player names before starting!' : 'Type your name above before starting!'}</div>` : ''}
        </header>

        <div class="mode-grid" role="radiogroup" aria-label="Game modes">
          ${state.modes
            .map((m) => {
              const selected = m.id === activeModeId;
              return `
              <button
                type="button"
                class="mode-card ${selected ? 'selected' : ''}"
                style="--card-bg:${esc(m.pickerBg)}"
                role="radio"
                aria-checked="${selected}"
                data-action="select-mode"
                data-mode="${esc(m.id)}"
                ${!canPick ? 'disabled' : ''}
              >
                <div class="mode-card-top">
                  <div class="mode-card-icon">${I.get(m.icon)}</div>
                  <div class="mode-check">${I.get('check')}</div>
                </div>
                <div>
                  <div class="mode-card-title-row">
                    <span class="mode-card-name">${esc(m.name)}</span>
                    ${m.badge ? `<span class="vc-age-badge">${esc(m.badge)}</span>` : ''}
                  </div>
                  <div class="mode-card-desc">${esc(m.tagline)}</div>
                </div>
              </button>`;
            })
            .join('')}
        </div>

        <div class="qcount-section">
          <div class="qcount-label">How many questions?</div>
          <div class="qcount-row" role="radiogroup" aria-label="Number of questions">
            ${QUESTION_COUNT_OPTIONS.map((opt) => {
              const activeCount = inSharedRoom ? state.room.questionCount : state.questionCount;
              const isSelected = activeCount === opt.value;
              return `<button
                type="button"
                class="qcount-pill ${isSelected ? 'active' : ''}"
                role="radio"
                aria-checked="${isSelected}"
                data-action="select-count"
                data-count="${opt.value}"
                ${!canPick ? 'disabled' : ''}
              >${esc(opt.label)}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="picker-footer">
          ${
            canPick
              ? `<button type="button" class="vc-btn vc-btn-primary" data-action="start-game" ${state.busy ? 'disabled' : ''}>
                   <span>${state.busy ? (isOffline || inSharedRoom ? 'Starting...' : 'Creating...') : (isOffline || inSharedRoom ? 'Start Game' : 'Create Room')}</span>
                   ${I.get('arrow-right')}
                 </button>`
              : `<button type="button" class="vc-btn vc-btn-muted" disabled>
                   <span>Waiting for ${esc(hostPlayer?.name || 'host')} to start...</span>
                 </button>
                 <div class="picker-guest-note">Host picks the mode for this room</div>`
          }
        </div>
      </section>
    `;
  }

  function renderInviteJoinScreen() {
    const r = state.inviteRoom;
    const mode = r.mode || state.modes.find((m) => m.id === r.modeId) || state.modes[0];
    setTheme(mode.id);
    const host = r.players && r.players.host;

    return `
      <section class="screen invite-join-screen">
        <div class="vc-topbar">
          <button type="button" class="vc-circle-btn" data-action="cancel-invite" aria-label="Back">
            ${I.get('close')}
          </button>
          <div class="vc-topbar-center">
            <span class="vc-mode-pill">${esc(mode.pillLabel)}</span>
          </div>
          <div style="width:40px"></div>
        </div>

        <div class="vc-card invite-join-card">
          <div style="display:flex;justify-content:center">
            ${renderAvatar(host, 'lg outlined', `<span class="vc-crown-badge">${I.get('crown')}</span>`)}
          </div>
          <div>
            <h2 class="invite-join-title">${esc(host ? host.name : 'A friend')} invited you!</h2>
            <p class="invite-join-desc">Room <strong>${esc(r.code)}</strong> · No sign-up required. Game starts automatically when you enter.</p>
          </div>
          <form id="invite-join-form" style="text-align:left;display:flex;flex-direction:column;gap:12px;">
            <div>
              <label class="vc-field-label" for="invite-name-input">Your First Name</label>
              <input id="invite-name-input" class="vc-input" type="text" maxlength="18" placeholder="Enter your name" value="${esc(state.profile.name || '')}" autocomplete="given-name" required />
            </div>
            <div>
              <span class="vc-field-label">Avatar Color</span>
              <div class="color-swatches">
                ${state.avatarColors
                  .map(
                    (c) =>
                      `<button type="button" class="color-swatch ${state.profile.color === c ? 'active' : ''}" style="background:${esc(c)}" data-action="pick-color" data-color="${esc(c)}" aria-label="Color ${esc(c)}"></button>`
                  )
                  .join('')}
              </div>
            </div>
            <button type="submit" class="vc-btn ${mode.isAdult ? 'vc-btn-adult' : 'vc-btn-primary'}">
              <span>${mode.isAdult ? 'Continue (18+ Check)' : 'Join Game'}</span>
              ${I.get('arrow-right')}
            </button>
          </form>
        </div>
      </section>
    `;
  }

  function renderLobby() {
    const r = state.room;
    const mode = r.mode;
    setTheme(mode.id);
    const host = r.players.host;
    const guest = r.players.guest;
    const bothHere = Boolean(host && guest);
    const inviteUrl = getInviteUrl(r.code);

    return `
      <section class="screen">
        <div class="vc-topbar">
          <button type="button" class="vc-circle-btn" data-action="ask-leave" aria-label="Leave room">
            ${I.get('close')}
          </button>
          <div class="vc-topbar-center">
            <span class="vc-mode-pill">${esc(mode.pillLabel)}</span>
          </div>
          <div class="vc-topbar-right">
            ${renderChatButton()}
            <button type="button" class="vc-circle-btn" data-action="share-invite" aria-label="Share invite">
              ${I.get('share')}
            </button>
          </div>
        </div>

        <div class="lobby-hero">
          <h1 class="lobby-title">${bothHere ? 'Both Players In!' : `Room ${esc(r.code)} Created`}</h1>
          <p class="lobby-sub">${bothHere ? 'Starting Question 1 automatically...' : 'Send the link or 4-letter code — no sign-up needed.'}</p>
        </div>

        <div class="vc-card lobby-players-card has-holly">
          <span class="xmas-holly-sticker" aria-hidden="true">${I.get('holly')}</span>
          <div class="lobby-pair">
            <div class="lobby-slot">
              ${renderAvatar(host, 'lg outlined', `<span class="vc-crown-badge">${I.get('crown')}</span>`)}
              <span class="lobby-slot-name">${esc(host ? host.name : 'Host')}</span>
              <span class="lobby-slot-role">Host</span>
            </div>
            <div class="lobby-divider-heart">${I.get('heart')}</div>
            <div class="lobby-slot">
              ${
                guest
                  ? renderAvatar(guest, 'lg outlined', '<span class="vc-online-dot" style="width:14px;height:14px;top:1px;right:1px"></span>')
                  : `<div class="vc-avatar lg waiting pulse-ring">?</div>`
              }
              <span class="lobby-slot-name">${esc(guest ? guest.name : 'Waiting...')}</span>
              <span class="lobby-slot-role">${guest ? 'Ready' : 'Invite sent'}</span>
            </div>
          </div>

          ${
            bothHere
              ? `<div class="lobby-autostart-banner">${I.get('sparkles')} <span>Launching ${esc(mode.name)} round...</span></div>`
              : ''
          }
        </div>

        ${
          !bothHere
            ? `
          <div class="vc-card lobby-invite-card">
            <div>
              <div class="invite-label">Shareable Invite Link</div>
              <div class="invite-link-box">
                ${I.get('link')}
                <span class="invite-link-text">${esc(inviteUrl)}</span>
              </div>
            </div>

            <div class="invite-actions">
              <button type="button" class="vc-btn vc-btn-primary vc-btn-sm" data-action="copy-link">
                ${I.get('copy')}
                <span>Copy Link</span>
              </button>
              <button type="button" class="vc-btn vc-btn-secondary vc-btn-sm" data-action="share-invite">
                ${I.get('share')}
                <span>Share</span>
              </button>
            </div>

            <div class="code-fallback">
              <div>
                <div class="invite-label" style="margin-bottom:4px">Or enter code</div>
                <div class="code-value">${esc(r.code)}</div>
              </div>
              <button type="button" class="vc-btn vc-btn-secondary vc-btn-sm" style="width:auto" data-action="copy-code">
                ${I.get('copy')}
                <span>Copy</span>
              </button>
            </div>
          </div>`
            : ''
        }

        <div style="margin-top:auto;padding-top:16px;text-align:center;">
          <button type="button" class="vc-join-link-btn" style="color:var(--canvas-sub)" data-action="open-profile">
            Playing as ${esc(getDisplayName(host ? host.name : 'Host'))} · Edit name
          </button>
        </div>
      </section>
    `;
  }

  function renderQuestion() {
    const r = state.room;
    const mode = r.mode;
    const q = r.question;
    setTheme(mode.id);

    const me = getMe();
    const partner = getPartner();
    const qNum = r.questionIndex + 1;
    const pct = getProgressPct(qNum, r.totalQuestions, r.isUnlimited);
    const progLabel = formatProgressLabel(qNum, r.totalQuestions, r.isUnlimited);

    const myOpt = me
      ? me.role === 'host'
        ? r.answerStatus.hostOption
        : r.answerStatus.guestOption
      : null;
    const myLocked = typeof myOpt === 'number';
    const usedImmunityNow = myOpt === IMMUNITY_CHOICE;
    const immLeft = me ? (me.immunityLeft ?? MAX_IMMUNITY) : MAX_IMMUNITY;
    const partnerLocked = partner
      ? partner.role === 'host'
        ? r.answerStatus.hostAnswered
        : r.answerStatus.guestAnswered
      : false;

    const statusText = myLocked && partnerLocked
      ? 'Both locked in! Revealing...'
      : myLocked
      ? `Waiting for ${partner ? partner.name : 'Player 2'} to answer...`
      : partnerLocked
      ? `${partner ? partner.name : 'Player 2'} locked in! Your turn`
      : 'Pick your answer to lock in';

    return `
      <section class="screen">
        <div class="vc-topbar">
          <button type="button" class="vc-circle-btn" data-action="ask-leave" aria-label="Leave room">
            ${I.get('close')}
          </button>
          <div class="vc-topbar-center">
            <div class="vc-progress-track">
              <div class="vc-progress-fill" style="width:${pct}%"></div>
            </div>
            <span class="vc-progress-label">${progLabel}</span>
          </div>
          <div class="vc-topbar-right">
            <span class="vc-mode-pill">${esc(mode.pillLabel)}</span>
            ${renderChatButton()}
          </div>
        </div>

        <div class="q-brand">
          <span>Vibe Check</span>
          ${I.get('brand-smile-xmas')}
        </div>

        <div class="vc-card question-card has-holly">
          <span class="xmas-holly-sticker" aria-hidden="true">${I.get('holly')}</span>
          <div class="question-kicker">Question ${qNum}</div>
          <h2 class="question-text">${esc(q ? q.text : '')}</h2>
          <div class="question-icon-wrap">${I.get(q ? q.icon : 'sparkle')}</div>
        </div>

        <div class="choices-list">
          ${(q ? q.options : [])
            .map((opt, idx) => {
              const selected = myOpt === idx;
              return `
              <button
                type="button"
                class="vc-choice ${selected ? 'selected' : ''}"
                data-action="lock-answer"
                data-opt="${idx}"
                ${myLocked ? 'disabled' : ''}
              >
                <span>${esc(opt)}</span>
                <span class="radio-ring">${selected ? I.get('check') : ''}</span>
              </button>`;
            })
            .join('')}
        </div>

        <div class="immunity-row">
          <button
            type="button"
            class="vc-immunity-btn ${usedImmunityNow ? 'used-now' : ''}"
            data-action="use-immunity"
            ${myLocked || immLeft <= 0 ? 'disabled' : ''}
          >
            ${I.get('shield')}
            <span>${usedImmunityNow ? 'Immunity Used!' : immLeft > 0 ? `Use Immunity (${immLeft} left)` : `No Immunity Left (0 / ${MAX_IMMUNITY})`}</span>
          </button>
        </div>

        <div class="q-footer">
          <div class="vc-status-pill">
            <span class="status-dot ${myLocked && partnerLocked ? 'ready' : ''}"></span>
            <span>${esc(statusText)}</span>
          </div>

          <div class="q-players-mini">
            <div class="q-mini-item">
              ${renderAvatar(
                me,
                `sm ${myLocked ? '' : 'dim'}`,
                myLocked ? `<span class="vc-avatar-check">${I.get('check')}</span>` : ''
              )}
              <span>You</span>
            </div>
            <div class="q-mini-item">
              ${renderAvatar(
                partner,
                `sm ${partnerLocked ? '' : 'dim'}`,
                partnerLocked ? `<span class="vc-avatar-check">${I.get('check')}</span>` : ''
              )}
              <span>${esc(partner ? partner.name : 'Partner')}</span>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderReveal() {
    const r = state.room;
    const mode = r.mode;
    const q = r.question;
    setTheme(mode.id);

    const host = r.players.host;
    const guest = r.players.guest;
    const qNum = r.questionIndex + 1;
    const matched = Boolean(r.lastRoundMatch);
    const isLast = !r.isUnlimited && qNum >= r.totalQuestions;
    const progLabel = formatProgressLabel(qNum, r.totalQuestions, r.isUnlimited);
    const progPct = getProgressPct(qNum, r.totalQuestions, r.isUnlimited);

    const hostImm = r.answerStatus.hostOption === IMMUNITY_CHOICE;
    const guestImm = r.answerStatus.guestOption === IMMUNITY_CHOICE;
    const anyImm = hostImm || guestImm;
    const hostAnsText = hostImm
      ? 'Immunity Used'
      : q && typeof r.answerStatus.hostOption === 'number'
      ? q.options[r.answerStatus.hostOption]
      : '—';
    const guestAnsText = guestImm
      ? 'Immunity Used'
      : q && typeof r.answerStatus.guestOption === 'number'
      ? q.options[r.answerStatus.guestOption]
      : '—';

    const mismatchHeadlines = ['Opposite Vibes!', 'Plot Twist!', 'Agree to Disagree', 'Different Energy!'];
    const headline = hostImm && guestImm
      ? 'Both Used Immunity!'
      : anyImm
      ? 'Immunity Played!'
      : matched
      ? "It's a Match!"
      : mismatchHeadlines[r.questionIndex % mismatchHeadlines.length];

    const centerProgressHtml = !r.isUnlimited && r.totalQuestions <= 12
      ? `<div class="vc-dots-wrap">
           <div class="vc-dots">${Array.from({ length: r.totalQuestions }).map((_, i) => `<span class="vc-dot ${i === r.questionIndex ? 'active' : i < r.questionIndex ? 'done' : ''}"></span>`).join('')}</div>
           <span class="vc-progress-label">${progLabel}</span>
         </div>`
      : `<div class="vc-progress-track">
           <div class="vc-progress-fill" style="width:${progPct}%"></div>
         </div>
         <span class="vc-progress-label">${progLabel}</span>`;

    return `
      <section class="screen">
        <div class="vc-topbar">
          <button type="button" class="vc-circle-btn" data-action="ask-leave" aria-label="Leave room">
            ${I.get('close')}
          </button>
          <div class="vc-topbar-center">
            ${centerProgressHtml}
          </div>
          <div class="vc-topbar-right">
            <span class="vc-mode-pill">${esc(mode.pillLabel)}</span>
            ${renderChatButton()}
          </div>
        </div>

        <h1 class="reveal-headline">
          <span>${esc(headline)}</span>
          ${I.get(anyImm ? 'shield' : matched ? 'sparkles' : 'zap')}
        </h1>

        <div class="vc-card compare-card">
          <div class="compare-col">
            ${renderAvatar(host, 'lg outlined')}
            <div class="compare-name">${esc(host ? host.name : 'Host')}</div>
            <div class="compare-answer ${hostImm ? 'immunity' : matched ? '' : 'mismatch'}">
              <span>${esc(hostAnsText)}</span>
              ${I.get(hostImm ? 'shield' : q ? q.icon : 'cup')}
            </div>
          </div>
          <div class="compare-col">
            ${renderAvatar(guest, 'lg outlined')}
            <div class="compare-name">${esc(guest ? guest.name : 'Guest')}</div>
            <div class="compare-answer ${guestImm ? 'immunity' : matched ? '' : 'mismatch'}">
              <span>${esc(guestAnsText)}</span>
              ${I.get(guestImm ? 'shield' : q ? q.icon : 'cup')}
            </div>
          </div>
        </div>

        <div class="gain-row">
          <div class="vc-gain-pill ${matched || anyImm ? '' : 'neutral'}">
            ${I.get(anyImm ? 'shield' : matched ? 'sparkles' : 'message')}
            <span>${anyImm ? `Protected · Total: ${r.matchPercent}%` : matched ? (r.isUnlimited ? `Match #${r.matchCount} · ${r.matchPercent}%` : `+${r.perQuestionPoints}% Vibe Match`) : `Total: ${r.matchPercent}% Vibe Match`}</span>
          </div>
        </div>

        <div class="vc-card comments-card">
          <div class="comments-header">
            <div class="vc-avatar-stack">
              ${renderAvatar(host, 'xs')}
              ${guest ? renderAvatar(guest, 'xs') : ''}
            </div>
            <span id="comments-count-label">Comments (${r.comments.length})</span>
          </div>

          <div class="comments-list" id="comments-list">
            ${renderCommentItems(r.comments)}
          </div>

          ${
            state.showQuickReplies
              ? `<div class="comment-quick-row">
                   ${QUICK_REPLIES.map((txt) => `<button type="button" class="quick-chip" data-action="quick-comment" data-text="${esc(txt)}">${esc(txt)}</button>`).join('')}
                 </div>`
              : ''
          }

          <form class="comment-form" id="comment-form">
            <input
              id="comment-input"
              class="comment-input"
              type="text"
              maxlength="200"
              placeholder="Type a comment..."
              value="${esc(state.commentDraft)}"
              autocomplete="off"
            />
            <button
              type="button"
              class="comment-icon-btn ${state.recording ? 'recording' : ''}"
              data-action="voice-or-quick"
              aria-label="Quick reply or voice note"
              title="Voice or quick reply"
            >
              ${I.get('mic')}
            </button>
            <button type="submit" class="comment-icon-btn" aria-label="Send comment">
              ${I.get('send')}
            </button>
          </form>
        </div>

        <div class="reveal-bottom">
          <div class="vc-host-note">
            ${I.get('crown')}
            <span>Host must press next to continue</span>
          </div>
          ${
            isHost()
              ? `<button type="button" class="vc-btn vc-btn-primary" data-action="host-next">
                   <span>${isLast ? 'See Final Results (Host)' : 'Next Question (Host)'}</span>
                   ${I.get('arrow-right')}
                 </button>
                 ${r.isUnlimited ? `<button type="button" class="unlimited-end-btn" data-action="host-end">End &amp; See Results (Host)</button>` : ''}`
              : `<button type="button" class="vc-btn vc-btn-muted" disabled>
                   <span>Waiting for ${esc(host ? host.name : 'host')} to continue...</span>
                 </button>`
          }
        </div>
      </section>
    `;
  }

  function formatProgressLabel(qNum, total, isUnlimited) {
    return isUnlimited ? `${qNum} / ∞` : `${qNum} / ${total}`;
  }

  function getProgressPct(qNum, total, isUnlimited) {
    return isUnlimited ? 100 : Math.min(100, Math.round((qNum / Math.max(1, total)) * 100));
  }

  function renderOfflineHandoff() {
    const g = state.offlineGame;
    const mode = g.mode;
    setTheme(mode.id);
    const p1 = g.players.host;
    const p2 = g.players.guest;
    const qNum = g.questionIndex + 1;
    const pct = getProgressPct(qNum, g.totalQuestions, g.isUnlimited);
    const progLabel = formatProgressLabel(qNum, g.totalQuestions, g.isUnlimited);

    return `
      <section class="screen handoff-screen">
        <div class="vc-topbar" style="position:fixed;top:calc(18px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:100%;max-width:412px;padding:0 20px;">
          <button type="button" class="vc-circle-btn" data-action="ask-leave" aria-label="Exit game">
            ${I.get('close')}
          </button>
          <div class="vc-topbar-center">
            <div class="vc-progress-track">
              <div class="vc-progress-fill" style="width:${pct}%"></div>
            </div>
            <span class="vc-progress-label">${progLabel}</span>
          </div>
          <span class="vc-mode-pill">${esc(mode.pillLabel)}</span>
        </div>

        <div class="vc-card handoff-card">
          <div class="handoff-kicker">${esc(p1.name)} locked in</div>
          ${renderAvatar(p2, 'lg outlined')}
          <h2 class="handoff-title">Pass to ${esc(p2.name)}</h2>
          <p class="handoff-sub">Hand over the phone so ${esc(p2.name)} can answer Question ${qNum} without peeking.</p>
          <button type="button" class="vc-btn vc-btn-primary" data-action="offline-ready">
            <span>I'm ${esc(p2.name)} — Ready</span>
            ${I.get('arrow-right')}
          </button>
        </div>
      </section>
    `;
  }

  function renderSecretDeckScreen() {
    const d = state.secretDeck;
    const mode = state.modes.find((m) => m.id === d.modeId) || state.modes[0];
    setTheme(mode.id);
    const count = d.items.length;
    const full = count >= MAX_CUSTOM_QUESTIONS;
    const p2Name = d.isOffline
      ? (state.profile2.name || 'Player 2').trim()
      : 'your partner';

    const countLabel = d.questionCount === 0 ? '∞ No Limit' : `${d.questionCount} questions`;

    return `
      <section class="screen">
        <div class="vc-topbar">
          <button type="button" class="vc-circle-btn" data-action="secret-back" aria-label="Back to modes">
            ${I.get('close')}
          </button>
          <div class="vc-topbar-center">
            <span class="vc-mode-pill">${esc(mode.pillLabel)}</span>
          </div>
          <span class="secret-count-badge">${count} / ${MAX_CUSTOM_QUESTIONS}</span>
        </div>

        <div class="secret-hero">
          <h1 class="secret-title">${I.get('lock')} <span>Secret Host Questions</span></h1>
          <p class="secret-sub">Playing <strong>${esc(countLabel)}</strong>. Add up to ${MAX_CUSTOM_QUESTIONS} custom prompts that shuffle secretly into the round — ${esc(p2Name)} won’t know!</p>
        </div>

        <form class="vc-card secret-card" id="secret-q-form">
          <div class="secret-card-head">
            <span class="invite-label" style="margin:0">New secret prompt</span>
            <span style="font-size:11.5px;font-weight:800;color:var(--ink-muted)">${full ? 'Max reached' : `${MAX_CUSTOM_QUESTIONS - count} left`}</span>
          </div>
          <input
            id="secret-q-text"
            class="secret-input main-q"
            type="text"
            maxlength="140"
            placeholder="Ask anything..."
            value="${esc(d.draftText)}"
            ${full ? 'disabled' : ''}
          />
          <div class="secret-opts-grid">
            ${[0, 1, 2, 3]
              .map(
                (i) => `<input
                  class="secret-input secret-opt-input"
                  data-opt-idx="${i}"
                  type="text"
                  maxlength="70"
                  placeholder="Option ${i + 1}"
                  value="${esc(d.draftOpts[i] || '')}"
                  ${full ? 'disabled' : ''}
                />`
              )
              .join('')}
          </div>
          ${d.error ? `<div class="secret-err">${esc(d.error)}</div>` : ''}
          <button type="submit" class="vc-btn vc-btn-secondary vc-btn-sm" ${full ? 'disabled' : ''}>
            <span>${full ? 'All 7 Secret Slots Filled' : '+ Add Secret Question'}</span>
          </button>
        </form>

        ${
          count > 0
            ? `<div class="secret-list">
                 ${d.items
                   .map(
                     (item, idx) => `<div class="secret-item">
                       <span class="secret-item-text">${idx + 1}. ${esc(item.text)}</span>
                       <button type="button" class="secret-remove-btn" data-action="secret-remove" data-idx="${idx}" aria-label="Remove secret question">
                         ${I.get('close')}
                       </button>
                     </div>`
                   )
                   .join('')}
               </div>`
            : ''
        }

        <div class="secret-actions">
          <button type="button" class="vc-btn vc-btn-primary" data-action="secret-start">
            <span>${
              d.isOffline
                ? (count > 0 ? `Start with ${count} Secret` : 'Skip & Start Game')
                : (count > 0 ? `Create Room (${count} Secret)` : 'Skip & Create Room')
            }</span>
            ${I.get('arrow-right')}
          </button>
          <button type="button" class="vc-btn vc-btn-secondary vc-btn-sm" data-action="secret-back">
            <span>Back to Modes</span>
          </button>
        </div>
      </section>
    `;
  }

  function renderOfflineQuestion() {
    const g = state.offlineGame;
    const mode = g.mode;
    const q = g.questions[g.questionIndex];
    setTheme(mode.id);

    const qNum = g.questionIndex + 1;
    const pct = getProgressPct(qNum, g.totalQuestions, g.isUnlimited);
    const progLabel = formatProgressLabel(qNum, g.totalQuestions, g.isUnlimited);
    const activePlayer = g.turn === 'p1' ? g.players.host : g.players.guest;
    const otherPlayer = g.turn === 'p1' ? g.players.guest : g.players.host;
    const qAnswers = g.answers[g.questionIndex] || {};
    const myOpt = qAnswers[g.turn];
    const myLocked = typeof myOpt === 'number';
    const usedImmunityNow = myOpt === IMMUNITY_CHOICE;
    const immLeft = activePlayer.immunityLeft ?? MAX_IMMUNITY;

    return `
      <section class="screen">
        <div class="vc-topbar">
          <button type="button" class="vc-circle-btn" data-action="ask-leave" aria-label="Exit game">
            ${I.get('close')}
          </button>
          <div class="vc-topbar-center">
            <div class="vc-progress-track">
              <div class="vc-progress-fill" style="width:${pct}%"></div>
            </div>
            <span class="vc-progress-label">${progLabel}</span>
          </div>
          <div class="vc-topbar-right">
            <span class="vc-mode-pill">${esc(mode.pillLabel)}</span>
            ${renderChatButton()}
          </div>
        </div>

        <div class="turn-pill">
          ${renderAvatar(activePlayer, 'xs')}
          <span>${esc(activePlayer.name)}'s Turn · Offline</span>
        </div>

        <div class="vc-card question-card has-holly">
          <span class="xmas-holly-sticker" aria-hidden="true">${I.get('holly')}</span>
          <div class="question-kicker">Question ${qNum}</div>
          <h2 class="question-text">${esc(q ? q.text : '')}</h2>
          <div class="question-icon-wrap">${I.get(q ? q.icon : 'sparkle')}</div>
        </div>

        <div class="choices-list">
          ${(q ? q.options : [])
            .map((opt, idx) => {
              const selected = myOpt === idx;
              return `
              <button
                type="button"
                class="vc-choice ${selected ? 'selected' : ''}"
                data-action="offline-lock"
                data-opt="${idx}"
                ${myLocked ? 'disabled' : ''}
              >
                <span>${esc(opt)}</span>
                <span class="radio-ring">${selected ? I.get('check') : ''}</span>
              </button>`;
            })
            .join('')}
        </div>

        <div class="immunity-row">
          <button
            type="button"
            class="vc-immunity-btn ${usedImmunityNow ? 'used-now' : ''}"
            data-action="offline-immunity"
            ${myLocked || immLeft <= 0 ? 'disabled' : ''}
          >
            ${I.get('shield')}
            <span>${usedImmunityNow ? 'Immunity Used!' : immLeft > 0 ? `Use Immunity (${immLeft} left)` : `No Immunity Left (0 / ${MAX_IMMUNITY})`}</span>
          </button>
        </div>

        <div class="q-footer">
          <div class="vc-status-pill">
            <span class="status-dot ${myLocked ? 'ready' : ''}"></span>
            <span>${myLocked ? 'Locked in!' : `${esc(otherPlayer.name)}, no peeking`}</span>
          </div>
        </div>
      </section>
    `;
  }

  function renderOfflineReveal() {
    const g = state.offlineGame;
    const mode = g.mode;
    const q = g.questions[g.questionIndex];
    setTheme(mode.id);

    const p1 = g.players.host;
    const p2 = g.players.guest;
    const qNum = g.questionIndex + 1;
    const qAns = g.answers[g.questionIndex] || {};
    const matched = Boolean(g.lastRoundMatch);
    const isLast = !g.isUnlimited && qNum >= g.totalQuestions;
    const comments = g.comments[g.questionIndex] || [];
    const progLabel = formatProgressLabel(qNum, g.totalQuestions, g.isUnlimited);
    const progPct = getProgressPct(qNum, g.totalQuestions, g.isUnlimited);

    const p1Imm = qAns.p1 === IMMUNITY_CHOICE;
    const p2Imm = qAns.p2 === IMMUNITY_CHOICE;
    const anyImm = p1Imm || p2Imm;
    const mismatchHeadlines = ['Opposite Vibes!', 'Plot Twist!', 'Agree to Disagree', 'Different Energy!'];
    const headline = p1Imm && p2Imm
      ? 'Both Used Immunity!'
      : anyImm
      ? 'Immunity Played!'
      : matched
      ? "It's a Match!"
      : mismatchHeadlines[g.questionIndex % mismatchHeadlines.length];

    const centerProgressHtml = !g.isUnlimited && g.totalQuestions <= 12
      ? `<div class="vc-dots-wrap">
           <div class="vc-dots">${Array.from({ length: g.totalQuestions }).map((_, i) => `<span class="vc-dot ${i === g.questionIndex ? 'active' : i < g.questionIndex ? 'done' : ''}"></span>`).join('')}</div>
           <span class="vc-progress-label">${progLabel}</span>
         </div>`
      : `<div class="vc-progress-track">
           <div class="vc-progress-fill" style="width:${progPct}%"></div>
         </div>
         <span class="vc-progress-label">${progLabel}</span>`;

    return `
      <section class="screen">
        <div class="vc-topbar">
          <button type="button" class="vc-circle-btn" data-action="ask-leave" aria-label="Exit game">
            ${I.get('close')}
          </button>
          <div class="vc-topbar-center">
            ${centerProgressHtml}
          </div>
          <div class="vc-topbar-right">
            <span class="vc-mode-pill">${esc(mode.pillLabel)}</span>
            ${renderChatButton()}
          </div>
        </div>

        <h1 class="reveal-headline">
          <span>${esc(headline)}</span>
          ${I.get(anyImm ? 'shield' : matched ? 'sparkles' : 'zap')}
        </h1>

        <div class="vc-card compare-card">
          <div class="compare-col">
            ${renderAvatar(p1, 'lg outlined')}
            <div class="compare-name">${esc(p1.name)}</div>
            <div class="compare-answer ${p1Imm ? 'immunity' : matched ? '' : 'mismatch'}">
              <span>${p1Imm ? 'Immunity Used' : esc(q && typeof qAns.p1 === 'number' ? q.options[qAns.p1] : '—')}</span>
              ${I.get(p1Imm ? 'shield' : q ? q.icon : 'cup')}
            </div>
          </div>
          <div class="compare-col">
            ${renderAvatar(p2, 'lg outlined')}
            <div class="compare-name">${esc(p2.name)}</div>
            <div class="compare-answer ${p2Imm ? 'immunity' : matched ? '' : 'mismatch'}">
              <span>${p2Imm ? 'Immunity Used' : esc(q && typeof qAns.p2 === 'number' ? q.options[qAns.p2] : '—')}</span>
              ${I.get(p2Imm ? 'shield' : q ? q.icon : 'cup')}
            </div>
          </div>
        </div>

        <div class="gain-row">
          <div class="vc-gain-pill ${matched || anyImm ? '' : 'neutral'}">
            ${I.get(anyImm ? 'shield' : matched ? 'sparkles' : 'message')}
            <span>${anyImm ? `Protected · Total: ${g.matchPercent}%` : matched ? (g.isUnlimited ? `Match #${g.matchCount} · ${g.matchPercent}%` : `+${g.perQuestionPoints}% Vibe Match`) : `Total: ${g.matchPercent}% Vibe Match`}</span>
          </div>
        </div>

        <div class="vc-card comments-card">
          <div class="comments-header">
            <div class="vc-avatar-stack">
              ${renderAvatar(p1, 'xs')}
              ${renderAvatar(p2, 'xs')}
            </div>
            <span id="comments-count-label">Notes (${comments.length})</span>
            <div class="comment-speaker-row">
              <button type="button" class="speaker-chip ${g.commentSpeaker === 'p1' ? 'active' : ''}" data-action="offline-speaker" data-speaker="p1">
                <span class="speaker-dot" style="background:${esc(p1.color)}"></span>
                <span>${esc(getInitial(p1.name))}</span>
              </button>
              <button type="button" class="speaker-chip ${g.commentSpeaker === 'p2' ? 'active' : ''}" data-action="offline-speaker" data-speaker="p2">
                <span class="speaker-dot" style="background:${esc(p2.color)}"></span>
                <span>${esc(getInitial(p2.name))}</span>
              </button>
            </div>
          </div>

          <div class="comments-list" id="comments-list">
            ${renderCommentItems(comments)}
          </div>

          ${
            state.showQuickReplies
              ? `<div class="comment-quick-row">
                   ${QUICK_REPLIES.map((txt) => `<button type="button" class="quick-chip" data-action="quick-comment" data-text="${esc(txt)}">${esc(txt)}</button>`).join('')}
                 </div>`
              : ''
          }

          <form class="comment-form" id="comment-form">
            <input
              id="comment-input"
              class="comment-input"
              type="text"
              maxlength="200"
              placeholder="Add a note as ${esc(g.commentSpeaker === 'p2' ? p2.name : p1.name)}..."
              value="${esc(state.commentDraft)}"
              autocomplete="off"
            />
            <button
              type="button"
              class="comment-icon-btn ${state.recording ? 'recording' : ''}"
              data-action="voice-or-quick"
              aria-label="Quick reply or voice note"
              title="Voice or quick reply"
            >
              ${I.get('mic')}
            </button>
            <button type="submit" class="comment-icon-btn" aria-label="Send note">
              ${I.get('send')}
            </button>
          </form>
        </div>

        <div class="reveal-bottom" style="padding-top:4px;">
          <button type="button" class="vc-btn vc-btn-primary" data-action="offline-next">
            <span>${isLast ? 'See Final Results' : 'Next Question'}</span>
            ${I.get('arrow-right')}
          </button>
          ${g.isUnlimited ? `<button type="button" class="unlimited-end-btn" data-action="offline-end">End &amp; See Results</button>` : ''}
        </div>
      </section>
    `;
  }

  function renderResults(roomObj = null) {
    const isOff = Boolean(roomObj && roomObj.code === 'LOCAL');
    const r = roomObj || state.room;
    const mode = r.mode;
    const res = r.results || {
      sameCount: r.matchCount,
      totalQuestions: r.totalQuestions,
      matchPercent: r.matchPercent,
      verdictTitle: 'Good Vibe Match',
      verdictSubtitle: 'Just enough overlap to keep things fun.',
      biggestAgreement: 'Vibe Sync',
      biggestAgreementIcon: 'sparkle',
      modeName: mode.name,
      modeIcon: mode.icon,
      modeIsAdult: mode.isAdult,
    };
    setTheme(mode.id);

    const host = r.players.host;
    const guest = r.players.guest;

    // SVG circular match meter with crisp charcoal border outline
    const size = 178;
    const cx = size / 2;
    const cy = size / 2;
    const rad = 72;
    const circ = 2 * Math.PI * rad;
    const targetOffset = circ * (1 - res.matchPercent / 100);
    const barPct = Math.round((res.sameCount / Math.max(1, res.totalQuestions)) * 100);

    return `
      <section class="screen">
        <div class="vc-topbar">
          <button type="button" class="vc-circle-btn" data-action="ask-leave" aria-label="Exit results">
            ${I.get('close')}
          </button>
          <div class="vc-topbar-center">
            <span class="vc-topbar-title">Final Results</span>
          </div>
          <div class="vc-topbar-right">
            ${renderChatButton()}
            <button type="button" class="vc-circle-btn" data-action="share-results" aria-label="Share results">
              ${I.get('share')}
            </button>
          </div>
        </div>

        <div class="results-pair-section">
          <div class="vc-avatar-stack results-pair">
            ${renderAvatar(host, 'md outlined')}
            ${renderAvatar(guest, 'md outlined')}
          </div>
          <div class="results-names">
            <span>${esc(host ? host.name : 'Host')} &amp; ${esc(guest ? guest.name : 'Guest')}</span>
            ${I.get('heart')}
          </div>
          <span class="xmas-results-tag">${I.get('holly')} <span>Merry Christmas</span></span>
        </div>

        <div class="meter-wrap">
          <span class="meter-sparkle left">${I.get('sparkles')}</span>
          <svg class="meter-svg" viewBox="0 0 ${size} ${size}" aria-label="${res.matchPercent}% Vibe Match">
            <circle cx="${cx}" cy="${cy}" r="${rad}" fill="none" stroke="${mode.darkCanvas ? '#FAF5EC' : '#1B1B1B'}" stroke-width="16" />
            <circle cx="${cx}" cy="${cy}" r="${rad}" fill="none" stroke="${mode.darkCanvas ? '#24070D' : '#313438'}" stroke-width="12" />
            <circle
              id="meter-arc"
              cx="${cx}"
              cy="${cy}"
              r="${rad}"
              fill="none"
              stroke="var(--mode-accent)"
              stroke-width="12"
              stroke-linecap="round"
              stroke-dasharray="${circ}"
              stroke-dashoffset="${state.meterAnimatedFor === r.code ? targetOffset : circ}"
              transform="rotate(-90 ${cx} ${cy})"
              data-target-offset="${targetOffset}"
              style="transition: stroke-dashoffset 820ms cubic-bezier(0.22, 1, 0.36, 1);"
            />
          </svg>
          <div class="meter-center">
            <div class="meter-percent">${res.matchPercent}%</div>
            <div class="meter-label">Vibe Match</div>
          </div>
          <span class="meter-sparkle right">${I.get('sparkles')}</span>
        </div>

        <div class="results-verdict">
          <h1 class="results-verdict-title">${esc(res.verdictTitle)}</h1>
          <p class="results-verdict-sub">${esc(res.verdictSubtitle)}</p>
        </div>

        <div class="vc-card breakdown-card has-holly">
          <span class="xmas-holly-sticker" aria-hidden="true">${I.get('holly')}</span>
          <div class="breakdown-kicker">How You Matched</div>
          <div class="breakdown-row">
            <span>Same Answers</span>
            <span class="breakdown-val">${res.sameCount} / ${res.totalQuestions}</span>
          </div>
          <div class="breakdown-bar">
            <div class="breakdown-bar-fill" style="width:${barPct}%"></div>
          </div>
          <div class="breakdown-row">
            <span>Biggest Agreement</span>
            <span class="breakdown-val">
              <span>${esc(res.biggestAgreement)}</span>
              ${I.get(res.biggestAgreementIcon)}
            </span>
          </div>
          <div class="breakdown-row">
            <span>Mode Played</span>
            <span class="breakdown-val">
              <span>${esc(res.modeName)}${res.modeIsAdult ? ' 18+' : ''}${isOff ? ' · Offline' : ''}</span>
              ${I.get(res.modeIcon)}
            </span>
          </div>
          ${
            res.immunityUsed > 0
              ? `<div class="breakdown-row">
                   <span>Immunity Used</span>
                   <span class="breakdown-val">
                     <span>${res.immunityUsed} pass${res.immunityUsed === 1 ? '' : 'es'}</span>
                     ${I.get('shield')}
                   </span>
                 </div>`
              : ''
          }
        </div>

        <div class="results-actions">
          ${
            isOff
              ? `<button type="button" class="vc-btn vc-btn-primary" data-action="offline-play-again">
                   <span>Play Again</span>
                   ${I.get('arrow-right')}
                 </button>
                 <button type="button" class="vc-btn vc-btn-secondary" data-action="offline-switch-mode">
                   <span>Switch Mode</span>
                 </button>`
              : isHost()
              ? `<button type="button" class="vc-btn vc-btn-primary" data-action="host-play-again">
                   <span>Play Again</span>
                   ${I.get('arrow-right')}
                 </button>
                 <button type="button" class="vc-btn vc-btn-secondary" data-action="host-switch-mode">
                   <span>Switch Mode</span>
                 </button>`
              : `<button type="button" class="vc-btn vc-btn-muted" disabled>
                   <span>Waiting for ${esc(host ? host.name : 'host')} to Play Again</span>
                 </button>
                 <button type="button" class="vc-btn vc-btn-secondary" data-action="ask-leave">
                   <span>Switch Mode / Leave</span>
                 </button>`
          }
        </div>
      </section>
    `;
  }

  function renderModal() {
    if (!state.modal) {
      modalRoot.innerHTML = '';
      return;
    }

    const m = state.modal;

    if (m.type === 'welcome') {
      modalRoot.innerHTML = `
        <div class="vc-modal-backdrop" data-action="close-welcome-bg" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
          <div class="vc-modal vc-welcome-modal">
            <div class="vc-modal-head">
              <div class="vc-welcome-badge-row">
                ${I.get('brand-smile-xmas')}
                <h2 class="vc-modal-title" id="welcome-title">Vibe Check</h2>
              </div>
              <button type="button" class="vc-circle-btn" style="width:36px;height:36px" data-action="close-welcome" aria-label="Close how to play">
                ${I.get('close')}
              </button>
            </div>
            <p class="vc-modal-text">
              A warm, real-time <strong>two-player question game</strong> to see how well you and your favorite person match. No sign-up required!
            </p>
            <div class="vc-welcome-steps">
              <div class="vc-welcome-step">
                <span class="vc-step-icon s1">${I.get('sparkle')}</span>
                <div class="vc-step-body">
                  <strong>1. Pick a Mood &amp; Length</strong>
                  Choose Chill, Party, Spicy, or Extreme (18+), and pick 10, 30, 60, or No Limit.
                </div>
              </div>
              <div class="vc-welcome-step">
                <span class="vc-step-icon s2">${I.get('link')}</span>
                <div class="vc-step-body">
                  <strong>2. Play Anywhere Together</strong>
                  Create a room &amp; share the link or code (Multiplayer), or pass one phone (Offline).
                </div>
              </div>
              <div class="vc-welcome-step">
                <span class="vc-step-icon s3">${I.get('shield')}</span>
                <div class="vc-step-body">
                  <strong>3. Answer Secretly (or Use Immunity)</strong>
                  Picks stay hidden until both lock in. Tap <em>Immunity</em> up to 2× to skip a question.
                </div>
              </div>
              <div class="vc-welcome-step">
                <span class="vc-step-icon s4">${I.get('chat')}</span>
                <div class="vc-step-body">
                  <strong>4. React, Chat &amp; Match %</strong>
                  Send texts, emojis &amp; photos (swipe right to reply), then get your Vibe Match score!
                </div>
              </div>
            </div>
            <button type="button" class="vc-btn vc-btn-primary" data-action="close-welcome">
              <span>Got It, Let’s Play</span>
              ${I.get('arrow-right')}
            </button>
            <p class="vc-welcome-skip-note">Tap × above anytime to skip</p>
          </div>
        </div>
      `;
      return;
    }

    if (m.type === 'adult' || m.type === 'adult-room') {
      modalRoot.innerHTML = `
        <div class="vc-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="adult-title">
          <div class="vc-modal">
            <div class="vc-modal-head">
              <h2 class="vc-modal-title" id="adult-title">
                ${I.get('bolt-warn')}
                <span>Extreme Mode</span>
                <span class="vc-age-badge">18+</span>
              </h2>
            </div>
            <p class="vc-modal-text">
              This mode includes mature, unfiltered relationship and late-night prompts. Please confirm you are <strong>18 or older</strong> and both players are comfortable continuing.
            </p>
            <div class="modal-actions">
              <button type="button" class="vc-btn vc-btn-adult" data-action="confirm-adult">
                <span>I'm 18+, Enter Extreme</span>
                ${I.get('arrow-right')}
              </button>
              <button type="button" class="vc-btn vc-btn-secondary" data-action="cancel-adult">
                <span>${m.type === 'adult-room' ? 'Leave Room' : 'Pick Another Mode'}</span>
              </button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (m.type === 'profile') {
      modalRoot.innerHTML = `
        <div class="vc-modal-backdrop" data-action="close-modal-bg" role="dialog" aria-modal="true" aria-labelledby="prof-title">
          <div class="vc-modal">
            <div class="vc-modal-head">
              <h2 class="vc-modal-title" id="prof-title">Your Player Badge</h2>
              <button type="button" class="vc-circle-btn" style="width:34px;height:34px" data-action="close-modal" aria-label="Close">
                ${I.get('close')}
              </button>
            </div>
            <form id="profile-form" style="display:flex;flex-direction:column;gap:14px;">
              <div>
                <label class="vc-field-label" for="profile-name-input">First Name</label>
                <input id="profile-name-input" class="vc-input" type="text" maxlength="18" placeholder="Maya" value="${esc(state.profile.name)}" autocomplete="given-name" />
              </div>
              <div>
                <span class="vc-field-label">Avatar Color</span>
                <div class="color-swatches">
                  ${state.avatarColors
                    .map(
                      (c) =>
                        `<button type="button" class="color-swatch ${state.profile.color === c ? 'active' : ''}" style="background:${esc(c)}" data-action="pick-color" data-color="${esc(c)}" aria-label="Color ${esc(c)}"></button>`
                    )
                    .join('')}
                </div>
              </div>
              <button type="submit" class="vc-btn vc-btn-primary">Save</button>
            </form>
          </div>
        </div>
      `;
      return;
    }

    if (m.type === 'join') {
      modalRoot.innerHTML = `
        <div class="vc-modal-backdrop" data-action="close-modal-bg" role="dialog" aria-modal="true" aria-labelledby="join-title">
          <div class="vc-modal">
            <div class="vc-modal-head">
              <h2 class="vc-modal-title" id="join-title">Join with Code</h2>
              <button type="button" class="vc-circle-btn" style="width:34px;height:34px" data-action="close-modal" aria-label="Close">
                ${I.get('close')}
              </button>
            </div>
            <p class="vc-modal-text">Enter your name and the 4-character code from your friend's lobby — no sign-up needed.</p>
            <form id="join-code-form" style="display:flex;flex-direction:column;gap:12px;">
              <div>
                <label class="vc-field-label" for="join-name-input">Your First Name *</label>
                <input id="join-name-input" class="vc-input" type="text" maxlength="18" placeholder="Enter your name" autocomplete="given-name" value="${esc(state.profile.name || '')}" required />
              </div>
              <div>
                <label class="vc-field-label" for="join-code-input">Room Code *</label>
                <input id="join-code-input" class="vc-input code-input" type="text" maxlength="4" placeholder="ABCD" autocomplete="off" value="${esc(m.code || '')}" required />
              </div>
              ${m.error ? `<div class="modal-error">${esc(m.error)}</div>` : ''}
              <button type="submit" class="vc-btn vc-btn-primary">
                <span>Join Room</span>
                ${I.get('arrow-right')}
              </button>
            </form>
          </div>
        </div>
      `;
      return;
    }

    if (m.type === 'leave') {
      const off = isOfflineActive();
      modalRoot.innerHTML = `
        <div class="vc-modal-backdrop" data-action="close-modal-bg" role="dialog" aria-modal="true">
          <div class="vc-modal">
            <h2 class="vc-modal-title">Leave this game?</h2>
            <p class="vc-modal-text">
              ${off ? 'Your current round progress will be cleared and you’ll return to the mode picker.' : isHost() ? 'Leaving will close the room for both players.' : 'You will return to the mode picker and leave this room.'}
            </p>
            <div class="modal-actions">
              <button type="button" class="vc-btn vc-btn-primary" data-action="confirm-leave">${off ? 'Exit to Modes' : 'Leave Room'}</button>
              <button type="button" class="vc-btn vc-btn-secondary" data-action="close-modal">Keep Playing</button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (m.type === 'closed') {
      modalRoot.innerHTML = `
        <div class="vc-modal-backdrop" role="dialog" aria-modal="true">
          <div class="vc-modal">
            <h2 class="vc-modal-title">Room Ended</h2>
            <p class="vc-modal-text">${esc(m.message || 'This room is no longer active.')}</p>
            <button type="button" class="vc-btn vc-btn-primary" data-action="close-modal">Back to Modes</button>
          </div>
        </div>
      `;
      return;
    }

    modalRoot.innerHTML = '';
  }

  function render(force = false) {
    let html = '';
    if (state.secretDeck) {
      html = renderSecretDeckScreen();
    } else if (state.offlineGame) {
      if (state.offlineGame.phase === 'question') {
        html = renderOfflineQuestion();
      } else if (state.offlineGame.phase === 'handoff') {
        html = renderOfflineHandoff();
      } else if (state.offlineGame.phase === 'reveal') {
        html = renderOfflineReveal();
      } else if (state.offlineGame.phase === 'results') {
        html = renderResults(state.offlineGame);
      } else {
        html = renderModePicker();
      }
    } else if (state.inviteRoom && !state.room) {
      html = renderInviteJoinScreen();
    } else if (!state.room || state.room.phase === 'picker') {
      html = renderModePicker();
    } else if (state.room.phase === 'lobby') {
      html = renderLobby();
    } else if (state.room.phase === 'question') {
      html = renderQuestion();
    } else if (state.room.phase === 'reveal') {
      html = renderReveal();
    } else if (state.room.phase === 'results') {
      html = renderResults();
    } else {
      html = renderModePicker();
    }

    appEl.innerHTML = html;
    renderModal();
    renderChatDrawer();

    // Animate circular match meter once when Results mounts
    const activeResultsObj = state.offlineGame && state.offlineGame.phase === 'results'
      ? state.offlineGame
      : state.room && state.room.phase === 'results'
      ? state.room
      : null;
    if (activeResultsObj) {
      const arc = document.getElementById('meter-arc');
      if (arc && state.meterAnimatedFor !== activeResultsObj.code) {
        const target = arc.getAttribute('data-target-offset');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            arc.style.strokeDashoffset = target;
            state.meterAnimatedFor = activeResultsObj.code;
          });
        });
      }
    }

    // Auto-scroll comments box to latest
    const listEl = document.getElementById('comments-list');
    if (listEl) listEl.scrollTop = listEl.scrollHeight;
  }

  // ============================
  // EVENT DELEGATION
  // ============================
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');

    if (action === 'open-welcome') {
      state.modal = { type: 'welcome' };
      renderModal();
      return;
    }

    if (action === 'close-welcome-bg') {
      if (e.target === btn) {
        try { localStorage.setItem(STORAGE_WELCOME, '1'); } catch {}
        state.modal = null;
        renderModal();
      }
      return;
    }

    if (action === 'close-welcome') {
      try { localStorage.setItem(STORAGE_WELCOME, '1'); } catch {}
      state.modal = null;
      renderModal();
      return;
    }

    if (action === 'close-modal-bg') {
      if (e.target === btn) {
        state.modal = null;
        renderModal();
      }
      return;
    }

    if (action === 'close-modal') {
      state.modal = null;
      renderModal();
      return;
    }

    if (action === 'select-mode') {
      const modeId = btn.getAttribute('data-mode');
      state.selectedModeId = modeId;
      if (state.room && state.room.phase === 'picker' && isHost()) {
        api(`/api/rooms/${state.room.code}/select-mode`, {
          method: 'POST',
          body: JSON.stringify({ playerId: state.playerId, modeId }),
        }).catch(() => {});
      }
      render();
      return;
    }

    if (action === 'select-count') {
      const count = Number(btn.getAttribute('data-count'));
      saveQuestionCount(count);
      if (state.room && state.room.phase === 'picker' && isHost()) {
        api(`/api/rooms/${state.room.code}/select-mode`, {
          method: 'POST',
          body: JSON.stringify({ playerId: state.playerId, questionCount: count }),
        }).catch(() => {});
      }
      render();
      return;
    }

    if (action === 'start-game') {
      await startGameFromPicker();
      return;
    }

    if (action === 'open-profile') {
      state.modal = { type: 'profile' };
      renderModal();
      const inp = document.getElementById('profile-name-input');
      if (inp) inp.focus();
      return;
    }

    if (action === 'set-play-mode') {
      setPlayMode(btn.getAttribute('data-play-mode'));
      render(true);
      return;
    }

    if (action === 'cycle-color') {
      const idx = state.avatarColors.indexOf(state.profile.color);
      const nextColor = state.avatarColors[(idx + 1) % state.avatarColors.length];
      saveProfile({ color: nextColor });
      const avatarEl = btn.querySelector('.vc-avatar');
      if (avatarEl) avatarEl.style.background = nextColor;
      return;
    }

    if (action === 'cycle-color-2') {
      const idx = state.avatarColors.indexOf(state.profile2.color);
      const nextColor = state.avatarColors[(idx + 1) % state.avatarColors.length];
      saveProfile2({ color: nextColor });
      const avatarEl = btn.querySelector('.vc-avatar');
      if (avatarEl) avatarEl.style.background = nextColor;
      return;
    }

    if (action === 'secret-back') {
      state.secretDeck = null;
      render(true);
      return;
    }

    if (action === 'secret-remove') {
      if (state.secretDeck) {
        const idx = Number(btn.getAttribute('data-idx'));
        state.secretDeck.items.splice(idx, 1);
        state.secretDeck.error = '';
        render(true);
      }
      return;
    }

    if (action === 'secret-start') {
      if (!state.secretDeck) return;
      const { modeId, isOffline, items, questionCount } = state.secretDeck;
      if (isOffline) {
        startOfflineGame(modeId, items, questionCount);
      } else {
        await launchRoomWithMode(modeId, state.adultConfirmedLocal, items, questionCount);
      }
      return;
    }

    if (action === 'offline-end') {
      finishOfflineGame();
      return;
    }

    if (action === 'host-end') {
      await hostEndRound();
      return;
    }

    if (action === 'offline-lock') {
      lockOfflineAnswer(Number(btn.getAttribute('data-opt')));
      return;
    }

    if (action === 'offline-immunity') {
      lockOfflineAnswer(IMMUNITY_CHOICE, true);
      return;
    }

    if (action === 'use-immunity') {
      await lockAnswer(IMMUNITY_CHOICE, true);
      return;
    }

    if (action === 'offline-ready') {
      if (state.offlineGame) {
        state.offlineGame.phase = 'question';
        render(true);
      }
      return;
    }

    if (action === 'offline-speaker') {
      if (state.offlineGame) {
        state.offlineGame.commentSpeaker = btn.getAttribute('data-speaker') === 'p2' ? 'p2' : 'p1';
        render(true);
      }
      return;
    }

    if (action === 'offline-next') {
      advanceOffline();
      return;
    }

    if (action === 'toggle-sound') {
      if (A) {
        const isNowMuted = A.toggleMute();
        showToast(isNowMuted ? 'Sound muted' : 'Christmas tunes playing ♪');
      }
      document.querySelectorAll('[data-action="toggle-sound"]').forEach((el) => {
        const muted = A ? A.isMuted() : true;
        el.classList.toggle('muted', muted);
        el.innerHTML = I.get(muted ? 'volume-off' : 'volume');
        el.setAttribute('aria-label', muted ? 'Unmute background music' : 'Mute background music');
      });
      return;
    }

    if (action === 'open-chat-from-notif') {
      clearChatNotification();
      state.chatOpen = true;
      state.chatLastSeenCount = getActiveChatMessages().length;
      render(true);
      const inp = document.getElementById('vc-chat-input');
      if (inp) inp.focus();
      return;
    }

    if (action === 'toggle-chat') {
      clearChatNotification();
      state.chatOpen = !state.chatOpen;
      if (state.chatOpen) {
        state.chatLastSeenCount = getActiveChatMessages().length;
      }
      render(true);
      if (state.chatOpen) {
        const inp = document.getElementById('vc-chat-input');
        if (inp) inp.focus();
      }
      return;
    }

    if (action === 'close-chat') {
      state.chatOpen = false;
      render(true);
      return;
    }

    if (action === 'close-chat-bg') {
      if (e.target === btn) {
        state.chatOpen = false;
        render(true);
      }
      return;
    }

    if (action === 'chat-speaker') {
      state.chatSpeaker = btn.getAttribute('data-speaker') === 'p2' ? 'p2' : 'p1';
      renderChatDrawer();
      const inp = document.getElementById('vc-chat-input');
      if (inp) inp.focus();
      return;
    }

    if (action === 'pick-chat-image') {
      const fileInp = document.getElementById('vc-chat-image-input');
      if (fileInp) fileInp.click();
      return;
    }

    if (action === 'remove-chat-image') {
      state.chatImage = null;
      renderChatDrawer();
      return;
    }

    if (action === 'open-lightbox') {
      const imgUrl = btn.getAttribute('data-img');
      if (imgUrl) {
        state.lightboxImg = imgUrl;
        renderChatDrawer();
      }
      return;
    }

    if (action === 'close-lightbox') {
      state.lightboxImg = null;
      renderChatDrawer();
      return;
    }

    if (action === 'cancel-chat-reply') {
      state.chatReplyTo = null;
      renderChatDrawer();
      return;
    }

    if (action === 'chat-emoji') {
      const em = btn.getAttribute('data-emoji') || '';
      state.chatDraft = (state.chatDraft || '') + em;
      const inp = document.getElementById('vc-chat-input');
      if (inp) {
        inp.value = state.chatDraft;
        inp.focus();
      }
      return;
    }

    if (action === 'offline-play-again') {
      if (state.offlineGame) {
        startOfflineGame(state.offlineGame.modeId, [], state.offlineGame.questionCount);
      }
      return;
    }

    if (action === 'offline-switch-mode') {
      state.offlineGame = null;
      state.modal = null;
      render(true);
      return;
    }

    if (action === 'pick-color') {
      const color = btn.getAttribute('data-color');
      state.profile.color = color;
      document.querySelectorAll('.color-swatch').forEach((el) => {
        el.classList.toggle('active', el.getAttribute('data-color') === color);
      });
      return;
    }

    if (action === 'open-join') {
      state.modal = { type: 'join', code: '', error: '' };
      renderModal();
      const inp = document.getElementById('join-code-input');
      if (inp) inp.focus();
      return;
    }

    if (action === 'cancel-invite') {
      state.inviteRoom = null;
      state.pendingInviteCode = null;
      window.history.replaceState({}, '', '/');
      render(true);
      return;
    }

    if (action === 'confirm-adult') {
      const m = state.modal;
      state.adultConfirmedLocal = true;
      try { localStorage.setItem(STORAGE_ADULT, '1'); } catch {}
      if (m && m.type === 'adult-room' && state.room) {
        state.modal = null;
        try {
          const data = await api(`/api/rooms/${state.room.code}/confirm-adult`, {
            method: 'POST',
            body: JSON.stringify({ playerId: state.playerId, adultConfirmed: true }),
          });
          handleRoomUpdate(data.room);
        } catch {
          render();
        }
        return;
      }
      const cb = m && m.onConfirm;
      state.modal = null;
      renderModal();
      if (typeof cb === 'function') await cb();
      return;
    }

    if (action === 'cancel-adult') {
      const m = state.modal;
      state.modal = null;
      if (m && m.type === 'adult-room') {
        await leaveRoom();
        return;
      }
      if (state.selectedModeId === 'extreme') {
        state.selectedModeId = 'chill';
      }
      render();
      return;
    }

    if (action === 'copy-link' && state.room) {
      await copyText(getInviteUrl(state.room.code), 'Invite link copied!');
      return;
    }

    if (action === 'copy-code' && state.room) {
      await copyText(state.room.code, `Code ${state.room.code} copied!`);
      return;
    }

    if (action === 'share-invite' && state.room) {
      const url = getInviteUrl(state.room.code);
      await shareContent(
        'Vibe Check',
        `Join my Vibe Check (${state.room.mode.name} Mode)! Code: ${state.room.code}`,
        url
      );
      return;
    }

    if (action === 'share-results') {
      const activeObj = state.offlineGame || state.room;
      if (!activeObj || !activeObj.results) return;
      const res = activeObj.results;
      const host = activeObj.players.host;
      const guest = activeObj.players.guest;
      await shareContent(
        'Vibe Check Results',
        `${host?.name || 'Player 1'} & ${guest?.name || 'Player 2'} scored ${res.matchPercent}% Vibe Match (${res.verdictTitle}) on Vibe Check — ${res.modeName} Mode!`,
        window.location.origin
      );
      return;
    }

    if (action === 'lock-answer') {
      const optIdx = Number(btn.getAttribute('data-opt'));
      await lockAnswer(optIdx);
      return;
    }

    if (action === 'quick-comment') {
      const txt = btn.getAttribute('data-text');
      if (state.offlineGame) {
        addOfflineComment(txt);
      } else {
        await sendComment(txt);
      }
      return;
    }

    if (action === 'voice-or-quick') {
      toggleVoiceOrQuick();
      return;
    }

    if (action === 'host-next') {
      await hostNext();
      return;
    }

    if (action === 'host-play-again') {
      await hostPlayAgain();
      return;
    }

    if (action === 'host-switch-mode') {
      await hostSwitchMode();
      return;
    }

    if (action === 'ask-leave') {
      state.modal = { type: 'leave' };
      renderModal();
      return;
    }

    if (action === 'confirm-leave') {
      state.chatOpen = false;
      state.chatDraft = '';
      state.chatReplyTo = null;
      state.chatLastSeenCount = 0;
      clearChatNotification();
      if (state.offlineGame) {
        state.offlineGame = null;
        state.modal = null;
        render(true);
        return;
      }
      await leaveRoom();
      return;
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'picker-name-input') {
      const val = e.target.value.slice(0, 18);
      saveProfile({ name: val });
      if (val.trim() && state.nameError) {
        state.nameError = false;
        const pill = e.target.closest('.vc-name-pill');
        if (pill) pill.classList.remove('needs-name');
        if (!state.nameError2) {
          const hint = document.querySelector('.vc-name-hint');
          if (hint) hint.remove();
        }
      }
      const pill = e.target.closest('.vc-name-pill');
      const avatarEl = pill ? pill.querySelector('.vc-avatar') : null;
      if (avatarEl) {
        avatarEl.firstChild.textContent = val.trim() ? getInitial(val.trim()) : '?';
      }
    }
    if (e.target && e.target.id === 'picker-name2-input') {
      const val = e.target.value.slice(0, 18);
      saveProfile2({ name: val });
      if (val.trim() && state.nameError2) {
        state.nameError2 = false;
        const pill = e.target.closest('.vc-name-pill');
        if (pill) pill.classList.remove('needs-name');
        if (!state.nameError) {
          const hint = document.querySelector('.vc-name-hint');
          if (hint) hint.remove();
        }
      }
      const pill = e.target.closest('.vc-name-pill');
      const avatarEl = pill ? pill.querySelector('.vc-avatar') : null;
      if (avatarEl) {
        avatarEl.firstChild.textContent = val.trim() ? getInitial(val.trim()) : '?';
      }
    }
    if (e.target && e.target.id === 'secret-q-text' && state.secretDeck) {
      state.secretDeck.draftText = e.target.value;
      state.secretDeck.error = '';
    }
    if (e.target && e.target.classList.contains('secret-opt-input') && state.secretDeck) {
      const idx = Number(e.target.getAttribute('data-opt-idx'));
      state.secretDeck.draftOpts[idx] = e.target.value;
      state.secretDeck.error = '';
    }
    if (e.target && e.target.id === 'vc-chat-input') {
      state.chatDraft = e.target.value;
    }
    if (e.target && e.target.id === 'comment-input') {
      state.commentDraft = e.target.value;
    }
    if (e.target && e.target.id === 'join-code-input') {
      e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    }
  });

  document.addEventListener('change', async (e) => {
    if (e.target && e.target.id === 'vc-chat-image-input') {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      try {
        showToast('Preparing photo...');
        const dataUrl = await compressImageFile(file);
        state.chatImage = dataUrl;
        renderChatDrawer();
        const inp = document.getElementById('vc-chat-input');
        if (inp) inp.focus();
      } catch (err) {
        showToast(err.message || 'Could not attach image');
      }
    }
  });

  document.addEventListener('submit', async (e) => {
    const form = e.target;
    if (form.id === 'profile-form') {
      e.preventDefault();
      const inp = document.getElementById('profile-name-input');
      const name = (inp ? inp.value : '').trim().slice(0, 18) || 'Maya';
      saveProfile({ name, color: state.profile.color });
      state.modal = null;
      if (state.room && state.playerId) {
        try {
          const data = await api(`/api/rooms/${state.room.code}/profile`, {
            method: 'POST',
            body: JSON.stringify({
              playerId: state.playerId,
              name,
              color: state.profile.color,
            }),
          });
          handleRoomUpdate(data.room);
        } catch {}
      }
      render();
      showToast(`Saved as ${name}`);
      return;
    }

    if (form.id === 'join-code-form') {
      e.preventDefault();
      const nameInp = document.getElementById('join-name-input');
      const codeInp = document.getElementById('join-code-input');
      const name = (nameInp ? nameInp.value : '').trim().slice(0, 18);
      const code = codeInp ? codeInp.value : '';
      if (!name) {
        state.modal = { type: 'join', code, error: 'Please enter your name before joining.' };
        renderModal();
        const ni = document.getElementById('join-name-input');
        if (ni) ni.focus();
        return;
      }
      saveProfile({ name, color: state.profile.color || DEFAULT_COLORS[1] });
      const errMsg = await joinRoomByCode(code);
      if (errMsg) {
        state.modal = { type: 'join', code, error: errMsg };
        renderModal();
      }
      return;
    }

    if (form.id === 'invite-join-form') {
      e.preventDefault();
      if (!state.inviteRoom) return;
      const inp = document.getElementById('invite-name-input');
      const name = (inp ? inp.value : '').trim().slice(0, 18);
      if (!name) {
        showToast('Please enter your name to join!');
        if (inp) inp.focus();
        return;
      }
      saveProfile({ name, color: state.profile.color || DEFAULT_COLORS[1] });
      const errMsg = await joinRoomByCode(state.inviteRoom.code, state.adultConfirmedLocal);
      if (errMsg) showToast(errMsg);
      return;
    }

    if (form.id === 'secret-q-form') {
      e.preventDefault();
      const d = state.secretDeck;
      if (!d || d.items.length >= MAX_CUSTOM_QUESTIONS) return;
      const text = (d.draftText || '').replace(/\s+/g, ' ').trim();
      const opts = (d.draftOpts || []).map((o) => String(o || '').replace(/\s+/g, ' ').trim());
      if (!text) {
        d.error = 'Type a question first.';
        render(true);
        const el = document.getElementById('secret-q-text');
        if (el) el.focus();
        return;
      }
      if (opts.some((o) => !o)) {
        d.error = 'Fill in all 4 answer options.';
        render(true);
        return;
      }
      d.items.push({ text, options: opts });
      d.draftText = '';
      d.draftOpts = ['', '', '', ''];
      d.error = '';
      render(true);
      showToast(`Secret question added (${d.items.length}/${MAX_CUSTOM_QUESTIONS})`);
      return;
    }

    if (form.id === 'vc-chat-form') {
      e.preventDefault();
      await sendChatMessage();
      return;
    }

    if (form.id === 'comment-form') {
      e.preventDefault();
      if (state.offlineGame) {
        addOfflineComment();
      } else {
        await sendComment();
      }
      return;
    }
  });

  // Swipe-right gesture (touch + pointer) on any chat message to reply to it
  let swipeState = null;

  function selectReplyMessage(msgId) {
    const target = getActiveChatMessages().find((m) => m.id === msgId);
    if (!target) return;
    state.chatReplyTo = {
      id: target.id,
      name: target.name,
      text: target.text || (target.image ? '📷 Photo' : ''),
    };
    renderChatDrawer();
    const inp = document.getElementById('vc-chat-input');
    if (inp) inp.focus();
  }

  function startSwipe(el, x, y) {
    const row = el.closest('[data-swipe-msg]');
    if (!row) return;
    swipeState = {
      row,
      wrap: row.closest('.vc-msg-wrap'),
      msgId: row.getAttribute('data-swipe-msg'),
      startX: x,
      startY: y,
      dx: 0,
      locked: false,
    };
  }

  function moveSwipe(x, y) {
    if (!swipeState) return;
    const dx = x - swipeState.startX;
    const dy = y - swipeState.startY;
    if (!swipeState.locked) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
        swipeState = null;
        return;
      }
      if (dx > 8) {
        swipeState.locked = true;
        swipeState.row.classList.add('dragging');
      }
    }
    if (swipeState && swipeState.locked) {
      const clamped = Math.max(0, Math.min(72, dx));
      swipeState.dx = clamped;
      swipeState.row.style.transform = `translateX(${clamped}px)`;
      if (swipeState.wrap) {
        swipeState.wrap.classList.toggle('swipe-armed', clamped >= 46);
      }
    }
  }

  function endSwipe() {
    if (!swipeState) return;
    const { row, wrap, msgId, dx } = swipeState;
    swipeState = null;
    row.classList.remove('dragging');
    row.style.transform = '';
    if (wrap) wrap.classList.remove('swipe-armed');
    if (dx >= 46) {
      selectReplyMessage(msgId);
    }
  }

  document.addEventListener('touchstart', (e) => {
    if (!state.chatOpen || e.touches.length !== 1) return;
    startSwipe(e.target, e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    if (!swipeState || e.touches.length !== 1) return;
    moveSwipe(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  document.addEventListener('touchend', endSwipe);
  document.addEventListener('touchcancel', endSwipe);

  document.addEventListener('pointerdown', (e) => {
    if (!state.chatOpen || e.pointerType === 'touch') return;
    startSwipe(e.target, e.clientX, e.clientY);
  });

  document.addEventListener('pointermove', (e) => {
    if (!swipeState || e.pointerType === 'touch') return;
    moveSwipe(e.clientX, e.clientY);
  });

  document.addEventListener('pointerup', (e) => {
    if (!swipeState || e.pointerType === 'touch') return;
    endSwipe();
  });

  // ============================
  // BOOTSTRAP
  // ============================
  async function init() {
    // Support both ?room=ABCD and /room/ABCD invite links
    const params = new URLSearchParams(window.location.search);
    const queryRoom = (params.get('room') || '').toUpperCase().trim();
    const pathMatch = window.location.pathname.match(/^\/room\/([A-Za-z0-9]{4})$/);
    const urlCode = queryRoom || (pathMatch ? pathMatch[1].toUpperCase() : '');

    // Render immediately so there's zero blank screen while network warms up
    if (!urlCode) render(true);

    try {
      const cfg = await api('/api/config');
      if (cfg.modes && cfg.modes.length) state.modes = cfg.modes;
      if (cfg.avatarColors && cfg.avatarColors.length) state.avatarColors = cfg.avatarColors;
    } catch {}

    // Check existing session in this tab first (keeps seat & role across refreshes)
    const saved = loadSession();
    if (saved && saved.code && saved.playerId && (!urlCode || urlCode === saved.code)) {
      try {
        const res = await api(`/api/rooms/${saved.code}/join`, {
          method: 'POST',
          body: JSON.stringify({
            playerId: saved.playerId,
            adultConfirmed: state.adultConfirmedLocal,
          }),
        });
        saveSession(res.code, res.playerId);
        handleRoomUpdate(res.room);
        connectStream(res.code, res.playerId);
        return;
      } catch {
        saveSession(null, null);
      }
    }

    // Direct invite entry with NO sign-up wall
    if (urlCode && /^[A-Z0-9]{4}$/.test(urlCode)) {
      try {
        const preview = await api(`/api/rooms/${urlCode}`);
        if (preview.room && preview.room.phase !== 'closed') {
          if (preview.room.players.guest) {
            state.modal = { type: 'closed', message: 'This room already has two players.' };
          } else {
            state.inviteRoom = preview.room;
          }
        } else {
          state.modal = { type: 'closed', message: 'This room has ended.' };
        }
      } catch {
        state.modal = { type: 'closed', message: 'We could not find that invite code.' };
      }
    }

    // Show "How to Play" pop-up automatically for new users on first open
    if (!state.room && !state.inviteRoom && !state.modal) {
      let seen = false;
      try { seen = localStorage.getItem(STORAGE_WELCOME) === '1'; } catch {}
      if (!seen) {
        state.modal = { type: 'welcome' };
      }
    }

    render(true);
  }

  init();
})();
