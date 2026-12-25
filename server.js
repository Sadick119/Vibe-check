const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { MODES, pickRoundQuestions, getVerdict } = require('./questions');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const ROUND_SIZE = 10;
const ALLOWED_COUNTS = [10, 30, 60, 0]; // 0 = No limit (unlimited)
const MAX_CUSTOM_QUESTIONS = 7;
const MAX_IMMUNITY = 2;
const IMMUNITY_CHOICE = -1;
const ROOM_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

function normalizeQuestionCount(raw) {
  if (raw === 'unlimited' || raw === 'nolimit' || raw === 0 || raw === '0') return 0;
  const n = Number(raw);
  if (ALLOWED_COUNTS.includes(n)) return n;
  return ROUND_SIZE;
}
const AUTO_START_DELAY_MS = 1300;
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
};

const AVATAR_COLORS = [
  '#D85745', // terracotta red
  '#DFA031', // honey amber
  '#5F8CB3', // slate blue
  '#5B9279', // sage green
  '#8C5B85', // plum
  '#DC7356', // coral
];

/** @type {Map<string, any>} */
const rooms = new Map();

function generateCode() {
  for (let attempt = 0; attempt < 100; attempt++) {
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += CODE_CHARS[crypto.randomInt(CODE_CHARS.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 4);
}

function generateId() {
  return crypto.randomBytes(12).toString('hex');
}

function sanitizeName(raw, fallback) {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/\s+/g, ' ').trim().slice(0, 18);
  return cleaned || fallback;
}

function sanitizeColor(raw, fallback) {
  if (typeof raw === 'string' && /^#[0-9A-Fa-f]{6}$/.test(raw.trim())) {
    return raw.trim();
  }
  return fallback;
}

function sanitizeComment(raw) {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\r\n]+/g, ' ').trim().slice(0, 200);
}

function sanitizeCustomQuestions(rawList, modeId) {
  if (!Array.isArray(rawList)) return [];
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
  const cleaned = [];
  for (const item of rawList.slice(0, MAX_CUSTOM_QUESTIONS)) {
    if (!item || typeof item !== 'object') continue;
    const text = String(item.text || '').replace(/\s+/g, ' ').trim().slice(0, 140);
    if (!text) continue;
    if (!Array.isArray(item.options) || item.options.length !== 4) continue;
    const options = item.options.map((o) => String(o || '').replace(/\s+/g, ' ').trim().slice(0, 70));
    if (options.some((o) => !o)) continue;
    cleaned.push({
      id: `cust_${generateId().slice(0, 6)}`,
      category: modeCategories[modeId] || 'Vibe Check',
      icon: icons[cleaned.length % icons.length],
      text,
      options,
    });
  }
  return cleaned;
}

function buildMixedDeck(modeId, customQuestions, questionCount = ROUND_SIZE) {
  const count = normalizeQuestionCount(questionCount);
  const allowSecret = modeId === 'spicy' || modeId === 'extreme';
  const custom = allowSecret ? sanitizeCustomQuestions(customQuestions, modeId) : [];
  if (count === 0) {
    // Unlimited: start with all unique base questions + secret questions shuffled together
    const base = pickRoundQuestions(modeId, 0);
    const deck = [...base, ...custom];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }
  const needed = Math.max(0, count - custom.length);
  const base = pickRoundQuestions(modeId, needed);
  const deck = [...base, ...custom];
  // Fisher-Yates shuffle so secret questions are completely blended in
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function createRoom({ modeId, hostName, hostColor, hostAdultConfirmed, customQuestions, questionCount }) {
  const mode = MODES[modeId] || MODES.chill;
  const qCount = normalizeQuestionCount(questionCount);
  const code = generateCode();
  const hostId = generateId();
  const now = Date.now();

  const room = {
    code,
    modeId: mode.id,
    selectedModeId: mode.id,
    questionCount: qCount, // 10 | 30 | 60 | 0 (unlimited)
    isUnlimited: qCount === 0,
    phase: 'lobby', // 'lobby' | 'picker' | 'question' | 'reveal' | 'results' | 'closed'
    startingAt: null,
    startTimer: null,
    questionIndex: 0,
    questions: buildMixedDeck(mode.id, customQuestions, qCount),
    answers: {}, // { [questionIndex]: { [playerId]: optionIndex | IMMUNITY_CHOICE } }
    comments: {}, // { [questionIndex]: [{ id, playerId, name, color, text, createdAt }] }
    chat: [], // [{ id, playerId, role, name, color, text, replyTo: { id, name, text } | null, createdAt }]
    roundHistory: [], // [{ questionIndex, category, icon, matched, hostOption, guestOption }]
    matchCount: 0,
    matchPercent: 0,
    lastRoundMatch: null,
    players: {
      host: {
        id: hostId,
        role: 'host',
        name: sanitizeName(hostName, 'Player 1'),
        color: sanitizeColor(hostColor, AVATAR_COLORS[0]),
        adultConfirmed: Boolean(hostAdultConfirmed),
        immunityLeft: MAX_IMMUNITY,
        connected: true,
        lastSeen: now,
      },
      guest: null,
    },
    streams: new Map(), // playerId -> Set<res>
    createdAt: now,
    updatedAt: now,
  };

  rooms.set(code, room);
  return { room, hostId };
}

function computeBiggestAgreement(room) {
  const counts = {};
  const icons = {};
  for (const item of room.roundHistory) {
    if (item.matched) {
      counts[item.category] = (counts[item.category] || 0) + 1;
      icons[item.category] = item.icon;
    }
  }
  const entries = Object.entries(counts);
  if (entries.length === 0) {
    const first = room.questions[0];
    return {
      category: 'Unpredictable Duo',
      icon: first ? first.icon : 'sparkle',
    };
  }
  entries.sort((a, b) => b[1] - a[1]);
  const [category] = entries[0];
  return { category, icon: icons[category] || 'sparkle' };
}

function serializeRoom(room, viewerPlayerId) {
  const mode = MODES[room.modeId] || MODES.chill;
  const totalQuestions = room.questions.length;
  const qIdx = Math.min(room.questionIndex, Math.max(0, totalQuestions - 1));
  const currentQuestion = room.questions[qIdx] || null;
  const currentAnswers = room.answers[qIdx] || {};
  const host = room.players.host;
  const guest = room.players.guest;

  const viewerRole =
    viewerPlayerId && host && viewerPlayerId === host.id
      ? 'host'
      : viewerPlayerId && guest && viewerPlayerId === guest.id
      ? 'guest'
      : 'spectator';

  const hostAnswered = Boolean(host && typeof currentAnswers[host.id] === 'number');
  const guestAnswered = Boolean(guest && typeof currentAnswers[guest.id] === 'number');

  // Hide the other player's chosen option until reveal/results so answers stay secret in real time.
  const canRevealAnswers = room.phase === 'reveal' || room.phase === 'results';

  const hostOption =
    host && (canRevealAnswers || viewerRole === 'host') && hostAnswered
      ? currentAnswers[host.id]
      : null;
  const guestOption =
    guest && (canRevealAnswers || viewerRole === 'guest') && guestAnswered
      ? currentAnswers[guest.id]
      : null;

  const modePublic = { ...mode };

  const currentComments = (room.comments[qIdx] || []).slice(-40);
  const answeredCount = room.roundHistory.length;
  const perQuestionPoints = room.isUnlimited
    ? null
    : totalQuestions > 0
    ? Math.max(1, Math.round(100 / totalQuestions))
    : 10;

  let results = null;
  if (room.phase === 'results') {
    const verdict = getVerdict(room.matchPercent, mode.id);
    const biggest = computeBiggestAgreement(room);
    const immunityUsed =
      (host ? MAX_IMMUNITY - (host.immunityLeft ?? MAX_IMMUNITY) : 0) +
      (guest ? MAX_IMMUNITY - (guest.immunityLeft ?? MAX_IMMUNITY) : 0);
    results = {
      sameCount: room.matchCount,
      totalQuestions: room.isUnlimited ? Math.max(answeredCount, 0) : totalQuestions,
      isUnlimited: Boolean(room.isUnlimited),
      matchPercent: room.matchPercent,
      verdictTitle: verdict.title,
      verdictSubtitle: verdict.subtitle,
      biggestAgreement: biggest.category,
      biggestAgreementIcon: biggest.icon,
      modeName: mode.name,
      modeIcon: mode.icon,
      modeIsAdult: mode.isAdult,
      immunityUsed,
    };
  }

  return {
    code: room.code,
    phase: room.phase,
    modeId: room.modeId,
    selectedModeId: room.selectedModeId,
    questionCount: room.questionCount,
    isUnlimited: Boolean(room.isUnlimited),
    answeredCount,
    mode: modePublic,
    startingAt: room.startingAt,
    questionIndex: qIdx,
    totalQuestions: room.isUnlimited ? 0 : totalQuestions,
    perQuestionPoints,
    question: currentQuestion,
    matchCount: room.matchCount,
    matchPercent: room.matchPercent,
    lastRoundMatch: room.lastRoundMatch,
    maxImmunity: MAX_IMMUNITY,
    answerStatus: {
      hostAnswered,
      guestAnswered,
      hostOption,
      guestOption,
    },
    comments: currentComments,
    chat: (room.chat || []).slice(-100),
    viewerRole,
    players: {
      host: host
        ? {
            id: host.id,
            role: 'host',
            name: host.name,
            color: host.color,
            adultConfirmed: host.adultConfirmed,
            immunityLeft: host.immunityLeft ?? MAX_IMMUNITY,
            connected: host.connected,
          }
        : null,
      guest: guest
        ? {
            id: guest.id,
            role: 'guest',
            name: guest.name,
            color: guest.color,
            adultConfirmed: guest.adultConfirmed,
            immunityLeft: guest.immunityLeft ?? MAX_IMMUNITY,
            connected: guest.connected,
          }
        : null,
    },
    results,
    updatedAt: room.updatedAt,
  };
}

function broadcast(room, eventName = 'state', extra = null) {
  room.updatedAt = Date.now();
  for (const [playerId, resSet] of room.streams.entries()) {
    const payload = extra || serializeRoom(room, playerId);
    const frame = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const res of resSet) {
      try {
        res.write(frame);
      } catch {
        resSet.delete(res);
      }
    }
  }
}

function startFreshRound(room, nextModeId, customQuestions, nextQuestionCount) {
  if (room.startTimer) {
    clearTimeout(room.startTimer);
    room.startTimer = null;
  }
  const mode = MODES[nextModeId] || MODES[room.modeId] || MODES.chill;
  const qCount = nextQuestionCount !== undefined ? normalizeQuestionCount(nextQuestionCount) : room.questionCount;
  room.modeId = mode.id;
  room.selectedModeId = mode.id;
  room.questionCount = qCount;
  room.isUnlimited = qCount === 0;
  room.questions = buildMixedDeck(mode.id, customQuestions, qCount);
  room.questionIndex = 0;
  room.answers = {};
  room.comments = {};
  room.roundHistory = [];
  room.matchCount = 0;
  room.matchPercent = 0;
  room.lastRoundMatch = null;
  room.startingAt = null;
  if (room.players.host) room.players.host.immunityLeft = MAX_IMMUNITY;
  if (room.players.guest) room.players.guest.immunityLeft = MAX_IMMUNITY;
  room.phase = 'question';
}

function scheduleAutoStart(room) {
  if (room.startTimer) {
    clearTimeout(room.startTimer);
    room.startTimer = null;
  }
  room.startingAt = Date.now() + AUTO_START_DELAY_MS;
  broadcast(room);

  room.startTimer = setTimeout(() => {
    room.startTimer = null;
    if (!rooms.has(room.code)) return;
    if (!room.players.host || !room.players.guest) {
      room.startingAt = null;
      broadcast(room);
      return;
    }
    if (room.phase === 'lobby') {
      room.startingAt = null;
      room.phase = 'question';
      broadcast(room);
    }
  }, AUTO_START_DELAY_MS);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > 750 * 1024) {
        reject(new Error('Image or payload too large (max ~500KB).'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function getRoomOr404(code, res) {
  const normalized = String(code || '').toUpperCase().trim();
  const room = rooms.get(normalized);
  if (!room) {
    sendJson(res, 404, { error: 'Room not found. Check the code or ask your friend for a fresh link.' });
    return null;
  }
  return room;
}

function findPlayerRole(room, playerId) {
  if (!playerId) return null;
  if (room.players.host && room.players.host.id === playerId) return { role: 'host', player: room.players.host };
  if (room.players.guest && room.players.guest.id === playerId) return { role: 'guest', player: room.players.guest };
  return null;
}

function serveStatic(req, res, pathname) {
  const target = pathname === '/' ? '/index.html' : pathname;
  const safePath = path.normalize(path.join(PUBLIC_DIR, target));
  if (!safePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.readFile(safePath, (err, content) => {
    if (err) {
      // Fallback to SPA index for clean share URLs like /room/AB12
      if (!path.extname(target)) {
        fs.readFile(path.join(PUBLIC_DIR, 'index.html'), (err2, indexContent) => {
          if (err2) {
            res.writeHead(404);
            res.end('Not found');
            return;
          }
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
          res.end(indexContent);
        });
        return;
      }
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(safePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    });
    res.end(content);
  });
}

async function handleApi(req, res, urlObj) {
  const pathname = urlObj.pathname;
  const method = req.method;

  // GET /api/config
  if (method === 'GET' && pathname === '/api/config') {
    return sendJson(res, 200, {
      modes: Object.values(MODES),
      avatarColors: AVATAR_COLORS,
      roundSize: ROUND_SIZE,
    });
  }

  // POST /api/rooms
  if (method === 'POST' && pathname === '/api/rooms') {
    let body;
    try {
      body = await readJson(req);
    } catch (e) {
      return sendJson(res, 400, { error: e.message });
    }
    const cleanHostName = typeof body.name === 'string' ? body.name.replace(/\s+/g, ' ').trim().slice(0, 18) : '';
    if (!cleanHostName) {
      return sendJson(res, 400, { error: 'Please enter your name before starting.' });
    }
    const modeId = MODES[body.modeId] ? body.modeId : 'chill';
    const mode = MODES[modeId];
    if (mode.isAdult && !body.adultConfirmed) {
      return sendJson(res, 400, { error: '18+ confirmation is required before starting Extreme mode.' });
    }
    const { room, hostId } = createRoom({
      modeId,
      hostName: cleanHostName,
      hostColor: body.color,
      hostAdultConfirmed: body.adultConfirmed,
      customQuestions: body.customQuestions,
      questionCount: body.questionCount,
    });
    return sendJson(res, 201, {
      code: room.code,
      playerId: hostId,
      room: serializeRoom(room, hostId),
    });
  }

  // Match /api/rooms/:code/...
  const match = pathname.match(/^\/api\/rooms\/([A-Za-z0-9]{4})(?:\/([a-z-]+))?$/);
  if (!match) {
    return sendJson(res, 404, { error: 'API route not found' });
  }

  const code = match[1].toUpperCase();
  const action = match[2] || '';

  // GET /api/rooms/:code
  if (method === 'GET' && !action) {
    const room = getRoomOr404(code, res);
    if (!room) return;
    const playerId = urlObj.searchParams.get('playerId') || '';
    return sendJson(res, 200, { room: serializeRoom(room, playerId) });
  }

  // GET /api/rooms/:code/stream (SSE)
  if (method === 'GET' && action === 'stream') {
    const room = getRoomOr404(code, res);
    if (!room) return;
    const playerId = urlObj.searchParams.get('playerId') || 'spectator';

    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });

    if (!room.streams.has(playerId)) {
      room.streams.set(playerId, new Set());
    }
    room.streams.get(playerId).add(res);

    const found = findPlayerRole(room, playerId);
    if (found) {
      found.player.connected = true;
      found.player.lastSeen = Date.now();
    }

    // Send initial snapshot immediately
    const initial = `event: state\ndata: ${JSON.stringify(serializeRoom(room, playerId))}\n\n`;
    res.write(initial);

    // Notify partner that presence changed
    if (found) {
      broadcast(room);
    }

    const heartbeat = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(heartbeat);
      }
    }, 20000);

    req.on('close', () => {
      clearInterval(heartbeat);
      const set = room.streams.get(playerId);
      if (set) {
        set.delete(res);
        if (set.size === 0) {
          room.streams.delete(playerId);
          const p = findPlayerRole(room, playerId);
          if (p) {
            p.player.connected = false;
            p.player.lastSeen = Date.now();
            broadcast(room);
          }
        }
      }
    });
    return;
  }

  // Parse body for POST actions
  if (method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const room = getRoomOr404(code, res);
  if (!room) return;

  let body;
  try {
    body = await readJson(req);
  } catch (e) {
    return sendJson(res, 400, { error: e.message });
  }

  // POST /api/rooms/:code/join
  if (action === 'join') {
    if (room.phase === 'closed') {
      return sendJson(res, 410, { error: 'This room has been closed.' });
    }
    const mode = MODES[room.modeId] || MODES.chill;

    // Existing player reconnecting with their stored playerId
    if (body.playerId) {
      const existing = findPlayerRole(room, body.playerId);
      if (existing) {
        if (body.name) existing.player.name = sanitizeName(body.name, existing.player.name);
        if (body.color) existing.player.color = sanitizeColor(body.color, existing.player.color);
        if (body.adultConfirmed) existing.player.adultConfirmed = true;
        existing.player.connected = true;
        existing.player.lastSeen = Date.now();
        broadcast(room);
        return sendJson(res, 200, {
          code: room.code,
          playerId: existing.player.id,
          role: existing.role,
          room: serializeRoom(room, existing.player.id),
        });
      }
    }

    if (mode.isAdult && !body.adultConfirmed) {
      return sendJson(res, 403, {
        error: '18+ confirmation is required to enter Extreme mode.',
        needsAdultConfirmation: true,
        modeId: room.modeId,
      });
    }

    if (room.players.guest) {
      return sendJson(res, 409, { error: 'This room already has two players.' });
    }

    const cleanGuestName = typeof body.name === 'string' ? body.name.replace(/\s+/g, ' ').trim().slice(0, 18) : '';
    if (!cleanGuestName) {
      return sendJson(res, 400, { error: 'Please enter your name before joining.', needsName: true });
    }

    const guestId = generateId();
    const defaultGuestColor =
      room.players.host.color === AVATAR_COLORS[1] ? AVATAR_COLORS[0] : AVATAR_COLORS[1];
    room.players.guest = {
      id: guestId,
      role: 'guest',
      name: cleanGuestName,
      color: sanitizeColor(body.color, defaultGuestColor),
      adultConfirmed: Boolean(body.adultConfirmed),
      immunityLeft: MAX_IMMUNITY,
      connected: true,
      lastSeen: Date.now(),
    };

    // Automatic start once both players join!
    if (room.phase === 'lobby') {
      scheduleAutoStart(room);
    } else {
      broadcast(room);
    }

    return sendJson(res, 200, {
      code: room.code,
      playerId: guestId,
      role: 'guest',
      room: serializeRoom(room, guestId),
    });
  }

  // Require valid player for all remaining actions
  const actor = findPlayerRole(room, body.playerId);
  if (!actor) {
    return sendJson(res, 401, { error: 'You are not a member of this room.' });
  }
  actor.player.lastSeen = Date.now();

  // POST /api/rooms/:code/profile
  if (action === 'profile') {
    actor.player.name = sanitizeName(body.name, actor.player.name);
    if (body.color) actor.player.color = sanitizeColor(body.color, actor.player.color);
    broadcast(room);
    return sendJson(res, 200, { room: serializeRoom(room, actor.player.id) });
  }

  // POST /api/rooms/:code/confirm-adult
  if (action === 'confirm-adult') {
    actor.player.adultConfirmed = Boolean(body.adultConfirmed);
    broadcast(room);
    return sendJson(res, 200, { room: serializeRoom(room, actor.player.id) });
  }

  // POST /api/rooms/:code/answer (supports regular optionIndex OR useImmunity: true)
  if (action === 'answer') {
    if (room.phase !== 'question') {
      return sendJson(res, 409, { error: 'Not currently accepting answers.' });
    }
    const qIdx = Number(body.questionIndex);
    const useImmunity = Boolean(body.useImmunity);
    const optIdx = Number(body.optionIndex);
    if (qIdx !== room.questionIndex) {
      return sendJson(res, 409, { error: 'Question already moved on.' });
    }
    const question = room.questions[qIdx];
    if (!question) {
      return sendJson(res, 400, { error: 'Invalid question.' });
    }

    if (!room.answers[qIdx]) room.answers[qIdx] = {};
    // Answers (and immunity) lock once chosen
    if (typeof room.answers[qIdx][actor.player.id] === 'number') {
      return sendJson(res, 200, { room: serializeRoom(room, actor.player.id) });
    }

    if (useImmunity) {
      const left = actor.player.immunityLeft ?? MAX_IMMUNITY;
      if (left <= 0) {
        return sendJson(res, 400, { error: 'No immunity passes left in this game.' });
      }
      actor.player.immunityLeft = left - 1;
      room.answers[qIdx][actor.player.id] = IMMUNITY_CHOICE;
    } else {
      if (!Number.isInteger(optIdx) || optIdx < 0 || optIdx >= question.options.length) {
        return sendJson(res, 400, { error: 'Invalid answer choice.' });
      }
      room.answers[qIdx][actor.player.id] = optIdx;
    }

    const host = room.players.host;
    const guest = room.players.guest;
    if (
      host &&
      guest &&
      typeof room.answers[qIdx][host.id] === 'number' &&
      typeof room.answers[qIdx][guest.id] === 'number'
    ) {
      const hostOpt = room.answers[qIdx][host.id];
      const guestOpt = room.answers[qIdx][guest.id];
      const immunityPlayed = hostOpt === IMMUNITY_CHOICE || guestOpt === IMMUNITY_CHOICE;
      const matched = !immunityPlayed && hostOpt === guestOpt;
      room.roundHistory.push({
        questionIndex: qIdx,
        category: question.category,
        icon: question.icon,
        matched,
        immunityPlayed,
        hostOption: hostOpt,
        guestOption: guestOpt,
      });
      if (matched) room.matchCount += 1;
      const denom = room.isUnlimited ? room.roundHistory.length : room.questions.length;
      room.matchPercent = denom > 0 ? Math.round((room.matchCount / denom) * 100) : 0;
      room.lastRoundMatch = matched;
      room.phase = 'reveal';
    }

    broadcast(room);
    return sendJson(res, 200, { room: serializeRoom(room, actor.player.id) });
  }

  // POST /api/rooms/:code/comment
  if (action === 'comment') {
    if (room.phase !== 'reveal' && room.phase !== 'results') {
      return sendJson(res, 409, { error: 'Comments open once answers are revealed.' });
    }
    const qIdx = Number.isInteger(Number(body.questionIndex))
      ? Number(body.questionIndex)
      : room.questionIndex;
    const text = sanitizeComment(body.text);
    if (!text) {
      return sendJson(res, 400, { error: 'Comment cannot be empty.' });
    }
    if (!room.comments[qIdx]) room.comments[qIdx] = [];
    room.comments[qIdx].push({
      id: generateId().slice(0, 8),
      playerId: actor.player.id,
      role: actor.role,
      name: actor.player.name,
      color: actor.player.color,
      text,
      createdAt: Date.now(),
    });
    if (room.comments[qIdx].length > 60) {
      room.comments[qIdx] = room.comments[qIdx].slice(-60);
    }
    broadcast(room);
    return sendJson(res, 200, { room: serializeRoom(room, actor.player.id) });
  }

  // POST /api/rooms/:code/chat (Live in-game chat with emoji, image, & reply-to support)
  if (action === 'chat') {
    const text = String(body.text || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 240);
    let image = null;
    if (typeof body.image === 'string' && body.image.length > 0) {
      if (
        /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(body.image) &&
        body.image.length <= 700 * 1024
      ) {
        image = body.image;
      } else {
        return sendJson(res, 400, { error: 'Invalid or oversized image.' });
      }
    }
    if (!text && !image) {
      return sendJson(res, 400, { error: 'Message cannot be empty.' });
    }
    if (!Array.isArray(room.chat)) room.chat = [];
    let replyTo = null;
    if (body.replyToId) {
      const target = room.chat.find((m) => m.id === String(body.replyToId));
      if (target) {
        replyTo = {
          id: target.id,
          name: target.name,
          text: target.text ? target.text.slice(0, 90) : (target.image ? '📷 Photo' : ''),
        };
      }
    }
    const msg = {
      id: generateId().slice(0, 10),
      playerId: actor.player.id,
      role: actor.role,
      name: actor.player.name,
      color: actor.player.color,
      text,
      image,
      replyTo,
      createdAt: Date.now(),
    };
    room.chat.push(msg);
    if (room.chat.length > 60) {
      room.chat = room.chat.slice(-60);
    }
    broadcast(room);
    return sendJson(res, 200, { message: msg, room: serializeRoom(room, actor.player.id) });
  }

  // POST /api/rooms/:code/next (Host-only!)
  if (action === 'next') {
    if (actor.role !== 'host') {
      return sendJson(res, 403, { error: 'Only the host can advance the room.' });
    }
    if (room.phase !== 'reveal') {
      return sendJson(res, 409, { error: 'Wait for both players to answer first.' });
    }
    if (room.isUnlimited) {
      if (room.questionIndex + 1 >= room.questions.length) {
        // Reshuffle a fresh batch of questions so unlimited mode truly never runs out
        const more = pickRoundQuestions(room.modeId, 0);
        room.questions.push(...more);
      }
      room.questionIndex += 1;
      room.lastRoundMatch = null;
      room.phase = 'question';
    } else if (room.questionIndex + 1 >= room.questions.length) {
      room.phase = 'results';
    } else {
      room.questionIndex += 1;
      room.lastRoundMatch = null;
      room.phase = 'question';
    }
    broadcast(room);
    return sendJson(res, 200, { room: serializeRoom(room, actor.player.id) });
  }

  // POST /api/rooms/:code/end (Host-only — ends unlimited or current round & shows Final Results)
  if (action === 'end') {
    if (actor.role !== 'host') {
      return sendJson(res, 403, { error: 'Only the host can end the round.' });
    }
    if (room.roundHistory.length === 0) {
      return sendJson(res, 400, { error: 'Answer at least one question first.' });
    }
    room.phase = 'results';
    broadcast(room);
    return sendJson(res, 200, { room: serializeRoom(room, actor.player.id) });
  }

  // POST /api/rooms/:code/select-mode (Host-only preview sync on picker)
  if (action === 'select-mode') {
    if (actor.role !== 'host') {
      return sendJson(res, 403, { error: 'Only the host can change the mode.' });
    }
    if (MODES[body.modeId]) {
      room.selectedModeId = body.modeId;
    }
    if (body.questionCount !== undefined) {
      const qCount = normalizeQuestionCount(body.questionCount);
      room.questionCount = qCount;
      room.isUnlimited = qCount === 0;
    }
    broadcast(room);
    return sendJson(res, 200, { room: serializeRoom(room, actor.player.id) });
  }

  // POST /api/rooms/:code/play-again (Host-only!)
  if (action === 'play-again') {
    if (actor.role !== 'host') {
      return sendJson(res, 403, { error: 'Only the host can start the next round.' });
    }
    const nextModeId = MODES[body.modeId] ? body.modeId : room.modeId;
    const mode = MODES[nextModeId];
    const nextQCount = body.questionCount !== undefined ? normalizeQuestionCount(body.questionCount) : room.questionCount;
    if (mode.isAdult && !body.adultConfirmed && !actor.player.adultConfirmed) {
      return sendJson(res, 400, { error: '18+ confirmation required for Extreme mode.' });
    }
    if (mode.isAdult && body.adultConfirmed) {
      actor.player.adultConfirmed = true;
    }
    if (!room.players.guest) {
      room.modeId = nextModeId;
      room.selectedModeId = nextModeId;
      room.questionCount = nextQCount;
      room.isUnlimited = nextQCount === 0;
      room.questions = buildMixedDeck(nextModeId, body.customQuestions, nextQCount);
      if (room.players.host) room.players.host.immunityLeft = MAX_IMMUNITY;
      room.phase = 'lobby';
    } else {
      startFreshRound(room, nextModeId, body.customQuestions, nextQCount);
    }
    broadcast(room);
    return sendJson(res, 200, { room: serializeRoom(room, actor.player.id) });
  }

  // POST /api/rooms/:code/switch-mode (Host-only!)
  if (action === 'switch-mode') {
    if (actor.role !== 'host') {
      return sendJson(res, 403, { error: 'Only the host can switch modes.' });
    }
    if (room.startTimer) {
      clearTimeout(room.startTimer);
      room.startTimer = null;
    }
    room.startingAt = null;
    room.selectedModeId = room.modeId;
    room.phase = 'picker';
    broadcast(room);
    return sendJson(res, 200, { room: serializeRoom(room, actor.player.id) });
  }

  // POST /api/rooms/:code/leave
  if (action === 'leave') {
    if (room.startTimer) {
      clearTimeout(room.startTimer);
      room.startTimer = null;
    }
    if (actor.role === 'host') {
      room.phase = 'closed';
      broadcast(room);
      // Keep briefly for SSE clients to receive 'closed'
      setTimeout(() => rooms.delete(room.code), 5000);
    } else {
      room.players.guest = null;
      room.startingAt = null;
      if (room.phase !== 'closed') {
        room.phase = 'lobby';
      }
      broadcast(room);
    }
    return sendJson(res, 200, { ok: true });
  }

  return sendJson(res, 404, { error: 'Unknown room action' });
}

// Periodic cleanup of stale rooms
setInterval(() => {
  const cutoff = Date.now() - ROOM_TTL_MS;
  for (const [code, room] of rooms.entries()) {
    if (room.updatedAt < cutoff) {
      if (room.startTimer) clearTimeout(room.startTimer);
      rooms.delete(code);
    }
  }
}, 15 * 60 * 1000).unref();

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (urlObj.pathname.startsWith('/api/')) {
    handleApi(req, res, urlObj).catch((err) => {
      console.error('API error:', err);
      if (!res.headersSent) sendJson(res, 500, { error: 'Internal server error' });
    });
    return;
  }

  serveStatic(req, res, decodeURIComponent(urlObj.pathname));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Vibe Check running at http://localhost:${PORT}`);
});
