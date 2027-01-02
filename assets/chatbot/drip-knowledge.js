/*
  Drip's knowledge: everything the site chatbot can say. Edit answers here; drip.js holds the matching and the UI.

  Keep prices and facts in sync with the pages they come from (home #pricing, /team/, /experience/, /certification/).
  Section names, prices, volume discounts and the sale are NOT copied here: they are read live from
  /shopify-sections/catalog.js.

  Each answer:
    id      unique key (chips point at it)
    topic   groups related answers, so a follow-up like "how long does it take?" stays on the subject
    q       ways a visitor might ask. Add more whenever Drip misunderstands a question
    say     paragraphs. **bold** and [link](~/path) work; "~/" is the site root
    think   the short status shown while Drip "looks it up"
    cards   optional: { type: 'price' | 'quote' | 'contact', ... }
    acts    optional buttons: { label, href } or { label, do: 'call' | 'inquiry' | 'audit' }
    chips   optional follow-up suggestions: [label, answer id]
*/
window.DRIP_KB = (() => {
  const CALL = { label: 'Book a free call', do: 'call' };
  const START = { label: 'Start a project', do: 'inquiry' };
  const AUDIT = { label: 'Get a free audit', do: 'audit' };
  const WA = { label: 'WhatsApp', href: 'https://wa.me/94775265646' };

  const PLAN = {
    hourly: { type: 'price', name: 'Hourly', price: '$40', per: '/ hour', points: ['No minimum hours', 'Bigger builds quoted up front', '$100 deposit, deducted from your bill'] },
    care: { type: 'price', name: 'Care', price: '$249', per: '/ month', points: ['Up to 10 hours of work a month', '2 section installs a month', 'Reply within 48 hours', 'Monthly store health check'] },
    growth: { type: 'price', name: 'Growth', price: '$899', per: '/ month', points: ['Up to 20 hours of work a month', 'Any section from the library', 'Reply within 24 hours', 'Health check + 1 conversion idea a month'] },
    oncall: { type: 'price', name: 'On-call', price: '$2,499', per: '/ month', points: ['Monday to Friday, reply within 3 hours', 'Custom sections + the full library', 'Landing pages, templates, theme updates', 'Paid in 3 milestone payments a month'] },
    insurance: { type: 'price', name: 'Theme Insurance', price: '$50', per: '/ month', points: ['Constant backups to your own GitHub', '5 quick fixes a month, or 10 for $100', 'Cases picked up within 3 hours', 'Free unlimited fixes over BFCM'] }
  };

  return {
    contact: { whatsapp: '94775265646', email: 'hello@sajaath.com', calendar: 'https://calendar.sajaath.com', audit: 'https://forms.sajaath.com/f/3NMQr0gkFktWDLM78u2IxkV97rmAAgYEcbXoRO6S' },
    hourlyRate: 40,
    care: { price: 249, hours: 10 },
    growth: { price: 899, hours: 20 },

    // first message, per page (folder name; "home" is the default)
    welcome: {
      home: { say: ["Hey, I'm **Drip**. I know my way around Sajaath's work, rates and process.", 'What are you trying to do with your store?'], chips: [['What does it cost?', 'pricing'], ['Help me pick a plan', 'pick'], ['Show me past work', 'projects'], ['How does it work?', 'process']] },
      'shopify-sections': { say: ["Hey, I'm **Drip**. There are 100+ sections on this page, so let me do the digging.", 'Describe what you need, like "sticky add to cart" or "something for reviews".'], chips: [['Will they fit my theme?', 'sec-compat'], ['How does ordering work?', 'sec-order'], ['Cart sections', '?cart drawer and upsells'], ['Do they slow my store?', 'sec-speed']] },
      team: { say: ["Hey, I'm **Drip**. This page is about the bigger builds: apps, portals, integrations and automation.", 'What are you planning?'], chips: [["Who's on the team?", 'team'], ['What can you build?', 'custom'], ['How does a build run?', 'team-process'], ['How is it priced?', 'custom-price']] },
      'ai-ops': { say: ["Hey, I'm **Drip**. This page is about AI Ops: agents that prepare the work while your team approves it.", 'What would you like to know?'], chips: [['The short version', 'ai-ops'], ['How is it priced?', 'custom-price'], ["Who builds it?", 'team'], ['Book a call', 'call']] },
      'payment-bridge': { say: ["Hey, I'm **Drip**. This page is about connecting your own payment provider to Shopify.", 'What would you like to know?'], chips: [['The short version', 'payment-bridge'], ['How is it priced?', 'custom-price'], ['Who builds it?', 'team'], ['Book a call', 'call']] },
      'ad-tracking': { say: ["Hey, I'm **Drip**. This page is about seeing all your ad platforms in one place.", 'What would you like to know?'], chips: [['The short version', 'ad-tracking'], ['How is it priced?', 'custom-price'], ['Who builds it?', 'team'], ['Book a call', 'call']] },
      experience: { say: ["Hey, I'm **Drip**. Want the short version of Sajaath's story?"], chips: [['The short version', 'experience'], ['Which agencies?', 'agencies'], ['Client reviews', 'reviews'], ['What does it cost?', 'pricing']] },
      certification: { say: ["Hey, I'm **Drip**. 28 credentials is a lot to scroll. Ask me for the highlights, or about working with Sajaath."], chips: [['The highlights', 'certs'], ['Past work', 'projects'], ['What does it cost?', 'pricing'], ['Book a call', 'call']] }
    },
    // the little speech bubble next to the bot
    teaser: {
      home: 'Wondering what it would cost? Ask me.',
      'shopify-sections': "Describe a section and I'll find it for you.",
      team: 'Got something bigger to build? Ask me.',
      'ai-ops': 'Wondering if it fits your team? Ask me.',
      'payment-bridge': 'Questions about payments? Ask me.',
      'ad-tracking': 'Questions about tracking? Ask me.',
      experience: 'Want the short version? Ask me.',
      certification: 'Questions? I know this site inside out.'
    },
    placeholders: ['Ask about rates, timing, sections...', 'Try "I need 6 hours of work"', 'Try "do you have a mega menu?"', 'Try "who have you worked with?"'],

    // featured stores on the home page (#work)
    stores: [
      ['Fuxlshop', 'Store redesign and CRO'], ['Livdor', 'Store redesign and CRO'], ['Beargrillz', 'Redesign and CRO on Horizon'],
      ['KBS', 'Store build and automation'], ['Larrys', 'Store build and optimisation'], ['Salz Kultur', 'Move from Shopware to Shopify, on Dawn'],
      ['Fingerscrossed', 'Custom sections on Focal'], ['Littlecub', 'Store build on Horizon'], ['Schuldner', 'Relaunch and page migration'],
      ['EasyHeizen', 'Store build and optimisation'], ['Klickandsafe', 'CRO and custom sections'], ['Laximor', 'Store build'],
      ['Staygolden', 'Ongoing development support'], ["Alfred's", 'Redesign and CRO'], ['Bohle', 'Product configurator and app build'], ['Bolzr', 'CRO'], ['OOAKLINE', 'CRO project']
    ],

    /* Straight to an answer, before the normal matching: [pattern, answer id, pages it counts on (all if left out)].
       The text is lower case without punctuation. Use it when the same words mean something else on another page. */
    direct: (() => {
      const SYSTEMS = ['ai-ops', 'payment-bridge', 'ad-tracking'], COST = 'price|prices|priced|pricing|cost|costs|how much|expensive|budget|quote|kostet|preis|preise';
      const PLANS = '(?!.*\\b(hour|hourly|month|monthly|plan|plans|sections?|theme|insurance|ad spend|ad budget)\\b)';
      const PLATFORMS = 'google|meta|facebook|instagram|tiktok|reddit|chatgpt|openai|pinterest|snapchat|linkedin|microsoft|bing|amazon|twitter|x|apple|spotify|quora|walmart|ebay|nextdoor|adroll';
      return [
        [new RegExp(`^(?=.*\\b(${COST})\\b)(?=.*\\b(ai ops|ai agents?|payment bridge|tracking dashboard|ad tracking)\\b)`), 'custom-price'],
        [new RegExp(`^${PLANS}.*\\b(${COST})\\b`), 'custom-price', SYSTEMS],
        [/\b(which|what|how many) (ad|ads|advertising) (platforms?|channels?|networks?)\b/, 'ad-platforms'],
        [new RegExp(`\\b(${PLATFORMS}) (ads?|advertising)\\b|\\b(support|connect|connected|integrate|work with|add|track)\\b.*\\b(${PLATFORMS}|platforms?)\\b`), 'ad-platforms', ['ad-tracking']],
        [/^(?!.*\b(plus|payment|coding|you use|amazon)\b).*\b(work|works|connect|connects|integrate|integrates|integration|support|supports|use)\b.*\b(slack|shopify|klaviyo|notion|clickup|asana|teams|chatgpt|claude|tools?|apps?)\b|\bwhich tools does\b/, 'ai-ops-tools', ['ai-ops']],
        [/\brefund(s|ed|ing)?\b/, 'bridge-refunds', ['payment-bridge']],
        [/\b(klarna|paypal|stripe|mollie|adyen|ideal|sepa|twint|visa|mastercard|credit cards?|payment methods?|which (payment )?providers?)\b/, 'bridge-methods', ['payment-bridge']],
        [/\bwho (builds?|built|makes?|made|is building|will build)\b(?! (you|drip))/, 'team', [...SYSTEMS, 'team']],
        [/\b[fas] mohamed\b|\bvathan\b|\bwho is (the|your) (senior |shopify plus |automation |tech |software )+(lead|engineer|developer|expert)\b/, 'team']
      ];
    })(),

    answers: [
      /* ---------- small talk ---------- */
      { id: 'hi', small: true, q: ['hi', 'hello', 'hey', 'hey there', 'good morning', 'good evening', 'good afternoon', 'hallo', 'yo', 'salam', 'moin'],
        say: ['Hey! Good to see you. Are you after a fix, a new build, or just looking around?'],
        chips: [['I need something fixed', 'hourly'], ['A new store', 'builds'], ['Just looking', 'projects']] },
      { id: 'how-are-you', small: true, q: ['how are you', 'how is it going', 'whats up', 'how do you do'],
        say: ['Staying fluid, thanks. What can I look up for you?'], chips: [['What does it cost?', 'pricing'], ['Help me pick a plan', 'pick']] },
      { id: 'thanks', small: true, q: ['thanks', 'thank you', 'thx', 'great thanks', 'perfect', 'awesome', 'cool', 'nice', 'danke', 'got it'],
        say: ["Any time. If you'd like to take it further, Sajaath is one message away."], acts: [CALL, WA] },
      { id: 'bye', small: true, q: ['bye', 'goodbye', 'see you', 'see you later', 'tschuss', 'thats all'],
        say: ["See you! I'll be down here in the corner if you need me."] },
      { id: 'are-you-ai', small: true, q: ['are you an ai', 'are you a bot', 'are you human', 'are you a real person', 'are you chatgpt', 'are you a robot', 'am i talking to a human', 'am i talking to sajaath', 'is this ai'],
        say: ["I'm a scripted assistant, not a person and not an AI model. Everything I say was written from what's on this site, so I won't make things up.", "For a real human, that's Sajaath:"], acts: [CALL, WA] },
      { id: 'who-drip', small: true, q: ['what is your name', 'who are you', 'what are you', 'who is drip', 'why drip', 'who made you'],
        say: ["I'm **Drip**, a drop of Liquid. That's the language Shopify themes are written in, and it's what Sajaath works with every day."], chips: [['Who is Sajaath?', 'who'], ['What can you do?', 'help']] },
      { id: 'help', small: true, q: ['help', 'what can you do', 'what can i ask', 'how can you help me', 'options', 'menu'],
        say: ['I can talk through rates and plans, work out a rough cost from hours, find a section in the library, and explain how a project runs.'],
        chips: [['Rates and plans', 'pricing'], ['Find a section', 'sections'], ['How a project runs', 'process'], ['Past work', 'projects']] },
      { id: 'joke', small: true, q: ['tell me a joke', 'joke', 'make me laugh', 'say something funny'],
        say: ['A merchant walks into a bar and installs an app for it. Then an app to make the first app faster.', "Sajaath's version: a few lines of custom code and no monthly fee."], chips: [['Make my store faster', 'speed']] },
      { id: 'privacy', small: true, q: ['is this chat private', 'do you store my data', 'is this chat saved', 'who can read this chat', 'privacy', 'gdpr'],
        say: ["This chat runs entirely in your browser. Nothing you type is sent anywhere, and it's gone when you close the tab. Sajaath only sees a message if you send one on WhatsApp or by email."] },

      /* ---------- Sajaath ---------- */
      { id: 'who', topic: 'about', think: 'Looking up Sajaath', q: ['who is sajaath', 'about sajaath', 'tell me about sajaath', 'tell me about yourself', 'who are you working for', 'introduce sajaath', 'about the developer', 'background'],
        say: ['Sajaath Mohamed is a Shopify & e-commerce engineer, certified by Shopify and based in Colombo, Sri Lanka, working with brands and agencies across Europe and worldwide.', '**35+ Shopify stores** built, **3 years** of hands-on Liquid, and storefronts shipped with **two leading German Shopify agencies**.'],
        chips: [['Past work', 'projects'], ['Career so far', 'experience'], ['Client reviews', 'reviews'], ['Certifications', 'certs']] },
      { id: 'location', topic: 'about', live: 'clock', q: ['where are you based', 'where is sajaath located', 'location', 'which country', 'what timezone are you in', 'what time is it there', 'sri lanka', 'colombo', 'do you work remotely', 'working hours', 'remote'],
        say: ['Colombo, Sri Lanka, working remotely with clients worldwide. GMT+5:30 overlaps with the European working day.'],
        chips: [['Do you work with agencies?', 'agencies'], ['Book a call', 'call']] },
      { id: 'language', topic: 'about', q: ['do you speak german', 'which languages do you speak', 'sprechen sie deutsch', 'sprichst du deutsch', 'german speaking', 'english or german', 'deutsch', 'language'],
        say: ["This site and all the work here are in English. Sajaath has worked directly with German teams since 2023, but the site doesn't say which other languages are spoken, so that's one to ask."], acts: [CALL, WA], chips: [['Working with agencies', 'agencies']] },
      { id: 'experience', topic: 'about', think: 'Reading the career timeline', q: ['experience', 'career', 'work history', 'where have you worked', 'how many years of experience', 'cv', 'resume', 'previous jobs', 'current role', 'how experienced', 'scale solutions', 'eshop guide', 'comalpine', 'stay golden'],
        say: ['The short version: CCTV technician, then self-taught developer, then Shopify.', 'Right now Sajaath is an independent contractor for **Stay Golden HI Jewelry** (Hawaii) and **Scale Solutions** (a German Shopify agency). Before that: 15+ stores for German clients at Scale Solutions, and work on 30+ stores with the Shopify Plus agency **Eshop Guide**.'],
        acts: [{ label: 'Full timeline', href: '~/experience/' }], chips: [['Certifications', 'certs'], ['What do colleagues say?', 'reviews']] },
      { id: 'certs', topic: 'about', think: 'Checking credentials', q: ['certifications', 'certificates', 'are you certified', 'shopify certified', 'badges', 'credentials', 'qualified', 'licenses'],
        say: ['Yes, certified by Shopify. Three verified Shopify Academy badges: **Development Fundamentals**, **Solution Planning Fundamentals** and **Liquid Storefronts for Theme Developers**, all valid to mid-2027.', 'In total there are 28 credentials on file, each linked to the original.'],
        acts: [{ label: 'See all 28', href: '~/certification/' }], chips: [['Past work', 'projects'], ['Tech stack', 'stack']] },
      { id: 'stack', topic: 'about', q: ['what do you work with', 'tech stack', 'what technologies do you use', 'programming languages', 'which tools do you use', 'react', 'python', 'php', 'node', 'vue', 'liquid', 'javascript liquid css', 'figma', 'github', 'clickup', 'graphql'],
        say: ['**Shopify Liquid**, HTML, CSS and JavaScript, plus Shopify CLI, Git, Shopify Flow and the Shopify APIs. Design comes in through Figma.', 'For project tools: ClickUp, Asana, Todoist and Slack. The wider team adds Laravel, Vue, React, Python and AWS.'],
        acts: [{ label: 'See the stack', href: '~/#stack' }], chips: [['Who is on the team?', 'team']] },
      { id: 'ai-use', topic: 'about', q: ['do you use ai to code', 'is the code ai generated', 'ai assisted development', 'do you use claude or chatgpt for coding'],
        say: ['AI speeds up the build, and Sajaath reviews every line before it ships. You get the speed without losing quality.'], chips: [['How is it tested?', 'testing']] },
      { id: 'projects', topic: 'work', think: 'Pulling up past work', q: ['past work', 'portfolio', 'projects', 'examples of your work', 'show me stores you built', 'case studies', 'previous clients', 'who have you worked with', 'which brands', 'clients', 'stores you built', 'references'],
        say: ['35+ Shopify stores so far, with 17 featured on the site, most with before and after views. A few to start with:'],
        list: [['Beargrillz', 'Redesign and CRO on Horizon'], ['Salz Kultur', 'Shopware to Shopify, on Dawn'], ['Bohle', 'Product configurator and app build'], ['Fuxlshop', 'Store redesign and CRO']],
        acts: [{ label: 'See all featured stores', href: '~/#work' }], chips: [['What do clients say?', 'reviews'], ['I want something similar', 'start']] },
      { id: 'reviews', topic: 'work', think: 'Reading client reviews', q: ['reviews', 'testimonials', 'what do clients say', 'feedback from clients', 'trustpilot', 'can i trust you', 'are you reliable', 'are you any good', 'recommendations', 'what do colleagues say'],
        say: ['Here are three, word for word:'],
        cards: [
          { type: 'quote', text: 'He provided clear timelines, communicated status promptly and delivered on-time. I recommend him.', by: 'Tom Mathew', at: 'Onda' },
          { type: 'quote', text: 'He is a great developer and made every request possible. Communication was seamless and he is honest about the time it took.', by: 'Jan Moritz', at: 'OOAKLINE' },
          { type: 'quote', text: 'His deliveries are right on time and also very high quality.', by: 'Julian Fritsch', at: 'Scale Solutions' }
        ],
        acts: [{ label: 'More reviews', href: '~/#testimonials' }, { label: 'Trustpilot', href: 'https://www.trustpilot.com/review/sajaath.com' }], chips: [['Past work', 'projects'], ['Book a call', 'call']] },
      { id: 'agencies', topic: 'agency', q: ['do you work with agencies', 'white label', 'i am an agency', 'we are an agency', 'agency partner', 'subcontractor', 'which agencies', 'german agencies', 'freelancer for agency', 'can you join our team', 'outsourcing'],
        say: ['Yes, a lot of the work is white-label theme development for European Shopify agencies, including two leading ones in Germany.', 'Sajaath is used to agency deadlines and handoffs, and works inside your ClickUp, Asana, Todoist or Slack.'],
        acts: [CALL], chips: [['Agency rates', 'pricing'], ['Sections for client stores', 'sec-agency'], ['Agency reviews', 'reviews']] },

      /* ---------- money ---------- */
      { id: 'pricing', topic: 'pricing', think: 'Checking the rates', q: ['price', 'pricing', 'rates', 'how much does it cost', 'how much do you charge', 'what does it cost', 'cost', 'plans', 'packages', 'agency rates', 'monthly plans', 'is it expensive', 'budget', 'was kostet das', 'preise', 'quote'],
        say: ['Two ways to work together: by the hour, or a monthly plan you can cancel anytime. All prices in USD.'],
        list: [['Hourly', '$40 / hour'], ['Care', '$249 / month, up to 10 hours'], ['Growth', '$899 / month, up to 20 hours'], ['On-call', '$2,499 / month, reply within 3 hours'], ['Theme Insurance', 'from $50 / month']],
        acts: [{ label: 'Compare plans', href: '~/#pricing' }], chips: [['Help me pick', 'pick'], ['What about sections?', 'sec-price'], ['How is it billed?', 'billing']] },
      { id: 'pick', topic: 'pricing', q: ['help me pick a plan', 'which plan is right for me', 'which plan should i choose', 'recommend a plan', 'what do i need', 'not sure what i need', 'i am confused', 'best plan', 'difference between plans', 'compare plans'],
        say: ["Happy to. What's closest to your situation?"],
        chips: [['One fix or feature', 'hourly'], ['Regular changes', 'pick-ongoing'], ['A new store or redesign', 'builds'], ['A ready-made section', 'sections'], ['An app or integration', 'custom'], ['Protect my theme', 'insurance']] },
      { id: 'pick-ongoing', topic: 'pricing', q: ['ongoing support', 'regular changes', 'maintenance for my store', 'monthly support', 'retainer', 'long term support', 'i need ongoing help'],
        say: ['Roughly how much work is it in a month?'], chips: [['A few small changes', 'care'], ['Steady improvements', 'growth'], ['I want someone on call', 'oncall']] },
      { id: 'hourly', topic: 'pricing', think: 'Checking the rates', q: ['hourly rate', 'how much per hour', 'pay by the hour', 'one off fix', 'small fix', 'fix a bug', 'small job', 'something is broken', 'i need something fixed', 'small feature', 'minimum hours', 'cost per hour'],
        say: ["Hourly fits that best. You get an itemised estimate with an hour cap first. If it runs over the cap, Sajaath covers the difference. If it's quicker, you only pay for the hours used."],
        cards: [PLAN.hourly], acts: [START], chips: [['Try it: 6 hours of work', '?how much for 6 hours'], ['How is it billed?', 'billing']] },
      { id: 'care', topic: 'pricing', q: ['care plan', 'cheapest monthly plan', 'small monthly plan', 'what is included in care', '249', '10 hours a month'],
        say: ['**Care** is for stores with small, regular changes.'], cards: [PLAN.care], acts: [CALL], chips: [['Compare with Growth', 'growth'], ['Can I cancel?', 'cancel']] },
      { id: 'growth', topic: 'pricing', q: ['growth plan', 'most popular plan', 'what is included in growth', '899', '20 hours a month'],
        say: ['**Growth** is the most popular one, for stores that keep improving.'], cards: [PLAN.growth], acts: [CALL], chips: [['Compare with Care', 'care'], ['I need faster replies', 'oncall'], ['Can I cancel?', 'cancel']] },
      { id: 'oncall', topic: 'pricing', q: ['on call plan', 'on call development', 'full time developer', 'dedicated developer', 'hire a developer', 'urgent', 'emergency', 'fast reply', 'how quickly do you reply', 'response time', '2499', 'same day'],
        say: ["**On-call** is for stores that need regular dev work but don't want to hire in-house. Monday to Friday, with a reply within 3 hours on anything Shopify."], cards: [PLAN.oncall], acts: [CALL], chips: [['Something smaller', 'growth'], ['Can I cancel?', 'cancel']] },
      { id: 'insurance', topic: 'pricing', think: 'Opening Theme Insurance', q: ['theme insurance', 'backup my theme', 'theme backups', 'protect my theme', 'restore my store', 'bfcm', 'black friday support', 'insure', 'github backup', 'what if my theme breaks'],
        say: ["**Shopify Theme Insurance** is Sajaath's own app. It backs your store up to your own GitHub repository, restores it when something breaks, and includes quick fixes every month.", 'Quick fixes cover bugs and small corrections. New sections and features are separate.'], cards: [PLAN.insurance], acts: [{ label: 'See the details', href: '~/#pricing' }], chips: [['Other plans', 'pricing'], ['Ask Sajaath', 'contact']] },
      { id: 'billing', topic: 'pricing', q: ['how is it billed', 'payment terms', 'how do i pay', 'deposit', 'upfront payment', 'milestones', 'invoice', 'when do i pay', 'estimate', 'hour cap', 'what if it takes longer', 'hidden costs', 'fixed price'],
        say: ['**Hourly:** a $100 deposit starts the work and comes off your final bill. Every change is itemised with an hour cap, and going over the cap is on Sajaath.', '**Care and Growth:** paid upfront each month. **On-call:** three milestone payments a month. **Custom software:** a fixed price, paid in milestones.'],
        chips: [['Can I cancel?', 'cancel'], ['Start a project', 'start']] },
      { id: 'cancel', topic: 'pricing', q: ['can i cancel', 'cancel anytime', 'contract length', 'minimum term', 'commitment', 'notice period', 'lock in'],
        say: ['Yes. The plans run month to month and you can cancel anytime.'], chips: [['Compare plans', 'pricing'], ['Book a call', 'call']] },
      { id: 'audit', topic: 'start', q: ['free audit', 'store audit', 'can you check my store', 'review my store', 'what is wrong with my store', 'free consultation', 'look at my store'],
        say: ["There's a **free store audit**: Sajaath goes through your store, theme and apps, checks what's possible and finds the cleanest way to do it. Share your store link in a short form and you get the ideas by email within three working days."], acts: [AUDIT, CALL], chips: [['What happens next?', 'process']] },

      /* ---------- services ---------- */
      { id: 'services', topic: 'services', think: 'Listing services', q: ['services', 'what do you do', 'what do you offer', 'what can sajaath do', 'what kind of work do you do', 'offerings'],
        say: ['Shopify development first, plus the day-to-day work around it.'],
        list: [['Store builds', 'Custom or tailored themes'], ['Speed & CRO', 'Faster, better converting'], ['Store design', 'Figma concepts with a designer'], ['Apps & automation', 'Shopify Flow, Make.com'], ['Store management', 'Products, settings, app research'], ['Custom software', 'Apps and portals by the team']],
        acts: [{ label: 'See services', href: '~/#services' }], chips: [['Help me pick', 'pick'], ['What does it cost?', 'pricing']] },
      { id: 'builds', topic: 'builds', q: ['build a new store', 'i need a new website', 'create an online shop', 'shopify store from scratch', 'custom theme', 'pre built theme', 'do you build custom themes or use pre built ones', 'redesign my store', 'relaunch', 'new store', 'figma to shopify', 'develop a theme', 'start a new shop'],
        say: ['Both routes work: a fully custom theme from scratch, or an existing one like **Horizon, Dawn or Focal** tailored to your brand.', 'A simple store can take **1–2 weeks**; a fully custom build takes several weeks. Bigger builds are quoted up front.'],
        acts: [START, { label: 'See past builds', href: '~/#work' }], chips: [['How does it work?', 'process'], ['Do you design too?', 'design'], ['What does it cost?', 'pricing']] },
      { id: 'improve', topic: 'services', q: ['can you improve my existing store', 'improve my store', 'update my current store', 'add a feature to my store', 'customise my theme', 'change my theme', 'landing page', 'product page', 'build a landing page', 'work on an existing theme', 'edit my shop'],
        say: ['Yes. Performance, UI/UX, conversion and new features, without rebuilding your store from scratch.', "It's all done on a copy of your theme, so your live store isn't touched."], acts: [CALL], chips: [['Free store audit', 'audit'], ['What does it cost?', 'pricing'], ['Browse ready-made sections', 'sections']] },
      { id: 'speed', topic: 'services', think: 'Looking into speed & CRO', q: ['speed optimisation', 'my store is slow', 'make my store faster', 'page speed', 'lighthouse score', 'core web vitals', 'performance', 'conversion rate', 'cro', 'increase sales', 'more sales', 'low conversion', 'make my store convert better', 'convert more visitors'],
        say: ['Sajaath finds the bottlenecks in apps and JavaScript, fixes image handling and lifts speed scores on mobile and desktop, along with conversion-focused improvements.', 'Small features get lightweight custom code where possible: no extra script and no monthly app fee.'], acts: [{ label: 'Get a free audit', do: 'call' }], chips: [['CRO projects', 'projects'], ['What does it cost?', 'pricing']] },
      { id: 'design', topic: 'services', q: ['do you design', 'store design', 'ui ux design', 'figma design', 'web designer', 'i have no design', 'who does the design', 'logo design'],
        say: ['Yes. Concepts are made in Figma with an experienced eCommerce designer and reviewed with you before any development. Already have a design? It gets built pixel-perfect.'], acts: [START], chips: [['New store builds', 'builds'], ['Past work', 'projects']] },
      { id: 'automation', topic: 'services', q: ['automation', 'shopify flow', 'make.com', 'zapier', 'automate my store', 'app integration', 'connect an app', 'install an app', 'style an app', 'klaviyo', 'integrate apps'],
        say: ['Integrating and styling the right apps, and automating store operations with **Shopify Flow** and **Make.com**. For order, inventory or ERP sync, the wider team steps in.'], chips: [['Bigger integrations', 'custom'], ['What does it cost?', 'pricing']] },
      { id: 'manage', topic: 'services', q: ['store management', 'manage my store', 'add products', 'upload products', 'virtual assistant', 'which app should i use', 'app research', 'daily tasks', 'shopify admin'],
        say: ['Yes, that too: products, collections and settings, installing and setting up apps, and testing options side by side before you commit to one.'], chips: [['Monthly plans', 'pick-ongoing'], ['Hourly rate', 'hourly']] },
      { id: 'migration', topic: 'services', q: ['migrate to shopify', 'migration', 'move from shopware', 'move from woocommerce to shopify', 'switch to shopify', 'switch platform', 'magento to shopify', 'shopware'],
        say: ['Sajaath has done this kind of work: **Salz Kultur** moved from Shopware to Shopify, and **Schuldner** was a relaunch with a page migration.', "Every move is different, so it's best to talk yours through."], acts: [CALL, { label: 'See the work', href: '~/#work' }], chips: [['How does it work?', 'process']] },
      { id: 'seo', topic: 'services', q: ['seo', 'do you do seo', 'google ranking', 'search engine optimisation', 'rank on google', 'ads', 'marketing', 'run my ads'],
        say: ["SEO and marketing aren't on the list of services here. Speed, image handling and clean theme code are, and those help search too. For anything beyond that, ask Sajaath directly."], acts: [WA], chips: [['Speed & CRO', 'speed'], ['All services', 'services']] },
      { id: 'plus', topic: 'services', q: ['shopify plus', 'do you work with shopify plus', 'plus store', 'enterprise'],
        say: ["Yes. That includes 30+ stores with Eshop Guide, a Shopify Plus agency, and there's a dedicated Shopify Plus developer on the team in Europe."], chips: [['Meet the team', 'team'], ['Career so far', 'experience']] },

      /* ---------- process ---------- */
      { id: 'process', topic: 'process', think: 'Walking through the process', q: ['how does it work', 'process', 'how do you work', 'steps', 'workflow', 'how does a project run', 'what happens next', 'what happens after i send a request', 'ablauf'],
        say: ['Eight short steps, and nothing goes live without your yes.'],
        steps: ['**Query.** You send the request: a message, a link or a short video. You get questions back, not a quote.', '**Analyse.** A free store audit, three days at most, to confirm it is possible and find the cleanest way.', '**Estimate.** Each change is listed with its hours, under an hour cap. On a monthly plan the work simply starts.', '**Agree.** You pick the items. A short agreement covers scope, hour cap, timeline and payment.', '**Build.** On a copy of your live theme, never the live one.', '**Test.** On a real iPhone, Android phone, iPad and desktop, with your apps and products.', '**Review.** You check a preview link and send feedback.', '**Live.** A final test and a walkthrough, published only after your yes.'],
        acts: [START], chips: [['How long does it take?', 'timeline'], ['How is it billed?', 'billing'], ['Is my live store safe?', 'safe']] },
      { id: 'timeline', topic: 'builds', q: ['how long does it take', 'how long does a store build take', 'timeline', 'turnaround', 'when can you start', 'deadline', 'how fast can you deliver', 'delivery time', 'wie lange dauert das', 'how many weeks', 'availability', 'are you available'],
        say: ['A simple store can take **1–2 weeks**, and a fully custom build several weeks. Ready-made sections are mostly done in **2–5 working days**.', 'For a start date, ask Sajaath directly. I can see the site but not the calendar.'], acts: [CALL, WA], chips: [['How does it work?', 'process'], ['Ready-made sections', 'sections']] },
      { id: 'safe', topic: 'process', q: ['is my live store safe', 'will you break my store', 'do you work on the live theme', 'downtime', 'store access', 'what access do you need', 'collaborator', 'risk'],
        say: ["Your live theme is never touched. Work happens on a duplicate, custom code sits in its own snippets and sections, and it's published only after you've approved it."], chips: [['How is it tested?', 'testing'], ['Back up my theme', 'insurance']] },
      { id: 'testing', topic: 'process', q: ['how do you test', 'testing', 'mobile friendly', 'responsive', 'which devices', 'quality', 'browser support', 'does it work on mobile'],
        say: ["On real devices: an iPhone, an Android phone, an iPad and desktop, because emulators miss things. It's also checked with your apps, at every screen width and across your products."], chips: [['The whole process', 'process']] },
      { id: 'editable', topic: 'process', q: ['can i edit it myself', 'can i change the content', 'do i need to know code', 'theme editor', 'editable', 'edit without code'],
        say: ["Yes. Sections are built for Shopify's theme editor, so your team can change text, images and layout without calling a developer."], chips: [['Ready-made sections', 'sections'], ['How does it work?', 'process']] },

      /* ---------- team & custom software ---------- */
      { id: 'custom', topic: 'custom', think: 'Checking what the team builds', q: ['custom app', 'build a shopify app', 'private app', 'custom software', 'integration', 'portal', 'dashboard', 'b2b wholesale portal', 'erp integration', 'sync inventory', 'order sync', 'amazon ebay integration', 'connect shopify to amazon', 'sync with ebay', 'web application', 'laravel developer', 'api integration', 'what can the team build'],
        say: ["That's one for the team. They build custom Shopify apps, partner and wholesale portals, integrations (Stripe, Amazon, eBay, ERPs), automation and full web applications.", 'Sajaath stays your single point of contact from the first call to launch.'], acts: [CALL, { label: 'Team page', href: '~/team/' }], chips: [["Who's on the team?", 'team'], ['How is it priced?', 'custom-price'], ['How does a build run?', 'team-process']] },
      { id: 'ai-ops', topic: 'custom', think: 'Opening AI Ops', q: ['ai ops', 'what is ai ops', 'ai os', 'what is ai os', 'ai operations', 'ai office', 'ai agents', 'ai agents for my agency', 'can you build ai agents', 'ai automation', 'ai operating system', 'mcp server', 'ai for my team', 'automate my agency with ai'],
        say: ["**AI Ops** is a private AI operations system for an agency or store team. AI agents handle the repetitive checking and drafting across ads, SEO, email, shop, sales and reporting, and people approve anything that touches a client.", "It's read-only by design, so it can't change a store or an ad account. It's set up around your team, so it starts with a call."], acts: [CALL, { label: 'See how it works', href: '~/ai-ops/' }], chips: [['Tracking dashboard', 'ad-tracking'], ['Payment bridge', 'payment-bridge'], ["Who's on the team?", 'team']] },
      { id: 'payment-bridge', topic: 'custom', think: 'Opening the payment bridge', q: ['payment bridge', 'apple pay', 'google pay', 'apple pay and google pay on shopify', 'wallet payments', 'external payment provider', 'custom payment provider', 'my payment provider does not support shopify', 'high risk payment provider', 'payment gateway integration'],
        say: ["The **payment bridge** lets a Shopify store use a payment provider that doesn't connect to Shopify's checkout. It covers cards, digital wallets such as Apple Pay and Google Pay, and bank transfers.", 'Card and wallet payments happen on the provider\'s secure page. Each one is confirmed with the provider before the order is marked paid in Shopify. Refund routing and double payment checks are built in.'], acts: [CALL, { label: 'See how it works', href: '~/payment-bridge/' }], chips: [['AI Ops', 'ai-ops'], ['Tracking dashboard', 'ad-tracking']] },
      { id: 'ad-tracking', topic: 'custom', think: 'Opening the tracking dashboard', q: ['server side tracking', 'ad tracking', 'tracking dashboard', 'roas', 'ads dashboard', 'attribution', 'conversion tracking', 'meta conversions api', 'ad spend reporting', 'facebook pixel', 'tiktok ads tracking'],
        say: ['The **tracking dashboard** brings your ad platforms into one place and matches every paid Shopify order to one source, so you see what your ads really return.', 'Meta, Google, TikTok and Reddit are already supported. Others, such as ChatGPT, Pinterest, LinkedIn or Amazon Ads, can be added after a check of what data they share. It also sends paid orders back to the ad platforms, and posts reports to Slack.'], acts: [CALL, { label: 'See how it works', href: '~/ad-tracking/' }], chips: [['AI Ops', 'ai-ops'], ['Payment bridge', 'payment-bridge']] },
      // these have no questions of their own: the `direct` rules below send people here
      { id: 'ai-ops-tools', topic: 'custom', q: [],
        say: ["It connects to your ad platforms and live tracking data, your Shopify stores, email marketing, Slack, your project tool and the AI chat apps your team already uses.", "Store and ad account connections are read-only. The agents prepare, and a person applies the change."], acts: [CALL, { label: 'See how it works', href: '~/ai-ops/' }], chips: [['How is it priced?', 'custom-price'], ['The short version', 'ai-ops']] },
      { id: 'bridge-methods', topic: 'custom', q: [],
        say: ["Shoppers pay on your provider's secure page, so it depends on what your provider offers. That can be cards, digital wallets such as Apple Pay and Google Pay, or bank transfers.", "For anything else, like Klarna, tell Sajaath which provider you use on the call."], acts: [CALL, { label: 'See how it works', href: '~/payment-bridge/' }], chips: [['What about refunds?', 'bridge-refunds'], ['How is it priced?', 'custom-price']] },
      { id: 'bridge-refunds', topic: 'custom', q: [],
        say: ["A refund goes back the way the order was really paid: through the provider, or into a bank transfer file. If that isn't clear, the refund is blocked until someone has looked at it."], acts: [CALL, { label: 'See how it works', href: '~/payment-bridge/' }], chips: [['Which payment methods?', 'bridge-methods'], ['How is it priced?', 'custom-price']] },
      { id: 'ad-platforms', topic: 'custom', q: [],
        say: ["Meta, Google, TikTok and Reddit are already supported.", "Others, such as ChatGPT, Pinterest, Snapchat, LinkedIn, Microsoft or Amazon Ads, can be added after a check of what data they share."], acts: [CALL, { label: 'See all platforms', href: '~/ad-tracking/#platforms' }], chips: [['How does the dashboard work?', 'ad-tracking'], ['How is it priced?', 'custom-price']] },
      { id: 'custom-price', topic: 'custom', q: ['how much does an app cost', 'custom software price', 'price of a custom app', 'how is a custom build priced', 'cost of integration'],
        say: ["A **fixed price, paid in milestones**. Send a short brief or talk it through, and you'll get a proposal with the approach, hours by role, a timeline and the price."], acts: [CALL, { label: 'Send a brief', href: 'mailto:hello@sajaath.com?subject=Project%20brief' }], chips: [['How does a build run?', 'team-process']] },
      { id: 'team', topic: 'custom', q: ['who is on the team', 'team', 'how big is your team', 'do you work alone', 'team members', 'other developers', 'meet the team'],
        say: ['Small, senior and hands-on. You work directly with the people building your system.'],
        list: [['Sajaath', 'Product owner & Shopify specialist'], ['F. Mohamed', 'Senior Tech Lead'], ['A. Mohamed', 'Senior Software Engineer'], ['Vathan S.', 'Shopify Plus Developer'], ['S. Mohamed', 'Automation Expert']],
        acts: [{ label: 'Meet the team', href: '~/team/' }], chips: [['What can they build?', 'custom'], ['Their past projects', 'team-work']] },
      { id: 'team-process', topic: 'custom', q: ['how does a custom build run', 'how long does an app take', 'app development process', 'weekly demo', 'discovery phase'],
        say: ['**Days 1–3:** discovery, with a solution document, data model and acceptance criteria. **Weekly:** working software on a test environment, with a demo. **Go live** after your approval.', 'Then 30 days of free bug fixing, and support billed only for time used.'], acts: [CALL], chips: [['How is it priced?', 'custom-price'], ['Support after launch', 'after']] },
      { id: 'team-work', topic: 'custom', q: ['what has the team built', 'team projects', 'focal software', 'retailabc', 'software projects'],
        say: ['Some that can be shown:'], list: [['Focal Software', 'Connects Shopify, Amazon, eBay and WooCommerce'], ['RetailABC', 'Multi-marketplace product, order and stock sync'], ['eCommerce Batch Integration', 'High-volume ERP sync on AWS']],
        acts: [{ label: 'See the projects', href: '~/team/#experience' }], chips: [['Why only three?', 'nda'], ['What can they build?', 'custom']] },
      { id: 'nda', topic: 'custom', q: ['nda', 'confidential', 'sign an nda', 'why only three', 'keep my idea secret'],
        say: ["Many of the team's projects are covered by confidentiality agreements, so they stay private. Sajaath can walk you through similar work on a call."], acts: [CALL] },
      { id: 'after', topic: 'custom', q: ['support after launch', 'after launch', 'warranty', 'bug fixes after', 'what if i find a bug later', 'guarantee'],
        say: ['Team builds come with **30 days of free bug fixing**, then support by the hour with no monthly commitment. Sections that get left behind by a theme update are moved for free within 14 days of install.', 'For a theme build, a monthly plan or Theme Insurance keeps someone on it.'], chips: [['Monthly plans', 'pick-ongoing'], ['Theme Insurance', 'insurance']] },

      /* ---------- section store ---------- */
      { id: 'sections', topic: 'sections', think: 'Opening the section library', q: ['section store', 'sections', 'shopify sections', 'ready made sections', 'section library', 'what sections do you have', 'browse sections', 'find a section', 'buy a section'],
        say: ['100+ hand-built sections you buy once and keep. Sajaath installs them in your theme and styles them to match: no app, no monthly fee.', "Tell me what you're after and I'll search the library. Something like \"before and after slider\" works well."],
        acts: [{ label: 'Browse the library', href: '~/shopify-sections/' }], chips: [['For my cart', '?cart drawer and upsells'], ['For reviews', '?review wall'], ['What do they cost?', 'sec-price'], ['Will they fit my theme?', 'sec-compat']] },
      { id: 'sec-price', topic: 'sections', live: 'sectionPrice', think: 'Reading section prices', q: ['how much is a section', 'section price', 'what do sections cost', 'price of sections', 'section discount', 'volume discount', 'cheapest section', 'discount', 'bundle discount'],
        say: [], acts: [{ label: 'Browse the library', href: '~/shopify-sections/' }], chips: [['Price for 5 sections', '?how much for 5 sections'], ['How does ordering work?', 'sec-order']] },
      { id: 'sec-compat', topic: 'sections', q: ['will sections work with my theme', 'theme compatibility', 'compatible with my theme', 'does it work with dawn', 'works with horizon', 'online store 2.0', 'vintage theme', 'old theme', 'will it fit my theme', 'impulse prestige theme'],
        say: ["If your theme is **Online Store 2.0** (you can add sections to any page in the Theme Editor), yes. That includes Dawn, Horizon and almost every Theme Store theme sold since 2021.", 'Your theme is checked before you pay. Older vintage themes need extra work and are quoted separately.'], chips: [['How does ordering work?', 'sec-order'], ['Do they slow my store?', 'sec-speed']] },
      { id: 'sec-speed', topic: 'sections', q: ['will sections slow my store down', 'do sections slow my store', 'section performance', 'how heavy are the sections', 'section javascript size'],
        say: ['Hardly. Most ship a few kilobytes at most and many have no JavaScript at all. Files load only on pages that use the section, and each card shows the exact weight.'], chips: [['Browse sections', 'sections'], ['My store is already slow', 'speed']] },
      { id: 'sec-order', topic: 'sections', q: ['how do i order a section', 'how does ordering work', 'how to buy sections', 'section install', 'how are sections installed', 'section installation time', 'how long does a section take'],
        say: ["Nothing is charged on the page. It's four steps, and most orders are ready in **2–5 working days**."],
        steps: ['Add sections to your pack and send the list on WhatsApp or by email.', 'Sajaath checks your theme and emails a short agreement with the total.', 'Once signed, they go into a copy of your theme, styled to match.', 'You review a preview link and publish.'],
        acts: [{ label: 'Browse the library', href: '~/shopify-sections/' }], chips: [['What do they cost?', 'sec-price'], ['Will they fit my theme?', 'sec-compat']] },
      { id: 'sec-fee', topic: 'sections', q: ['is there a monthly fee for sections', 'do i need an app for sections', 'subscription for sections', 'one time payment', 'app fee'],
        say: ['No app and no subscription. The code lives in your theme, and sections that use search, recommendations or the cart run on Shopify\'s own free APIs.'], chips: [['What do they cost?', 'sec-price'], ['How does ordering work?', 'sec-order']] },
      { id: 'sec-update', topic: 'sections', q: ['what happens to sections when i update my theme', 'theme update sections', 'change theme later', 'move sections to new theme', 'switch theme'],
        say: ["Updating a theme creates a new copy, and custom sections don't always come along. Within **14 days** of install, moving them is free. After that it's a small fixed fee."], chips: [['Back up my theme', 'insurance'], ['Browse sections', 'sections']] },
      { id: 'sec-edit', topic: 'sections', q: ['can i change the section design', 'customise a section', 'change section colours', 'edit section text', 'section settings'],
        say: ['Text, colours, images and layout options are yours to change any time in the Theme Editor. Design changes beyond those settings are billed at the hourly rate, $40.'], chips: [['Need a custom section?', 'sec-custom'], ['Browse sections', 'sections']] },
      { id: 'sec-custom', topic: 'sections', q: ['custom section', 'section that is not in the library', 'build a section for me', 'i need a custom section', 'section not listed', 'own section idea'],
        say: ["Sajaath builds custom sections from scratch too. Describe what it should do and you'll get a quote."], acts: [CALL, WA], chips: [['Search the library first', 'sections']] },
      { id: 'sec-agency', topic: 'sections', q: ['sections for my clients', 'agency order sections', 'sections for client stores', 'use a section on multiple stores', 'license for several stores'],
        say: ['Each order covers one store. For several client stores, send the whole list and Sajaath will quote it as a batch.'], acts: [WA], chips: [['Working with agencies', 'agencies']] },
      { id: 'sec-blocks', topic: 'sections', q: ['theme blocks or section blocks', 'what are theme blocks', 'difference between theme blocks and section blocks', 'which blocks do i need'],
        say: ["You don't need to choose. **Theme blocks** are Shopify's newest system: blocks in their own files that can nest and be reused. **Section blocks** are the classic 2.0 way. Both are edited the same way in the Theme Editor."], chips: [['Will they fit my theme?', 'sec-compat']] },

      /* ---------- next step ---------- */
      { id: 'contact', topic: 'start', q: ['contact', 'how can i reach you', 'email address', 'phone number', 'whatsapp', 'talk to a human', 'speak to sajaath', 'message sajaath', 'get in touch', 'kontakt', 'ask sajaath'],
        say: ['Pick whichever is easiest:'], cards: [{ type: 'contact' }], chips: [['What happens next?', 'process']] },
      { id: 'call', topic: 'start', q: ['book a call', 'schedule a meeting', 'free call', 'calendly', 'zoom call', 'can we talk', 'appointment', 'termin', 'demo'],
        say: ["It's a free 30-minute intro call. Pick a time that suits you:"], acts: [{ label: 'Pick a time', do: 'call' }], chips: [['I prefer messaging', 'contact']] },
      { id: 'start', topic: 'start', q: ['start a project', 'hire you', 'i want to work with you', 'i have a project', 'lets start', 'get started', 'send a brief', 'submit inquiry', 'i want something similar', 'get a quote', 'request a quote'],
        say: ["Send a short inquiry with your store, what you need and your timeline. Sajaath asks about anything unclear, then sends a quote, so nothing is guessed."], acts: [START, CALL], chips: [['How does it work?', 'process']] },
      { id: 'social', topic: 'start', q: ['linkedin', 'instagram', 'facebook', 'social media', 'github profile', 'follow you'],
        say: ['You can find Sajaath here:'], acts: [{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/sajaathmohamed/' }, { label: 'GitHub', href: 'https://github.com/mohamedsajaath' }, { label: 'Instagram', href: 'https://www.instagram.com/sajaath.mohamed/' }] }
    ]
  };
})();
