/* The AI Ops office on /ai-ops/: a top-down pixel office drawn on one canvas, no image files.
   One job at a time goes router -> team -> your desk. The picker, Pause button and captions are normal HTML.
   Agents wear a visor with a lime light; the person ("You") has a face. Everything is measured in map pixels
   (W x H) and scaled up, so to move furniture change its numbers in "the office plan" below.
   office.webp is a still of this scene, shown until the script runs. */
(() => {
  const box = document.querySelector('.office');
  if (!box) return;
  const $ = s => box.querySelector(s), $$ = s => [...box.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const W = 720, H = 360, HALL = 197; // HALL: the line agents walk along
  const LIME = '#c1ff72', AMBER = '#ffb84d', RED = '#ff6b5e', INK = '#f3f0e8', K = '#0d0d0c';

  /* lamp colours follow the traffic light: lime = the agent answers, amber = you approve, red = you do it */
  const JOBS = [
    { team: 'Ads', ask: "Check yesterday's ads", work: 'Compares the numbers and notes what changed.', doc: 'Ad briefing', end: ['Posted in Slack', LIME] },
    { team: 'SEO', ask: 'Rewrite the meta titles', work: 'Finds the missing keywords and drafts new titles.', doc: 'New meta titles', wait: 'Waiting for your yes', end: ['You approved it', LIME] },
    { team: 'Email', ask: "Prepare Friday's campaign", work: 'Sets the campaign up, ready for review.', doc: 'Friday campaign', wait: 'Waiting for your yes', end: ['You approved it', LIME] },
    { team: 'Shop', ask: 'Check the new products', work: 'Goes through every new product.', doc: 'Shop check', end: ['Posted in Slack', LIME] },
    { team: 'Sales', ask: "Score today's sales calls", work: 'Goes through the calls and scores each one.', doc: 'Call scores', end: ['Posted in Slack', LIME] },
    { team: 'Reports', ask: 'Draft the monthly report', work: 'Collects the numbers and writes the draft.', doc: 'Monthly report', end: ['You send it to the client', RED] },
  ];

  /* ---------- pixel helpers ---------- */
  const pen = g => (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const sheet = (w, h, draw) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    draw(pen(g), g);
    return c;
  };
  // a dark line around a sprite, so it stands out from the floor
  const outlined = c => sheet(c.width, c.height, (p, g) => {
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([x, y]) => g.drawImage(c, x, y));
    g.globalCompositeOperation = 'source-in';
    p('#12110f', 0, 0, c.width, c.height);
    g.globalCompositeOperation = 'source-over';
    g.drawImage(c, 0, 0);
  });
  // same "random" numbers on every visit
  const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- people ---------- */
  const COATS = [['#7b8272', '#5c6355', '#939a89'], ['#757b80', '#575d62', '#8d9398'], ['#8a8071', '#696155', '#a39887']];
  const SHELL = ['#dcd8cc', '#aba799', '#f3f0e8'];
  const made = {};
  // dir: down | up | right | left; step: 0 stands, 1 and 2 walk; hold: carries a page or a box
  const figure = (who, dir, step = 0, hold = '') => made[[who, dir, step, hold]] ||= dir === 'left'
    ? sheet(24, 36, (p, g) => { g.scale(-1, 1); g.drawImage(figure(who, 'right', step, hold), -24, 0); })
    : outlined(sheet(24, 36, p => {
      const human = who === 'you', [coat, dark, lit] = human ? ['#e6dcc6', '#bfb399', '#f6efdf'] : COATS[who];
      const [skin, skinD] = human ? ['#c98f63', '#a8714a'] : [SHELL[0], SHELL[1]];
      const hair = '#2b1d15', hairL = '#46301f', leg = human ? '#3c4250' : '#34342f', legD = human ? '#2d323d' : '#272723';
      const y = step ? 1 : 2; // the body rises a little mid-step
      if (dir === 'right') {
        const [a, b] = step === 1 ? [6, 13] : step === 2 ? [7, 12] : [9, 10];
        p(legD, a, 25, 4, 7); p('#171714', a, 32, 5, 2);
        p(leg, b, 25, 4, 7); p('#1d1d1a', b, 32, 5, 2);
        p(coat, 8, y + 14, 8, 10); p(dark, 8, y + 14, 2, 10); p(lit, 14, y + 15, 1, 8);
        p(skin, 7, y + 3, 10, 9); p(skin, 8, y + 2, 8, 1); p(skinD, 8, y + 12, 8, 1); p(skinD, 10, y + 13, 4, 1);
        if (human) { p(hair, 7, y + 1, 9, 3); p(hair, 6, y + 3, 5, 7); p(K, 14, y + 7, 1, 1); }
        else { p(SHELL[2], 9, y + 2, 5, 1); p('#4b4c45', 7, y + 5, 4, 7); p('#171815', 13, y + 5, 4, 6); p('#33352f', 13, y + 5, 4, 1); p(LIME, 13, y + 7, 4, 1); p('#86847a', 10, y + 6, 2, 3); }
        if (hold) { p(dark, 11, y + 16, 6, 3); page(p, hold, 16, y + 13); } else { const s = step === 1 ? 2 : step === 2 ? -2 : 0; p(dark, 11 + s, y + 15, 3, 7); p(skin, 11 + s, y + 22, 3, 2); }
        return;
      }
      const [l, r] = step === 1 ? [-2, 0] : step === 2 ? [0, -2] : [0, 0];
      p(leg, 7, 25, 4, 7 + l); p('#1d1d1a', 7, 32 + l, 4, 2);
      p(legD, 13, 25, 4, 7 + r); p('#171714', 13, 32 + r, 4, 2);
      p(dark, 4, y + 15, 2, 8 + l); p(dark, 18, y + 15, 2, 8 + r); p(skin, 4, y + 23 + l, 2, 2); p(skin, 18, y + 23 + r, 2, 2);
      p(coat, 6, y + 14, 12, 10); p(lit, 6, y + 14, 12, 1); p(dark, 16, y + 15, 2, 9); p(dark, 6, y + 23, 12, 1);
      p(skinD, 10, y + 12, 4, 2);
      p(skin, 7, y + 3, 10, 9); p(skin, 8, y + 2, 8, 1); p(skinD, 8, y + 12, 8, 1); p(skinD, 16, y + 4, 1, 8);
      if (dir === 'up') {
        if (human) { p(hair, 7, y + 1, 10, 10); p(hairL, 9, y + 2, 5, 1); }
        else { p('#4b4c45', 7, y + 5, 10, 7); p('#5c5d55', 7, y + 5, 10, 1); p('#3a3b35', 8, y + 12, 8, 1); p(SHELL[2], 9, y + 2, 5, 1); p('#86847a', 6, y + 6, 1, 3); p('#86847a', 17, y + 6, 1, 3); p(LIME, 8, y + 9, 8, 1); p(dark, 11, y + 15, 2, 8); }
        return;
      }
      if (human) { p(hair, 7, y + 1, 10, 3); p(hair, 6, y + 2, 2, 5); p(hair, 16, y + 2, 2, 5); p(hairL, 9, y + 1, 5, 1); p(hair, 9, y + 6, 2, 1); p(hair, 13, y + 6, 2, 1); p(K, 10, y + 7, 1, 1); p(K, 13, y + 7, 1, 1); p(skinD, 11, y + 10, 2, 1); p(dark, 11, y + 14, 2, 9); }
      else { p(SHELL[2], 9, y + 2, 5, 1); p('#86847a', 6, y + 6, 1, 3); p('#86847a', 17, y + 6, 1, 3); p('#171815', 8, y + 5, 8, 6); p('#33352f', 8, y + 5, 8, 1); p('#33352f', 8, y + 5, 1, 4); p(LIME, 9, y + 7, 6, 1); p('#23231f', 10, y + 14, 4, 4); p(LIME, 14, y + 17, 2, 1); }
      if (hold) { page(p, hold, 8, y + 16); p(skin, 6, y + 19, 2, 3); p(skin, 16, y + 19, 2, 3); }
    }));
  const page = (p, kind, x, y) => kind === 'box'
    ? (p('#a98a5c', x - 1, y - 1, 10, 9), p('#c3a473', x - 1, y - 1, 10, 2), p('#e6dcc6', x + 3, y - 1, 2, 9))
    : (p(INK, x, y, 8, 9), p('#8f8b7d', x + 1, y + 2, 5, 1), p('#8f8b7d', x + 1, y + 4, 6, 1), p('#6f9a3a', x + 1, y + 6, 4, 1));

  /* ---------- the office plan ---------- */
  const TEAMS = JOBS.map((j, i) => {
    const top = i < 3, left = 122 + (i % 3) * 146, x = left + 7, y = top ? 94 : 262;
    return { name: j.team, top, left, x, y, side: left + 125, mid: x + 48, lead: x + 24, floor: top ? y + 70 : y - 36 };
  });
  const YOU = [640, 108], MEET = [640, 174], ROUTER = [62, 124];
  const seatY = t => (t.top ? t.y + 58 : t.y + 6); // where the lead agent's feet are when it sits
  const walk = t => [[t.lead, seatY(t)], [t.mid, seatY(t)], [t.mid, HALL], [MEET[0], HALL], MEET];
  const strip = t => [[ROUTER[0], 141], [ROUTER[0], HALL], [t.mid, HALL], [t.mid, t.top ? t.y + 66 : t.y - 12]];
  const length = pts => pts.slice(1).reduce((n, [x, y], i) => n + Math.abs(x - pts[i][0]) + Math.abs(y - pts[i][1]), 0);
  const along = (pts, d) => { // point and direction after d pixels on a path
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.abs(bx - ax) + Math.abs(by - ay);
      if (d <= n || i === pts.length - 1) {
        const f = n ? Math.min(1, d / n) : 1;
        return { x: ax + (bx - ax) * f, y: ay + (by - ay) * f, dir: bx > ax ? 'right' : bx < ax ? 'left' : by > ay ? 'down' : 'up' };
      }
      d -= n;
    }
  };

  /* ---------- furniture ---------- */
  const plant = (p, x, y, tall = 0) => { // x, y = middle of the pot's foot
    p('#12110f', x - 6, y - 9, 12, 10); p('#8b8473', x - 5, y - 8, 10, 8); p('#a59d8a', x - 5, y - 8, 10, 2); p('#6b6558', x + 3, y - 6, 2, 6);
    const t = y - 9 - tall;
    [['#2f4a20', -9, -7, 18, 8], ['#2f4a20', -6, -14, 12, 10], ['#446b2b', -8, -6, 6, 5], ['#446b2b', 2, -8, 6, 6], ['#446b2b', -4, -13, 6, 8], ['#5d8f38', -7, -5, 3, 2], ['#5d8f38', 3, -7, 3, 2], ['#5d8f38', -3, -12, 3, 3], ['#78ad4a', 1, -10, 2, 2]].forEach(([c, a, b, w, h]) => p(c, x + a, t + b, w, h));
    if (tall) p('#5b4a35', x - 1, t + 1, 2, tall);
  };
  const chair = sheet(24, 24, p => {
    p('#12110f', 3, 1, 18, 15); p('#33342e', 4, 2, 16, 13); p('#44463d', 4, 2, 16, 2); p('#292a25', 6, 6, 12, 1); p('#292a25', 6, 9, 12, 1);
    p('#1c1c19', 10, 16, 4, 4); p('#1c1c19', 5, 20, 14, 2); p('#12110f', 5, 22, 2, 1); p('#12110f', 17, 22, 2, 1);
  });
  const monitorBack = (p, x, y) => { p('#12110f', x, y, 24, 15); p('#3b3c36', x + 1, y + 1, 22, 13); p('#4d4e46', x + 1, y + 1, 22, 1); p('#2a2b26', x + 8, y + 5, 8, 5); p('#24241f', x + 10, y + 15, 4, 3); };
  // four desks pushed together, as seen from above and slightly in front
  const pod = team => sheet(104, 66, p => {
    const o = 4, top = 12;
    p('#12110f', o - 1, top - 1, 98, 48); p('#b9b2a1', o, top, 96, 38); p('#cdc6b5', o, top, 96, 2); p('#a8a190', o + 47, top, 2, 38);
    p('#857e6e', o, top + 38, 96, 6); p('#6d6759', o, top + 43, 96, 1);
    [1, 92].forEach(x => { p('#12110f', o + x - 1, top + 44, 5, 9); p('#4c493f', o + x, top + 44, 3, 8); });
    p('#34352f', o + 2, top + 15, 92, 4); p('#4d4e46', o + 2, top + 15, 92, 1);
    [0, 48].forEach((d, n) => {
      monitorBack(p, o + 12 + d, top - 8);
      const x = o + 12 + d;
      p('#24241f', x + 10, top + 25, 4, 3); p('#12110f', x, top + 9, 24, 16); p('#3b3c36', x + 1, top + 10, 22, 14); // screen is painted live
      p('#2a2b26', x + 2, top + 30, 20, 5); p('#4d4e46', x + 3, top + 31, 18, 1); p('#4d4e46', x + 3, top + 33, 18, 1);
      p(INK, o + 3 + d, top + 24 + n, 6, 8); p('#8f8b7d', o + 4 + d, top + 26 + n, 4, 1); p('#8f8b7d', o + 4 + d, top + 28 + n, 3, 1);
      p(['#6f9a3a', '#d9a441', '#9b5d43'][(team + n) % 3], o + 39 + d, top + 27, 4, 5); p('#12110f', o + 40 + d, top + 27, 2, 1);
    });
    // a little of each team's own work on the desk
    const x = o + 39, y = top + 3;
    if (team === 2) [0, 48].forEach(d => { p(INK, x + d, y + 1, 7, 5); p('#8f8b7d', x + d + 1, y + 2, 2, 1); p('#8f8b7d', x + d + 4, y + 2, 2, 1); p('#8f8b7d', x + d + 3, y + 3, 1, 1); });
    else if (team === 3) [0, 48].forEach(d => { p('#a98a5c', x + d - 1, y - 1, 8, 8); p('#c3a473', x + d - 1, y - 1, 8, 2); p('#e6dcc6', x + d + 2, y - 1, 2, 8); });
    else if (team === 4) [0, 48].forEach(d => { p('#24241f', x + d, y, 7, 7); p('#b9b2a1', x + d + 2, y + 2, 3, 5); });
    else { p('#446b2b', x, y - 2, 6, 5); p('#5d8f38', x + 1, y - 2, 2, 2); p('#8b8473', x + 1, y + 3, 4, 4); p('#24241f', x + 48, y + 1, 6, 6); p('#d9a441', x + 49, y - 1, 1, 3); p(INK, x + 52, y - 2, 1, 4); }
  });
  const PODS = TEAMS.map((_, i) => pod(i));

  // things beside each pod; x = middle, y = foot of the furniture
  const shelf = (p, x, y, w, h, fill) => {
    p('#12110f', x - w / 2 - 1, y - h - 1, w + 2, h + 2); p('#5b5446', x - w / 2, y - h, w, h); p('#776e5c', x - w / 2, y - h, w, 2);
    for (let r = y - h + 4; r < y - 8; r += 13) { p('#24211b', x - w / 2 + 2, r, w - 4, 11); fill(x - w / 2 + 2, r, w - 4, 11); }
  };
  const books = (p, roll) => (x, y, w, h) => {
    const C = ['#8f8b7d', '#6f9a3a', '#b9b2a1', '#7d5a3c', '#55604a', '#a39887', '#4f5860'];
    for (let i = x + 1; i < x + w - 2;) { const n = 2 + (roll() * 2 | 0), up = roll() * 3 | 0; if (roll() > .12) p(C[roll() * C.length | 0], i, y + 1 + up, n, h - 1 - up); i += n + (roll() > .8 ? 1 : 0); }
  };

  /* ---------- the empty building, drawn once ---------- */
  const building = sheet(W, H, (p, g) => {
    const roll = dice(77);
    p('#141412', 0, 0, W, H);
    // floor boards
    for (let x = 6; x < W - 6; x += 8) {
      let y = 58 - (roll() * 40 | 0);
      while (y < H - 6) {
        const n = 46 + (roll() * 50 | 0), a = Math.max(58, y), b = Math.min(H - 6, y + n);
        p(['#453c30', '#493f33', '#41382d', '#4d4336'][roll() * 4 | 0], x, a, 8, b - a);
        p('#382f26', x, b - 1, 8, 1);
        if (roll() > .5) p('#51473a', x + 2 + (roll() * 4 | 0), a + 4, 1, Math.max(0, b - a - 14));
        y += n;
      }
      p('#3a3128', x, 58, 1, H - 64);
    }
    // stone floor in the router room and carpet in your office
    for (let y = 58; y < H - 6; y += 16) for (let x = 6; x < 118; x += 16) { p(roll() > .5 ? '#34342f' : '#373731', x, y, 16, 16); p('#2b2b26', x, y, 16, 1); p('#2b2b26', x, y, 1, 16); }
    for (let y = 58; y < H - 6; y += 4) for (let x = 567; x < W - 6; x += 4) p(((x + y) / 4 | 0) % 2 ? '#3a3d35' : '#373a32', x, y, 4, 4);
    p('#141412', 0, H - 6, W, 6); p('#141412', W - 6, 0, 6, H); p('#3a3730', 6, H - 6, W - 12, 1);
    // back wall
    p('#57534a', 6, 6, W - 12, 4); p('#34322c', 6, 10, W - 12, 48); p('#3b3932', 6, 10, W - 12, 2);
    for (let x = 6; x < W - 6; x += 24) p('#2e2c27', x, 12, 1, 42);
    p('#25231f', 6, 53, W - 12, 5); p('#4a473e', 6, 53, W - 12, 1);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(6, 58, W - 12, 5);
    // rugs under the pods, woven like the ones in a real open office
    TEAMS.forEach(t => {
      const x = t.x - 6, y = t.y - 10, w = 108, h = 76;
      p('#2c2d28', x, y, w, h); p('#3c3e36', x + 1, y + 1, w - 2, h - 2); p('#31332c', x + 2, y + 2, w - 4, h - 4);
      for (let a = 0; a < w - 6; a += 2) for (let b = 0; b < h - 6; b += 8) p('#3b3d35', x + 3 + a, y + 3 + b + (a / 2 % 8 < 4 ? a / 2 % 4 : 3 - a / 2 % 4), 1, 2);
    });
    // team displays on the wall above, screens are painted live
    TEAMS.filter(t => t.top).forEach(t => { p('#12110f', t.mid - 33, 16, 66, 34); p('#4d4e46', t.mid - 32, 17, 64, 32); p('#1c1c19', t.mid - 31, 18, 62, 30); });
    // router room: server racks
    [26, 54, 82].forEach(x => { p('#12110f', x - 13, 20, 26, 54); p('#2a2b27', x - 12, 21, 24, 52); p('#4d4e46', x - 12, 21, 24, 2); p('#1a1b18', x - 10, 25, 20, 45); for (let y = 27; y < 68; y += 5) { p('#33352f', x - 9, y, 18, 3); p('#232420', x - 4, y + 1, 11, 1); } });
    plant(p, 106, 76, 6);
    // walls between router room, teams and your office, with a wide doorway at the hall
    [[58, 108], [228, 126]].forEach(([y, h]) => { p('#12110f', 116, y, 7, h); p('#57534a', 117, y, 5, h); p('#6b665a', 117, y, 1, h); if (y < 100) { p('#34322c', 117, y + h - 14, 5, 14); } });
    // your window: the city at night
    p('#12110f', 584, 13, 112, 38); p('#57534a', 585, 14, 110, 36); p('#10141a', 587, 16, 106, 32);
    for (let x = 587; x < 693;) { const w = 7 + (roll() * 9 | 0), h = 8 + (roll() * 18 | 0), e = Math.min(w, 693 - x); p(roll() > .5 ? '#1c232b' : '#232b34', x, 48 - h, e, h); for (let a = x + 1; a < x + e - 1; a += 2) for (let b = 48 - h + 2; b < 47; b += 3) if (roll() > .68) p(roll() > .85 ? LIME : '#d9c58f', a, b); x += w; }
    [622, 658].forEach(x => p('#57534a', x, 16, 2, 32));
    // rugs and seats
    p('#24261f', 588, 88, 104, 84); p('#4a5040', 590, 90, 100, 80); p('#3f4437', 593, 93, 94, 74);
    p('#24261f', 590, 268, 100, 62); p('#524a3d', 592, 270, 96, 58); p('#494236', 595, 273, 90, 52);
    plant(p, 580, 82, 8); plant(p, 702, 82, 8); plant(p, 702, 348, 4); plant(p, 580, 348);
    // sofa and low table
    p('#12110f', 607, 271, 66, 25); p('#6d7264', 608, 272, 64, 11); p('#858b7a', 608, 272, 64, 2); p('#5c6154', 612, 283, 56, 9); p('#6d7264', 612, 283, 27, 7); p('#6d7264', 641, 283, 27, 7); p('#4a4f43', 608, 280, 5, 14); p('#4a4f43', 667, 280, 5, 14);
    p('#12110f', 621, 303, 38, 17); p('#b9b2a1', 622, 304, 36, 11); p('#cdc6b5', 622, 304, 36, 1); p('#857e6e', 622, 315, 36, 4); p(INK, 628, 306, 9, 6); p('#6f9a3a', 646, 307, 4, 4);
    // knowledge base
    const fill = books(p, roll);
    [28, 62, 96].forEach(x => shelf(p, x, 302, 32, 46, fill));
    p('#12110f', 40, 323, 44, 19); p('#b9b2a1', 41, 324, 42, 11); p('#cdc6b5', 41, 324, 42, 1); p('#857e6e', 41, 335, 42, 6); p(INK, 47, 326, 10, 6); p('#8f8b7d', 52, 326, 1, 6); p('#7d5a3c', 66, 327, 9, 5); p('#6f9a3a', 67, 325, 8, 2);
    plant(p, 18, 348); plant(p, 106, 348);
    // along the front wall
    [[258, 350], [404, 350], [548, 350]].forEach(([x, y]) => plant(p, x, y));
    // ads: campaign board, seo: search terminal, email: letter rack
    const ads = TEAMS[0].side; p('#12110f', ads - 17, 20, 34, 38); p('#e6e1d4', ads - 16, 21, 32, 36);
    [['#6f9a3a', 0], ['#d9a441', 1], ['#8f8b7d', 2]].forEach(([c, n]) => { p('#bdb7a6', ads - 14 + n * 10, 24, 8, 1); for (let r = 0; r < 4 - n; r++) p(c, ads - 14 + n * 10, 28 + r * 7, 8, 5); });
    const seo = TEAMS[1].side; p('#12110f', seo - 13, 22, 26, 52); p('#4d4e46', seo - 12, 23, 24, 50); p('#1c1c19', seo - 10, 25, 20, 32); p('#34352f', seo - 12, 62, 24, 11);
    const mail = TEAMS[2].side; shelf(p, mail, 74, 34, 50, (x, y, w) => { for (let i = 0; i < 3; i++) { p('#3b372e', x + i * 10 + 9, y, 1, 11); if (roll() > .25) { p(INK, x + i * 10 + 1, y + 5, 7, 5); p('#8f8b7d', x + i * 10 + 3, y + 6, 3, 1); } } });
    g.fillStyle = 'rgba(0,0,0,.28)'; [[seo - 13, 74, 26], [mail - 18, 75, 36], [13, 74, 82]].forEach(([x, y, w]) => g.fillRect(x, y, w, 3));
  });

  /* ---------- live screens ---------- */
  const screen = (p, team, x, y, w, h, t, on, n = 0) => {
    const a = on ? LIME : '#8fae62', b = on ? '#6f9a3a' : '#4f5f3a', c = on ? INK : '#8f8b7d';
    p(on ? '#1a2411' : '#171a13', x, y, w, h);
    const s = t / 1000 + n * 1.7;
    if (team === 0) { const step = w > 40 ? 6 : 3; for (let i = 0, k = 0; i + step <= w - 1; i += step, k++) { const v = Math.max(2, Math.round((h - 3) * (.5 + .42 * Math.sin(s * .9 + k * 1.3)))); p(k === 3 ? AMBER : k % 2 ? b : a, x + 1 + i, y + h - 1 - v, step - 1, v); } }
    if (team === 1) { p(c, x + 1, y + 1, w - 2, 2); const row = (s * .8 | 0) % Math.floor((h - 5) / 3); for (let r = 0; r < Math.floor((h - 5) / 3); r++) p(r === row ? a : b, x + 1, y + 5 + r * 3, Math.round((w - 3) * [.9, .6, .75, .5, .85, .65, .8, .55, .7][r % 9]), r === row ? 2 : 1); }
    if (team === 2) { const off = (s * 4 | 0) % 5; for (let r = -1; r < h / 5; r++) { const q = y + 1 + r * 5 + 5 - off; if (q < y + 1 || q + 3 > y + h) continue; p(c, x + 1, q, 4, 3); p(b, x + 2, q, 2, 1); p(r % 2 ? a : b, x + 7, q + 1, Math.round((w - 9) * (r % 3 ? .9 : .6)), 1); } }
    if (team === 3) { const cols = Math.floor((w - 1) / 5), rows = Math.floor((h - 1) / 5), done = (s * 3 | 0) % (cols * rows + 4); for (let i = 0; i < cols * rows; i++) p(i < done ? a : '#3d4335', x + 1 + (i % cols) * 5, y + 1 + Math.floor(i / cols) * 5, 4, 4); }
    if (team === 4) for (let i = 1; i < w - 1; i += 2) { const v = Math.max(1, Math.round((h - 3) * Math.abs(Math.sin(i * .9 + s * 5) * Math.sin(i * .23 + s * 1.4)))); p(i / w < (s * .2) % 1 ? a : b, x + i, y + Math.round((h - v) / 2), 1, v); }
    if (team === 5) { const lines = (s * 1.5 | 0) % 9; for (let r = 0; r < Math.min(lines, (h - 3) / 2); r++) p(r ? c : a, x + 2, y + 1 + r * 2, Math.round((w / 2 - 2) * (r % 3 === 2 ? .5 : .9)), 1); for (let i = 0; i < w / 2 - 2; i++) { const v = Math.round((h - 4) * (.25 + .6 * i / (w / 2) + .12 * Math.sin(i * 1.4))); p(a, x + (w >> 1) + 1 + i, y + h - 2 - v, 1, 2); } }
  };

  /* ---------- canvas, camera and text ---------- */
  const canvas = $('canvas'), ctx = canvas.getContext('2d'), map = $('.of-map');
  const actors = document.createElement('canvas');
  actors.width = W; actors.height = H;
  const ag = actors.getContext('2d'), ap = pen(ag);
  let S = 1, k = 1, viewW = W, cam = 0, floor = null;
  const FONT = '"Inter Tight", system-ui, sans-serif', HEAD = '"Bricolage Grotesque", "Inter Tight", sans-serif';

  const paintFloor = () => { // building + light + names on the floor, at screen sharpness
    floor = document.createElement('canvas');
    floor.width = W * k; floor.height = H * k;
    const g = floor.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.scale(k, k);
    g.drawImage(building, 0, 0);
    g.lineJoin = 'round';
    g.beginPath();
    [[[ROUTER[0], 141], [ROUTER[0], HALL], [MEET[0], HALL], [MEET[0], 174]], ...TEAMS.slice(0, 3).map((t, i) => [[t.mid, t.y + 66], [t.mid, TEAMS[i + 3].y - 12]])]
      .forEach(pts => pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))));
    g.strokeStyle = 'rgba(243,240,232,.2)'; g.lineWidth = 2; g.stroke();
    const pool = (x, y, r, c) => { const l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, c); l.addColorStop(1, 'rgba(255,236,200,0)'); g.fillStyle = l; g.fillRect(x - r, y - r, r * 2, r * 2); };
    [...TEAMS.map(t => [t.mid, t.y + 26]), ROUTER, [640, 130], [640, 300], [62, 300]].forEach(([x, y]) => pool(x, y, 96, 'rgba(255,236,200,.13)'));
    g.fillStyle = 'rgba(243,240,232,.62)';
    g.textBaseline = 'middle';
    g.font = `600 ${Math.max(11, 17 / S)}px ${HEAD}`;
    g.textAlign = 'right';
    TEAMS.forEach(t => g.fillText(t.name, t.x + 101, t.top ? t.y + 79 : t.y - 43));
    g.textAlign = 'center';
    g.fillText('Your office', 640, 250);
    g.fillText('Knowledge', 62, 242);
  };
  const line = (g, pts, colour, w) => { g.strokeStyle = colour; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  const fit = () => {
    const w = map.clientWidth;
    if (!w) return;
    S = Math.max(w / W, innerHeight < 500 ? 0 : 1.42); // upright phones show part of the office and follow the job
    viewW = w / S;
    k = Math.min(4, Math.ceil(S * Math.min(devicePixelRatio || 1, 3)));
    canvas.width = Math.round(viewW * k); canvas.height = H * k;
    map.style.height = `${H * S}px`;
    paintFloor();
    cam = null;
    draw();
  };
  const within = (x, w) => Math.max(cam + 5 + w / 2, Math.min(cam + viewW - 5 - w / 2, x));
  const tag = (x, y, text, dot, on) => { // name above a head; y = bottom edge
    const f = 13 / S, h = 21 / S;
    ctx.font = `600 ${f}px ${FONT}`;
    const w = ctx.measureText(text).width + 27 / S, l = within(x, w) - w / 2;
    ctx.fillStyle = on ? LIME : 'rgba(13,13,12,.86)';
    ctx.beginPath(); ctx.roundRect(l, y - h, w, h, h / 2); ctx.fill();
    ctx.fillStyle = on ? '#3f6b12' : dot;
    ctx.beginPath(); ctx.arc(l + 11 / S, y - h / 2, 3.6 / S, 0, 7); ctx.fill();
    ctx.fillStyle = on ? K : INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(text, l + 19 / S, y - h / 2 + .6 / S);
  };
  const card = (x, y, title, state, up) => { // speech card; the tip touches x, y. up = the card sits above
    const pad = 13 / S, h = (state ? 58 : 34) / S, tip = 7 / S;
    ctx.font = `600 ${15 / S}px ${FONT}`;
    let w = ctx.measureText(title).width;
    if (state) { ctx.font = `600 ${13 / S}px ${FONT}`; w = Math.max(w, ctx.measureText(state[0]).width + 15 / S); }
    w += pad * 2;
    const l = within(x, w) - w / 2, t = up ? y - tip - h : y + tip, e = up ? t + h : t;
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.roundRect(l, t, w, h, 10 / S); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - tip, e); ctx.lineTo(x, y); ctx.lineTo(x + tip, e); ctx.fill();
    ctx.fillStyle = K; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = `600 ${15 / S}px ${FONT}`; ctx.fillText(title, l + pad, t + (state ? 19 : 17.5) / S);
    if (!state) return;
    ctx.fillStyle = { [LIME]: '#4f8a12', [AMBER]: '#b56a00', [RED]: '#c2352a' }[state[1]];
    ctx.beginPath(); ctx.arc(l + pad + 4 / S, t + 40 / S, 4 / S, 0, 7); ctx.fill();
    ctx.font = `600 ${13 / S}px ${FONT}`; ctx.fillText(state[0], l + pad + 15 / S, t + 40.5 / S);
  };

  /* ---------- the story: one job, five phases ---------- */
  const SPEED = 150; // map pixels a second
  const PHASES = ['ask', 'route', 'work', 'walk', 'desk'], STEP = { ask: 0, route: 1, work: 2, walk: 3, desk: 3 };
  let job = 0, phase = 'ask', since = 0, now = 0, home = null; // home: the last agent, on its way back
  const time = () => ({ ask: 1900, route: 1300, work: 3200, walk: length(walk(TEAMS[job])) / SPEED * 1000, desk: JOBS[job].wait ? 4600 : 3200 })[phase];
  const buttons = $$('[data-room]'), steps = $$('.of-steps li'), who = $('[data-of="who"]'), say = $('[data-of="say"]');
  const result = () => { const j = JOBS[job]; return j.wait && !reduce && now - since < 2300 ? [j.wait, AMBER] : j.end; };
  let told = '';
  const tell = () => {
    const j = JOBS[job], [state] = result();
    const text = { ask: `A request comes in: “${j.ask}”`, route: `The router sends it to the ${j.team} agent.`, work: j.work, walk: 'On the way to your desk.', desk: `${j.doc}: ${reduce && j.wait ? 'waited for your yes, then ' : ''}${state[0].toLowerCase()}${state.slice(1)}.` }[phase];
    if (told === job + text) return;
    told = job + text;
    say.textContent = text;
    who.textContent = phase === 'ask' || phase === 'route' ? 'Router' : `${j.team} agent`;
    box.dataset.phase = phase;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === job));
    steps.forEach((li, i) => { li.classList.toggle('done', i < STEP[phase] || phase === 'desk'); li.classList.toggle('now', i === STEP[phase]); });
  };
  const start = i => { job = i; phase = reduce ? 'desk' : 'ask'; since = now; tell(); };
  const tick = () => {
    if (now - since < time()) return;
    since = now;
    const next = PHASES[PHASES.indexOf(phase) + 1];
    if (next) phase = next; else { home = { team: job, from: now }; job = (job + 1) % JOBS.length; phase = 'ask'; }
  };

  /* ---------- one frame ---------- */
  const stride = d => [0, 1, 0, 2][(d / 9 | 0) % 4];
  const draw = () => {
    if (!floor) return;
    const t = now, age = t - since, T = TEAMS[job], busy = phase === 'work' ? job : -1, lit = phase === 'ask' ? -1 : job;
    const path = walk(T), list = [], put = (y, fn) => list.push([y, fn]);
    let mover = null;
    if (phase === 'walk') mover = { ...along(path, age / 1000 * SPEED), n: age / 1000 * SPEED };
    if (phase === 'desk') mover = { x: MEET[0], y: MEET[1], dir: 'up', n: 0 };
    let back = null;
    if (home) {
      const b = walk(TEAMS[home.team]).reverse(), d = (t - home.from) / 1000 * SPEED;
      if (d >= length(b)) home = null; else back = { ...along(b, d), n: d };
    }

    /* people and furniture, back to front */
    ag.clearRect(0, 0, W, H);
    const man = (img, x, y) => ag.drawImage(img, Math.round(x) - 12, Math.round(y) - 34);
    TEAMS.forEach((tm, i) => {
      const gone = (mover && i === job) || (home && home.team === i), on = i === lit;
      const type = n => (reduce ? 0 : Math.sin(t / 130 + i * 2 + n * 1.3) * Math.sin(t / 900 + n + i) > .55 ? 1 : 0);
      [0, 1].forEach(n => {
        const x = tm.lead + n * 48, coat = (i + n) % 3;
        put(tm.y - 2, () => { ag.drawImage(chair, x - 12, tm.y - 16); if (!(gone && !tm.top && !n)) man(figure(coat, 'down'), x, tm.y + 6 + type(n)); });
        put(tm.y + 58, () => { if (!(gone && tm.top && !n)) man(figure(tm.top && !n ? i % 3 : (coat + 1) % 3, 'up'), x, tm.y + 58 + type(n + 2)); ag.drawImage(chair, x - 12, tm.y + 41); });
      });
      put(tm.y + 44, () => {
        ag.drawImage(PODS[i], tm.x - 4, tm.y - 12);
        [0, 48].forEach((d, n) => screen(ap, i, tm.x + 14 + d, tm.y + 11, 20, 12, t, on, n));
      });
      if (tm.top) screen(ap, i, tm.mid - 30, 19, 60, 28, t, on, 2);
    });

    // the odd jobs beside the desks
    const [ads, seo, mail, shop, sales, rep] = TEAMS.map(x => x.side);
    put(112, () => { screen(ap, 1, seo - 9, 26, 18, 30, t, lit === 1, 4); man(figure(1, 'up'), seo, 112); });
    put(112, () => { man(figure(0, t / 3400 % 1 < .7 ? 'up' : 'down'), ads, 112); });
    put(114, () => { const b = t / 2600 % 1 < .6; man(figure(2, b ? 'up' : 'down', 0, b ? '' : 'page'), mail, 114); });
    put(290, () => shelf(ap, shop, 290, 34, 52, (x, y, w) => { [0, 10, 20].forEach((d, n) => { if ((n + y) % 4) { ap('#a98a5c', x + d + 1, y + 3, 8, 8); ap('#c3a473', x + d + 1, y + 3, 8, 2); ap('#e6dcc6', x + d + 4, y + 3, 2, 8); } }); }));
    put(328, () => { const b = t / 3000 % 1 < .5; man(figure(0, b ? 'up' : 'down', 0, b ? '' : 'box'), shop, 326); });
    put(318, () => { // sales: phone booth
      ap('#12110f', sales - 19, 238, 38, 82); ap('#57534a', sales - 18, 239, 36, 80); ap('#2a2b26', sales - 16, 244, 32, 73); ap('#33352e', sales - 16, 244, 32, 30);
      screen(ap, 4, sales - 9, 249, 18, 9, t, lit === 4, 3);
      man(figure(1, 'down'), sales, 313); ap('#12110f', sales - 8, 287, 2, 5); ap('#12110f', sales + 6, 287, 2, 5); ap('#12110f', sales - 7, 291, 4, 1);
      ag.fillStyle = 'rgba(200,225,205,.13)'; ag.fillRect(sales - 16, 244, 32, 73); ag.fillStyle = 'rgba(240,250,240,.16)';
      for (let q = 0; q < 26; q++) { ag.fillRect(sales - 14 + q, 270 - q, 3, 1); ag.fillRect(sales - 12 + q, 304 - q, 5, 1); }
    });
    put(292, () => { // reports: printer
      ap('#12110f', rep - 17, 252, 34, 41); ap('#57534a', rep - 16, 272, 32, 20); ap('#6b665a', rep - 16, 272, 32, 1); ap('#34322c', rep - 13, 281, 26, 1); ap('#b9b2a1', rep - 3, 277, 6, 1); ap('#b9b2a1', rep - 3, 286, 6, 1);
      ap('#b9b2a1', rep - 16, 253, 32, 19); ap('#cdc6b5', rep - 16, 253, 32, 3); ap('#24241f', rep - 11, 262, 22, 4); ap(lit === 5 ? LIME : '#6f9a3a', rep + 9, 258, 4, 2);
      const out = Math.round((t / 1800 % 1) * 9); ap(INK, rep - 8, 264, 16, out); if (out > 4) ap('#8f8b7d', rep - 6, 266, 10, 1);
    });
    put(328, () => man(figure(2, 'up'), rep, 326));

    // router and its counter
    put(100, () => man(figure(1, 'down'), ROUTER[0], ROUTER[1]));
    for (let a = 0; a < 3; a++) for (let b = 0; b < 9; b++) { const v = Math.sin(t / 300 + a * 5 + b * 2.4); ap(v > .2 ? LIME : '#4f5f3a', 26 + a * 28 + 6, 28 + b * 5); if (b % 3 === a) ap(v < 0 ? AMBER : '#5b4a2a', 26 + a * 28 + 4, 28 + b * 5); }
    put(136, () => {
      ap('#12110f', 17, 112, 90, 30); ap('#b9b2a1', 18, 113, 88, 12); ap('#cdc6b5', 18, 113, 88, 2); ap('#57534a', 18, 125, 88, 15); ap('#46433a', 18, 138, 88, 2);
      for (let x = 22; x < 104; x += 6) ap('#4d4a41', x, 127, 1, 11);
      ap(phase === 'ask' || phase === 'route' ? LIME : '#6f9a3a', 18, 125, 88, 1);
      ap('#12110f', 80, 102, 20, 14); ap('#3b3c36', 81, 103, 18, 12); ap(INK, 26, 116, 9, 6); ap('#8f8b7d', 27, 118, 6, 1);
    });

    // you
    put(98, () => { ap('#12110f', 627, 70, 26, 30); ap('#4a3527', 628, 71, 24, 28); ap('#5e4533', 628, 71, 24, 2); man(figure('you', 'down'), YOU[0], YOU[1]); });
    put(134, () => {
      ap('#12110f', 597, 101, 86, 34); ap('#7d6246', 598, 102, 84, 20); ap('#96785a', 598, 102, 84, 2); ap('#6d553c', 598, 111, 84, 1); ap('#5b4631', 598, 122, 84, 10); ap('#4a3827', 639, 123, 2, 8);
      ap('#24241f', 630, 101, 20, 12); ap('#4d4e46', 631, 102, 18, 10); ap('#8f8b7d', 639, 106, 2, 2);
      ap(INK, 608, 106, 9, 11); ap('#8f8b7d', 610, 109, 5, 1); ap('#8f8b7d', 610, 111, 5, 1); ap('#6f9a3a', 662, 108, 5, 6); ap('#d9c58f', 670, 98, 8, 5); ap('#24241f', 673, 103, 2, 8);
    });
    // glass wall of your office
    [[58, 170], [222, 352]].forEach(([a, b]) => put(b, () => {
      ap('#12110f', 560, a, 8, b - a); ap('#6b665a', 561, a, 6, b - a); ap('#8b8473', 561, a, 1, b - a);
      ag.fillStyle = 'rgba(190,225,200,.35)'; ag.fillRect(563, a + 2, 2, b - a - 4);
      for (let y = a + 26; y < b - 8; y += 28) ap('#57534a', 561, y, 6, 2);
      ap('#12110f', 559, b - 12, 10, 13); ap('#57534a', 560, b - 11, 8, 11);
    }));

    if (mover) put(mover.y - .5, () => man(figure(job % 3, mover.dir, phase === 'walk' ? stride(mover.n) : 0, 'page'), mover.x, mover.y));
    if (back) put(back.y - .5, () => man(figure(home.team % 3, back.dir, stride(back.n)), back.x, back.y));
    list.sort((a, b) => a[0] - b[0]).forEach(([, fn]) => fn());

    /* camera */
    const pulse = along(strip(T), Math.min(1, age / 1100) * length(strip(T)));
    const aim = { ask: ROUTER[0], route: pulse.x, work: T.mid + 14, walk: mover?.x, desk: MEET[0] }[phase] - viewW / 2;
    const goal = Math.max(0, Math.min(W - viewW, aim));
    cam = cam === null || reduce ? goal : cam + (goal - cam) * .09;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(floor, -Math.round(cam * k), 0);
    ctx.setTransform(k, 0, 0, k, -Math.round(cam * k), 0);

    /* light on the floor */
    if (lit >= 0) {
      ctx.fillStyle = 'rgba(193,255,114,.10)'; ctx.fillRect(T.x - 6, T.y - 10, 108, 76);
      ctx.strokeStyle = LIME; ctx.lineWidth = 1.4; ctx.strokeRect(T.x - 6, T.y - 10, 108, 76);
    }
    ctx.lineJoin = 'round';
    if (phase === 'route') {
      const pts = strip(T), n = length(pts), d = Math.min(1, age / 1100) * n;
      ctx.setLineDash([d, n]); line(ctx, pts, LIME, 2); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(193,255,114,.3)'; ctx.beginPath(); ctx.arc(pulse.x, pulse.y, 7, 0, 7); ctx.fill();
      ctx.fillStyle = LIME; ctx.beginPath(); ctx.arc(pulse.x, pulse.y, 3.4, 0, 7); ctx.fill();
    }
    if (phase === 'desk') {
      const g = reduce ? 1 : Math.min(1, age / 350), r = 56 * (1 - (1 - g) ** 3);
      ctx.beginPath(); ctx.arc(640, 130, r, 0, 7); ctx.fillStyle = 'rgba(243,240,232,.14)'; ctx.fill(); ctx.strokeStyle = 'rgba(243,240,232,.85)'; ctx.lineWidth = 1.2; ctx.stroke();
    }
    // soft shadow under anyone standing
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    [[ads, 112], [seo, 112], [mail, 114], [shop, 326], [rep, 326], mover && [mover.x, mover.y], back && [back.x, back.y]].forEach(s => { if (s) { ctx.beginPath(); ctx.ellipse(s[0], s[1] - .5, 9, 3, 0, 0, 7); ctx.fill(); } });
    ctx.drawImage(actors, 0, 0);

    /* names and speech */
    const seen = x => x > cam + 8 && x < cam + viewW - 8;
    if (seen(YOU[0])) tag(YOU[0], 69, 'You', LIME);
    if (seen(ROUTER[0])) tag(ROUTER[0], 87, 'Router', LIME);
    if (phase === 'ask') card(ROUTER[0], 85 - 21 / S, JOBS[job].ask, null, true);
    const label = `${T.name} agent`;
    if (busy >= 0) {
      const y = T.top ? T.y + 70 + 21 / S : T.y - 37;
      const x = T.lead - (S < 1.25 ? 34 : S < 1.6 ? 13 : 0); // small screens: keep clear of the name on the floor
      tag(x, y, label, LIME, true);
      const w = 60 / S, f = Math.min(1, age / time());
      ctx.fillStyle = 'rgba(13,13,12,.86)'; ctx.beginPath(); ctx.roundRect(x - w / 2 - 2 / S, y + 2 / S, w + 4 / S, 8 / S, 4 / S); ctx.fill();
      ctx.fillStyle = LIME; ctx.beginPath(); ctx.roundRect(x - w / 2, y + 4 / S, Math.max(4 / S, w * f), 4 / S, 2 / S); ctx.fill();
    }
    if (phase === 'walk') tag(mover.x, mover.y - 35, label, LIME, true);
    if (phase === 'desk') { tag(mover.x, mover.y - 35, label, LIME, true); card(MEET[0], MEET[1] + 4, JOBS[job].doc, result()); }
  };

  /* ---------- run only while it is on screen ---------- */
  let visible = false, held = false, last = 0, frame = 0;
  const pause = $('.of-pause');
  const loop = ms => {
    frame = requestAnimationFrame(loop);
    if (ms - last < 30) return;
    now += Math.min(100, ms - last);
    last = ms;
    tick(); tell(); draw();
  };
  const update = () => {
    cancelAnimationFrame(frame);
    if (visible && !held && !reduce) { last = performance.now(); frame = requestAnimationFrame(loop); }
  };
  const hold = on => { held = on; pause.textContent = on ? 'Play' : 'Pause'; update(); };
  const pick = i => { home = null; start(i); if (held) hold(false); draw(); };
  buttons.forEach((b, i) => b.addEventListener('click', () => pick(i)));
  pause.addEventListener('click', () => hold(!held));
  // clicking a team in the picture does the same as its button
  const teamAt = e => { const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / S + cam, y = (e.clientY - r.top) / S; return TEAMS.findIndex(t => x > t.left && x < t.left + 146 && (t.top ? y > 14 && y < HALL - 8 : y > HALL + 8)); };
  canvas.addEventListener('click', e => { const i = teamAt(e); if (i >= 0) pick(i); });
  canvas.addEventListener('pointermove', e => { canvas.style.cursor = teamAt(e) >= 0 ? 'pointer' : ''; });

  start(0);
  fit();
  box.classList.add('ready');
  document.fonts?.ready.then(() => { paintFloor(); draw(); });
  new ResizeObserver(() => { if (Math.abs(map.clientWidth / S - viewW) > .5) fit(); }).observe(map);
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; update(); }, { threshold: .1 }).observe(box);
})();
