(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const enc = new TextEncoder();
  const LOCK = window.CMS_LOCK;

  /* ---------- silver tray (generated SVG) ---------- */
  (function drawTray() {
    const svg = $('#tray');
    const NS = 'http://www.w3.org/2000/svg';
    const cx = 200, cy = 200, rx = 186, ry = 178;
    let s = `
      <defs>
        <linearGradient id="silver" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#f4f4f2"/><stop offset=".18" stop-color="#9c9c98"/>
          <stop offset=".35" stop-color="#e6e6e2"/><stop offset=".55" stop-color="#6f6f6b"/>
          <stop offset=".75" stop-color="#d4d4cf"/><stop offset="1" stop-color="#5d5d59"/>
        </linearGradient>
        <radialGradient id="bead" cx="35%" cy="30%" r="70%">
          <stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#a9a9a4"/><stop offset="1" stop-color="#4a4a46"/>
        </radialGradient>
        <radialGradient id="plate" cx="45%" cy="40%" r="65%">
          <stop offset="0" stop-color="#5c5c5a"/><stop offset=".55" stop-color="#2b2b2a"/><stop offset="1" stop-color="#121212"/>
        </radialGradient>
        <linearGradient id="shine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx + 6}" ry="${ry + 6}" fill="#2a2a28"/>`;
    // scalloped ornate rim
    const N = 44;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      const big = i % 4 === 0;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${big ? 15 : 11}" fill="url(#bead)" stroke="#3b3b38" stroke-width="1"/>`;
      if (big) s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="none" stroke="#3b3b38" stroke-width="1.2" opacity=".8"/>`;
    }
    s += `
      <ellipse cx="${cx}" cy="${cy}" rx="${rx - 8}" ry="${ry - 8}" fill="url(#silver)" stroke="#3a3a37" stroke-width="1.5"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx - 22}" ry="${ry - 22}" fill="none" stroke="#f1f1ee" stroke-width="2" opacity=".65"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx - 26}" ry="${ry - 26}" fill="none" stroke="#3a3a37" stroke-width="1.2" stroke-dasharray="2 4"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx - 34}" ry="${ry - 34}" fill="url(#plate)" stroke="#1b1b1a" stroke-width="2"/>
      <ellipse cx="${cx - 30}" cy="${cy - 40}" rx="${rx - 70}" ry="${ry - 90}" fill="url(#shine)"/>`;
    svg.innerHTML = s;
  })();

  /* ---------- quiz ---------- */
  const QUESTIONS = [
    {
      id: 'q1',
      q: "명뜰이가 '명뜰이'가 된 사연은?",
      opts: [
        "여행 떠나는 날, '명가의 뜰'에 같이 갈 사람을 모집하다가 여자 꼬시려는 남자로 오해받아서",
        "'명가의 뜰'에서 혼자 3인분을 시켜 먹어서",
        "'명가의 뜰' 사장님이랑 똑 닮았다는 소리를 들어서",
        "숙소 주소를 '명가의 뜰'로 잘못 알려줘서 다 같이 헤매서",
      ],
    },
    {
      id: 'q2',
      q: '나나의 본명은?',
      opts: ['홍지연', '나지연', '홍나연', '김나나'],
    },
    {
      id: 'q3',
      q: "더블이가 '더블이'가 된 사연은?",
      opts: [
        '밍밍이와 커플로 오해받아 넓은 방을 배정받고, 결국 혼자 더블룸을 쓰게 돼서',
        '뭐든 곱빼기(더블)로 시켜 먹어서',
        '야시장에서 똑같은 코끼리 바지를 두 번 사서',
        '썽태우를 두 번이나 반대 방향으로 타서',
      ],
    },
  ];
  const WRONG = [
    '땡! 2019년 치앙마이 다녀온 거 맞죠?',
    '그럴듯했지만 아니에요. 기억을 더듬어 봐요',
    '아깝다! 하나 지웠으니 다시 골라 봐요',
    '이 정도면 일부러 틀리는 거죠?',
  ];
  const ROMAN = ['I', 'II', 'III'];
  const answers = [];
  let qi = 0, wrongCount = 0;

  const sha = async (t) => {
    const b = await crypto.subtle.digest('SHA-256', enc.encode(t));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function renderProgress() {
    $('#quizProgress').innerHTML = ROMAN.map((r, i) =>
      `<span class="${i < qi ? 'done' : i === qi ? 'on' : ''}">${r}</span>`).join('');
  }
  function renderQuestion() {
    renderProgress();
    const Q = QUESTIONS[qi];
    const body = $('#quizBody');
    body.innerHTML = `<p class="q-text">${Q.q}</p><div class="q-opts"></div>`;
    const box = $('.q-opts', body);
    shuffle(Q.opts).forEach((text, i) => {
      const b = document.createElement('button');
      b.className = 'q-opt';
      b.innerHTML = `<b>${'abcd'[i]})</b><span></span>`;
      b.querySelector('span').textContent = text;
      b.addEventListener('click', () => choose(b, text));
      box.appendChild(b);
    });
    $('#quizFeedback').textContent = '';
  }
  let busy = false;
  async function choose(btn, text) {
    if (busy) return;
    busy = true;
    const Q = QUESTIONS[qi];
    const ok = (await sha(`${LOCK.salt}:${Q.id}:${text.trim()}`)) === LOCK.hashes[Q.id];
    if (!ok) {
      btn.classList.add('wrong');
      $('#quizFeedback').textContent = WRONG[wrongCount++ % WRONG.length];
      busy = false;
      return;
    }
    btn.classList.add('right');
    answers[qi] = text.trim();
    const stamp = $('#stamp');
    stamp.classList.remove('show'); void stamp.offsetWidth; stamp.classList.add('show');
    $('#quizFeedback').textContent = qi < 2 ? '정답! 다음 암호로 넘어갈게요' : '확인 완료. 어서 오세요, 멤버님';
    await wait(1100);
    stamp.classList.remove('show');
    qi++;
    busy = false;
    if (qi < QUESTIONS.length) renderQuestion();
    else unlock();
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- decrypt address ---------- */
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function decryptAddress(pass) {
    const v = LOCK.vault;
    const base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(v.s), iterations: v.it, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(v.iv) }, key, b64(v.ct));
    return JSON.parse(new TextDecoder().decode(pt));
  }

  let ADDR = null;
  async function unlock() {
    try {
      ADDR = await decryptAddress(answers.join('|'));
      sessionStorage.setItem('cms-pass', answers.join('|'));
    } catch (e) { console.warn('decrypt failed', e); }
    $('#quiz').hidden = true;
    openEnvelope();
  }

  /* ---------- open envelope -> invitation ---------- */
  async function openEnvelope(fast) {
    fillAddress();
    if (!fast) {
      $('#sceneHint').textContent = '';
      $('#envelope').classList.add('open');
      await wait(2300);
    }
    $('#scene').classList.add('gone');
    document.body.classList.remove('is-sealed');
    const inv = $('#invite');
    inv.hidden = false;
    inv.classList.add('show');
    window.scrollTo(0, 0);
    setupReveal();
    setupSignPad();
  }

  $('#sealBtn').addEventListener('click', () => {
    $('#quiz').hidden = false;
    qi = 0; answers.length = 0; renderQuestion();
  });
  $('#quiz').addEventListener('click', (e) => { if (e.target.id === 'quiz') $('#quiz').hidden = true; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('#quiz').hidden = true; });

  /* returning visitor in same tab: skip quiz */
  (async () => {
    const p = sessionStorage.getItem('cms-pass');
    if (!p) return;
    try { ADDR = await decryptAddress(p); openEnvelope(true); } catch (_) { sessionStorage.removeItem('cms-pass'); }
  })();

  /* ---------- I. date ---------- */
  const EVENT = { title: '여정의 집들이 · Chiang Mai Society', start: '20270102T050000Z', end: '20270102T090000Z' };
  (function dday() {
    const target = new Date('2027-01-02T14:00:00+09:00');
    const now = new Date();
    const kst = (d) => new Date(d.getTime() + 9 * 3600e3).toISOString().slice(0, 10);
    const days = Math.round((new Date(kst(target)) - new Date(kst(now))) / 864e5);
    $('#dday').textContent = days > 0 ? `D-${days}, 레드 아이템 준비할 시간!` : days === 0 ? '바로 오늘이에요!' : '즐거웠어요, 또 만나요!';
  })();
  function calDetails() {
    return '드레스코드: 레드\n메뉴: 양고기 스테이크, 토마토 파스타, 회\n준비물: 맑은 정신과 건강한 마음';
  }
  function fillAddress() {
    const full = ADDR ? `${ADDR.road}, ${ADDR.unit}` : '';
    if (ADDR) {
      $('#addrRoad').textContent = ADDR.road;
      $('#addrUnit').textContent = ADDR.unit;
      $('#naverBtn').href = `https://map.naver.com/p/search/${encodeURIComponent(ADDR.query)}`;
      $('#kakaoBtn').href = `https://map.kakao.com/link/search/${encodeURIComponent(ADDR.query)}`;
    } else {
      $('#addrRoad').textContent = '주소를 불러오지 못했어요';
      $('#addrUnit').textContent = '여정에게 물어봐 주세요';
    }
    const g = new URL('https://calendar.google.com/calendar/render');
    g.searchParams.set('action', 'TEMPLATE');
    g.searchParams.set('text', EVENT.title);
    g.searchParams.set('dates', `${EVENT.start}/${EVENT.end}`);
    g.searchParams.set('details', calDetails());
    if (full) g.searchParams.set('location', full);
    $('#gcalBtn').href = g.toString();
    $('#icsBtn').onclick = () => {
      const esc = (t) => t.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Chiang Mai Society//Invite//KO', 'BEGIN:VEVENT',
        `UID:housewarming-2027@cms`, `DTSTAMP:20261225T000000Z`, `DTSTART:${EVENT.start}`, `DTEND:${EVENT.end}`,
        `SUMMARY:${esc(EVENT.title)}`, `DESCRIPTION:${esc(calDetails())}`, full ? `LOCATION:${esc(full)}` : '',
        'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      a.download = 'housewarming-2027.ics';
      a.click();
    };
    $('#copyBtn').onclick = async () => {
      if (!full) return;
      try { await navigator.clipboard.writeText(full); $('#copyBtn').textContent = '복사 완료!'; }
      catch (_) { prompt('주소를 복사하세요', full); }
      setTimeout(() => ($('#copyBtn').textContent = '주소 복사'), 1600);
    };
  }

  /* ---------- III. dress code ---------- */
  const REDS = ['립스틱', '니트·상의', '스커트·바지', '양말', '액세서리', '네일', '머리끈·모자', '전신 레드'];
  const RED_MSG = {
    '전신 레드': '전신 레드라니, 오늘의 주인공 예약!',
    '양말': '보일 듯 말 듯 양말 레드, 센스 인정',
    '립스틱': '립 하나로 끝내는 미니멀 레드, 좋아요',
  };
  const redPicks = new Set();
  REDS.forEach((r) => {
    const c = document.createElement('button');
    c.className = 'chip'; c.textContent = r; c.setAttribute('aria-pressed', 'false');
    c.addEventListener('click', () => {
      redPicks.has(r) ? redPicks.delete(r) : redPicks.add(r);
      c.classList.toggle('on'); c.setAttribute('aria-pressed', c.classList.contains('on'));
      $('#redMsg').textContent = !redPicks.size ? '' : RED_MSG[r] && redPicks.has(r) ? RED_MSG[r] : `레드 ${[...redPicks].join(', ')}로 입장 확인!`;
    });
    $('#redChips').appendChild(c);
  });

  /* ---------- IV. menu ---------- */
  const DISHES = [
    { ko: '양고기 스테이크', fr: 'Lamb Steak' },
    { ko: '토마토 파스타', fr: 'Pomodoro' },
    { ko: '회', fr: 'Sashimi' },
  ];
  let fav = null;
  DISHES.forEach((d) => {
    const li = document.createElement('li');
    li.className = 'dish';
    li.innerHTML = `<span class="dish-name"></span><span class="dish-dots"></span><span class="dish-fr"></span><button class="heart" aria-pressed="false">♡</button>`;
    li.querySelector('.dish-name').textContent = d.ko;
    li.querySelector('.dish-fr').textContent = d.fr;
    const h = li.querySelector('.heart');
    h.setAttribute('aria-label', `${d.ko} 제일 기대돼요`);
    h.addEventListener('click', () => {
      document.querySelectorAll('.heart').forEach((x) => { x.classList.remove('on'); x.textContent = '♡'; x.setAttribute('aria-pressed', 'false'); });
      if (fav === d.ko) { fav = null; return; }
      fav = d.ko; h.classList.add('on'); h.textContent = '♥'; h.setAttribute('aria-pressed', 'true');
    });
    $('#dishes').appendChild(li);
  });

  /* ---------- V. signature ---------- */
  let signed = false, padReady = false;
  function setupSignPad() {
    if (padReady) return; padReady = true;
    const cv = $('#signPad'), ctx = cv.getContext('2d');
    const fit = () => {
      const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      const img = signed ? cv.toDataURL() : null;
      cv.width = r.width * dpr; cv.height = r.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 2.6; ctx.strokeStyle = '#1b1414';
      if (img) { const im = new Image(); im.onload = () => ctx.drawImage(im, 0, 0, r.width, r.height); im.src = img; }
    };
    fit(); addEventListener('resize', fit);
    let drawing = false, last = null;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener('pointerdown', (e) => { drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const p = pos(e);
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      last = p;
      if (!signed) { signed = true; $('#signPh').style.display = 'none'; }
    });
    const end = () => (drawing = false);
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    $('#signClear').addEventListener('click', () => {
      ctx.clearRect(0, 0, cv.width, cv.height); signed = false; $('#signPh').style.display = '';
    });
  }

  /* ---------- reveal on scroll ---------- */
  function setupReveal() {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  }

  /* ---------- ticket ---------- */
  function memberNo(name) {
    let h = 7; for (const ch of name) h = (h * 31 + ch.codePointAt(0)) % 997;
    return `No. 2019-${String(h).padStart(3, '0')}`;
  }
  function wrapLines(ctx, text, maxW) {
    const out = []; let line = '';
    for (const ch of text) { if (ctx.measureText(line + ch).width > maxW && line) { out.push(line); line = ch; } else line += ch; }
    if (line) out.push(line); return out;
  }
  async function drawTicket(name) {
    await Promise.all([
      document.fonts.load('64px "Pinyon Script"'), document.fonts.load('40px "UnifrakturMaguntia"'),
      document.fonts.load('24px "Special Elite"'), document.fonts.load('700 40px "Gowun Batang"'),
      document.fonts.load('40px "Nanum Pen Script"'),
    ]);
    const W = 720, H = 1320, cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    // paper
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#f2eadb'); g.addColorStop(1, '#e3d6bb');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(90,70,40,${Math.random() * 0.06})`; c.fillRect(Math.random() * W, Math.random() * H, 1.4, 1.4); }
    // frames
    c.strokeStyle = '#5a0f0c'; c.lineWidth = 2; c.strokeRect(28, 28, W - 56, H - 56);
    c.lineWidth = 1; c.strokeRect(40, 40, W - 80, H - 80);
    // perforation + notches
    const py = 330;
    c.fillStyle = '#0d0b0b';
    c.beginPath(); c.arc(0, py, 26, 0, Math.PI * 2); c.arc(W, py, 26, 0, Math.PI * 2); c.fill();
    c.setLineDash([3, 10]); c.lineWidth = 3; c.strokeStyle = '#5a0f0c';
    c.beginPath(); c.moveTo(50, py); c.lineTo(W - 50, py); c.stroke(); c.setLineDash([]);
    c.textAlign = 'center';
    // header
    c.fillStyle = '#5a0f0c'; c.font = '120px "Pinyon Script"'; c.fillText('Private', W / 2, 170);
    c.font = '30px "Special Elite"'; c.fillStyle = '#3a2b22'; c.fillText('M E M B E R   A C C E S S', W / 2, 228);
    c.font = '22px "Special Elite"'; c.fillStyle = '#7b6e5f'; c.fillText(memberNo(name), W / 2, 280);
    // society
    c.fillStyle = '#1b1414'; c.font = '54px "UnifrakturMaguntia"'; c.fillText('Chiang Mai Society', W / 2, 420);
    c.font = '20px "Special Elite"'; c.fillStyle = '#7b6e5f'; c.fillText('EST. 2019  ·  HOUSEWARMING 2027', W / 2, 460);
    // oval frame w/ seal
    c.save(); c.translate(W / 2, 600);
    c.strokeStyle = '#8a8a86'; c.lineWidth = 10; c.beginPath(); c.ellipse(0, 0, 92, 112, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#5a5a56'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 80, 100, 0, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; c.fillStyle = '#9c9c98'; c.beginPath(); c.arc(Math.cos(a) * 100, Math.sin(a) * 121, 6, 0, Math.PI * 2); c.fill(); }
    c.restore();
    await new Promise((res) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${document.getElementById('sealArt').parentNode.outerHTML}<use href="#sealArt"/></svg>`;
      const im = new Image(); im.onload = () => { c.drawImage(im, W / 2 - 75, 525, 150, 150); res(); }; im.onerror = res;
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
    // name
    c.fillStyle = '#5a0f0c'; c.font = '22px "Special Elite"'; c.fillText('ADMIT ONE', W / 2, 770);
    c.fillStyle = '#1b1414'; c.font = '700 64px "Gowun Batang"'; c.fillText(name, W / 2, 848);
    // details
    const rows = [
      ['DATE', '2027. 1. 2 SAT  2PM'],
      ['ROOM', ADDR ? ADDR.unit.replace('호', '') : '-'],
      ['RED', redPicks.size ? [...redPicks].join(', ') : '당일 공개'],
      ['MENU', fav ? `${fav} ♥` : '전부 다 기대 중'],
    ];
    let y = 920;
    rows.forEach(([k, v]) => {
      c.textAlign = 'left'; c.font = '22px "Special Elite"'; c.fillStyle = '#7b6e5f'; c.fillText(k, 96, y);
      c.textAlign = 'right'; c.font = '700 28px "Gowun Batang"'; c.fillStyle = '#1b1414';
      const lines = wrapLines(c, v, 420); lines.forEach((ln, i) => c.fillText(ln, W - 96, y + i * 36));
      c.strokeStyle = 'rgba(90,15,12,.25)'; c.lineWidth = 1; c.setLineDash([2, 6]);
      y += 36 * (lines.length - 1);
      c.beginPath(); c.moveTo(96, y + 16); c.lineTo(W - 96, y + 16); c.stroke(); c.setLineDash([]);
      y += 58;
    });
    // signature
    c.textAlign = 'left'; c.font = '22px "Special Elite"'; c.fillStyle = '#7b6e5f'; c.fillText('PLEDGE', 96, y + 20);
    if (signed) {
      const sp = $('#signPad');
      const sw = 300, sh = sw * sp.height / sp.width;
      c.drawImage(sp, W - 96 - sw, y - 30, sw, Math.min(sh, 120));
    } else {
      c.textAlign = 'right'; c.font = '40px "Nanum Pen Script"'; c.fillStyle = '#8e1b17'; c.fillText('맑은 정신 지참 약속!', W - 96, y + 24);
    }
    // footer
    c.textAlign = 'center'; c.font = '20px "Special Elite"'; c.fillStyle = '#5a0f0c';
    c.fillText('HOSTED BY 여정  ·  DRESS CODE RED', W / 2, H - 70);
    return cv;
  }

  let ticketBlob = null;
  $('#ticketForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('#guestName').value.trim();
    if (!name) return;
    const cv = await drawTicket(name);
    const url = cv.toDataURL('image/png');
    $('#ticketImg').src = url;
    $('#ticketOut').hidden = false;
    ticketBlob = await new Promise((r) => cv.toBlob(r, 'image/png'));
    const file = new File([ticketBlob], 'chiangmai-society-ticket.png', { type: 'image/png' });
    $('#shareTicket').hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
    $('#shareTicket').onclick = () => navigator.share({ files: [file], title: 'Chiang Mai Society 입장권' }).catch(() => {});
    $('#saveTicket').onclick = () => { const a = document.createElement('a'); a.href = url; a.download = 'chiangmai-society-ticket.png'; a.click(); };
    $('#ticketOut').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();
