/* Animations for the three systems. Each block runs only where its markup exists:
   [data-os-field]  the 72 agents around the router (home, /ai-ops/ hero)
   [data-os-scene]  a request travelling through the AI Ops (home)
   #osMap           the six-step walkthrough (/ai-ops/)
   [data-loop]      payment and tracking scenes (home, /payment-bridge/, /ad-tracking/)
   The markup already shows the finished state, so nothing is lost without this file. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // run `enter` / `leave` as an element scrolls in and out of view
  const watch = (el, enter, leave) => new IntersectionObserver(([en]) => (en.isIntersecting ? enter() : leave?.()), { threshold: .35 }).observe(el);
  // timers that can all be cancelled together
  const clock = () => {
    let ids = [];
    return { at: (ms, fn) => ids.push(setTimeout(fn, ms)), clear: () => { ids.forEach(clearTimeout); ids = []; } };
  };

  /* ---------- AI Ops: the field of agents ---------- */
  const TEAMS = [['Reports', 300, 72], ['Ads', 500, 178], ['SEO', 500, 396], ['Email', 300, 502], ['Shop', 100, 396], ['Sales', 100, 178]];
  const CORE = [300, 287], RING = 54, PER_TEAM = 12;

  const buildField = svg => {
    const spoke = ([, x, y]) => {
      const dx = x - CORE[0], dy = y - CORE[1], d = Math.hypot(dx, dy);
      const from = [CORE[0] + dx / d * 54, CORE[1] + dy / d * 54], to = [x - dx / d * (RING + 12), y - dy / d * (RING + 12)];
      return `M${from.map(n => n.toFixed(1))} L${to.map(n => n.toFixed(1))}`;
    };
    const edges = [`M0 ${CORE[1]} H246`, `M354 ${CORE[1]} H600`];
    const dots = Array.from({ length: PER_TEAM }, (_, i) => {
      const a = i / PER_TEAM * Math.PI * 2;
      return `<circle class="dot" cx="${(Math.cos(a) * RING).toFixed(1)}" cy="${(Math.sin(a) * RING).toFixed(1)}" r="6"/>`;
    }).join('');
    svg.innerHTML = `
      ${edges.map(d => `<path class="wire edge" d="${d}"/>`).join('')}
      ${TEAMS.map(t => `<path class="wire" d="${spoke(t)}"/>`).join('')}
      ${edges.map((d, i) => `<path class="live edge" data-edge="${i}" pathLength="1" d="${d}"/>`).join('')}
      ${TEAMS.map(t => `<path class="live" data-spoke="${t[0]}" pathLength="1" d="${spoke(t)}"/>`).join('')}
      <circle class="halo" cx="${CORE[0]}" cy="${CORE[1]}" r="66"/>
      <circle class="core" cx="${CORE[0]}" cy="${CORE[1]}" r="52"/>
      <text class="core-t" x="${CORE[0]}" y="${CORE[1] + 7}">Router</text>
      <g>${TEAMS.map(([n, x, y]) => `<g class="team" data-team="${n}" transform="translate(${x} ${y})"><g class="ring">${dots}</g><text y="7">${n}</text></g>`).join('')}</g>
      <text class="name"></text>
      <circle class="pulse" r="9"/>`;

    const all = TEAMS.map(t => ({ t, el: $(`[data-team="${t[0]}"]`, svg) }));
    const name = $('.name', svg), pulse = $('.pulse', svg);
    return {
      reset() {
        svg.classList.remove('busy');
        $$('.on', svg).forEach(e => e.classList.remove('on'));
        $$('.pick', svg).forEach(e => e.classList.remove('pick'));
      },
      edge: i => $(`[data-edge="${i}"]`, svg).classList.add('on'),
      move(from, to, ms) {
        pulse.animate([
          { transform: `translate(${from[0]}px, ${from[1]}px)`, opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .85 },
          { transform: `translate(${to[0]}px, ${to[1]}px)`, opacity: 0 },
        ], { duration: ms, easing: 'cubic-bezier(.5, 0, .3, 1)' });
      },
      // the router looks through every agent: a wave of light runs round the teams
      scan: () => all.forEach(({ el }, i) => $$('.dot', el).forEach((d, j) =>
        d.animate([{ opacity: .34 }, { opacity: 1, fill: '#c1ff72' }, { opacity: .34 }], { duration: 420, delay: i * 130 + j * 14 }))),
      pick(team, agent, dot = 3) {
        const { t, el } = all.find(a => a.t[0] === team);
        svg.classList.add('busy');
        $(`[data-spoke="${team}"]`, svg).classList.add('on');
        el.classList.add('on');
        $$('.dot', el)[dot].classList.add('pick');
        name.setAttribute('x', t[1]);
        name.setAttribute('y', t[2] + RING + 34);
        name.textContent = agent;
        name.classList.add('on');
      },
      spot: team => { const t = all.find(a => a.t[0] === team).t; return [t[1], t[2]]; },
    };
  };

  /* ---------- AI Ops: hero field on /ai-ops/, one agent after another ---------- */
  $$('[data-os-field="tour"]').forEach(svg => {
    const field = buildField(svg), time = clock();
    const TOUR = [['Ads', 'Daily briefing'], ['SEO', 'Meta titles'], ['Email', 'Campaign staging'], ['Shop', 'Shop QA'], ['Sales', 'Call scoring'], ['Reports', 'Weekly report']];
    if (reduce) { field.pick(...TOUR[0]); return; }
    let i = 0;
    const next = () => {
      const [team, agent] = TOUR[i++ % TOUR.length];
      field.reset();
      field.scan();
      time.at(1100, () => field.move(CORE, field.spot(team), 700));
      time.at(1600, () => field.pick(team, agent, i * 5 % PER_TEAM));
      time.at(4200, next);
    };
    watch(svg, () => { time.clear(); next(); }, time.clear);
  });

  /* ---------- AI Ops: a request travelling through the system (home) ---------- */
  $$('[data-os-scene]').forEach(scene => {
    const field = buildField($('.os-field', scene));
    const asks = $$('.os-ask', scene.closest('.os'));
    const say = $('.os-bubble', scene), out = $('.os-out', scene), outText = $('span', out), lamps = $$('.os-signal li', scene);
    const time = clock();
    const REQUESTS = [
      { say: "How did yesterday's ads do?", team: 'Ads', agent: 'Ad briefing agent', lamp: 0, out: ['Answer posted in Slack'] },
      { say: 'Write new meta titles for the winter collection.', team: 'SEO', agent: 'Meta title agent', lamp: 1, out: ['Draft waiting for your yes', 'Approved by your team'] },
      { say: 'Can we raise the budget on our best campaign?', team: 'Ads', agent: 'Ad budget agent', lamp: 2, out: ['Numbers ready, you make the change'] },
    ];
    let current = 0, picked = false, started = false;

    const finish = r => {
      lamps.forEach((l, i) => l.classList.toggle('on', i === r.lamp));
      outText.textContent = r.out.at(-1);
      out.classList.remove('off');
    };
    const play = (i, auto) => {
      const r = REQUESTS[current = i];
      time.clear();
      field.reset();
      asks.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
      if (reduce) { say.textContent = r.say; field.pick(r.team, r.agent); finish(r); return; }

      const spot = field.spot(r.team);
      scene.classList.add('is-reset');
      lamps.forEach(l => l.classList.remove('on'));
      out.classList.add('off');
      time.at(450, () => { say.textContent = r.say; scene.classList.remove('is-reset'); });
      time.at(1300, () => { field.edge(0); field.move([0, CORE[1]], CORE, 700); });
      time.at(1950, field.scan);
      time.at(3000, () => field.move(CORE, spot, 650));
      time.at(3450, () => field.pick(r.team, r.agent));
      time.at(5000, () => field.move(spot, CORE, 600));
      time.at(5550, () => { field.edge(1); field.move(CORE, [600, CORE[1]], 700); });
      time.at(6150, () => lamps[r.lamp].classList.add('on'));
      time.at(6700, () => { outText.textContent = r.out[0]; out.classList.remove('off'); });
      if (r.out[1]) time.at(8300, () => finish(r));
      // shows all three once, then rests; picking one stops the tour
      if (auto && i < REQUESTS.length - 1) time.at(r.out[1] ? 10800 : 9600, () => play(i + 1, true));
    };

    asks.forEach((b, i) => b.addEventListener('click', () => { picked = true; play(i); }));
    if (reduce) { play(0); return; }
    watch(scene, () => { if (!started && !picked) { started = true; play(0, true); } });
  });

  /* ---------- payment + tracking: play the data-loop phases, then rest on the last one ----------
     Each phase is name:milliseconds, plus :screen:step for the payment journey. */
  $$('[data-loop]').forEach(el => {
    if (reduce) return;
    const phases = el.dataset.loop.split(' ').map(p => p.split(':')), steps = $$('.pay-steps li', el), time = clock();
    const show = ([name, , screen, step]) => {
      el.dataset.phase = name;
      if (screen) el.dataset.screen = screen;
      steps.forEach((li, i) => { li.classList.toggle('done', i < step); li.classList.toggle('now', i === step - 1); });
    };
    const run = left => {
      let t = 0;
      phases.forEach(p => { time.at(t, () => show(p)); t += +p[1]; });
      if (left > 1) time.at(t, () => run(left - 1));
    };
    watch(el, () => { time.clear(); run(3); }, () => { time.clear(); show(phases.at(-1)); });
  });

  /* ---------- AI Ops: the six-step walkthrough (/ai-ops/) ---------- */
  // Pick a request and watch it pass through the six steps. Plays once when the map scrolls
  // into view and again on each pick; with reduced motion the finished state shows straight away.
  const osMap = $('#osMap');
  if (osMap) {
    const OS_REQUESTS = [
      {
        lamp: 2, ask: 'How did the ads for Client A do yesterday?', job: 'Daily ad check', agent: 'Ad briefing agent',
        task: 'Ad briefing for Client A', work: "Compares yesterday's results and flags what changed.",
        level: 'Green: answers alone', rule: 'It only reads data, so the answer goes straight back to your team.',
        result: 'Briefing saved to the task',
      },
      {
        lamp: 1, ask: 'Rewrite the meta titles for the winter collection of Client A.', job: 'Meta title rewrite', agent: 'Meta title agent',
        task: 'New meta titles for Client A', work: 'Drafts new titles from the keywords and the client profile.',
        level: 'Amber: a person approves', rule: 'The draft waits in Slack until someone on your team says yes.',
        result: 'Approved titles saved to the task',
      },
      {
        lamp: 0, ask: 'Can we raise the budget on the best campaign of Client A?', job: 'Budget question', agent: 'Ad budget agent',
        task: 'Budget check for Client A', work: 'Prepares the numbers and a recommendation.',
        level: 'Red: a person does it', rule: 'Spend changes and client messages are never left to an agent.',
        result: 'Numbers and decision saved to the task',
      },
    ];
    const nodes = $$('.os-node', osMap);
    const lamps = $$('.os-lamps i', osMap);
    const asks = $$('.os-ask');
    const okLabel = $('[data-os="ok"]', osMap);
    let osTimers = [];

    const osShow = n => nodes.forEach((node, i) => {
      node.classList.toggle('wait', i > n);
      node.classList.toggle('now', i === n);
    });
    const osAsking = on => {
      nodes[2].classList.toggle('asking', on);
      okLabel.textContent = on ? 'Waiting for approval' : 'Approved';
    };
    const osPlay = () => {
      osTimers.forEach(clearTimeout);
      osTimers = [];
      if (reduce) return;
      osAsking(true);
      osShow(0);
      // the approval step gets a longer beat: first the question, then the yes
      [1100, 2200, 4200, 5500, 7000].forEach((t, i) => osTimers.push(setTimeout(osShow, t, i + 1)));
      osTimers.push(setTimeout(osAsking, 3300, false), setTimeout(osShow, 8400, nodes.length));
    };

    asks.forEach((btn, i) => btn.addEventListener('click', () => {
      const { lamp, ...text } = OS_REQUESTS[i];
      asks.forEach(b => b.setAttribute('aria-pressed', b === btn));
      Object.entries(text).forEach(([key, value]) => ($(`[data-os="${key}"]`, osMap).textContent = value));
      lamps.forEach((l, j) => l.classList.toggle('on', j === lamp));
      osPlay();
    }));

    new IntersectionObserver(([en], obs) => {
      if (!en.isIntersecting) return;
      obs.disconnect();
      if (!osTimers.length) osPlay();
    }, { rootMargin: '0px 0px -35% 0px' }).observe(osMap);
  }
})();
