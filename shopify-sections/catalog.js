/*
  Shopify section catalog: the single source of truth for /shopify-sections/.
  Edit prices, text or images here; the page renders everything from this file.

  arch:   "theme"   = Theme blocks (files in /blocks, nestable, rendered with {% content_for 'blocks' %})
          "section" = Section blocks (classic Online Store 2.0 blocks defined in the section schema)
          "global"  = Global section (lives in the header / overlay / footer section group, on every page)
  tier:   "essential" | "signature" | "flagship"  (prices in TIERS below)
  js/css: weight budget in KB, minified + gzipped. js: 0 means the section ships no JavaScript.
  proven: internal note only (the section already runs on a client store). Not shown on the page.
  useOn:  optional list for "Use it on" in the detail view (otherwise taken from the category).
  img:    preview image. Swap for a real screenshot (e.g. previews/quick-search.webp) whenever you have one.
  example: optional URL of a live demo (e.g. a demo store page). When set, "View example" opens it in a new tab;
           otherwise it opens a large view of the preview image.
*/
window.SECTION_CATALOG = {
  currency: "USD",

  tiers: {
    essential: { name: "Essential", price: 24, note: "Mostly Liquid + CSS. Little or no JavaScript." },
    signature: { name: "Signature", price: 44, note: "Interactive or richly designed, with more settings and layouts." },
    flagship: { name: "Flagship", price: 79, note: "The big builds: cart, search, quizzes and shoppable experiences." }
  },

  // volume discount on the whole order, by number of sections
  discounts: [
    { min: 10, off: 0.30, label: "10+ sections" },
    { min: 5, off: 0.20, label: "5–9 sections" },
    { min: 3, off: 0.10, label: "3–4 sections" }
  ],

  /*
    Sale. While active (and before "ends"), every section price is reduced by "off" (0.5 = 50%),
    rounded down to whole dollars. The page switches back to regular prices by itself after "ends".
    stackWithVolume: false pauses the volume discounts during the sale (50% already beats them);
    true applies the volume discount on top of the sale price.
  */
  sale: {
    active: false,
    name: "2026 Sale",
    off: 0.5,
    ends: "2026-12-31T23:59:59+05:30",
    stackWithVolume: false
  },

  categories: {
    nav: "Navigation & search",
    cart: "Cart & checkout",
    product: "Product page",
    merch: "Merchandising",
    story: "Storytelling",
    proof: "Social proof & trust",
    engage: "Engagement"
  },

  archs: {
    theme: {
      name: "Theme blocks",
      short: "Theme blocks",
      text: "Shopify's newest architecture. Blocks live in their own files, nest inside each other and can be reused across sections. I add the /blocks files, so it installs in any Online Store 2.0 theme."
    },
    section: {
      name: "Section blocks",
      short: "Section blocks",
      text: "Classic Online Store 2.0. Blocks are defined inside the section itself. Works in every 2.0 theme, including older Dawn-based themes."
    },
    global: {
      name: "Global section",
      short: "Global",
      text: "Sits in the header, overlay or footer group, so it is on every page and edited once in the Theme Editor."
    }
  },

  /*
    Client reviews, copied word for word from the testimonials on the home page.
    Add reviews from section buyers here as they come in (put them first).
    photo: path from /shopify-sections/, or leave it out to show initials. tag: what the work was.
    featured: true makes the card larger.
  */
  reviewsLink: "https://www.trustpilot.com/review/sajaath.com",
  reviewsLinkLabel: "Read reviews on Trustpilot",
  // how many client reviews to show as cards (the rating summary still counts all of them)
  reviewsShown: 3,
  reviews: [
    {
      name: "Adam B", company: "Livdor", rating: 5, tag: "Store redesign", featured: true,
      text: "Sajaath is an excellent Shopify developer. He understood the brief well and went above and beyond to redesign the website and achieve the tight deadline. Really pleased with the final outcome, communication throughout and I would definitely recommend him."
    },
    {
      name: "Daniel Geiger", company: "Scale Solutions", rating: 5, tag: "Theme development", photo: "../assets/images/clients/daniel-geiger.jpg",
      text: "Sajaath is a standout developer who does an amazing job supporting our e-commerce agency on various client projects. He was instrumental in our Shopify theme development, consistently delivering clean, high-performance code under tight agency deadlines."
    },
    {
      name: "Jan Moritz", company: "OOAKLINE", rating: 5, tag: "CRO project", photo: "../assets/images/clients/jan-moritz.jpg",
      text: "Very happy with the work of Mohamed. We were working together on a CRO project for a D2C brand. He is a great developer and made every request possible. Communication was seamless and he is honest about the time it took. We from OOAKLINE really recommend him!"
    },
    {
      name: "Julian Fritsch", company: "Scale Solutions", rating: 5, tag: "Custom features", photo: "../assets/images/clients/julian-fritsch.jpg",
      text: "Always a pleasure working with Sajaath. His deliveries are right on time and also very high quality. We did a lot of Shopify projects and custom features with him and it always worked out great."
    },
    {
      name: "Tarek Jaber", company: "FuxlShop", rating: 5, tag: "Fixes & support", photo: "../assets/images/clients/tarek-jaber.png",
      text: "Anyone who tries their service will never lose anything. They don't ask for anything extra, they know exactly what they're doing, and they fix everything quickly and easily. Real trust, real quality, and outstanding service."
    },
    {
      name: "Oliver Schönbett", company: "Eshop Guide", rating: 5, tag: "Frontend development", photo: "../assets/images/clients/oliver.jpg",
      text: "I have been working with Sajaath on several Shopify frontend development projects, and I really enjoyed the collaboration. Sajaath is very responsible, pays attention to detail and is a versatile, skilled Shopify frontend developer."
    },
    {
      name: "Tom Mathew", company: "Onda", rating: 5, tag: "Shopify project",
      text: "Sajaath is a reliable, technically competent Shopify developer and did a splendid job on our project. He provided clear timelines, communicated status promptly and delivered on-time. I recommend him."
    },
    {
      name: "Prath Losh", company: "Tectera", rating: 5, tag: "Shopify development", photo: "../assets/images/clients/prath-losh.jpg",
      text: "He demonstrated strong technical expertise, attention to detail, and a clear understanding of Shopify development. Communication was always prompt and professional, and he consistently delivered tasks on time while maintaining a high standard of quality."
    },
    {
      name: "Van Nguyen", company: "StayGoldenHi", rating: 5, tag: "Store work", photo: "../assets/images/clients/van-nguyen.jpg",
      text: "Sajaath has good working ethics and is very responsive. He's very humble and open for constructive feedback."
    }
  ],

  /*
    Section reviews: reviews from people who bought a section. section = the section id.
    The ones marked sample: true are EXAMPLES to show the design. They are labelled "Sample" on the page.
    Before going live, set showSampleReviews to false (or delete them), and add real buyer reviews
    without the sample flag, e.g.
    { section: "cart-drawer", name: "First L.", company: "Store name", rating: 5, text: "..." }
  */
  showSampleReviews: false,
  sectionReviews: [
    {
      section: "quick-search", name: "Skincare brand owner", company: "Sample · UK store", rating: 5, sample: true,
      text: "Search used to just send people to a results page. Now they see products and prices while typing, and the “Pairs well with” row adds a second item to a lot of orders."
    },
    {
      section: "cart-drawer", name: "Fashion store manager", company: "Sample · EU store", rating: 5, sample: true,
      text: "The drawer finally looks like part of our theme. Customers see what they're saving before checkout, and the recommendations are easy to change in the Theme Editor."
    },
    {
      section: "hero-hotspots", name: "Home goods founder", company: "Sample · US store", rating: 5, sample: true,
      text: "Our hero photo now sells the products in it. The dots are small and tidy, and the page didn't get any slower."
    },
    {
      section: "results-journey", name: "Wellness brand marketer", company: "Sample · UK store", rating: 5, sample: true,
      text: "It explains in ten seconds what our product does over months. Installed and matched to our fonts within a couple of days."
    },
    {
      section: "product-quiz", name: "Agency project lead", company: "Sample · Shopify agency", rating: 5, sample: true,
      text: "We ordered the quiz for a client store. Clean code, theme blocks we could extend, and the client edits every question themselves."
    },
    {
      section: "before-after", name: "Cleaning products owner", company: "Sample · AU store", rating: 5, sample: true,
      text: "Simple and it works on phones. Customers drag the slider and get it straight away."
    },
    {
      section: "reward-ladder", name: "Supplements store owner", company: "Sample · US store", rating: 4, sample: true,
      text: "The milestones push people to add one more item. I'd like more icon choices, but it does exactly what it says."
    },
    {
      section: "smart-faq", name: "Outdoor gear store owner", company: "Sample · EU store", rating: 5, sample: true,
      text: "Fewer “where is my order” emails since the FAQ got a search box. Setting up the questions took me ten minutes."
    }
  ],

  packs: [
    {
      id: "conversion",
      name: "Conversion kit",
      text: "Search, cart and urgency: the parts of the store closest to the money.",
      items: ["quick-search", "cart-drawer", "reward-ladder", "sticky-atc", "delivery-estimator"]
    },
    {
      id: "pdp",
      name: "Product page kit",
      text: "A long-form product page that sells: tiers, proof, value and a timeline.",
      items: ["tier-picker", "before-after", "box-contents", "results-journey", "fbt-builder"]
    },
    {
      id: "brand",
      name: "Brand story kit",
      text: "For stores that win on story: scroll chapters, numbers, a letter and a promise.",
      items: ["pinned-story", "text-reveal", "stats-band", "founder-note", "guarantee-seal", "review-wall"]
    }
  ],

  sections: [
    /* ---------------- Navigation & search ---------------- */
    {
      id: "quick-search", name: "Quick Search Overlay", cat: "nav", tier: "flagship", arch: "global", proven: true,
      tag: "Live results as you type, recently viewed and an upsell strip.",
      desc: "Clicking the search icon slides down a full-width search panel. Before typing it shows recently viewed products, popular searches and best sellers. While typing it shows products with prices and savings, matching collections and pages, and a “Pairs well with” strip from Shopify's recommendations. Single-variant products can be added to the cart from the results.",
      features: ["Debounced live results with highlighted matches", "Recently viewed, stored in the browser", "Quick add to cart, opens your cart drawer", "Full keyboard and screen-reader support", "Becomes a full-screen sheet on mobile"],
      render: "Liquid section rendered by Shopify's Predictive Search API, plus the Product Recommendations API for the upsell.",
      js: 6, css: 5, footprint: "Overlay · full width, panel max 1200px · full-screen sheet on mobile",
      settings: 22, blocks: "None (settings only)", apis: "Predictive Search API, Product Recommendations API, Cart AJAX API"
    },
    {
      id: "visual-mega-menu", name: "Visual Mega Menu", cat: "nav", tier: "signature", arch: "global", proven: true,
      tag: "Collection image tiles pulled straight from your collections.",
      desc: "A full-width mega menu where every child link becomes an image tile. Images come from the collection itself (or its first product), so there is nothing to upload. An intro column and a promo or featured-product card sit either side. On mobile the same tiles appear as a two-column grid in the menu drawer.",
      features: ["Images taken from collections automatically", "3–5 columns, square, portrait or landscape tiles", "Optional promo card or featured product", "Third-level links listed under each tile", "Staggered fade-in, off for reduced motion"],
      render: "Pure Liquid and CSS. Hooks into your theme's existing menu open/close, so it adds no JavaScript.",
      js: 0, css: 4, footprint: "Full width under the header · 2-column tile grid in the mobile drawer",
      settings: 16, blocks: "Mega menu (one per top-level link)", apis: "None"
    },
    {
      id: "command-palette", name: "⌘K Command Palette", cat: "nav", tier: "signature", arch: "global", proven: false,
      tag: "Press ⌘K or / to jump to any product, collection or page.",
      desc: "A keyboard-first launcher for power shoppers, like the ones in modern web apps. It lists products, collections, pages, policies and quick actions (“Track my order”, “Contact us”), filters as you type, and opens the result with Enter. A small search hint in the header shows the shortcut.",
      features: ["⌘K, Ctrl K and / shortcuts", "Groups: products, collections, pages, actions", "Fuzzy matching with arrow-key navigation", "Custom quick actions as blocks", "Tap-friendly bottom sheet on mobile"],
      render: "Liquid renders the static lists; product results come from the Predictive Search API.",
      js: 4, css: 3, footprint: "Centered modal, 640px wide · bottom sheet on mobile",
      settings: 10, blocks: "Quick action", apis: "Predictive Search API"
    },
    {
      id: "sentence-finder", name: "Sentence Finder Bar", cat: "nav", tier: "signature", arch: "theme", proven: false,
      tag: "“I'm shopping for ___ for ___ under ___.” Then one click.",
      desc: "A search that reads like a sentence. Each blank is a dropdown (category, need, budget, size…) built from your collections and filters. Pressing the button sends the shopper to the matching collection with Shopify's own filters already applied.",
      features: ["Blanks built from collections and filter values", "Sends to a filtered collection URL", "Each blank is its own block, reorder freely", "Works on home, landing and collection pages", "Stacks into a card on mobile"],
      render: "Liquid builds the options; a tiny script assembles the Storefront filtering URL.",
      js: 1.5, css: 2, footprint: "Full width band, ~220px tall · stacked card on mobile",
      settings: 8, blocks: "Blank (collection / filter / price), text", apis: "Storefront filtering (URL parameters)"
    },
    {
      id: "collection-rail", name: "Sticky Collection Rail", cat: "nav", tier: "essential", arch: "section", proven: false,
      tag: "A swipeable rail of collection pills that sticks under the header.",
      desc: "Round image pills for your main collections that scroll sideways and stick under the header while shopping. The current collection is highlighted, and the rail auto-scrolls to it.",
      features: ["Images from each collection", "Sticks under the header (optional)", "Active collection highlighted and centered", "Snap scrolling with edge fades", "Pills or rounded squares"],
      render: "Liquid and CSS scroll-snap; a few lines of script center the active pill.",
      js: 0.5, css: 2, footprint: "Full width · 96–120px tall",
      settings: 9, blocks: "Collection", apis: "None"
    },
    {
      id: "announcement-stack", name: "Smart Announcement Stack", cat: "nav", tier: "essential", arch: "theme", proven: true,
      tag: "Rotating messages, a live countdown and per-market text.",
      desc: "An announcement bar that does more than one line: rotate or marquee several messages, show a countdown to the end of a sale, and show different messages per market or language. Each message is a block with its own link, icon and dates.",
      features: ["Rotate, fade or marquee", "Countdown block with end date", "Show per market and per date range", "Icons and links per message", "Pauses on hover and for reduced motion"],
      render: "Liquid hides messages outside their dates or market on the server; script only drives the rotation and timer.",
      js: 1.5, css: 1.5, footprint: "Full width · 36–48px tall",
      settings: 8, blocks: "Message, countdown", apis: "None"
    },
    {
      id: "filter-chips", name: "Sticky Filter Chips with Live Counts", cat: "nav", tier: "signature", arch: "section", proven: false,
      tag: "Filters as chips under the header, each with a live product count.",
      desc: "Your collection filters become a row of chips that sticks under the header while shoppers scroll. Each chip shows how many products match, and tapping one updates the grid and the counts in place, with no page reload. A “Clear all” chip resets everything. On mobile the chips scroll sideways and “All filters” opens a bottom sheet with every filter group.",
      features: ["Counts come from Shopify's own filters", "Grid and counts update without a reload", "Active chips with a one-tap “Clear all”", "Sticks under the header (optional)", "Bottom sheet with all filter groups on mobile"],
      render: "Liquid section using Shopify storefront filtering; results and counts are swapped in through the Section Rendering API.",
      js: 3, css: 2.5, footprint: "Full width chip bar, 48–56px tall · horizontal scroll and bottom sheet on mobile",
      settings: 12, blocks: "Pinned filter (choose which filters show as chips)", apis: "Storefront filtering, Section Rendering API", useOn: ["Collection pages", "Search results"]
    },
    {
      id: "country-suggest", name: "Smart Country Suggestion", cat: "nav", tier: "signature", arch: "global", proven: false,
      tag: "“Looks like you're in Germany. Shop in EUR?” One tap to switch.",
      desc: "When a shopper's browser language and region suggest a different market, a small popover offers to switch to their country's currency and language. One tap submits Shopify's localization form, so prices, shipping and checkout all follow. The choice is remembered, so the question is asked once, not on every page.",
      features: ["Suggests a country from the browser's language settings", "Switches country, currency and language in one tap", "Only offers markets you sell to", "Remembers the answer in the browser", "Popover on desktop, bottom banner on mobile"],
      render: "Liquid lists your available countries and languages; a small script reads the browser locale and submits the localization form.",
      js: 1.5, css: 1.5, footprint: "Popover under the header, 300px wide · bottom banner on mobile",
      settings: 9, blocks: "None (settings only)", apis: "Localization form, Markets (localization object)"
    },
    {
      id: "infinite-canvas", name: "Infinite Canvas Collection", cat: "nav", tier: "flagship", arch: "section", proven: false,
      tag: "Drag around an endless moodboard of your products.",
      desc: "A collection shown as a large board of product images that shoppers drag and pan in any direction, like a moodboard. The board repeats at the edges, so it never runs out. Hovering a tile shows the name and price, and clicking opens the product. A minimap shows where you are, and a “Back to grid” button switches to a normal product grid.",
      features: ["Free drag and pan with mouse, trackpad or touch", "Endless wrap-around, images load as they come into view", "Name and price on hover or focus", "Minimap and “Back to grid” button", "Keyboard arrows pan, and a plain grid for reduced motion"],
      render: "Liquid outputs the collection's products; a custom element positions and recycles tiles with CSS transforms.",
      js: 6, css: 3, footprint: "Full width, 70–100vh · full-screen touch canvas on mobile",
      settings: 14, blocks: "None (settings only)", apis: "None", useOn: ["Collection pages", "Landing pages"]
    },
    {
      id: "view-transition-grid", name: "Morphing Product Cards", cat: "nav", tier: "signature", arch: "theme", proven: false,
      tag: "The card image grows into the product page hero as the page opens.",
      desc: "When a shopper clicks a product card, its image morphs smoothly into the hero image of the product page, and the rest of the page fades in around it. It uses the browser's View Transitions API, so it is real page navigation with nothing to load in advance. Browsers without support simply open the page as normal.",
      features: ["Card image morphs into the product hero", "Works across real page loads", "Falls back to normal navigation in older browsers", "Back button morphs the image back into the grid", "Off for reduced motion"],
      render: "Theme blocks for the product card and product media that set matching view-transition names, plus a few lines of CSS.",
      js: 0.5, css: 1, footprint: "No layout of its own · adds the transition to your existing cards and product media",
      settings: 5, blocks: "Card image, product hero (theme blocks)", apis: "None"
    },
    {
      id: "recently-viewed", name: "Recently Viewed Peek Dock", cat: "nav", tier: "signature", arch: "global", proven: false,
      tag: "A small tab that opens the last 8 products the shopper looked at.",
      desc: "A small tab sits at the edge of the screen. Tapping it slides out a slim dock with the last 8 products the shopper viewed, each with its price and a quick add button. It helps people get back to something they liked without searching for it again. The list is kept in the browser, so nothing is stored on the server.",
      features: ["Last 8 products, stored in the browser", "Live prices and stock from Shopify", "Quick add for single-variant products", "Tab position: bottom, left or right", "Horizontal strip with swipe on mobile"],
      render: "Liquid renders the dock; product IDs are kept in localStorage and the cards are fetched through the Section Rendering API.",
      js: 2.5, css: 2, footprint: "Edge tab and dock, ~110px tall · swipe strip above the bottom edge on mobile",
      settings: 8, blocks: "None (settings only)", apis: "Section Rendering API, Cart AJAX API"
    },
    {
      id: "thumb-nav", name: "Thumb-Zone Mobile Nav", cat: "nav", tier: "signature", arch: "global", proven: false,
      tag: "Mobile navigation at the bottom of the screen, where thumbs can reach.",
      desc: "On phones, the menu moves to a bar at the bottom of the screen with Home, Shop, Search and Bag. Tapping Shop raises a sheet with big category tiles and a search field, all within easy reach of one thumb. On desktop your normal header menu stays as it is.",
      features: ["Bottom bar with 4–5 tabs and a bag count", "Sheet with large image tiles from your menu", "Search field built into the sheet", "Hides on scroll down, returns on scroll up", "Desktop keeps your existing header menu"],
      render: "Liquid section in the header group built from your navigation menu; a small script opens the sheet and handles focus.",
      js: 2, css: 3, footprint: "Bottom bar, 64px + safe area · mobile only, desktop unchanged",
      settings: 13, blocks: "Tab, category tile", apis: "Predictive Search API"
    },
    {
      id: "chapter-nav", name: "Chapter Progress Nav", cat: "nav", tier: "essential", arch: "theme", proven: false,
      tag: "Sticky chapter links with a line that fills as you read.",
      desc: "For long About, brand or landing pages. A sticky bar lists the page's chapters, highlights the one being read and fills a thin progress line as the shopper scrolls. Clicking a chapter jumps to it. On mobile it shrinks to the current chapter name with the same progress line.",
      features: ["Chapters as blocks linked to page sections", "Progress line driven by CSS scroll animations", "Current chapter highlighted", "Script fallback for browsers without scroll animations", "Compact “3 of 5” bar on mobile"],
      render: "Theme blocks for each chapter; CSS scroll-driven animations with a small IntersectionObserver fallback.",
      js: 0.8, css: 1.5, footprint: "Sticky bar, 48–56px tall · compact bar on mobile",
      settings: 7, blocks: "Chapter (theme block)", apis: "None", useOn: ["About pages", "Landing pages"]
    },

    /* ---------------- Cart & checkout ---------------- */
    {
      id: "cart-drawer", name: "Conversion Cart Drawer", cat: "cart", tier: "flagship", arch: "global", proven: true,
      tag: "A cart drawer that sells: savings, upsells and trust in one panel.",
      desc: "A full-height side cart restyled around conversion. Line items show savings badges and a quantity stepper. Below them sit “Pairs perfectly with” recommendations, a “You save $X” total, an order note, trust lines and payment icons. Every change updates in place without a page reload.",
      features: ["Savings badges and a “You save” total", "Recommendation carousel with quick add", "Free-shipping bar support", "Trust row and payment icons", "Animated line items, accessible focus"],
      render: "Liquid drawer refreshed through the Section Rendering API after each Cart AJAX change.",
      js: 5, css: 5, footprint: "Right-side panel 440–480px · full-height sheet on mobile",
      settings: 24, blocks: "Trust line", apis: "Cart AJAX API, Section Rendering API, Product Recommendations API"
    },
    {
      id: "reward-ladder", name: "Reward Ladder", cat: "cart", tier: "signature", arch: "section", proven: false,
      tag: "Free shipping, then a gift, then 10% off. Shoppers climb the ladder.",
      desc: "A progress bar with up to four milestones. Each one unlocks something: free shipping, a free gift, a discount. The bar fills as the cart grows and tells the shopper exactly how much more unlocks the next reward. It works in the cart drawer, the cart page or as a header strip.",
      features: ["Up to 4 milestones as blocks", "Converts thresholds per market currency", "Confetti-free celebratory tick on unlock", "Updates live with the cart", "Works with your existing discounts"],
      render: "Liquid computes progress from the cart; script re-renders it after cart changes.",
      js: 1.5, css: 1.5, footprint: "Inline bar · 72–110px tall",
      settings: 7, blocks: "Milestone", apis: "Cart AJAX API"
    },
    {
      id: "gift-picker", name: "Free Gift Picker", cat: "cart", tier: "signature", arch: "section", proven: false,
      tag: "Over the threshold? Let the shopper choose their free gift.",
      desc: "When the cart passes a set amount, a row of gift cards appears and the shopper picks one. The chosen gift is added to the cart and removed again if the cart drops below the threshold. Pair it with an automatic discount to make the gift free.",
      features: ["Choose 1 of up to 6 gifts", "Adds and removes the gift automatically", "Locked state with “$X to go”", "Works in drawer and cart page", "Pairs with a Shopify automatic discount"],
      render: "Liquid gift cards; script adds or removes the gift through the Cart AJAX API.",
      js: 3, css: 2, footprint: "Inline row in the cart · horizontal scroll on mobile",
      settings: 8, blocks: "Gift product", apis: "Cart AJAX API"
    },
    {
      id: "sticky-atc", name: "Sticky Add-to-Cart Dock", cat: "cart", tier: "signature", arch: "section", proven: false,
      tag: "Slides in when the main button scrolls away. Variants included.",
      desc: "A slim bar that appears once the main Add to cart button leaves the screen. It shows the product image, title, price, a compact variant picker and the button, and stays in sync with the main product form.",
      features: ["Appears only after the main button scrolls away", "Compact variant picker, synced both ways", "Sold-out and unavailable states", "Top or bottom position", "Thumb-friendly full-width button on mobile"],
      render: "Liquid markup; an IntersectionObserver shows it, and it reuses your theme's product form.",
      js: 2, css: 1.5, footprint: "Fixed bar · 64–80px tall",
      settings: 7, blocks: "None", apis: "Cart AJAX API", useOn: ["Product pages"]
    },
    {
      id: "fbt-builder", name: "Bundle Builder: Bought Together", cat: "cart", tier: "signature", arch: "section", proven: false,
      tag: "Tick the extras, watch the total update, add all in one click.",
      desc: "The product plus two or three complementary products shown with plus signs between them. Shoppers tick or untick each one, choose variants, and the total and savings update instantly. One button adds the whole set.",
      features: ["Complementary products from Shopify or hand-picked", "Per-item variant selects", "Live total with optional bundle saving", "One-click add of the whole set", "Stacks vertically on mobile"],
      render: "Liquid section loaded through the Product Recommendations API (complementary intent).",
      js: 3, css: 2, footprint: "Contained, max 1100px · ~360px tall desktop",
      settings: 9, blocks: "Manual product (optional)", apis: "Product Recommendations API, Cart AJAX API", useOn: ["Product pages"]
    },
    {
      id: "delivery-estimator", name: "Delivery Countdown & ETA", cat: "cart", tier: "essential", arch: "theme", proven: false,
      tag: "“Order in 2h 14m, arrives Thursday 17 Dec.”",
      desc: "A small block for the product page that counts down to your daily dispatch cut-off and shows the delivery date range. It skips weekends and holidays you list, and can show a different message per market.",
      features: ["Daily cut-off time in your store's timezone", "Skips weekends and listed holidays", "Delivery range per market", "Icon timeline: ordered, shipped, delivered", "Hides itself for sold-out products"],
      render: "Theme block rendered by Liquid; a tiny script runs the countdown and date maths.",
      js: 1.5, css: 1, footprint: "Inline block in product info · ~90px tall",
      settings: 10, blocks: "It is a block (drops into your product section)", apis: "None", useOn: ["Product pages"]
    },
    {
      id: "dynamic-island", name: "Dynamic Island Cart Pill", cat: "cart", tier: "signature", arch: "global", proven: false,
      tag: "A black pill that grows to say “Added”, then shrinks back to your bag count.",
      desc: "A small floating pill shows the bag count. When something is added to the cart, it grows into a wider card with the product photo, “Added to bag” and progress towards free shipping, then shrinks back after a few seconds. Tapping it opens your cart drawer or cart page.",
      features: ["Smooth morph between pill and card", "Product photo, variant and free-shipping progress", "Top or bottom position", "Opens your cart drawer or cart page", "Announced to screen readers, still for reduced motion"],
      render: "Liquid pill in the header group; listens for Cart AJAX changes and morphs with CSS transitions.",
      js: 2, css: 2, footprint: "Floating pill, 120px wide, up to 340px expanded · full width minus 16px on mobile",
      settings: 10, blocks: "None (settings only)", apis: "Cart AJAX API"
    },
    {
      id: "swipe-upsells", name: "Swipeable Cart Upsells", cat: "cart", tier: "signature", arch: "section", proven: false,
      tag: "A stack of add-on cards in the cart. Swipe to skip, tap + to add.",
      desc: "A small stack of recommended add-ons sits in the cart drawer or on the cart page. Shoppers swipe a card away to see the next one, or tap + to add it to the cart. Cards show the sale price and the saving when a product has a compare-at price. Suggestions come from Shopify's complementary products, with manual picks as a fallback.",
      features: ["Swipe, drag or tap to move through cards", "One-tap add, the cart updates in place", "Shows savings from compare-at prices", "Complementary products from Shopify Search & Discovery", "Arrow buttons and keyboard support"],
      render: "Liquid section filled by the Product Recommendations API (complementary intent); adds through the Cart AJAX API.",
      js: 3, css: 2, footprint: "Card stack, ~260px tall · full width in the mobile cart sheet",
      settings: 9, blocks: "Fallback product", apis: "Product Recommendations API, Cart AJAX API, Section Rendering API", useOn: ["Cart drawer", "Cart page"]
    },
    {
      id: "gift-mode", name: "Gift Mode Toggle", cat: "cart", tier: "signature", arch: "theme", proven: false,
      tag: "One switch: “This is a gift”. Message, wrap and no prices on the slip.",
      desc: "A single toggle in the cart turns the order into a gift. It opens a gift message field, an optional gift wrap add-on and a “Hide prices on the packing slip” option, with a small envelope animation as it opens. Everything is saved to the order as cart attributes, so your team sees it in the admin and on packing slips.",
      features: ["Gift message saved as a cart attribute", "Optional gift wrap product, added and removed with the toggle", "“Hide prices” flag for your packing slip template", "Character counter on the message", "Envelope and ribbon animation, off for reduced motion"],
      render: "Theme blocks for the toggle, message and wrap; saves through the Cart AJAX API (attributes and lines).",
      js: 1.5, css: 1.5, footprint: "Inline panel in the cart, 200–300px tall when open · full width on mobile",
      settings: 8, blocks: "Gift message, gift wrap, packing slip option (theme blocks)", apis: "Cart AJAX API", useOn: ["Cart drawer", "Cart page"]
    },
    {
      id: "subscribe-save", name: "Subscribe & Save Toggle", cat: "cart", tier: "signature", arch: "theme", proven: false,
      tag: "One-time or subscribe. Pick how often, see the saving straight away.",
      desc: "Two purchase cards on the product page: one-time purchase, or subscribe and save. Picking subscribe opens frequency pills (every 2, 4 or 6 weeks), a perks list, and a price and button that update with the choice. Your subscription plans still come from a subscription app (Shopify Subscriptions is free); this is the product-page design those plans plug into.",
      features: ["One-time and subscribe cards with live saving", "Frequency pills built from your selling plans", "Perks list as blocks", "Button shows price and delivery interval", "Hides itself on products without a plan"],
      render: "Theme block that reads product.selling_plan_groups in Liquid and sends selling_plan with the add to cart.",
      js: 2.5, css: 2, footprint: "Inline block in product info · full-width cards and sticky button on mobile",
      settings: 12, blocks: "Perk line (theme block)", apis: "Selling plans, Cart AJAX API", useOn: ["Product pages"]
    },
    {
      id: "quantity-breaks", name: "Quantity Break Cards", cat: "cart", tier: "signature", arch: "theme", proven: false,
      tag: "Buy 1, buy 2 and save 10%, buy 3 and save 20%. One tap to choose.",
      desc: "Selectable cards for buying more than one: Buy 1, Buy 2 (save 10%), Buy 3 (save 20%). Each card shows the per-unit price, the total and the crossed-out full price, and one carries a “Most popular” badge. The button adds the chosen quantity. The real discount comes from automatic discounts you set up in Shopify, so cart and checkout always match the card.",
      features: ["2–4 break cards as blocks", "Per-unit price, total and saving", "“Most popular” and “Best value” badges", "Adds the chosen quantity in one click", "Pairs with Shopify automatic discounts"],
      render: "Theme blocks in Liquid; a small script sets the quantity on your theme's product form.",
      js: 1.5, css: 2, footprint: "Inline block in product info · stacked full-width cards on mobile",
      settings: 10, blocks: "Break card (theme block)", apis: "Cart AJAX API", useOn: ["Product pages"]
    },
    {
      id: "delivery-date", name: "Delivery Date Picker", cat: "cart", tier: "signature", arch: "theme", proven: false,
      tag: "A mini calendar in the cart. Shoppers pick the day it arrives.",
      desc: "A small calendar in the cart drawer or cart page where the shopper picks a delivery day. Weekends, holidays you list and days past your daily cut-off are greyed out, so only real options can be picked. The chosen date is saved to the cart and appears on the order in your admin, ready for packing.",
      features: ["Blocks weekends, listed holidays and past days", "Daily cut-off time in your store's timezone", "Minimum lead time and booking window", "Saved as a cart attribute on the order", "Can be required before checkout"],
      render: "Theme block in Liquid; a small script builds the calendar and saves the date with the Cart AJAX API.",
      js: 3, css: 1.5, footprint: "Card in the cart drawer or cart page · ~300px tall",
      settings: 14, blocks: "Closed date (theme block)", apis: "Cart AJAX API (cart attributes)", useOn: ["Cart drawer", "Cart page"]
    },
    {
      id: "pre-order", name: "Pre-order Mode", cat: "cart", tier: "signature", arch: "theme", proven: false,
      tag: "“Pre-order: ships 12 March.” Clear dates instead of a sold-out button.",
      desc: "When a variant is set to pre-order (a ship-date metafield, or out of stock with “continue selling” on), the button changes to “Pre-order: ships 12 March” and a strip shows the steps from order to delivery. The ship date is added to the cart line, so it shows in the cart, at checkout and on the order. Payment is taken at checkout as normal.",
      features: ["Per-variant ship date from a metafield", "Button text and badge change on their own", "Ship date saved as a line item property", "Order-to-delivery strip with optional progress", "Switches back when stock returns"],
      render: "Theme block in Liquid reading variant metafields and inventory policy; your product form adds the property.",
      js: 2, css: 1.5, footprint: "Inline block in product info · ~140px tall",
      settings: 11, blocks: "It is a block (drops into your product section)", apis: "Metafields, Cart AJAX API (line item properties)", useOn: ["Product pages"]
    },
    {
      id: "round-up", name: "Round Up for Charity", cat: "cart", tier: "essential", arch: "theme", proven: false,
      tag: "“Round up to $60 for ocean cleanup (+$2.40).” One tick in the cart.",
      desc: "A checkbox in the cart offers to round the total up to the next whole amount for a cause you choose. Ticking it adds a donation product for exactly the difference, and unticking removes it. Below it, a running total of what your customers have raised, which you update in a metafield.",
      features: ["Rounds to the next $1, $5 or $10", "Donation product set to no shipping and no tax", "Community total from a shop metafield", "Updates when the cart changes", "Shows as one tidy line in the cart"],
      render: "Liquid block; a short script adds a $0.01 donation product in the quantity needed through the Cart AJAX API.",
      js: 1.5, css: 1, footprint: "Card in the cart drawer or cart page · ~140px tall",
      settings: 9, blocks: "None (settings only)", apis: "Cart AJAX API, Metafields", useOn: ["Cart drawer", "Cart page"]
    },

    /* ---------------- Product page ---------------- */
    {
      id: "tier-picker", name: "Bundle Tier Cards", cat: "product", tier: "signature", arch: "section", proven: true,
      tag: "“Pick your result.” Three tiers, one recommended, savings shown.",
      desc: "Side-by-side cards for good, better and best bundles. Each card lists key results, the price and the saving, and one carries a Recommended badge. On mobile the tiers become tabs so the shopper compares without scrolling forever.",
      features: ["2–4 tiers, each linked to a product or bundle", "Recommended badge and highlight", "Key results as checklist lines", "Savings computed from compare-at price", "Tabs on mobile"],
      render: "Pure Liquid; a few lines of script switch the mobile tabs.",
      js: 1, css: 3, footprint: "Contained, max 1200px · 3 columns · tabs on mobile",
      settings: 12, blocks: "Tier, result line", apis: "None"
    },
    {
      id: "brand-video-player", name: "Branded Video Player", cat: "product", tier: "signature", arch: "theme", proven: true,
      tag: "Your colours on the controls. No YouTube logo, no grey bar.",
      desc: "A custom player for Shopify-hosted videos: big centre play button, seek bar with buffer, time, mute, full screen and auto-hiding controls in your brand colours. Use it as a section or inside the product gallery.",
      features: ["Brand-coloured control bar", "Seek with buffer, mute, full screen", "Poster image and lazy loading", "Auto-hide controls, keyboard shortcuts", "Section or product-gallery mode"],
      render: "Liquid video_tag with a small custom element for the controls. The video loads only when played.",
      js: 4, css: 3, footprint: "Any ratio · full width or contained",
      settings: 11, blocks: "Video (theme block)", apis: "None"
    },
    {
      id: "before-after", name: "Before / After Slider", cat: "product", tier: "essential", arch: "section", proven: true,
      tag: "Drag the handle to compare. Works with touch and keyboard.",
      desc: "Two images stacked with a draggable divider. Shoppers drag, tap or use arrow keys to compare. Add several pairs as blocks to show different results.",
      features: ["Mouse, touch and arrow-key control", "Horizontal or vertical split", "Labels on both sides", "Several pairs as tabs", "Lazy images with srcset"],
      render: "Liquid and CSS clip-path; script only moves the handle.",
      js: 1, css: 1.5, footprint: "Contained · ratio 1:1, 4:3 or 16:9",
      settings: 8, blocks: "Image pair", apis: "None"
    },
    {
      id: "ingredient-explorer", name: "Ingredient Explorer", cat: "product", tier: "signature", arch: "theme", proven: false,
      tag: "Hotspots on the packshot. Tap one to see what's inside and why.",
      desc: "A large product image with numbered hotspots. Each opens a card explaining an ingredient, a material or a feature, with an optional icon and source link. A list view beside it keeps everything readable without hovering.",
      features: ["Numbered hotspots placed by X/Y", "Cards with icon, text and source link", "Synced list view beside the image", "Hover, tap and keyboard", "Image-coordinate positioning on crops"],
      render: "Theme blocks for each hotspot; CSS container units keep dots on the product.",
      js: 1.5, css: 2, footprint: "Contained · image 60% + list 40% · stacked on mobile",
      settings: 9, blocks: "Hotspot (theme block)", apis: "None"
    },
    {
      id: "fit-finder", name: "Size & Fit Finder", cat: "product", tier: "signature", arch: "section", proven: false,
      tag: "Height, weight, fit preference. Out comes the right size.",
      desc: "A three-question drawer that recommends a size from your size chart, then selects that variant on the product page. The size chart itself is shown in a clean table below.",
      features: ["Size chart from a metafield or table setting", "Recommends and selects the variant", "Fit preference: snug, regular, relaxed", "Remembers answers between products", "Opens as a drawer from the size label"],
      render: "Liquid reads the chart from a metafield; script does the matching.",
      js: 2.5, css: 2, footprint: "Drawer, 420px · bottom sheet on mobile",
      settings: 10, blocks: "Size row", apis: "Metafields"
    },
    {
      id: "swatch-studio", name: "Swatch Studio", cat: "product", tier: "signature", arch: "theme", proven: false,
      tag: "Image swatches, colour names and crossed-out sold-out options.",
      desc: "Better variant pickers: image or colour swatches, names on hover, sold-out options crossed out but still clickable for back-in-stock, and pill buttons for sizes. Uses Shopify's native swatch data when your products have it.",
      features: ["Colour, image or pill swatches", "Native Shopify swatch data supported", "Sold-out shown, not hidden", "Swatches on collection cards too", "Updates gallery to the variant image"],
      render: "Theme block in Liquid; your theme's variant JS keeps working.",
      js: 2, css: 2, footprint: "Inline in product info",
      settings: 8, blocks: "It is a block (drops into your product section)", apis: "Product option swatches"
    },
    {
      id: "box-contents", name: "What's-in-the-Box Value Stack", cat: "product", tier: "essential", arch: "section", proven: true,
      tag: "Every item, its value, and the bundle price under a strikethrough.",
      desc: "An itemised list of everything in the bundle with each item's value, adding up to a total that is struck through next to the real price. It makes the saving concrete instead of a vague percentage.",
      features: ["Items with image, name and value", "Auto total and saving", "Highlight a bonus item", "Optional add-to-cart button", "Stacks cleanly on mobile"],
      render: "Pure Liquid and CSS.",
      js: 0, css: 1.5, footprint: "Contained, max 900px",
      settings: 8, blocks: "Item", apis: "None"
    },
    {
      id: "results-journey", name: "Results Journey Timeline", cat: "product", tier: "signature", arch: "section", proven: true,
      tag: "Month 1, month 4, month 9: an animated, self-playing explainer.",
      desc: "A timeline of stages that plays on its own when scrolled into view. Each stage changes an illustration or image, fills a progress meter and fades in its text. Shoppers can click any stage to jump. Built first for a hair-growth brand, it suits any product that works over time.",
      features: ["Auto-advance with pause on hover", "Progress meter per stage", "Illustration or your own images", "Tabs with full keyboard support", "Readable list when JS is off"],
      render: "Liquid with CSS transitions; a small custom element handles the stages.",
      js: 2.5, css: 3, footprint: "Contained · 2 columns · stacked on mobile",
      settings: 18, blocks: "Stage", apis: "None"
    },
    {
      id: "compare-table", name: "Product Compare Table", cat: "product", tier: "signature", arch: "section", proven: false,
      tag: "Up to four products, sticky header, ticks and crosses.",
      desc: "A comparison table for your own products (or yours versus “the others”). Columns are products with image, price and button; rows come from metafields or block text. The header sticks while scrolling and the table swipes on mobile.",
      features: ["2–4 products as columns", "Rows from metafields or text", "Ticks, crosses and text cells", "Highlight one column", "Sticky header, swipe on mobile"],
      render: "Pure Liquid; CSS sticky positioning.",
      js: 0.5, css: 2, footprint: "Contained · horizontal swipe on mobile",
      settings: 8, blocks: "Product column, row", apis: "Metafields"
    },
    {
      id: "variant-gallery", name: "Variant-Aware Media Gallery", cat: "product", tier: "signature", arch: "section", proven: false,
      tag: "Pick Sage, see only Sage. Photos, video and 3D in one gallery.",
      desc: "A product gallery that shows only the media for the selected colour, with a thumbnail rail and a soft crossfade between images. Videos and 3D models sit in the same gallery. On mobile it becomes a swipe gallery with dots and a “2 / 5” counter.",
      features: ["Media grouped by colour via alt text", "Thumbnail rail left or below", "Crossfade between images", "Video and 3D model support", "Swipe, dots and counter on mobile"],
      render: "Liquid section over product.media; a small script filters and swaps media when the variant changes.",
      js: 3.5, css: 2.5, footprint: "Product gallery column · thumbnails rail · full-width swipe on mobile",
      settings: 13, blocks: "None (settings only)", apis: "None", useOn: ["Product pages"]
    },
    {
      id: "ar-viewer", name: "3D & AR Viewer", cat: "product", tier: "signature", arch: "theme", proven: false,
      tag: "Drag to turn the product. On a phone, place it in the room.",
      desc: "Shows the 3D model you upload to the product in Shopify. Shoppers drag to rotate and zoom, and numbered hotspots on the model point out details. On phones a “View in your room” button opens the camera to place the product at true size. A poster image shows until the model loads.",
      features: ["Drag to rotate, pinch to zoom", "“View in your room” AR on iPhone and Android", "Hotspots with short notes", "Poster image until the model loads", "Model loads only when opened"],
      render: "Theme block using Shopify's 3D model media and model_viewer_tag; hotspots are theme blocks.",
      js: 2, css: 1.5, footprint: "Square or 4:3 viewer · full width on mobile",
      settings: 10, blocks: "Hotspot (theme block)", apis: "Shopify 3D models, Shopify XR", useOn: ["Product pages"]
    },
    {
      id: "personaliser", name: "Live Personalisation Preview", cat: "product", tier: "flagship", arch: "theme", proven: false,
      tag: "Type your initials and watch them appear on the product.",
      desc: "The shopper types a name or initials, picks a font and a foil colour, and the preview on the product image updates letter by letter. Character limits and allowed characters are set per product. The choices go to the cart as line item properties, so you see exactly what to make. A personalisation fee can be added as a linked product.",
      features: ["Live text preview on the product image", "Font and colour options as blocks", "Character limit and allowed characters", "Saved as line item properties", "Optional fee added as a linked product"],
      render: "Theme blocks in Liquid; a custom element draws the text over the image and adds the item with properties.",
      js: 5, css: 3, footprint: "Product gallery plus form in product info · preview above form on mobile",
      settings: 18, blocks: "Text field, font option, colour option (theme blocks)", apis: "Cart AJAX API (line item properties)", useOn: ["Product pages"]
    },
    {
      id: "shade-matcher", name: "Shade Matcher", cat: "product", tier: "signature", arch: "theme", proven: false,
      tag: "Slide to your skin tone, pick an undertone, get your closest shade.",
      desc: "A skin-tone slider and an undertone choice (cool, neutral, warm) recommend the nearest shade, marked with a “Your match” badge and selected for you. Shades show as rich round swatches, and two neighbouring shades can be compared side by side on a skin-tone strip. Matching uses tone values you set on each variant.",
      features: ["Tone slider and undertone choice", "Closest shade picked from variant metafields", "Rich round swatches", "Side-by-side shade compare", "Remembers the match in the browser"],
      render: "Theme block in Liquid with variant metafields; a small script does the matching and selects the variant.",
      js: 2.5, css: 2, footprint: "Inline block in product info · ~380px tall · swipe row on mobile",
      settings: 10, blocks: "It is a block (drops into your product section)", apis: "Metafields, Product option swatches", useOn: ["Product pages"]
    },
    {
      id: "stock-meter", name: "Honest Stock Meter", cat: "product", tier: "essential", arch: "theme", proven: false,
      tag: "“Only 6 left in Sage.” Real stock, no made-up numbers.",
      desc: "A small bar under the price that shows real inventory for the selected variant once it drops below your threshold. It turns amber when stock is low and red for the last few, and shows a restock date if you add one. When there is plenty of stock it stays hidden.",
      features: ["Real inventory for each variant", "Low and last-few thresholds", "Colour changes as stock drops", "Restock note from a metafield", "Hidden when stock is high or not tracked"],
      render: "Liquid reads inventory_quantity per variant; a tiny script updates it when the variant changes.",
      js: 1, css: 0.8, footprint: "Inline block in product info · ~80px tall",
      settings: 8, blocks: "It is a block (drops into your product section)", apis: "None", useOn: ["Product pages"]
    },
    {
      id: "complete-look", name: "Complete the Look", cat: "product", tier: "signature", arch: "section", proven: false,
      tag: "The outfit photo, the pieces in it, and one button to add them all.",
      desc: "A styled photo sits next to a list of every piece in it. Each piece has its own size or colour select and a checkbox, so shoppers can untick what they already own. One button adds everything that is ticked, and the total updates as they choose. When all pieces are ticked it shows the set saving from an automatic discount you create in Shopify admin.",
      features: ["Numbered markers link the photo to the list", "Variant select per piece, sold-out options disabled", "Untick pieces you already own", "One click adds all ticked pieces", "Shows your automatic discount when the full set is chosen"],
      render: "Liquid section with a product block per piece; one Cart AJAX request adds all ticked variants together.",
      js: 2.5, css: 2, footprint: "Photo + list side by side · photo on top, sticky add button on mobile",
      settings: 12, blocks: "Look piece (product, marker position)", apis: "Cart AJAX API",
      useOn: ["Product pages", "Home page", "Collection pages"]
    },
    {
      id: "texture-lens", name: "Material Close-up Lens", cat: "product", tier: "essential", arch: "theme", proven: false,
      tag: "A round lens that shows the fabric up close.",
      desc: "A round lens follows the cursor over the product image and shows a separate macro photo of the material, so shoppers can see the knit, grain or weave before they buy. A small label names the material, such as “Organic cotton, 280gsm”. On phones the lens appears while the shopper presses and holds on the image.",
      features: ["Separate high-res macro image, loaded only on first hover", "Material label next to the lens", "Press and hold on mobile", "Lens size and border settings", "Image per variant through a metafield"],
      render: "Theme block inside the product media; macro image from a block setting or a variant file metafield, small pointer script.",
      js: 1.2, css: 1, footprint: "Layer on the main product image · press-and-hold on mobile",
      settings: 8, blocks: "Material lens, material label (theme blocks)", apis: "None",
      useOn: ["Product pages"]
    },
    {
      id: "supply-calculator", name: "How-Much-Do-I-Need Calculator", cat: "product", tier: "signature", arch: "theme", proven: false,
      tag: "Enter the room size, get the right number of tins in the cart.",
      desc: "Shoppers move a few sliders (wall size and coats for paint, square metres for tiles, cups a day for coffee) and a result card shows how much they need. It then picks the cheapest mix of your pack sizes that covers it and sets the quantity in the product form. Fewer wrong orders, fewer returns and fewer “how much do I need?” emails.",
      features: ["Sliders and steppers as blocks, with units and ranges", "Coverage per pack size from a variant metafield", "Picks the cheapest mix of pack sizes", "Pre-fills quantity and variant, one click to add", "Waste or spare margin setting in %"],
      render: "Theme blocks for inputs and result; coverage read from variant metafields, adds through the Cart AJAX API.",
      js: 2.8, css: 1.8, footprint: "Card in the product info column · full-width stacked card on mobile",
      settings: 14, blocks: "Slider input, stepper input, result card, pack note (theme blocks)", apis: "Cart AJAX API",
      useOn: ["Product pages"]
    },
    {
      id: "verdict-card", name: "Pros & Cons Verdict Card", cat: "product", tier: "essential", arch: "section", proven: false,
      tag: "Our honest take: who it's for, who should skip it, and a score.",
      desc: "An editorial card that reads like a review written by the shop: who the product suits and who it does not, pros and cons side by side, a score ring and the date it was last updated. Being open about the downsides builds trust and cuts returns from people it was never right for.",
      features: ["“Great for” and “Skip it if” lines", "Pros and cons columns", "Score ring out of 10, drawn in CSS", "Author and last-updated date", "Content per product from a metaobject"],
      render: "Liquid section reading a verdict metaobject linked to the product; section blocks as a fallback. No JavaScript.",
      js: 0, css: 1.2, footprint: "Full-width card, max 960px · stacked single column on mobile",
      settings: 9, blocks: "Pro, con, best for, not for", apis: "None",
      useOn: ["Product pages"]
    },

    /* ---------------- Merchandising ---------------- */
    {
      id: "hero-hotspots", name: "Shoppable Hero with Hotspots", cat: "merch", tier: "flagship", arch: "theme", proven: true,
      tag: "Small dots on your hero image. Each one is a product.",
      desc: "Minimal dots on the hero image that open small product or collection cards on hover, tap or focus. Dots stay on the right product however the image crops, and the card images load only when opened, so the hero adds no weight on page load.",
      features: ["Small dots in 3 styles with optional pulse", "Product or collection per dot", "Separate mobile positions", "Zero extra image requests on load", "Never covers your hero buttons"],
      render: "Theme blocks inside your hero; CSS container units map dots to image coordinates.",
      js: 1.5, css: 2, footprint: "Layer on the hero · any height",
      settings: 14, blocks: "Hotspots container, hotspot (theme blocks)", apis: "None"
    },
    {
      id: "scroll-lookbook", name: "Scroll Lookbook", cat: "merch", tier: "signature", arch: "theme", proven: false,
      tag: "A sticky photo changes as you scroll through the products in it.",
      desc: "An editorial split layout: a big lifestyle photo stays fixed on one side while the products in the look scroll past on the other. As each product reaches the middle, the photo swaps to the next look.",
      features: ["Sticky image, scrolling products", "Image swaps per look", "Products with quick add", "Left or right layout", "Becomes a swipe carousel on mobile"],
      render: "Theme blocks for each look; IntersectionObserver swaps the image.",
      js: 1, css: 2, footprint: "Full width · ~2 screens tall desktop",
      settings: 7, blocks: "Look, product (theme blocks)", apis: "None"
    },
    {
      id: "routine-builder", name: "Routine Builder", cat: "merch", tier: "signature", arch: "theme", proven: false,
      tag: "Step 1 cleanse, step 2 treat, step 3 protect. Add the whole routine.",
      desc: "A numbered set of steps, each with a choice of products. Shoppers pick one per step and add the full routine to the cart in one click, with an optional routine discount.",
      features: ["Numbered steps as blocks", "1–4 product choices per step", "Running total and routine saving", "Add whole routine in one click", "Morning / evening tabs"],
      render: "Theme blocks for steps and products; Cart AJAX for the add.",
      js: 3, css: 2.5, footprint: "Contained · steps in a row, stacked on mobile",
      settings: 9, blocks: "Step, product option (theme blocks)", apis: "Cart AJAX API"
    },
    {
      id: "product-quiz", name: "Product Finder Quiz", cat: "merch", tier: "flagship", arch: "theme", proven: false,
      tag: "Five questions, a personalised result, and products to match.",
      desc: "A full-screen, one-question-at-a-time quiz. Answers add points to products or collections, and the result page shows the best matches with reasons and quick add. Optional email capture before the result sends a customer to your Shopify customer list with tags.",
      features: ["Image or text answers", "Score-based product matching", "Result page with reasons", "Optional email capture with tags", "Back button, progress bar, restart"],
      render: "Theme blocks for questions and answers; results fetched with the Section Rendering API.",
      js: 5, css: 3.5, footprint: "Full screen or inline · mobile first",
      settings: 15, blocks: "Question, answer, result (theme blocks)", apis: "Section Rendering API, customer form"
    },
    {
      id: "drop-countdown", name: "Drop Launch Countdown", cat: "merch", tier: "signature", arch: "section", proven: false,
      tag: "Counts down, collects “notify me”, then flips to Buy at launch.",
      desc: "A launch section with a large flip-style countdown. Before the drop it collects email sign-ups; at launch time it switches on its own to show the product with an Add to cart button.",
      features: ["Flip-style countdown", "Notify-me form before launch", "Switches to buy mode at launch", "Teaser blur on the product image", "Timezone-safe"],
      render: "Liquid renders both states; script swaps them at launch time.",
      js: 2, css: 2, footprint: "Full width · ~560px tall",
      settings: 11, blocks: "None", apis: "Customer form"
    },
    {
      id: "product-marquee", name: "Dual Product Marquee", cat: "merch", tier: "essential", arch: "section", proven: false,
      tag: "Two rows of products drifting in opposite directions.",
      desc: "Two endless rows of product cards that drift in opposite directions and pause on hover. A striking way to show range on a home page without a carousel.",
      features: ["Two rows, opposite directions", "Speed setting, pause on hover", "Products from any collection", "Static grid for reduced motion", "No JavaScript"],
      render: "Pure Liquid and CSS animation.",
      js: 0, css: 1.5, footprint: "Full width · ~520px tall",
      settings: 7, blocks: "None", apis: "None"
    },
    {
      id: "box-builder", name: "Build-a-Box", cat: "merch", tier: "flagship", arch: "section", proven: false,
      tag: "Fill 6 slots, watch the discount grow, add the box to the cart.",
      desc: "A build-your-own bundle page. Shoppers pick products into a box with a set number of slots. A sticky box summary shows the filled slots, the price and the box discount, and the finished box goes to the cart grouped together.",
      features: ["Box sizes as options (3, 6, 12…)", "Sticky box summary", "Tiered box discount", "Items grouped in the cart", "Filter by collection inside the builder"],
      render: "Liquid product grid; script manages the box; items added with line-item properties.",
      js: 6, css: 3.5, footprint: "Full width · grid + sticky summary · bottom tray on mobile",
      settings: 14, blocks: "Box size", apis: "Cart AJAX API"
    },
    {
      id: "gift-guide", name: "Gift Guide", cat: "merch", tier: "signature", arch: "theme", proven: false,
      tag: "For her, for him, under $50. Chips swap the products instantly.",
      desc: "A gift guide with two rows of chips: who it's for and the budget. Choosing chips swaps the products underneath without a page reload, and the URL updates so the guide can be shared.",
      features: ["Recipient and budget chips", "Products swap without reload", "Shareable URL", "Gift wrap note per product", "Seasonal colour themes"],
      render: "Theme blocks per recipient; product grid swapped with the Section Rendering API.",
      js: 1.5, css: 2, footprint: "Contained · 4 columns · 2 on mobile",
      settings: 9, blocks: "Recipient (theme block)", apis: "Section Rendering API"
    },
    {
      id: "swipe-deck", name: "Swipe Deck", cat: "merch", tier: "signature", arch: "section", proven: false,
      tag: "Swipe right to save, left to skip. Product discovery as a game.",
      desc: "A stack of product cards that shoppers swipe through. Right saves to a list, left skips. At the end they see their saved products with Add to cart. Great on mobile, with buttons on desktop.",
      features: ["Touch swipe with physics", "Buttons and arrow keys on desktop", "Saved list at the end", "Products from any collection", "Saved list kept in the browser"],
      render: "Liquid card stack; a small custom element handles gestures.",
      js: 3, css: 2, footprint: "Card stack 360px wide · ~560px tall",
      settings: 8, blocks: "None", apis: "Cart AJAX API"
    },
    {
      id: "bento-grid", name: "Bento Promo Grid", cat: "merch", tier: "essential", arch: "theme", proven: false,
      tag: "Campaign, product, video and stats in one tidy bento box.",
      desc: "An asymmetric grid of rounded tiles: a big campaign tile, a product tile with price, a muted looping video, a stat tile and a collection tile. Each tile is a theme block, so you choose the mix and the size of each one. It packs a lot of the homepage into one screen and becomes a simple two-column stack on phones.",
      features: ["5 tile types as theme blocks", "Small, wide, tall or large size per tile", "Muted video that plays only when visible", "Product tile with live price and stock", "Two-column stack on mobile"],
      render: "Theme blocks laid out with CSS grid spans; video uses Shopify-hosted video with native lazy loading.",
      js: 0.3, css: 1.8, footprint: "Full width, max 1280px · 2-column stack on mobile",
      settings: 6, blocks: "Campaign tile, product tile, video tile, stat tile, collection tile (theme blocks)", apis: "None"
    },
    {
      id: "hover-list", name: "Hover-Reveal Type List", cat: "merch", tier: "signature", arch: "section", proven: false,
      tag: "Big collection names. Hover one and its photo follows the cursor.",
      desc: "A large typographic list of your collections, each with its product count. Hovering a row brings up a floating image that follows the cursor, and the other rows fade back. On phones each row shows a small thumbnail instead. It is a confident, editorial way to show categories without a grid of tiles.",
      features: ["Product counts pulled from each collection", "Floating image follows the cursor smoothly", "Image per row, or the collection image", "Inline thumbnails on mobile", "Keyboard focus shows the image too"],
      render: "Liquid section with a collection block per row; a small pointer script moves one shared image layer.",
      js: 1.4, css: 1.5, footprint: "Full width list · rows with thumbnails on mobile",
      settings: 10, blocks: "Collection row", apis: "None",
      useOn: ["Home page", "Collection pages"]
    },
    {
      id: "stacking-cards", name: "Stacking Cards Scroll", cat: "merch", tier: "signature", arch: "section", proven: false,
      tag: "Campaign cards stick and stack on top of each other as you scroll.",
      desc: "Full-width cards for campaigns, collections or hero products. As the shopper scrolls, each card sticks and the next one slides over it, while the cards underneath shrink slightly. It turns three to six stories into one memorable scroll. Browsers without scroll-driven animation get the same stack without the scaling.",
      features: ["3–6 cards as blocks", "Image, text and button per card", "Scale and dim of cards behind", "Pure CSS scroll-driven animation", "Plain stacked cards for reduced motion"],
      render: "Liquid section with position: sticky and CSS scroll-driven animations (animation-timeline: view()); no script.",
      js: 0, css: 1.6, footprint: "Full width · each card ~80vh · shorter cards on mobile",
      settings: 8, blocks: "Card (image, heading, text, button)", apis: "None",
      useOn: ["Home page", "Landing pages"]
    },
    {
      id: "tilt-cards", name: "3D Tilt Product Cards", cat: "merch", tier: "essential", arch: "section", proven: false,
      tag: "Product cards that tilt toward the cursor with a soft glare.",
      desc: "A product grid where each card tilts gently toward the cursor and a light glare moves across it, as if you were holding it. Hovering also swaps to the second product image. On touch screens the cards stay flat: a tap gives a soft sheen and a swipe shows the second image. Reduced motion turns the tilt off.",
      features: ["Tilt angle and glare strength settings", "Second image on hover", "Quick add on single-variant products", "Flat with a sheen on touch, off for reduced motion", "Products from a collection or picked by hand"],
      render: "Liquid product grid; a short pointer script sets CSS custom properties for the tilt and glare.",
      js: 1, css: 1.4, footprint: "Grid of 2–5 columns · 2 columns, no tilt on mobile",
      settings: 11, blocks: "None (settings only)", apis: "Cart AJAX API"
    },
    {
      id: "flash-sale", name: "Flash Sale Grid with Stock Bars", cat: "merch", tier: "signature", arch: "section", proven: false,
      tag: "A real countdown, real stock bars, and it hides itself when the sale ends.",
      desc: "A time-boxed sale grid with a countdown to the end time you set. Each product shows its percentage off from the compare-at price and a bar of real stock left, read from Shopify's inventory against the starting quantity you enter. When the end time passes the section hides itself, with no need to remember to switch it off. Nothing is faked: no invented timers and no made-up stock.",
      features: ["Countdown to a fixed end date and time", "% off from compare-at prices", "Stock bar: tracked inventory against a starting quantity you set", "Hides itself after the end time", "Sold-out products move to the end"],
      render: "Liquid grid from a collection; stock from variant inventory, starting quantity from a product metafield, a small script runs the countdown and hides the section.",
      js: 1.3, css: 1.6, footprint: "Full width band + grid · 2-column grid on mobile",
      settings: 13, blocks: "None (settings only)", apis: "Cart AJAX API",
      useOn: ["Home page", "Collection pages", "Landing pages"]
    },
    {
      id: "scene-switcher", name: "Shop the Room: Day / Night", cat: "merch", tier: "flagship", arch: "theme", proven: false,
      tag: "One room, two moods. Flip the switch and shop either one.",
      desc: "A room or lifestyle photo with shoppable hotspots and a toggle that crossfades to a second scene: day and night, summer and winter, or two colourways. Each scene keeps its own hotspots, and every hotspot opens a card with price, variant choice and quick add. Shoppers see the lamp lit, the throw in winter and the room as they would live in it.",
      features: ["Two scenes with a smooth crossfade", "Own hotspots per scene", "Product cards with variant select and quick add", "Optional: open on night after a set hour", "Bottom sheet cards on mobile"],
      render: "Theme blocks for scenes and hotspots; quick add through the Cart AJAX API, cart refresh through the Section Rendering API.",
      js: 4, css: 3, footprint: "Full width scene, 16:9 or 4:3 · portrait crop with bottom sheet on mobile",
      settings: 16, blocks: "Scene, hotspot (theme blocks)", apis: "Cart AJAX API, Section Rendering API",
      useOn: ["Home page", "Landing pages", "Collection pages"]
    },
    {
      id: "bestseller-charts", name: "Best-Seller Charts", cat: "merch", tier: "essential", arch: "section", proven: false,
      tag: "A weekly Top 10 that reads like a music chart.",
      desc: "A numbered chart of your best sellers, with a marker next to each one: up, down, steady or new. Set the order and the markers in blocks each week, or point it at a collection sorted by best-selling in your admin and set the markers with a product metafield. Every row has a quick add button, so shoppers can buy straight from the chart.",
      features: ["Rank numbers with up, down and new markers", "Product blocks or a best-selling collection", "Large featured slot for #1", "Quick add for single-variant products", "Compact single list on mobile"],
      render: "Liquid section with product blocks or a collection in its admin sort order; quick add posts to the Cart AJAX API.",
      js: 1.5, css: 2, footprint: "Full width · #1 panel and list on desktop · stacked list on mobile",
      settings: 12, blocks: "Chart entry (product, movement)", apis: "Cart AJAX API"
    },
    {
      id: "vibe-finder", name: "Vibe Finder Mood Board", cat: "merch", tier: "signature", arch: "theme", proven: false,
      tag: "Shoppers pick a mood and the products below reshuffle to match.",
      desc: "A row of mood tiles, such as Coastal, Moody, Minimal and Warm, sits above a product grid. Tapping a tile filters the grid to the products tagged for that mood, and the cards slide into their new places instead of jumping. It gives browsers a way in that starts with a feeling, not a spec sheet.",
      features: ["Mood tiles with a photo or colour swatch", "Match by product tag or metafield", "Cards slide to their new places", "Match count and an “All” tile", "2×2 tiles and a 2-column grid on mobile"],
      render: "Theme blocks for each mood; products from one collection (up to 50) rendered in Liquid and filtered in the browser by a small custom element.",
      js: 2.5, css: 2, footprint: "Full width · tile row above the grid · 2×2 tiles on mobile",
      settings: 11, blocks: "Mood tile (theme block)", apis: "None"
    },
    {
      id: "momentum-carousel", name: "Momentum Drag Carousel", cat: "merch", tier: "essential", arch: "section", proven: false,
      tag: "A product row you can fling, with a “Drag” cursor and a progress bar.",
      desc: "A horizontal product carousel that feels good with a mouse and with a thumb. On desktop shoppers grab the row and fling it; it glides, slows down and settles on the nearest card while a small “Drag” bubble follows the cursor. On phones it uses native scroll snap, so it moves like the phone's own scrolling.",
      features: ["Drag with momentum and snap", "Custom “Drag” cursor bubble", "Progress bar under the row", "Native scroll snap on touch", "Arrow buttons and keyboard support"],
      render: "Liquid section on a native scroll-snap container; a few lines of script add drag momentum and the cursor bubble on desktop.",
      js: 2, css: 1.5, footprint: "Full width · cards 260–320px · 1.2 cards per view on mobile",
      settings: 10, blocks: "None (settings only)", apis: "None"
    },

    /* ---------------- Storytelling ---------------- */
    {
      id: "science-lab", name: "Clinical Proof Cards", cat: "story", tier: "signature", arch: "section", proven: true,
      tag: "Study cards with the number, the claim and the source link.",
      desc: "A science section for products that rely on evidence. Each card shows a big result number, a short explanation and a citation link to the study. A footnote area keeps the fine print tidy.",
      features: ["Big numbers that count up", "Citation link per card", "Footnotes with back-links", "Lab-style grid background", "2–4 columns"],
      render: "Liquid and CSS; counters use a tiny script.",
      js: 1, css: 2.5, footprint: "Contained · 3 columns · stacked on mobile",
      settings: 10, blocks: "Study card, footnote", apis: "None"
    },
    {
      id: "stats-band", name: "Count-up Stats Band", cat: "story", tier: "essential", arch: "section", proven: true,
      tag: "Four big numbers that count up when they reach the screen.",
      desc: "A bold, full-width band of figures (customers, reviews, years, countries) that count up the first time they scroll into view.",
      features: ["Count up once on view", "Prefix and suffix (+, %, k)", "2–5 columns", "Dark or light band", "Static numbers for reduced motion"],
      render: "Liquid and CSS; the count-up is a few lines of script.",
      js: 0.8, css: 1, footprint: "Full width · ~220px tall",
      settings: 7, blocks: "Stat", apis: "None"
    },
    {
      id: "pinned-story", name: "Scroll-Pinned Story", cat: "story", tier: "signature", arch: "theme", proven: false,
      tag: "The image stays, the chapters scroll, and the picture changes with them.",
      desc: "Apple-style storytelling: media pins in place while chapter text scrolls past, and each chapter swaps the image or video with a smooth crossfade. A small progress rail shows where you are.",
      features: ["Pinned image or video", "Crossfade per chapter", "Progress rail", "Media left or right", "Simple stacked layout on mobile"],
      render: "Theme blocks per chapter; CSS sticky plus IntersectionObserver.",
      js: 1.5, css: 2, footprint: "Full width · one screen per chapter",
      settings: 8, blocks: "Chapter (theme block)", apis: "None"
    },
    {
      id: "brand-timeline", name: "Draggable Brand Timeline", cat: "story", tier: "signature", arch: "section", proven: false,
      tag: "Drag through the years from the first batch to today.",
      desc: "A horizontal timeline you can drag or scroll. Each year is a card with a photo and a short story, and the year marker above glides along as you move.",
      features: ["Drag, swipe or arrow keys", "Year marker follows the scroll", "Photo and text per milestone", "Snap to each year", "Vertical timeline on mobile"],
      render: "Liquid and CSS scroll-snap; drag handled by a small script.",
      js: 1.5, css: 2, footprint: "Full width · ~520px tall",
      settings: 7, blocks: "Milestone", apis: "None"
    },
    {
      id: "animated-steps", name: "How-it-Works Line Draw", cat: "story", tier: "essential", arch: "section", proven: true,
      tag: "Three steps joined by a line that draws itself as you scroll.",
      desc: "Numbered steps with icons, joined by a path that draws from step to step as the section scrolls into view. Clear and calm, with motion that explains the order.",
      features: ["Line draws on scroll", "Icon or image per step", "3–5 steps", "Horizontal or zig-zag", "Vertical on mobile"],
      render: "Liquid and inline SVG; the draw uses CSS.",
      js: 0.5, css: 1.5, footprint: "Contained · ~420px tall",
      settings: 7, blocks: "Step", apis: "None"
    },
    {
      id: "text-reveal", name: "Scroll Text Reveal", cat: "story", tier: "essential", arch: "section", proven: false,
      tag: "A big manifesto that fills in word by word as you scroll.",
      desc: "Large statement text that starts faded and fills in, word by word, as the shopper scrolls. Highlighted words can switch to your accent colour or show a small inline image.",
      features: ["Word-by-word fill on scroll", "Accent words and inline images", "CSS scroll-driven animation", "Fully readable without motion", "Any font size"],
      render: "Pure Liquid and CSS scroll-driven animations, with a tiny fallback for older browsers.",
      js: 0.5, css: 1, footprint: "Full width · ~1.5 screens tall",
      settings: 6, blocks: "None", apis: "None"
    },
    {
      id: "kinetic-headline", name: "Kinetic Outline Marquee", cat: "story", tier: "essential", arch: "theme", proven: false,
      tag: "Giant outlined words scrolling past, with image pills between them.",
      desc: "A huge, slow marquee of outlined and filled words with rounded image pills between them. A strong brand moment between sections that weighs almost nothing.",
      features: ["Outline and filled word styles", "Image pills between words", "Speed and direction settings", "Pause on hover", "Static for reduced motion"],
      render: "Pure Liquid and CSS animation. No JavaScript.",
      js: 0, css: 1, footprint: "Full width · 140–260px tall",
      settings: 7, blocks: "Word, image (theme blocks)", apis: "None"
    },
    {
      id: "stockist-map", name: "Stockist Locator", cat: "story", tier: "signature", arch: "section", proven: false,
      tag: "Search by city, see the nearest shops, get directions.",
      desc: "A list of stores and stockists with a search box and region filters. Each entry has opening hours, a phone link and a Directions button. No map API key or monthly fee needed.",
      features: ["Search by city or postcode", "Region filter chips", "Opening hours and phone", "Directions link per store", "Stores as blocks or a metaobject"],
      render: "Liquid list from blocks or metaobjects; filtering in a small script.",
      js: 2, css: 2, footprint: "Contained · list + illustrated map",
      settings: 8, blocks: "Store", apis: "Metaobjects (optional)"
    },
    {
      id: "horizontal-story", name: "Horizontal Scroll Story", cat: "story", tier: "signature", arch: "theme", proven: false,
      tag: "Scroll down and the story slides sideways, panel by panel.",
      desc: "The section pins in place and scrolling down moves a row of large panels from right to left. Each panel has an image, a big number and a short text, which suits a process story such as Sourced, Spun, Dyed, Sewn. A progress bar shows how far through you are, then the page carries on as normal.",
      features: ["Vertical scroll drives a sideways row", "Panels with image, number and text", "Progress bar and step counter", "Swipeable panels on mobile", "Stacked panels for reduced motion"],
      render: "Theme blocks per panel; a sticky container moved by CSS scroll-driven animation, with a small script fallback for older browsers.",
      js: 1.5, css: 2, footprint: "Pinned · about one screen of scroll per panel · swipe row on mobile",
      settings: 9, blocks: "Panel (theme block)", apis: "None"
    },
    {
      id: "origin-map", name: "Ingredient Origin Map", cat: "story", tier: "signature", arch: "section", proven: false,
      tag: "A world map that shows where each ingredient comes from.",
      desc: "A stylised world map with a pin for each ingredient or material. Clicking a pin opens a small card with a farm photo, the place, the grower and one line of story. Pins are placed from latitude and longitude, so there is nothing to drag around. On mobile the map becomes a small header and the origins turn into a list you can tap open.",
      features: ["Pins placed by latitude and longitude", "Card with photo, place and story", "Built-in dotted world map", "List view on mobile", "Every pin reachable by keyboard"],
      render: "Liquid section with an inline SVG map; each origin is a block (or a metaobject entry) placed on the map by Liquid maths.",
      js: 1.5, css: 2, footprint: "Full width · map 16:9 · small map and list on mobile",
      settings: 10, blocks: "Origin (ingredient, place, lat/long, photo, story)", apis: "None", useOn: ["Home page", "Product pages", "About page"]
    },
    {
      id: "video-chapters", name: "Video Hero with Chapters", cat: "story", tier: "signature", arch: "section", proven: false,
      tag: "A brand film with chapter buttons and a shoppable last scene.",
      desc: "A full-width brand video with chapter buttons along the bottom, such as The farm, The roast and The cup. Each button has its own progress line, and clicking one jumps the video to that chapter. When the last chapter plays, a product card slides in so shoppers can add the product they are watching.",
      features: ["Chapters set by start time", "Progress line per chapter", "Click or tab to jump between chapters", "Product card on the last chapter", "Poster image and muted autoplay"],
      render: "Liquid section around a Shopify-hosted video; chapter blocks hold the start times and quick add posts to the Cart AJAX API.",
      js: 2.5, css: 2, footprint: "Full width · 16:9 or full screen · 4:5 on mobile",
      settings: 13, blocks: "Chapter (title, start time), product card", apis: "Cart AJAX API"
    },
    {
      id: "zoom-hero", name: "Zoom-Through Hero", cat: "story", tier: "signature", arch: "section", proven: false,
      tag: "Scroll and the hero zooms through a window into the next section.",
      desc: "A hero image with a see-through shape in it, such as a bottle label or a doorway. As the shopper scrolls, the image zooms into that shape until it fills the screen, and the next section shows through it. Browsers without scroll-driven animation, and shoppers who prefer reduced motion, get a normal static hero.",
      features: ["Zoom tied to the scroll position", "Rectangle, arch, circle or custom window", "Next section shows through the window", "Static hero as a fallback", "Separate mobile image and window position"],
      render: "Liquid section with a CSS mask and CSS scroll-driven animation (animation-timeline); no JavaScript.",
      js: 0, css: 2, footprint: "Full screen · pins for about 1.5 screens of scroll",
      settings: 10, blocks: "None (settings only)", apis: "None", useOn: ["Home page", "Landing pages"]
    },
    {
      id: "image-trail", name: "Cursor Image Trail", cat: "story", tier: "signature", arch: "section", proven: false,
      tag: "Move the cursor and a trail of images follows it.",
      desc: "A big statement headline on a calm background. As the cursor moves, product and lifestyle images appear along its path and fade out a moment later. On touch screens, where there is no cursor, the same images play as a gentle automatic sequence behind the headline.",
      features: ["Up to 12 images in the trail", "Spacing, size and fade time settings", "Images load after the headline", "Auto-playing sequence on mobile", "Static image row for reduced motion"],
      render: "Liquid section with image blocks; a small custom element places the images as the pointer moves.",
      js: 1.5, css: 1, footprint: "Full width · 60–100vh · auto sequence on mobile",
      settings: 9, blocks: "Trail image", apis: "None"
    },
    {
      id: "us-vs-them", name: "Us vs Them Comparison", cat: "story", tier: "essential", arch: "section", proven: false,
      tag: "Your brand next to typical brands, row by row.",
      desc: "A clear two-column comparison: your brand on one side, “typical brands” on the other, with a check or a cross on each row. Your column gets a lime outline so the winner is obvious at a glance. On mobile it becomes two cards with a toggle, so each column stays easy to read.",
      features: ["Check, cross or short text per cell", "Highlighted brand column", "Optional price-per-use row", "Two-card toggle on mobile", "Real table markup for screen readers"],
      render: "Liquid and CSS; each row is a section block and the comparison is a real HTML table.",
      js: 0.3, css: 1.5, footprint: "Full width, max 880px · toggle cards on mobile",
      settings: 8, blocks: "Row (label, ours, theirs)", apis: "None"
    },
    {
      id: "editorial-spread", name: "Editorial Magazine Spread", cat: "story", tier: "signature", arch: "theme", proven: false,
      tag: "A magazine-style article with products tagged in the story.",
      desc: "A long-read layout for journal posts and landing pages: a big serif headline, a drop cap, pull quotes and images with captions. Products can be tagged right on an image or placed between paragraphs as small cards, so readers can shop what the story mentions without leaving it.",
      features: ["Text, image, quote and product theme blocks", "Drop cap and pull quote styles", "Product tags on images", "One or two text columns", "Single readable column on mobile"],
      render: "Theme blocks (text, image, quote, product) nested in one section; product tags use the product picker and quick add posts to the Cart AJAX API.",
      js: 1, css: 3, footprint: "Content width 720–1100px · single column on mobile",
      settings: 12, blocks: "Text, image, quote, product, product tag (theme blocks)", apis: "Cart AJAX API", useOn: ["Blog posts", "Landing pages"]
    },
    {
      id: "spotlight-reveal", name: "Spotlight Reveal", cat: "story", tier: "essential", arch: "section", proven: false,
      tag: "A dark section where the cursor is a torch that reveals what is hidden.",
      desc: "A dark band with a hidden image and text underneath. The cursor works like a torch: wherever it moves, a soft circle of light shows the layer below, such as a product's scent notes or the story behind a label. On phones the shopper drags a finger, or the light sweeps slowly across by itself. It turns a plain product detail into something people stop to play with.",
      features: ["Soft-edged light circle that follows the pointer", "Touch-drag on mobile, or a slow automatic sweep", "Hidden layer as an image, text or both", "Hidden text stays readable for screen readers", "Shows the full reveal for reduced motion"],
      render: "Liquid and a CSS mask whose position is set by a few lines of pointer script.",
      js: 1, css: 1.5, footprint: "Full width band · ~420px tall · touch or auto sweep on mobile",
      settings: 9, blocks: "Hidden note", apis: "None"
    },
    {
      id: "split-flap", name: "Split-Flap Board", cat: "story", tier: "essential", arch: "section", proven: false,
      tag: "An airport departure board that flips its letters into your news.",
      desc: "A mechanical-style departure board that flips letter by letter into a message like “NEW DROP FRI 10:00” or “NOW SHIPPING TO 34 COUNTRIES”, then moves on to the next one. A short line of text, a link and a button sit underneath. The real message is in the page as plain text, so screen readers and search engines read it normally.",
      features: ["Letters flip into place, one tile at a time", "Cycles through several messages", "Accent colour for chosen words", "Plain text for screen readers, board hidden from them", "Letters swap without flipping for reduced motion"],
      render: "Liquid renders the messages; a small custom element builds the tiles and runs the flips.",
      js: 2, css: 1.5, footprint: "Full width band · ~300px tall · narrower 12-tile board on mobile",
      settings: 8, blocks: "Message", apis: "None"
    },

    /* ---------------- Social proof & trust ---------------- */
    {
      id: "guarantee-seal", name: "Guarantee Band with Rotating Seal", cat: "proof", tier: "essential", arch: "section", proven: true,
      tag: "A slowly spinning circular seal next to your promise.",
      desc: "A full-width band for your guarantee. A circular text seal rotates slowly around a centre number (“180 days”), next to the headline, text and a link to the policy.",
      features: ["Circular rotating text seal", "Centre number or icon", "Link to your refund policy", "Dark or light band", "No JavaScript"],
      render: "Pure Liquid, inline SVG and CSS.",
      js: 0, css: 1, footprint: "Full width · ~280px tall",
      settings: 8, blocks: "None", apis: "None"
    },
    {
      id: "ugc-reels", name: "Shoppable Video Reels", cat: "proof", tier: "signature", arch: "section", proven: true,
      tag: "Vertical customer videos, tap to play, product tagged underneath.",
      desc: "A row of vertical videos like social reels. They preview silently on hover, open in a full-screen viewer on tap, and each one has the product it features with a quick Add to cart.",
      features: ["Silent hover preview", "Full-screen viewer with swipe", "Product tag with quick add", "Videos load only when needed", "Shopify-hosted videos"],
      render: "Liquid video_tag; a custom element runs the viewer.",
      js: 3, css: 2.5, footprint: "Full width row · 9:16 cards",
      settings: 9, blocks: "Video", apis: "Cart AJAX API"
    },
    {
      id: "review-wall", name: "Review Wall", cat: "proof", tier: "signature", arch: "section", proven: true,
      tag: "Masonry reviews with photos and a rating breakdown.",
      desc: "A masonry wall of hand-picked reviews with photos, verified tags and product links, next to a summary with the average and a bar per star. The average can come from the standard Shopify reviews metafields that most review apps fill in.",
      features: ["Masonry layout with photos", "Rating breakdown bars", "Reads the product rating metafield", "Filter chips by product", "Load more"],
      render: "Pure Liquid; CSS columns for the masonry.",
      js: 0.5, css: 2, footprint: "Contained · 3 columns · 1 on mobile",
      settings: 9, blocks: "Review", apis: "Metafields (reviews.rating)"
    },
    {
      id: "press-quotes", name: "Press Wall with Quote Reveal", cat: "proof", tier: "essential", arch: "section", proven: false,
      tag: "Press logos in a row. Hover one and its quote appears.",
      desc: "A row of press logos in one colour. Hovering or tapping a logo brings it to full colour and shows the headline the publication wrote, above the row.",
      features: ["Monochrome logos", "Quote changes per logo", "Auto-cycle option", "Link to the article", "Swipe row on mobile"],
      render: "Liquid and CSS; a few lines of script for the auto-cycle.",
      js: 0.5, css: 1, footprint: "Contained · ~260px tall",
      settings: 6, blocks: "Publication", apis: "None"
    },
    {
      id: "founder-note", name: "Founder's Letter", cat: "proof", tier: "essential", arch: "section", proven: false,
      tag: "A handwritten-style letter with a signature that draws itself.",
      desc: "A personal letter from the founder on a paper card, with a photo and a signature that draws itself when it comes into view. Builds trust in a way a stats row cannot.",
      features: ["Paper card with photo", "Signature draws on view", "Upload your own SVG signature", "Serif or handwritten font", "No JavaScript"],
      render: "Pure Liquid, inline SVG and CSS.",
      js: 0, css: 1, footprint: "Contained, max 900px",
      settings: 8, blocks: "None", apis: "None"
    },
    {
      id: "smart-faq", name: "Searchable FAQ", cat: "proof", tier: "essential", arch: "section", proven: true,
      tag: "An FAQ with a search box, groups and FAQ schema for Google.",
      desc: "Grouped accordions with a search box that filters questions as you type. The section also writes FAQPage structured data, so the questions can be read by search engines.",
      features: ["Instant search filter", "Groups with tabs", "FAQPage structured data", "Deep links to a question", "Native details/summary"],
      render: "Liquid with native details elements; search in a small script.",
      js: 1, css: 1.5, footprint: "Contained, max 900px",
      settings: 6, blocks: "Group, question", apis: "None"
    },
    {
      id: "review-snapshot", name: "Review Snapshot with Topic Filters", cat: "proof", tier: "signature", arch: "section", proven: false,
      tag: "Average, star bars and topic chips like “Fit 92% positive” that filter the reviews.",
      desc: "A review summary that answers the real questions. It shows the average rating, a bar per star and topic chips such as “Fit 92% positive” or “Sizing runs small”. Tapping a chip filters the review list to the reviews about that topic. The average and count come from the standard reviews.rating and reviews.rating_count metafields that most review apps fill in. The bars, topics and review list come from review metaobjects you import from your app's export or pick by hand, so it does not read your review app live.",
      features: ["Average and count from the standard reviews metafields", "Star bars and topic percentages worked out in Liquid", "Topic chips filter the list without a reload", "Optional “How it fits” scale", "Chips scroll sideways on mobile"],
      render: "Liquid section over product metafields and tagged review metaobjects; a small script filters the list.",
      js: 2, css: 2, footprint: "Contained · summary left, reviews right · stacked on mobile",
      settings: 12, blocks: "Topic", apis: "Metafields (reviews.rating, reviews.rating_count), metaobjects", useOn: ["Product pages"]
    },
    {
      id: "creator-picks", name: "Creator Picks", cat: "proof", tier: "signature", arch: "section", proven: false,
      tag: "Stylists and creators, each with their three favourite products.",
      desc: "A row of cards for the creators or stylists you work with. Each card has a portrait, name, handle and their three favourite products. Tapping a card opens a drawer with their full edit, a short quote and quick add buttons, plus one button to add the whole edit. It gives shoppers a trusted person to follow instead of a plain product grid.",
      features: ["Portrait, handle and three picks per card", "Drawer with the creator's full edit", "Quick add per product and “Add all”", "Optional disclosure line (gifted or paid)", "Swipe row and bottom sheet on mobile"],
      render: "Liquid renders cards and drawers from blocks with product lists; Cart AJAX for the add buttons.",
      js: 2.5, css: 2.5, footprint: "Contained row of cards · 420px drawer · bottom sheet on mobile",
      settings: 10, blocks: "Creator (with a product list)", apis: "Cart AJAX API"
    },
    {
      id: "photo-reviews", name: "Photo Review Masonry", cat: "proof", tier: "signature", arch: "section", proven: false,
      tag: "A masonry wall of customer photos. Click one for the full review.",
      desc: "A masonry wall of customer photos, each with its star rating and a short quote on top. Clicking a photo opens a lightbox with the full review, the customer's name and the product they bought, with a link to shop it. Reviews live in a Photo review metaobject, so you add or remove them in the admin without touching the theme.",
      features: ["Masonry layout with rating and quote overlay", "Lightbox with full review and product link", "Arrow keys and swipe between photos", "Responsive images, loaded lazily", "Two columns and a full-screen lightbox on mobile"],
      render: "Liquid loops over Photo review metaobjects; a small custom element runs the lightbox.",
      js: 2, css: 2, footprint: "Contained · 4 columns · 2 columns and full-screen lightbox on mobile",
      settings: 10, blocks: "None (reads Photo review metaobjects)", apis: "Metaobjects"
    },
    {
      id: "video-testimonials", name: "Video Testimonial Carousel", cat: "proof", tier: "signature", arch: "section", proven: false,
      tag: "Vertical customer videos with captions and the product they bought.",
      desc: "A carousel of 9:16 video testimonials. Each card shows the customer's name and the product they bought, and plays muted when it scrolls into view or on hover. A CC button turns captions on, so the story works without sound. Clicking a card opens a full-screen player with sound and an Add to cart button for that product.",
      features: ["Muted preview in view or on hover, one at a time", "Captions toggle from a .vtt file you upload", "Full-screen player with sound", "Product card with quick add", "Videos load only when needed"],
      render: "Liquid video_tag for Shopify-hosted videos with a caption track; a custom element runs the player.",
      js: 3, css: 2.5, footprint: "Full width carousel · 9:16 cards · full-screen player on mobile",
      settings: 10, blocks: "Video testimonial", apis: "Cart AJAX API"
    },
    {
      id: "expert-endorsement", name: "Expert Endorsement", cat: "proof", tier: "essential", arch: "section", proven: false,
      tag: "A dermatologist, chef or coach, their quote and what they look for.",
      desc: "A section for a real, credentialed expert who backs your product. It shows their portrait with a credentials badge, a quote, their name and title, a signature that draws itself, and a short “What I look for” checklist. An optional line discloses if they are paid or advise your team, which keeps it honest and builds more trust.",
      features: ["Portrait with credentials badge", "Signature that draws itself on view", "“What I look for” checklist", "Optional disclosure line", "Stacked layout on mobile"],
      render: "Pure Liquid, inline SVG and CSS; the signature draws with a CSS scroll-driven animation.",
      js: 0, css: 1.5, footprint: "Contained · portrait left, text right · stacked on mobile",
      settings: 10, blocks: "Checklist item", apis: "None"
    },
    {
      id: "chat-testimonials", name: "Chat-Bubble Testimonials", cat: "proof", tier: "essential", arch: "section", proven: false,
      tag: "Customer messages shown as phone threads, with your reply.",
      desc: "Testimonials styled as message threads: the customer's messages in grey bubbles, an optional photo, your reply in your brand colour and a typing indicator. The bubbles are generic and carry no app's branding. Each thread links to the product it is about. Threads come from a Chat testimonial metaobject, so you can add new ones from the admin.",
      features: ["Customer and brand bubbles, optional photo", "Typing dots and bubbles that pop in on view", "Product link under each thread", "Generic style, no app branding", "One thread per swipe on mobile"],
      render: "Liquid loops over Chat testimonial metaobjects; CSS animations and scroll snap, with a tiny in-view trigger.",
      js: 0.5, css: 2, footprint: "Contained · two threads side by side · one thread per swipe on mobile",
      settings: 8, blocks: "None (reads Chat testimonial metaobjects)", apis: "Metaobjects"
    },
    {
      id: "batch-lookup", name: "Lab Results Lookup", cat: "proof", tier: "signature", arch: "section", proven: false,
      tag: "Type the batch number from the pack, see that batch's lab results.",
      desc: "Shoppers type the batch or lot number printed on their pack and see the lab certificate for that exact batch: test date, each test with its result, limit and a pass mark, and a PDF to download. Each batch is a Lab batch metaobject entry with web pages turned on, and the lookup fetches only that entry, so the full list never loads in the page. An unknown number shows a clear “not found” message with a contact link.",
      features: ["Batch number search with format hints", "Result, limit and pass mark per test", "Certificate PDF from Shopify Files", "Friendly “not found” state", "Stacked card on mobile"],
      render: "Lab batch metaobjects with web pages; the lookup loads the batch through the Section Rendering API.",
      js: 1.5, css: 1.5, footprint: "Contained · ~420px tall · stacked on mobile",
      settings: 9, blocks: "None (reads Lab batch metaobjects)", apis: "Metaobjects (with web pages), Section Rendering API"
    },
    {
      id: "impact-receipt", name: "Impact Receipt", cat: "proof", tier: "essential", arch: "section", proven: false,
      tag: "A paper receipt that prints out the product's impact.",
      desc: "A receipt-style card with a zig-zag paper edge and monospace type that slides out of a printer slot when it comes into view. Each line shows one figure for this product: water saved, CO2 avoided, plastic avoided, what the maker was paid. A highlighted total and a “Method & sources” link sit at the bottom. The numbers come from product metafields, so every product shows its own receipt.",
      features: ["Lines read from product metafields", "Zig-zag edge and monospace type, no web fonts", "Prints out once when in view", "Highlighted total and sources link", "Hides lines with no value"],
      render: "Pure Liquid and CSS over product metafields; a tiny in-view trigger starts the print.",
      js: 0.5, css: 1.5, footprint: "Inline in product info or contained · receipt 280–320px wide",
      settings: 8, blocks: "Impact line (metafield, label, unit)", apis: "Metafields", useOn: ["Product pages"]
    },

    /* ---------------- Engagement ---------------- */
    {
      id: "scratch-reveal", name: "Scratch-to-Reveal Code", cat: "engage", tier: "signature", arch: "section", proven: false,
      tag: "Scratch the card to reveal a discount code, then apply it in one tap.",
      desc: "A scratch card the shopper rubs with a finger or mouse to reveal a discount code. Once revealed, they copy it or apply it to the cart directly with Shopify's discount link.",
      features: ["Touch and mouse scratching", "Copy or auto-apply the code", "Shows once per visitor", "Your colours and pattern", "Button fallback for accessibility"],
      render: "Liquid card; a canvas element handles the scratch.",
      js: 2.5, css: 1.5, footprint: "Card 420px · inline or popup",
      settings: 9, blocks: "None", apis: "Discount links"
    },
    {
      id: "stories-bar", name: "Shoppable Stories Bar", cat: "engage", tier: "flagship", arch: "theme", proven: false,
      tag: "Round story bubbles at the top. Tap for full-screen shoppable stories.",
      desc: "Story circles like on social apps. Tapping one opens a full-screen viewer with image or video slides, a progress bar per slide, tap to skip, and a product card on each slide. Viewed stories get a faded ring.",
      features: ["Image and video slides", "Progress bars, tap and swipe", "Product card per slide", "Seen state remembered", "Full keyboard support"],
      render: "Theme blocks for stories and slides; a custom element runs the viewer.",
      js: 5, css: 3, footprint: "Row of 72px circles · full-screen viewer",
      settings: 10, blocks: "Story, slide (theme blocks)", apis: "Cart AJAX API"
    },
    {
      id: "recipe-card", name: "Shoppable Recipe / How-To", cat: "engage", tier: "signature", arch: "theme", proven: false,
      tag: "Ingredients with checkboxes. Add everything you need in one click.",
      desc: "A recipe or how-to card with a photo, time and difficulty, a list of ingredients or tools linked to your products, and numbered steps. One button adds every ticked product to the cart. Writes Recipe or HowTo structured data.",
      features: ["Ingredients linked to products", "Add all ticked items", "Servings scaler", "Recipe / HowTo structured data", "Print-friendly"],
      render: "Theme blocks for ingredients and steps; Cart AJAX for the add.",
      js: 2, css: 2, footprint: "Contained · 2 columns · stacked on mobile",
      settings: 10, blocks: "Ingredient, step (theme blocks)", apis: "Cart AJAX API"
    },
    {
      id: "spin-360", name: "360° Product Spin", cat: "engage", tier: "signature", arch: "section", proven: false,
      tag: "Drag to rotate the product all the way round.",
      desc: "Upload a sequence of photos taken around the product and shoppers drag to spin it. Frames load progressively, and a hint animation shows that it can turn.",
      features: ["Drag, swipe and arrow keys", "Progressive frame loading", "Auto-spin hint", "Zoom on double-tap", "Section or product-gallery mode"],
      render: "Liquid image list; a canvas-free script swaps frames.",
      js: 2, css: 1, footprint: "Square or 4:3 · contained",
      settings: 7, blocks: "Frame", apis: "None"
    },
    {
      id: "notify-form", name: "Back-in-Stock Notify (no app)", cat: "engage", tier: "essential", arch: "theme", proven: false,
      tag: "Sold out? Collect emails without a monthly app fee.",
      desc: "When a variant is sold out, the Add to cart button becomes a “Notify me” form. The email is saved as a Shopify customer tagged with the product, so you can email the list from Shopify Email when it's back.",
      features: ["Shows only for sold-out variants", "Customer tagged with the product", "Works with Shopify Email", "Variant-aware", "No app, no fee"],
      render: "Theme block with Shopify's customer form; script swaps it per variant.",
      js: 1, css: 1, footprint: "Inline in product info",
      settings: 6, blocks: "It is a block (drops into your product section)", apis: "Customer form", useOn: ["Product pages"]
    },
    {
      id: "perks-signup", name: "Unlock-Perks Sign-up", cat: "engage", tier: "essential", arch: "section", proven: false,
      tag: "A sign-up that shows the perks unlocking as you join.",
      desc: "A newsletter section that lists member perks as locked cards. After signing up, the locks open one by one with a small animation and the welcome code appears.",
      features: ["Perk cards that unlock on join", "Welcome code reveal", "Shopify customer form", "Tags for segments", "No JavaScript needed for the form"],
      render: "Liquid customer form; CSS animations after the success state.",
      js: 0.5, css: 1.5, footprint: "Contained · ~420px tall",
      settings: 8, blocks: "Perk", apis: "Customer form"
    },
    {
      id: "wishlist", name: "Wishlist (no app)", cat: "engage", tier: "flagship", arch: "global", proven: false,
      tag: "Heart a product, find it later, share the list. No app, no account.",
      desc: "A heart button on product cards and product pages saves items to a wishlist. A counter in the header opens a drawer where shoppers move items to the cart or remove them. A share button builds a link with the saved product handles, so a friend opens the same list. The list is stored in the shopper's browser (localStorage), so it stays on that device and does not follow them to another phone or laptop.",
      features: ["Heart on cards and product pages", "Header counter and wishlist drawer", "Move to cart with the chosen variant", "Shareable wishlist link", "Saved on the device, no sign-in needed"],
      render: "Custom element over a Liquid drawer; items are read from localStorage and filled in from the Ajax Product API (/products/handle.js).",
      js: 5, css: 3, footprint: "Header icon + right drawer 400px · bottom sheet on mobile",
      settings: 14, blocks: "None (settings only); the heart is a snippet for your product cards", apis: "Ajax Product API, Cart AJAX API"
    },
    {
      id: "spin-wheel", name: "Spin-to-Win Wheel", cat: "engage", tier: "signature", arch: "global", proven: false,
      tag: "Sign up, spin the wheel, win a real discount code.",
      desc: "A popup with a prize wheel. The shopper enters their email, which signs them up through Shopify's customer form, then spins. The wheel lands on a segment and shows the code with a button that applies it to the cart. You create the codes in Shopify and set the odds of each segment in the Theme Editor. The spin runs in the browser, so use codes with a usage limit.",
      features: ["4 to 8 segments with your own odds", "Real Shopify discount codes", "Email sign-up through the customer form", "Shows once per visitor, with a delay or scroll trigger", "Apply-to-cart button and reduced-motion spin"],
      render: "Liquid popup in the overlay group; SVG wheel turned with CSS transforms, code applied with a /discount/CODE link.",
      js: 3.5, css: 2, footprint: "Centred popup 720px · full-width sheet on mobile",
      settings: 16, blocks: "Segment (label, code, odds, colour)", apis: "Customer form, Discount links"
    },
    {
      id: "drop-vote", name: "Vote for the Next Drop", cat: "engage", tier: "signature", arch: "theme", proven: false,
      tag: "Three flavours on the table. Your customers pick the one you launch.",
      desc: "Shoppers see up to three upcoming flavours or colours and vote with their email. Each vote is a customer sign-up tagged with the choice, so you see honest counts in your Customers list and decide which one wins. The result bars show the numbers you enter after reviewing those tags, with a note on when they were last updated and when the winner launches.",
      features: ["2 or 3 options as theme blocks", "Vote by email with tagged sign-ups", "Result bars from your reviewed counts", "\"Last updated\" and launch-date note", "Thank-you state that shows the results"],
      render: "Theme blocks inside a Liquid customer form; each option adds its own tag to the sign-up.",
      js: 1.5, css: 2, footprint: "Full width · 3 columns · stacked rows on mobile",
      settings: 10, blocks: "Option (theme block): name, image, tag, vote count", apis: "Customer form"
    },
    {
      id: "advent-calendar", name: "Advent Calendar", cat: "engage", tier: "signature", arch: "section", proven: false,
      tag: "One door a day. Today's opens to a deal, a product or a story.",
      desc: "A grid of 24 doors, or any number you choose. Today's door flips open to show its deal, product or short story. Past doors can be opened again, and future doors stay locked until their date. Dates come from the settings and are checked in Liquid, so the contents of future doors are not in the page.",
      features: ["24 doors or a custom count", "Deal, product or content per door", "Past doors open, future doors locked", "Door-flip animation", "Discount code with copy and apply"],
      render: "Liquid grid of section blocks; door dates compared with the store date in Liquid, CSS 3D flip.",
      js: 2, css: 2.5, footprint: "Full width · 8×3 grid · 4×6 grid on mobile",
      settings: 11, blocks: "Door (date, type, code, product, text, image)", apis: "Discount links"
    },
    {
      id: "savings-calculator", name: "Savings Calculator", cat: "engage", tier: "signature", arch: "section", proven: false,
      tag: "\"How many coffees a week?\" A slider shows what they would save in a year.",
      desc: "The shopper moves a slider to how often they buy the thing you replace, such as café coffee. A big number counts up to their yearly saving, and a small bar chart compares the two costs. The button adds the right amount of your product to the cart for their answer.",
      features: ["Slider with your question and range", "Yearly saving with a count-up", "Two-bar cost comparison", "Adds the matching quantity to the cart", "All prices and sums set in the editor"],
      render: "Liquid section with a range input; a few lines of script do the maths and the Cart AJAX add.",
      js: 1.5, css: 1.5, footprint: "Contained · 2 columns · stacked on mobile",
      settings: 12, blocks: "None", apis: "Cart AJAX API"
    },
    {
      id: "mystery-reveal", name: "Mystery Box Reveal", cat: "engage", tier: "signature", arch: "section", proven: false,
      tag: "Tap the box, it shakes, the lid lifts. Pick your size.",
      desc: "A box that shakes and opens when tapped, showing what the chosen tier is worth. Shoppers switch between box sizes, each with its price, its \"worth up to\" value and an honest list of what could be inside. One button adds the chosen box to the cart.",
      features: ["Shake-and-open box animation", "Up to 4 box tiers", "\"Worth up to\" value per tier", "\"What could be inside\" list", "Add to cart without leaving the page"],
      render: "Section blocks per tier, each linked to a product; CSS keyframes for the box, Cart AJAX for the add.",
      js: 2, css: 2.5, footprint: "Contained · ~480px tall · stacked on mobile",
      settings: 9, blocks: "Box tier (product, worth up to, possible items)", apis: "Cart AJAX API"
    },
    {
      id: "exit-offer", name: "Exit-Intent Offer", cat: "engage", tier: "signature", arch: "global", proven: false,
      tag: "Leaving? A last offer appears, once, with a real code.",
      desc: "On desktop the offer appears when the cursor moves up towards the tabs. On mobile it appears after a fast scroll back up. The card shows a discount code from the settings with a copy button and an apply link. It shows once per number of days you choose and never on the cart page; checkout never loads theme code.",
      features: ["Desktop cursor and mobile scroll-up triggers", "Real discount code with copy and apply", "Frequency cap in days", "Hidden on cart and chosen templates", "Closes with Esc, focus kept inside"],
      render: "Liquid dialog in the overlay group; a small script watches the pointer and scroll speed.",
      js: 1.5, css: 1.5, footprint: "Centred card 460px · bottom sheet on mobile",
      settings: 11, blocks: "None", apis: "Discount links"
    },
    {
      id: "referral-card", name: "Refer-a-Friend Share Card", cat: "engage", tier: "essential", arch: "section", proven: false,
      tag: "Give $10, get $10. One link to copy or share.",
      desc: "A card with the offer, a share link and buttons to copy it or send it by email or chat. On phones the share button opens the system share sheet. The link uses Shopify's /discount/CODE URL, so the friend's discount is applied when they land, and it saves the sharer's name to the friend's cart as a \"Referred by\" note. You see that note on the order and send the sharer their reward.",
      features: ["Share link with a real discount", "Copy button and email, chat share links", "System share sheet on mobile", "\"Referred by\" saved on the order", "Light or dark card"],
      render: "Liquid card; the Web Share API on mobile and a Cart AJAX attribute update for the referral note.",
      js: 1, css: 1.2, footprint: "Contained card 640px · full width on mobile",
      settings: 9, blocks: "None", apis: "Discount links, Cart AJAX API (cart attributes)"
    },
    {
      id: "live-event", name: "Live Shopping Event Banner", cat: "engage", tier: "signature", arch: "section", proven: false,
      tag: "Counts down to your live stream, then plays it with the products beside it.",
      desc: "Before the event, a banner counts down to the live stream and offers an add-to-calendar file. At the start time it switches to your YouTube or Vimeo stream in place. The products shown in the stream sit next to it with quick add, so viewers can buy while they watch.",
      features: ["Countdown to your event time", "Add to calendar (.ics)", "Switches to YouTube or Vimeo when live", "Featured products with quick add", "Replay message after the event"],
      render: "Liquid section; the embed loads only at start time, the .ics file is built in the browser.",
      js: 2, css: 2, footprint: "Full width · video + product column · stacked on mobile",
      settings: 13, blocks: "Featured product", apis: "Cart AJAX API"
    },
    {
      id: "reorder-reminder", name: "Running-Low Reorder Reminder", cat: "engage", tier: "essential", arch: "section", proven: false,
      tag: "\"Your 30-day supply runs out around 14 March.\" Reorder in one tap.",
      desc: "For products that run out, like supplements or coffee. Logged-in customers see when their supply should run out, worked out from their last order date and the product's days-of-supply metafield, with a reorder button and an option to subscribe. Guests get a simple calculator: they pick the day they bought it and see the same estimate.",
      features: ["Run-out date from the last order", "Days of supply from a product metafield", "Reorder button with quantity", "Subscribe option through selling plans", "Date calculator for guests"],
      render: "Liquid reads customer.orders and the metafield; the guest calculator is a few lines of script.",
      js: 1, css: 1.2, footprint: "Contained card · ~260px tall · full width on mobile",
      settings: 8, blocks: "None", apis: "Customer object (Liquid), Selling plans, Cart AJAX API", useOn: ["Product pages"]
    }
  ]
};
