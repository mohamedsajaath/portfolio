/*
  Drip: the site chatbot. No AI service and no server: it matches a question to the answers in
  drip-knowledge.js, searches the section catalog, and does a little arithmetic. Nothing leaves the browser.

  Add to a page:
    <link rel="stylesheet" href="../assets/chatbot/drip.css">
    <script src="../assets/chatbot/drip-knowledge.js" defer></script>
    <script src="../assets/chatbot/drip.js" defer></script>

  Parts: 1 text matching · 2 answers · 3 the mascot · 4 the chat panel
*/
(() => {
  const KB = window.DRIP_KB;
  if (!KB || window.Drip) return;

  const ROOT = new URL('../../', document.currentScript.src).href;
  const PAGE = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).pop() || 'home';
  const pageText = map => map[PAGE] || map.home;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const link = href => href.startsWith('~/') ? ROOT + href.slice(2) : href;
  const store = {
    get(k) { try { return JSON.parse(sessionStorage.getItem('drip:' + k)); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem('drip:' + k, JSON.stringify(v)); } catch { /* private mode */ } },
    del(k) { try { sessionStorage.removeItem('drip:' + k); } catch { /* private mode */ } }
  };

  /* =====================================================================
     1. Text matching
     ===================================================================== */
  const STOP = new Set('a an the is are am be was were to of in on at for and or with it its this that these those i im my me we our us you your u do does did can could would will shall should have has had get got if so as by from there please just some any really very also want need like tell about give let lets ive id youre dont ok okay good today tomorrow now again maybe next wie viel ein eine einen ist der die das ich fur mit und sie'.split(' '));
  // words that mean the same thing here, mapped to one
  const SAME = {
    price: 'prices pricing cost costs costing fee fees charge charges charged rate rates expensive cheap cheapest preis preise kosten kostet budget howmuch',
    duration: 'howlong timeline turnaround deadline weeks dauert dauer',
    store: 'shop shops stores website site webshop storefront onlineshop',
    build: 'create creating make making develop building built builds',
    call: 'meeting meet zoom calendly appointment schedule termin talk speak',
    contact: 'reach kontakt message',
    section: 'sections', speed: 'slow faster loading performance pagespeed optimisation optimization',
    work: 'works working arbeiten', review: 'reviews testimonials testimonial feedback',
    fix: 'fixes bug bugs broken repair issue issues error', plan: 'plans package packages subscription',
    project: 'projects portfolio', install: 'installed installation installing', certification: 'certifications certificates certificate certified badges badge',
    cancel: 'cancellation quit stop', hour: 'hours hourly hrs hr stunde stunden', app: 'apps application applications',
    edit: 'change changes customise customize customising customizing modify', agency: 'agencies agentur', client: 'clients customers customer',
    month: 'monthly months', team: 'colleagues staff', backup: 'backups', theme: 'themes template'
  };
  const CANON = {};
  Object.entries(SAME).forEach(([k, v]) => { CANON[k] = k; v.split(' ').forEach(w => (CANON[w] = k)); });

  const stem = w => w.length > 4 ? w.replace(/(ies)$/, 'y').replace(/([^s])s$/, '$1').replace(/(ing|ed)$/, '') : w;
  const clean = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/['’]/g, '')
    .replace(/\bhow much\b/g, 'howmuch').replace(/\bhow long\b/g, 'howlong')
    .replace(/(\d),(\d{3})/g, '$1$2').replace(/[^a-z0-9.]+/g, ' ').replace(/\.(?!\w)/g, ' ').trim();
  const words = s => clean(s).split(/\s+/).filter(Boolean);
  const canon = w => CANON[w] || CANON[stem(w)] || stem(w);
  const tokens = s => {
    const all = words(s).map(canon), key = all.filter(w => !STOP.has(w));
    return [...new Set(key.length ? key : all)];
  };

  // edit distance, with a swap of two letters counted as one mistake
  const distance = (a, b) => {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  };

  const byId = Object.fromEntries(KB.answers.map(a => [a.id, a]));
  const index = KB.answers.map(a => {
    const phrases = a.q.map(tokens);
    return { a, phrases, raw: new Set(a.q.map(q => words(q).join(' '))), vocab: new Set(phrases.flat()) };
  });
  const df = {};
  index.forEach(x => x.vocab.forEach(w => (df[w] = (df[w] || 0) + 1)));
  const idf = w => Math.log(1 + index.length / (df[w] || 1.5));
  const spellings = [...new Set([...Object.keys(df), ...Object.keys(CANON)])].filter(w => w.length > 3 && !/\d/.test(w));

  // fix a typo by moving the word to the closest one Drip knows
  const correct = (w, extra) => {
    if (df[w] || (extra && extra.has(w)) || w.length < 4 || /\d/.test(w) || STOP.has(w)) return w;
    const limit = w.length > 7 ? 2 : 1;
    let best = w, bestD = limit + 1;
    for (const s of spellings) {
      if (s[0] !== w[0]) continue;
      const d = distance(w, s);
      if (d < bestD) { bestD = d; best = s; }
    }
    return CANON[best] || best;
  };

  const sum = list => list.reduce((t, w) => t + idf(w), 0);
  const rank = (text, topic) => {
    const raw = words(text).join(' ');
    const q = [...new Set(tokens(text).map(w => correct(w, catalogWords())))];
    const total = sum(q);
    // words Drip has never seen make a match less certain
    const unknown = q.filter(w => !df[w] && !/\d/.test(w)).length / (q.length || 1) > .3 ? 1 : 0;
    return index.map(x => {
      if (x.raw.has(raw)) return { a: x.a, score: 2 };
      let best = 0;
      x.phrases.forEach(p => {
        const both = q.filter(w => p.includes(w));
        if (both.length) best = Math.max(best, 2 * sum(both) / (total + sum(p)));
      });
      const cover = sum(q.filter(w => x.vocab.has(w))) / total;
      let score = best * .72 + cover * .28;
      if (x.a.small && q.length > 3) score *= .6;
      score *= 1 - .16 * unknown;
      // a short follow-up stays on the subject
      if (topic && !unknown && x.a.topic === topic && q.length <= 3 && score > .25) score += .16;
      return { a: x.a, score };
    }).sort((m, n) => n.score - m.score);
  };

  /* =====================================================================
     2. Answers
     ===================================================================== */
  const money = v => '$' + Math.round(v).toLocaleString('en-US');

  /* ---------- section catalog (live prices) ---------- */
  let sectionIndex = null, sectionWords = null, catalogLoad = null;
  const catalog = () => window.SECTION_CATALOG;
  const loadCatalog = () => {
    if (catalog()) return Promise.resolve(true);
    return catalogLoad || (catalogLoad = new Promise(done => {
      const s = document.createElement('script');
      s.src = ROOT + 'shopify-sections/catalog.js';
      s.onload = () => done(true);
      s.onerror = () => { catalogLoad = null; done(false); };
      document.head.append(s);
    }));
  };
  const sale = () => {
    const x = catalog().sale;
    return x && x.active && !(x.ends && Date.now() > Date.parse(x.ends)) ? x : null;
  };
  const tierPrice = t => { const p = catalog().tiers[t].price, s = sale(); return s ? Math.floor(p * (1 - s.off)) : p; };
  const volume = n => { const s = sale(); return s && !s.stackWithVolume ? null : catalog().discounts.find(d => n >= d.min) || null; };

  const buildSections = () => {
    if (sectionIndex || !catalog()) return sectionIndex;
    const C = catalog();
    sectionIndex = C.sections.map(s => ({
      s, name: tokens(s.name + ' ' + s.id.replace(/-/g, ' ')), tag: tokens(s.tag), more: tokens(s.desc + ' ' + (s.features || []).join(' ')), cat: tokens(C.categories[s.cat])
    }));
    const n = {};
    sectionIndex.forEach(x => new Set([...x.name, ...x.tag, ...x.more, ...x.cat]).forEach(w => (n[w] = (n[w] || 0) + 1)));
    sectionWords = new Map(Object.entries(n).map(([w, c]) => [w, Math.log(1 + sectionIndex.length / c)]));
    return sectionIndex;
  };
  const catalogWords = () => (buildSections() ? sectionWords : null);
  const SECTION_NOISE = new Set('section find show search looking something look library shopify store build price there product page add one kind good best call need something which work app again what how brand order have who where when'.split(' ').map(canon));
  const searchSections = text => {
    if (!buildSections()) return { hits: [], strength: 0 };
    const q = tokens(text).map(w => correct(w, sectionWords)).filter(w => !SECTION_NOISE.has(w));
    if (!q.length) return { hits: [], strength: 0 };
    const w8 = w => sectionWords.get(w) || 3.5;
    const max = q.reduce((t, w) => t + w8(w), 0);
    const hits = sectionIndex.map(x => ({
      s: x.s,
      name: q.filter(w => x.name.includes(w)).length,
      score: q.reduce((t, w) => t + w8(w) * (x.name.includes(w) ? 1 : x.tag.includes(w) ? .5 : x.cat.includes(w) ? .4 : x.more.includes(w) ? .28 : 0), 0) / max
    })).filter(h => h.score > .24).sort((a, b) => b.score - a.score);
    return { hits, strength: hits.length ? hits[0].score : 0, named: hits.length ? hits[0].name : 0 };
  };
  const sectionCard = s => {
    const full = catalog().tiers[s.tier].price, now = tierPrice(s.tier);
    const img = s.img || `previews/${s.id}.svg`;
    return { type: 'section', name: s.name, text: s.tag, price: money(now), was: now < full ? money(full) : '', img: '~/shopify-sections/' + img, href: `~/shopify-sections/#s/${s.id}` };
  };

  /* ---------- answers worked out on the spot ---------- */
  const LIVE = {
    clock: a => {
      const t = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Colombo', hour: '2-digit', minute: '2-digit' }).format(new Date());
      return { ...a, say: [...a.say, `It's **${t}** there right now.`] };
    },
    sectionPrice: a => {
      if (!catalog()) return { ...a, say: ['Every section is a one-time price, installation included. The library page shows the current price on each card.'] };
      const p = Object.keys(catalog().tiers).map(tierPrice), s = sale(), d = [...catalog().discounts].reverse();
      const off = s && !s.stackWithVolume ? `The ${s.name} is on, so that's already ${Math.round(s.off * 100)}% off.`
        : 'The whole order gets cheaper as you add more: ' + d.map(x => `${Math.round(x.off * 100)}% off from ${x.min}`).join(', ') + '.';
      return { ...a, say: [`**${money(Math.min(...p))} to ${money(Math.max(...p))}** per section, depending on how complex it is. You pay once, and installation and styling are included.`, off] };
    }
  };

  const hoursReply = h => {
    const cost = h * KB.hourlyRate;
    const say = [`${h} ${h === 1 ? 'hour' : 'hours'} at ${money(KB.hourlyRate)} comes to **${money(cost)}**. That's a rough guide: Sajaath sends an itemised estimate with an hour cap before anything starts.`];
    const chips = [['How is it billed?', 'billing']];
    if (h <= KB.care.hours && cost > KB.care.price) { say.push(`If you need that every month, **Care** covers up to ${KB.care.hours} hours for ${money(KB.care.price)}.`); chips.unshift(['Tell me about Care', 'care']); }
    else if (h > KB.care.hours && h <= KB.growth.hours) { say.push(`If you need that every month, look at **Growth**: up to ${KB.growth.hours} hours for ${money(KB.growth.price)}, with any section from the library and replies within 24 hours.`); chips.unshift(['Tell me about Growth', 'growth']); }
    else if (h > KB.growth.hours) { say.push('That size of build gets quoted up front, so you know the number before you commit.'); chips.unshift(['How does it work?', 'process']); }
    return { id: 'calc-hours', topic: 'pricing', think: 'Doing the maths', say, acts: [{ label: 'Start a project', do: 'inquiry' }], chips };
  };
  const sectionCountReply = n => {
    const p = Object.keys(catalog().tiers).map(tierPrice), d = volume(n), k = n * (1 - (d ? d.off : 0));
    return {
      id: 'calc-sections', topic: 'sections', think: 'Doing the maths',
      say: [`${n} ${n === 1 ? 'section' : 'sections'} would be between **${money(k * Math.min(...p))}** and **${money(k * Math.max(...p))}**, depending on which you pick.` + (d ? ` That includes ${Math.round(d.off * 100)}% off the whole order.` : ''), 'One-time, with installation and styling included. Add them to your pack in the library to see the exact total.'],
      acts: [{ label: 'Browse the library', href: '~/shopify-sections/' }], chips: [['How does ordering work?', 'sec-order']]
    };
  };
  const storeReply = text => {
    const t = ' ' + words(text).join(' ') + ' ';
    const hit = KB.stores.find(([n]) => t.includes(' ' + words(n).join(' ') + ' '));
    return hit && { id: 'store', topic: 'work', think: `Looking up ${hit[0]}`, say: [`Yes, **${hit[0]}** is one of the brands Sajaath has worked with. The work: ${/^[A-Z]{2}/.test(hit[1]) ? hit[1] : hit[1].charAt(0).toLowerCase() + hit[1].slice(1)}.`], acts: [{ label: 'See the showcase', href: '~/#work' }], chips: [['Other stores', 'projects'], ['What do clients say?', 'reviews'], ['I want something similar', 'start']] };
  };
  const fallback = text => {
    const msg = encodeURIComponent(`Hi Sajaath, I have a question from your website: ${text}`);
    return {
      id: 'fallback', say: ["I don't have an answer for that one, and I'd rather not guess. Sajaath will know. I can pass your question along, word for word:"],
      acts: [{ label: 'Send on WhatsApp', href: `https://wa.me/${KB.contact.whatsapp}?text=${msg}` }, { label: 'Send by email', href: `mailto:${KB.contact.email}?subject=${encodeURIComponent('Question from your website')}&body=${msg}` }],
      chips: [['What can you help with?', 'help'], ['Rates and plans', 'pricing']]
    };
  };
  const sectionReply = (hits, sure) => ({
    id: 'section-search', topic: 'sections', think: 'Searching 100+ sections',
    say: [hits.length === 1 ? 'Found one that fits:' : sure ? 'Yes. These are the closest matches:' : 'The closest I found in the library:'],
    cards: hits.map(h => sectionCard(h.s)),
    chips: [['Will it fit my theme?', 'sec-compat'], ['How does ordering work?', 'sec-order'], ['None of these fit', 'sec-custom']]
  });

  const finish = a => {
    const out = a.live ? LIVE[a.live](a) : a;
    return { id: out.id, topic: out.topic, think: out.think, say: out.say, list: out.list, steps: out.steps, cards: out.cards, acts: out.acts, chips: out.chips };
  };
  const byAnswerId = id => finish(byId[id]);

  // memory for this chat: the current subject, the visitor's name, the last suggestion
  const memory = store.get('memory') || { topic: null, name: null, offer: null };

  const answerOne = text => {
    const raw = ' ' + words(text).join(' ') + ' ';
    // "I'm Anna" / "my name is Anna"
    const nm = text.match(/(?:my name is|my name's|call me|ich hei(?:ss|ß)e)\s+([\p{L}][\p{L}'-]{1,20})/iu) || text.match(/^(?:[Hh]i|[Hh]ey|[Hh]ello)?[,!\s]*(?:[Ii]['’]?m|[Ii] am|[Tt]his is)\s+(\p{Lu}[\p{L}'-]{1,20})[.!\s]*$/u);
    if (nm) {
      memory.name = nm[1].charAt(0).toUpperCase() + nm[1].slice(1);
      return { id: 'name', say: [`Nice to meet you, ${memory.name}. What can I help you with?`], chips: [['What does it cost?', 'pricing'], ['Help me pick a plan', 'pick'], ['Find a section', 'sections']] };
    }
    // "yes" takes up the last suggestion
    if (/^ (yes|yeah|yep|sure|ok|okay|please|yes please|go on|ja|more|tell me more) $/.test(raw)) return memory.offer ? resolve(memory.offer) : byAnswerId('help');
    if (/^ (no|nope|no thanks|nah|nein) $/.test(raw)) return { id: 'no', say: ['No problem. Ask me anything else whenever you like.'] };

    const rule = (KB.direct || []).find(([test, , pages]) => test.test(raw.trim()) && (!pages || pages.includes(PAGE)));
    if (rule) return byAnswerId(rule[1]);

    const hours = raw.match(/ (\d+(?:\.\d+)?) ?(?:hours?|hrs?|h|stunden) /);
    if (hours && +hours[1] > 0 && +hours[1] <= 400 && !/ (reply|respond|response|within) /.test(raw)) return hoursReply(+hours[1]);
    const count = raw.match(/ (\d+) (?:\w+ )?sections? /);
    if (count && +count[1] > 0 && +count[1] <= 110 && catalog()) return sectionCountReply(+count[1]);

    const st = storeReply(text);
    if (st) return st;

    const [top] = rank(text, memory.topic);
    const found = searchSections(text);
    const asksSection = / (sections?|slider|carousel|drawer|widget|banner|popup|gallery|quiz|something for|anything for) /.test(raw);
    const lean = asksSection ? .4 : PAGE === 'shopify-sections' ? .16 : .08;
    const searchWins = found.named > 0 && found.strength > (top.score < .35 ? .34 : .5) ? found.strength + lean > top.score && (asksSection || top.score < .9)
      : asksSection && found.strength > .3 && top.score < .62;
    if (searchWins && top.score < 1.5) return sectionReply(found.hits.filter((h, i) => i < 3 && h.score > found.strength * .7), found.strength > .62);
    if (top.score >= .44) return finish(top.a);
    if (found.strength > .55) return sectionReply(found.hits.slice(0, 3), false);
    return fallback(text);
  };

  // two questions in one message get two answers
  const answer = text => {
    const parts = text.split(/(?<=[?!.\n])\s+|\s+and also\s+/i).map(s => s.trim()).filter(s => tokens(s).some(w => !STOP.has(w)));
    if (parts.length < 2) return [answerOne(text)];
    const known = parts.slice(0, 4).map(answerOne).filter(r => r.id !== 'fallback' && !(byId[r.id] || {}).small);
    const unique = known.filter((r, i) => known.findIndex(x => x.id === r.id) === i).slice(0, 2);
    return unique.length ? unique : [answerOne(text)];
  };
  // a chip points at an answer id, or at a question when it starts with "?"
  const resolve = target => target.startsWith('?')
    ? (found => /\d/.test(target) || !found.hits.length ? answerOne(target.slice(1)) : sectionReply(found.hits.slice(0, 3), true))(searchSections(target.slice(1)))
    : byAnswerId(target);

  /* =====================================================================
     3. The mascot: a soft-body drop drawn as one SVG path, on springs
     ===================================================================== */
  const NS = 'http://www.w3.org/2000/svg';
  const svgMarkup = `
    <svg class="drip-svg" viewBox="0 0 160 170" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="dripSkin" cx=".36" cy=".28" r=".86">
          <stop offset="0" stop-color="#f3ffdf"/><stop offset=".26" stop-color="#d5ff9c"/><stop offset=".56" stop-color="#c1ff72"/><stop offset=".84" stop-color="#86cf3d"/><stop offset="1" stop-color="#5c9a22"/>
        </radialGradient>
        <radialGradient id="dripFace" cx=".4" cy=".2" r="1"><stop offset="0" stop-color="#33352c"/><stop offset=".5" stop-color="#151613"/><stop offset="1" stop-color="#0a0a09"/></radialGradient>
        <linearGradient id="dripRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <radialGradient id="dripGloss"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <filter id="dripGlow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <g data-back></g>
      <ellipse data-hand="l" rx="8.5" ry="9.5" fill="url(#dripSkin)"/>
      <g data-body>
        <path data-skin fill="url(#dripSkin)"/>
        <path data-rim fill="none" stroke="url(#dripRim)" stroke-width="1.6"/>
        <ellipse data-gloss rx="10" ry="6.5" fill="url(#dripGloss)"/>
        <g data-face>
          <rect x="-32" y="-21" width="64" height="42" rx="21" fill="url(#dripFace)"/>
          <path d="M-20 -14 Q-6 -19.5 10 -17.5" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2.4" stroke-linecap="round"/>
          <g data-eyes fill="#d5ff9c" stroke="#d5ff9c" stroke-linecap="round" filter="url(#dripGlow)">
            <g data-eye="l"><rect class="e-open" x="-3.9" y="-7" width="7.8" height="14" rx="3.9" stroke="none"/><path class="e-happy" d="M-5.5 2.6 Q0 -6.4 5.5 2.6" fill="none" stroke-width="3.6"/><path class="e-sleep" d="M-5.5 -.6 Q0 4.4 5.5 -.6" fill="none" stroke-width="3.2"/></g>
            <g data-eye="r"><rect class="e-open" x="-3.9" y="-7" width="7.8" height="14" rx="3.9" stroke="none"/><path class="e-happy" d="M-5.5 2.6 Q0 -6.4 5.5 2.6" fill="none" stroke-width="3.6"/><path class="e-sleep" d="M-5.5 -.6 Q0 4.4 5.5 -.6" fill="none" stroke-width="3.2"/></g>
            <ellipse data-mouth cx="0" cy="11.5" rx="3.4" ry="0" stroke="none"/>
          </g>
        </g>
      </g>
      <ellipse data-hand="r" rx="8.5" ry="9.5" fill="url(#dripSkin)"/>
      <g data-front></g>
    </svg>`;

  class Mascot {
    constructor(el) {
      el.innerHTML = svgMarkup;
      const $ = s => el.querySelector(s);
      Object.assign(this, {
        el, svg: $('svg'), body: $('[data-body]'), skin: $('[data-skin]'), rim: $('[data-rim]'), gloss: $('[data-gloss]'), face: $('[data-face]'), eyes: $('[data-eyes]'),
        eyeL: $('[data-eye="l"]'), eyeR: $('[data-eye="r"]'), mouth: $('[data-mouth]'), handL: $('[data-hand="l"]'), handR: $('[data-hand="r"]'), back: $('[data-back]'), front: $('[data-front]')
      });
      // droplets that orbit the body; they pass behind it and in front of it
      this.moons = [5.4, 3.6, 2.3].map(r => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', r); c.setAttribute('fill', 'url(#dripSkin)'); this.front.append(c); return c; });
      this.look = { x: 0, y: 0, tx: 0, ty: 0 };
      this.squash = { v: 0, p: 0 };   // + is tall, - is flat
      this.tip = { v: 0, p: 0 };      // how far the tip leans
      this.drop = { v: 0, y: 0, on: false };
      this.orbit = 0; this.spin = 1; this.t = 0; this.last = 0; this.blinkAt = 2; this.blink = 0; this.waveUntil = 0; this.wave = 0;
      this.mood('idle');
      this.frame = this.frame.bind(this);
      this.draw(0);
      if (!reduce) {
        requestAnimationFrame(this.frame);
        document.addEventListener('visibilitychange', () => { this.last = 0; });
      }
    }
    // idle | happy | think | talk | sleep
    mood(m) { if (m === this.state) return; this.state = m; this.svg.dataset.mood = m; }
    poke(power = 5) { this.squash.v -= power; this.tip.v += (Math.random() - .5) * power * 5; }
    hello(ms = 1800) { this.waveUntil = this.t + ms / 1000; }
    // fall in from above and splash
    fall(height) { if (reduce) return; this.drop = { y: -height, v: 0, on: true }; }
    lookAt(x, y) {
      const r = this.el.getBoundingClientRect(), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
      this.look.tx = dx / d * k; this.look.ty = dy / d * k;
    }
    frame(now) {
      requestAnimationFrame(this.frame);
      if (document.hidden) return;
      const dt = Math.min(.034, this.last ? (now - this.last) / 1000 : .016);
      this.last = now; this.t += dt;
      this.draw(dt);
    }
    spring(s, to, k, c, dt) { s.v += ((to - s.p) * k - s.v * c) * dt; s.p += s.v * dt; }
    draw(dt) {
      const { t, look, state } = this, asleep = state === 'sleep', set = (n, k, v) => n.setAttribute(k, v), f = n => n.toFixed(2);
      // where to look
      let tx = look.tx, ty = look.ty;
      if (state === 'think') { tx = Math.sin(t * 2.4) * .55; ty = -.85; }
      if (asleep) { tx = 0; ty = .5; }
      const ease = 1 - Math.pow(.0015, dt);
      look.x += (tx - look.x) * ease; look.y += (ty - look.y) * ease;

      // gravity for the entrance
      if (this.drop.on) {
        this.drop.v += 2600 * dt; this.drop.y += this.drop.v * dt;
        if (this.drop.y >= 0) {
          this.drop.y = 0;
          this.squash.v -= Math.min(9, this.drop.v / 130);
          if (this.drop.v > 260) this.drop.v *= -.34; else this.drop = { y: 0, v: 0, on: false };
        }
      }
      const falling = this.drop.on ? Math.max(-.2, Math.min(.3, this.drop.v / 4200)) : 0;
      const breathe = Math.sin(t * (asleep ? 1.3 : 2.1)) * (asleep ? .035 : .018) + (state === 'talk' ? Math.sin(t * 13) * .014 : 0);
      this.spring(this.squash, falling + breathe, 190, 9, dt);
      this.spring(this.tip, look.x * 7 + Math.sin(t * 1.7) * 2.6, 90, 6, dt);
      const s = Math.max(-.34, Math.min(.36, this.squash.p)), sx = 1 - s * .8, sy = 1 + s;
      const bob = this.drop.on ? 0 : Math.sin(t * 1.9) * (asleep ? 1.2 : 3.4);
      const cx = 80, base = 139, R = 44, cy = base - R * sy + bob - 3;

      // the outline: a circle with a soft point at the top and a little surface wobble
      const N = 28, pts = [];
      for (let i = 0; i < N; i++) {
        const a = i / N * Math.PI * 2, top = Math.min(a, Math.PI * 2 - a);
        const peak = Math.exp(-Math.pow(top / .36, 2));
        const r = R + peak * 19 + Math.exp(-Math.pow(top / .95, 2)) * 2 + Math.sin(a * 3 + t * 1.6) * .9 + Math.sin(a * 2 - t * 1.15) * .9;
        pts.push([cx + Math.sin(a) * r * sx + peak * this.tip.p, cy - Math.cos(a) * r * sy]);
      }
      let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
      for (let i = 0; i < N; i++) {
        const p0 = pts[(i + N - 1) % N], p1 = pts[i], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N];
        d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
      }
      set(this.skin, 'd', d + 'Z'); set(this.rim, 'd', d + 'Z');
      set(this.gloss, 'transform', `translate(${f(cx - 22 * sx - look.x * 2)} ${f(cy - 29 * sy)}) rotate(-34)`);

      // the face slides further than the body, which reads as the head turning
      const fx = cx + look.x * 6.5, fy = cy + 3 + look.y * 4.5;
      set(this.face, 'transform', `translate(${f(fx)} ${f(fy)}) rotate(${f(look.x * 3)}) scale(${f(sx * (1 - Math.abs(look.x) * .05))} ${f(sy)})`);
      set(this.eyes, 'transform', `translate(${f(look.x * 6)} ${f(look.y * 3.6 - (state === 'talk' ? 2.5 : 0))})`);
      if (t > this.blinkAt) { this.blink = 1; this.blinkAt = t + (Math.random() < .22 ? .28 : 2.4 + Math.random() * 3.2); }
      this.blink = Math.max(0, this.blink - dt * 7);
      const lid = 1 - Math.sin(Math.min(1, this.blink) * Math.PI) * .9;
      set(this.eyeL, 'transform', `translate(-11 0) scale(1 ${f(lid)})`); set(this.eyeR, 'transform', `translate(11 0) scale(1 ${f(lid)})`);
      set(this.mouth, 'ry', state === 'talk' ? f(1 + Math.abs(Math.sin(t * 11)) * 2.2) : 0);

      // floating hands; the right one waves
      this.wave += ((t < this.waveUntil ? 1 : 0) - this.wave) * (1 - Math.pow(.002, dt));
      const w = this.wave, swing = Math.sin(t * 13) * 9 * w, idleY = Math.sin(t * 1.9 - .7) * 3.5;
      const rx = cx + 55 * sx + w * 8 + swing, ry = cy + 17 + idleY - w * 48;
      set(this.handR, 'transform', `translate(${f(rx)} ${f(ry)}) rotate(${f(swing * 2.2 - 14)})`);
      set(this.handL, 'transform', `translate(${f(cx - 55 * sx)} ${f(cy + 17 + Math.sin(t * 1.9 - 1.1) * 3.5)}) rotate(14)`);

      // orbiting droplets
      this.spin += ((state === 'think' ? 5.2 : asleep ? .35 : 1) - this.spin) * (1 - Math.pow(.02, dt));
      this.orbit += dt * 1.15 * this.spin;
      this.moons.forEach((m, i) => {
        const a = this.orbit - i * .34, z = Math.sin(a), home = z > 0 ? this.front : this.back;
        if (m.parentNode !== home) home.append(m);
        const ox = Math.cos(a) * 69, oy = z * 37;   // low enough in front to stay clear of the face
        set(m, 'transform', `translate(${f(cx + ox * .97 + oy * .12)} ${f(cy + 2 + oy - ox * .16)}) scale(${f(.82 + z * .24)})`);
      });
      this.svg.style.transform = this.drop.on ? `translateY(${f(this.drop.y)}px)` : '';
    }
  }

  /* =====================================================================
     4. The chat panel
     ===================================================================== */
  const ICON = {
    close: '<path d="M6 6l12 12M18 6L6 18"/>', send: '<path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/>', out: '<path d="M7 17L17 7M9 7h8v8"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/>', mail: '<path d="M4 6h16v12H4zM4 7l8 6 8-6"/>', chat: '<path d="M5 19l1.2-3.6A7.5 7.5 0 1 1 9 18z"/>', cal: '<path d="M5 6h14v14H5zM5 10.5h14M9 4v4M15 4v4"/>'
  };
  const icon = n => `<svg class="drip-ico" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const wait = ms => new Promise(r => setTimeout(r, ms));

  const root = el('div', 'drip');
  root.innerHTML = `
    <section class="drip-panel" id="dripPanel" role="dialog" aria-label="Chat with Drip, the site assistant" inert>
      <header class="drip-head">
        <span class="drip-perch" data-perch></span>
        <div class="drip-who"><b>Drip</b><span>Sajaath's site assistant</span></div>
        <button type="button" class="drip-icon" data-reset aria-label="Start a new chat" title="New chat">${icon('reset')}</button>
        <button type="button" class="drip-icon" data-shut aria-label="Close chat" title="Close">${icon('close')}</button>
      </header>
      <div class="drip-log" data-log tabindex="-1"></div>
      <form class="drip-form" data-form>
        <label class="drip-sr" for="dripInput">Your question</label>
        <input id="dripInput" type="text" autocomplete="off" enterkeyhint="send" maxlength="300">
        <button type="submit" aria-label="Send" disabled>${icon('send')}</button>
      </form>
    </section>
    <div class="drip-bubble" data-bubble hidden><button type="button" data-bubble-open></button><button type="button" class="drip-bubble-x" data-bubble-x aria-label="Dismiss">${icon('close')}</button></div>
    <button type="button" class="drip-bot" data-bot aria-label="Chat with Drip" aria-expanded="false" aria-controls="dripPanel"><span class="drip-aura"></span><span class="drip-shadow"></span><span class="drip-body" data-mascot></span></button>
    <div class="drip-sr" aria-live="polite" data-live></div>`;
  document.body.append(root);
  document.documentElement.classList.add('has-drip');

  const $ = s => root.querySelector(s);
  const panel = $('.drip-panel'), log = $('[data-log]'), form = $('[data-form]'), input = $('#dripInput'), send = form.querySelector('button'), bot = $('[data-bot]'), bubble = $('[data-bubble]'), live = $('[data-live]');
  const mascot = new Mascot($('[data-mascot]'));
  const phone = matchMedia('(max-width: 560px)');
  let open = false, busy = false, run = 0, history = store.get('log') || [];

  const saveMemory = () => store.set('memory', memory);

  /* ---------- building messages ---------- */
  // **bold** and [label](url) to DOM nodes. Words are wrapped so they can appear one at a time.
  const inline = (text, into) => {
    const parts = text.split(/(\*\*.+?\*\*|\[.+?\]\(.+?\))/g).filter(Boolean);
    parts.forEach(p => {
      let host = into, t = p, m;
      if (p.startsWith('**')) { host = el('strong'); t = p.slice(2, -2); into.append(host); }
      else if ((m = p.match(/^\[(.+?)\]\((.+?)\)$/))) { host = el('a'); host.href = link(m[2]); t = m[1]; into.append(host); }
      t.split(/(\s+)/).forEach(w => host.append(/\S/.test(w) ? el('span', 'drip-w', w) : w));
    });
    return into;
  };
  const plain = r => [...(r.say || []), ...(r.steps || []), ...(r.list || []).map(x => x.join(': ')), ...(r.cards || []).map(c => [c.name, c.price, c.per, c.text, c.by].filter(Boolean).join(' '))].join(' ').replace(/\*\*/g, '');

  const card = c => {
    if (c.type === 'price') {
      const n = el('div', 'drip-card drip-price'), h = el('div', 'drip-price-h');
      const b = el('b', '', c.price); b.append(el('small', '', ' ' + c.per));
      h.append(el('span', '', c.name), b);
      const ul = el('ul'); c.points.forEach(p => ul.append(el('li', '', p)));
      n.append(h, ul); return n;
    }
    if (c.type === 'section') {
      const n = el('a', 'drip-card drip-sec'); n.href = link(c.href);
      const i = el('img'); i.src = link(c.img); i.alt = ''; i.width = 84; i.height = 56; i.loading = 'lazy';
      const t = el('span', 'drip-sec-t'); t.append(el('b', '', c.name), el('span', '', c.text));
      const p = el('span', 'drip-sec-p', c.price); if (c.was) p.append(el('s', '', c.was));
      n.append(i, t, p); return n;
    }
    if (c.type === 'quote') {
      const n = el('figure', 'drip-card drip-quote'); n.append(el('blockquote', '', c.text));
      const f = el('figcaption', '', c.by); f.append(el('span', '', ' ' + c.at)); n.append(f); return n;
    }
    const n = el('div', 'drip-card drip-contact');
    [['chat', 'WhatsApp', '+94 775 265 646', `https://wa.me/${KB.contact.whatsapp}`], ['mail', 'Email', KB.contact.email, `mailto:${KB.contact.email}`], ['cal', 'Free call', '30 minutes', KB.contact.calendly, 'call']].forEach(([ic, a, b, href, act]) => {
      const x = el('a'); x.href = href; x.innerHTML = icon(ic); x.append(el('b', '', a), el('span', '', b));
      outside(x, act); n.append(x);
    });
    return n;
  };
  const outside = (a, act) => {
    if (/^https?:/.test(a.href) && new URL(a.href).origin !== location.origin) { a.target = '_blank'; a.rel = 'noopener'; }
    if (act) a.dataset.do = act;
  };
  const actions = acts => {
    const n = el('div', 'drip-acts');
    acts.forEach(a => {
      const x = el('a', '', a.label);
      x.href = a.do === 'call' ? KB.contact.calendly : a.do === 'inquiry' ? link('~/#inquiry') : link(a.href);
      outside(x, a.do);
      if (x.target) x.insertAdjacentHTML('beforeend', icon('out'));
      n.append(x);
    });
    return n;
  };
  const chipRow = chips => {
    const n = el('div', 'drip-chips');
    chips.forEach(([label, target], i) => { const b = el('button', '', label); b.type = 'button'; b.style.setProperty('--i', i); b.dataset.to = target; n.append(b); });
    return n;
  };
  // every block of a reply, in order: text first, then lists, cards and buttons
  const blocks = r => {
    const out = (r.say || []).map(t => inline(t, el('p')));
    if (r.steps) { const ol = el('ol', 'drip-steps'); r.steps.forEach(s => ol.append(inline(s, el('li')))); out.push(ol); }
    if (r.list) { const dl = el('dl', 'drip-list'); r.list.forEach(([a, b]) => { const d = el('div'); d.append(el('dt', '', a), el('dd', '', b)); dl.append(d); }); out.push(dl); }
    (r.cards || []).forEach(c => out.push(card(c)));
    if (r.acts) out.push(actions(r.acts));
    return out;
  };
  // follow the reply as it is written, but never push the question off the top: long answers are read from
  // their start. Scrolling by hand stops it until the next question.
  let follow = false, asked = null;
  const toEnd = jump => {
    const end = log.scrollHeight - log.clientHeight, to = asked ? Math.min(end, asked.offsetTop - 12) : end;
    if (jump || reduce) { log.scrollTop = to; return; }
    if (!follow && !held) { follow = true; requestAnimationFrame(glide); }
  };
  let pos = 0;
  const glide = () => {
    if (!follow) return;
    const end = log.scrollHeight - log.clientHeight, to = Math.max(0, asked ? Math.min(end, asked.offsetTop - 12) : end);
    if (Math.abs(log.scrollTop - pos) > 2) pos = log.scrollTop;
    pos += (to - pos) * .16;
    if (Math.abs(to - pos) < .6) { log.scrollTop = pos = to; if (!busy) { follow = false; return; } }
    log.scrollTop = pos;
    requestAnimationFrame(glide);
  };
  ['wheel', 'touchmove'].forEach(ev => log.addEventListener(ev, () => { if (follow) { follow = false; held = true; } }, { passive: true }));
  let held = false;
  const addUser = text => { const n = el('div', 'drip-me', text); log.append(n); asked = n; held = false; return n; };
  const clearChips = () => log.querySelectorAll('.drip-chips').forEach(n => n.remove());

  /* ---------- replying ---------- */
  const stream = async (r, id) => {
    const box = el('div', 'drip-msg'); log.append(box);
    mascot.mood('talk');
    for (const b of blocks(r)) {
      if (id !== run) return;
      const ws = [...b.querySelectorAll('.drip-w')];
      if (reduce || !ws.length) { b.classList.add('drip-in'); box.append(b); toEnd(); if (!reduce) await wait(130); continue; }
      ws.forEach(w => w.classList.add('wait'));
      box.append(b);
      const pace = Math.max(9, Math.min(34, 1500 / ws.length));
      for (const w of ws) {
        if (id !== run) return;
        w.classList.remove('wait');
        toEnd();
        await wait(pace + (/[.?!:]$/.test(w.textContent) ? 110 : 0));
      }
    }
  };
  const say = async (replies, first) => {
    const id = ++run; busy = true;
    const need = first ? 350 : 520 + Math.random() * 420;
    for (const r of replies) {
      const think = el('div', 'drip-think'); think.append(el('i'), el('i'), el('i'), el('span', '', first ? '' : r.think || 'Thinking'));
      log.append(think); toEnd(); mascot.mood('think');
      await wait(reduce ? 150 : need);
      think.remove();
      if (id !== run) return;
      history.push({ r }); store.set('log', history.slice(-40));
      live.textContent = plain(r);
      await stream(r, id);
      if (id !== run) return;
    }
    const last = replies[replies.length - 1];
    if (last.topic) memory.topic = last.topic;
    memory.offer = last.chips ? last.chips[0][1] : null; saveMemory();
    if (last.chips) { log.append(chipRow(last.chips)); toEnd(); }
    mascot.mood('happy'); busy = false;
    setTimeout(() => { if (!busy) mascot.mood('idle'); }, 1600);
  };
  const ask = async (text, target) => {
    run++;
    clearChips(); log.querySelectorAll('.drip-think').forEach(n => n.remove()); log.querySelectorAll('.drip-w.wait').forEach(w => w.classList.remove('wait'));
    addUser(text); history.push({ u: text }); store.set('log', history.slice(-40));
    mascot.poke(2.4);
    const mine = run;
    await Promise.race([loadCatalog(), wait(1500)]);
    if (mine === run) say(target ? [resolve(target)] : answer(text));
  };
  const restore = () => {
    history.forEach(h => { if (h.u) addUser(h.u); else { const b = el('div', 'drip-msg'); blocks(h.r).forEach(x => b.append(x)); log.append(b); } });
    const last = history[history.length - 1];
    if (last && last.r && last.r.chips) log.append(chipRow(last.r.chips));
    asked = null; toEnd(true);
  };
  const greet = () => say([{ id: 'welcome', ...pageText(KB.welcome) }], true);

  /* ---------- opening and closing ---------- */
  // the mascot leaves its corner and sits on the top edge of the panel
  const perch = () => {
    if (!open) { bot.style.transform = ''; return; }
    const p = $('[data-perch]'), scale = .8;
    // measured without the panel's opening transform
    const x = panel.offsetLeft + p.offsetLeft + p.offsetWidth / 2, y = panel.offsetTop + p.offsetTop + p.offsetHeight / 2;
    bot.style.transform = `translate(${x - (bot.offsetLeft + bot.offsetWidth / 2)}px, ${y - (bot.offsetTop + bot.offsetHeight / 2)}px) scale(${scale})`;
  };
  // the panel grows with the conversation and Drip rides up on its edge
  let settled = 0;
  new ResizeObserver(() => { if (!open) return; root.classList.toggle('riding', performance.now() > settled); perch(); }).observe(panel);
  const hideBubble = () => { bubble.classList.remove('show'); setTimeout(() => (bubble.hidden = true), 300); store.set('seen', 1); };
  const setOpen = (v, instant) => {
    if (v === open) return;
    open = v;
    root.classList.toggle('open', v); root.classList.toggle('instant', !!instant);
    document.documentElement.classList.toggle('drip-open', v);
    panel.inert = !v;
    bot.setAttribute('aria-expanded', v); bot.setAttribute('aria-label', v ? 'Close chat' : 'Chat with Drip');
    store.set('open', v);
    settled = performance.now() + 800; root.classList.remove('riding');
    perch(); mascot.poke(6);
    if (v) {
      hideBubble(); loadCatalog(); mascot.hello(1500);
      if (!log.childElementCount) history.length ? restore() : greet();
      if (!instant && !phone.matches) input.focus({ preventScroll: true }); else if (!instant) log.focus({ preventScroll: true });
    } else if (!instant) bot.focus({ preventScroll: true });
  };

  bot.addEventListener('click', () => setOpen(!open));
  $('[data-shut]').addEventListener('click', () => setOpen(false));
  $('[data-reset]').addEventListener('click', () => {
    run++; history = []; asked = null; held = false; log.replaceChildren(); store.del('log');
    Object.assign(memory, { topic: null, offer: null }); saveMemory(); mascot.poke(6); greet();
  });
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); } });
  input.addEventListener('input', () => { send.disabled = !input.value.trim(); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const t = input.value.trim(); if (!t) return;
    input.value = ''; send.disabled = true; ask(t);
  });
  log.addEventListener('click', e => {
    const chip = e.target.closest('.drip-chips button');
    if (chip) { ask(chip.textContent, chip.dataset.to); if (!phone.matches) input.focus({ preventScroll: true }); return; }
    const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    // on the home page, use its own call and inquiry pop-ups
    const own = a.dataset.do === 'call' ? document.querySelector('#callModal') && [...document.querySelectorAll('a[href*="calendly.com"]')].find(x => !root.contains(x))
      : a.dataset.do === 'inquiry' ? document.querySelector('[data-open-inquiry]') : null;
    if (own) { e.preventDefault(); own.click(); return; }
    // a link within the site: on a phone the chat would cover where it leads
    if (!a.target && phone.matches && /^https?:/.test(a.href)) setOpen(false, true);
  });

  // rotate the example questions in the empty input
  let ph = 0; input.placeholder = KB.placeholders[0];
  setInterval(() => { if (open && !input.value && !document.hidden) input.placeholder = KB.placeholders[++ph % KB.placeholders.length]; }, 4500);

  /* ---------- layout: keyboard on phones, the pack dock on the sections page ---------- */
  const fit = () => {
    const vv = window.visualViewport;
    const kb = vv && phone.matches ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0;
    root.style.setProperty('--drip-kb', kb + 'px');
    root.style.setProperty('--drip-vh', (vv && phone.matches ? vv.height : innerHeight) + 'px');
    perch();
  };
  addEventListener('resize', fit);
  if (window.visualViewport) { visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); }
  fit();
  const dock = document.getElementById('dock');
  if (dock) {
    const lift = () => { root.classList.toggle('lifted', dock.classList.contains('show')); perch(); };
    new MutationObserver(lift).observe(dock, { attributes: true, attributeFilter: ['class'] }); lift();
  }

  /* ---------- life in the corner ---------- */
  let idleTimer;
  const wake = () => {
    if (mascot.state === 'sleep') { mascot.mood('idle'); mascot.poke(5); }
    clearTimeout(idleTimer); idleTimer = setTimeout(() => { if (!busy && !open) mascot.mood('sleep'); }, 50000);
  };
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') mascot.lookAt(e.clientX, e.clientY); wake(); }, { passive: true });
  addEventListener('scroll', wake, { passive: true });
  bot.addEventListener('pointerenter', e => { if (e.pointerType === 'touch') return; mascot.poke(4); mascot.hello(1300); if (!busy) mascot.mood('happy'); });
  bot.addEventListener('pointerleave', () => { if (!busy) mascot.mood('idle'); });
  input.addEventListener('focus', () => { mascot.look.tx = .25; mascot.look.ty = .9; });
  wake();

  // first visit: Drip falls in, waves and says one line. After that it is simply there.
  const teaserBtn = $('[data-bubble-open]');
  teaserBtn.textContent = pageText(KB.teaser);
  teaserBtn.addEventListener('click', () => setOpen(true));
  $('[data-bubble-x]').addEventListener('click', () => { hideBubble(); bot.focus({ preventScroll: true }); });
  const reopen = store.get('open') && !phone.matches;
  if (reopen) { setOpen(true, true); root.classList.add('ready'); }
  else if (store.get('seen')) root.classList.add('ready');
  else setTimeout(() => {
    root.classList.add('ready');
    mascot.fall(innerHeight * .8);
    // The bubble waits until the visitor has scrolled past the hero, so it never covers the hero buttons.
    // Pages without a #hero show it after the mascot lands, as before.
    const showBubble = () => {
      if (open) return;
      mascot.hello(2600); mascot.mood('happy'); bubble.hidden = false; requestAnimationFrame(() => bubble.classList.add('show'));
      setTimeout(() => { if (!busy) mascot.mood('idle'); }, 2800);
      setTimeout(() => { if (!open && !bubble.hidden) hideBubble(); }, 11000);
    };
    const heroEl = document.getElementById('hero');
    const pastHero = () => heroEl.getBoundingClientRect().bottom < innerHeight * .5;
    setTimeout(() => {
      if (!heroEl || pastHero()) return showBubble();
      const onScroll = () => { if (pastHero()) { removeEventListener('scroll', onScroll); showBubble(); } };
      addEventListener('scroll', onScroll, { passive: true });
    }, 1500);
  }, 1800);

  // for testing answers from the console: Drip.ask('how much for 6 hours')
  window.Drip = { open: () => setOpen(true), close: () => setOpen(false), ask: t => answer(t).map(r => r.id + (r.cards ? ' [' + r.cards.map(c => c.name || c.by || c.type).join(', ') + ']' : '')), ready: loadCatalog, rank: t => rank(t).slice(0, 3).map(x => [x.a.id, +x.score.toFixed(2)]) };
})();
