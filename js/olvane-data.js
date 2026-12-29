/* ==========================================================================
   OLVANE — Single Source of Truth Product, Runway, Rail & Editorial Data
   All product names, prices, images, and descriptions are strictly derived
   from the verified OLVANE Banarasi catalogue.
   ========================================================================== */
(function () {
  const SHEETS = {
    models: { src: 'assets/asset-03-af65b38e0f.webp?v=20261227b', w: 2640, h: 960 },
    pieces: { src: 'assets/asset-04-79cfa52a92.webp?v=20261227b', w: 2280, h: 760 }
  };

  const LOOKS = [
    {
      id: 'look-01', num: '01', name: 'CRIMSON KATAN SILK',
      model: { x: 85, y: 14, w: 269, h: 940 },
      pieces: [
        { id: 'p-01', railId: 'crimson-katan', lookIdx: 0, kick: 'LOOK 01 · KATAN SILK', name: 'CRIMSON KATAN BANARASI SAREE', price: 28500, box: { x: 27, y: 12, w: 325, h: 356 } },
        { id: 'p-02', railId: null, lookIdx: 0, kick: 'LOOK 01 · ZARI BLOUSE', name: 'CRIMSON ZARI SILK BLOUSE', price: 6800, box: { x: 392, y: 92, w: 356, h: 196 } }
      ]
    },
    {
      id: 'look-02', num: '02', name: 'EMERALD JANGLA',
      model: { x: 463, y: 14, w: 393, h: 940 },
      pieces: [
        { id: 'p-03', railId: 'emerald-jangla', lookIdx: 1, kick: 'LOOK 02 · JANGLA WEAVE', name: 'EMERALD JANGLA BANARASI SAREE', price: 34000, box: { x: 787, y: 12, w: 325, h: 356 } },
        { id: 'p-04', railId: null, lookIdx: 1, kick: 'LOOK 02 · BROCADE', name: 'EMERALD BANARASI DUPATTA', price: 11500, box: { x: 1198, y: 12, w: 263, h: 356 } }
      ]
    },
    {
      id: 'look-03', num: '03', name: 'IVORY GOLD TISSUE',
      model: { x: 904, y: 14, w: 392, h: 940 },
      pieces: [
        { id: 'p-05', railId: 'ivory-tissue', lookIdx: 2, kick: 'LOOK 03 · TISSUE SILK', name: 'IVORY GOLD TISSUE BANARASI SAREE', price: 38500, box: { x: 1547, y: 12, w: 326, h: 356 } },
        { id: 'p-06', railId: null, lookIdx: 2, kick: 'LOOK 03 · ZARI BLOUSE', name: 'CHAMPAGNE GOLD ZARI BLOUSE', price: 7400, box: { x: 1912, y: 92, w: 356, h: 195 } }
      ]
    },
    {
      id: 'look-04', num: '04', name: 'PEACOCK MEENAKARI',
      model: { x: 1359, y: 14, w: 362, h: 940 },
      pieces: [
        { id: 'p-07', railId: 'peacock-meenakari', lookIdx: 3, kick: 'LOOK 04 · MEENAKARI', name: 'PEACOCK BLUE MEENAKARI SAREE', price: 31200, box: { x: 12, y: 395, w: 356, h: 350 } },
        { id: 'p-08', railId: null, lookIdx: 3, kick: 'LOOK 04 · ZARI BLOUSE', name: 'PEACOCK BLUE BANARASI BLOUSE', price: 6900, box: { x: 392, y: 422, w: 356, h: 295 } }
      ]
    },
    {
      id: 'look-05', num: '05', name: 'MARIGOLD ORGANZA',
      model: { x: 1793, y: 14, w: 373, h: 940 },
      pieces: [
        { id: 'p-09', railId: 'marigold-organza', lookIdx: 4, kick: 'LOOK 05 · KORA ORGANZA', name: 'MARIGOLD ORGANZA BANARASI SAREE', price: 24800, box: { x: 772, y: 395, w: 356, h: 349 } },
        { id: 'p-10', railId: null, lookIdx: 4, kick: 'LOOK 05 · ACCESSORY', name: 'MARIGOLD ZARI BROCADE POTLI', price: 4600, box: { x: 1153, y: 392, w: 353, h: 356 } }
      ]
    },
    {
      id: 'look-06', num: '06', name: 'DEEP PLUM BROCADE',
      model: { x: 2264, y: 14, w: 312, h: 940 },
      pieces: [
        { id: 'p-11', railId: 'plum-brocade', lookIdx: 5, kick: 'LOOK 06 · JAMDANI', name: 'DEEP PLUM BROCADE BANARASI SAREE', price: 36500, box: { x: 1532, y: 400, w: 356, h: 339 } },
        { id: 'p-12', railId: null, lookIdx: 5, kick: 'LOOK 06 · SHAWL', name: 'PLUM ZARI BANARASI SHAWL', price: 13200, box: { x: 1912, y: 425, w: 356, h: 290 } }
      ]
    }
  ];

  const ALL_PIECES = LOOKS.flatMap(l => l.pieces);

  const RAIL_GARMENTS = [
    {
      id: 'crimson-katan',
      pieceId: 'p-01',
      lookIdx: 0,
      weave: 'Katan Silk',
      category: 'Sarees',
      name: 'Crimson Katan Banarasi Saree',
      kind: 'saree',
      color: '#A51C24',
      price: 28500,
      tag: '₹28.5k',
      featured: true,
      arrival: false,
      signature: false,
      description: 'Pure handwoven Banarasi Katan silk in bridal sindoori crimson with kadhua antique gold zari pallu.',
      details: ['Pure Katan Mulberry Silk', 'Handwoven Kadhua Gold Zari', 'Includes unstitched matching blouse']
    },
    {
      id: 'emerald-jangla',
      pieceId: 'p-03',
      lookIdx: 1,
      weave: 'Jangla & Brocade',
      category: 'Sarees',
      name: 'Emerald Jangla Banarasi Saree',
      kind: 'saree',
      color: '#0E5A36',
      price: 34000,
      tag: '₹34k',
      featured: true,
      arrival: false,
      signature: false,
      description: 'Deep emerald handloom Banarasi saree woven with all-over floral gold zari jangla vines.',
      details: ['100% Handloom Katan Silk', 'Intricate Floral Jangla Weave', 'Certified GI Varanasi Craft']
    },
    {
      id: 'ivory-tissue',
      pieceId: 'p-05',
      lookIdx: 2,
      weave: 'Tissue Silk',
      category: 'Sarees',
      name: 'Ivory Gold Tissue Banarasi Saree',
      kind: 'saree',
      color: '#E8DFC8',
      price: 38500,
      tag: '₹38.5k',
      featured: true,
      arrival: true,
      signature: true,
      description: 'Luminous ivory and spun-gold tissue Banarasi saree with gossamer sheen and woven lotus border.',
      details: ['Pure Zari Tissue Silk', 'Featherweight metallic drape', 'Hand-knotted silk tassels']
    },
    {
      id: 'peacock-meenakari',
      pieceId: 'p-07',
      lookIdx: 3,
      weave: 'Meenakari',
      category: 'Sarees',
      name: 'Peacock Blue Meenakari Saree',
      kind: 'saree',
      color: '#0D5E82',
      price: 31200,
      tag: '₹31.2k',
      featured: true,
      arrival: false,
      signature: false,
      description: 'Royal peacock blue Katan silk Banarasi saree accented with delicate gold and jewel meenakari butis.',
      details: ['Pure Katan Silk', 'Multi-hued Meenakari Zari', 'Rich floral brocade pallu']
    },
    {
      id: 'marigold-organza',
      pieceId: 'p-09',
      lookIdx: 4,
      weave: 'Kora Organza',
      category: 'Sarees',
      name: 'Marigold Organza Banarasi Saree',
      kind: 'saree',
      color: '#E59A1A',
      price: 24800,
      tag: '₹24.8k',
      featured: false,
      arrival: true,
      signature: false,
      description: 'Sunlit haldi-marigold Kora silk organza Banarasi saree with sheer body and gleaming gold zari border.',
      details: ['Pure Kora Silk Organza', 'Handwoven Zari Butis', 'Airy daytime festive drape']
    },
    {
      id: 'plum-brocade',
      pieceId: 'p-11',
      lookIdx: 5,
      weave: 'Jangla & Brocade',
      category: 'Sarees',
      name: 'Deep Plum Brocade Banarasi Saree',
      kind: 'saree',
      color: '#4D1F3B',
      price: 36500,
      tag: '₹36.5k',
      featured: false,
      arrival: false,
      signature: true,
      description: 'Regal wine-plum Banarasi brocade saree featuring dense antique gold floral jaal and temple border.',
      details: ['Heavy Brocade Katan Silk', 'Antique Gold Tested Zari', 'Heirloom wedding weave']
    },
    {
      id: 'rani-pink-katan',
      pieceId: null,
      lookIdx: null,
      weave: 'Katan Silk',
      category: 'Sarees',
      name: 'Rani Pink Katan Banarasi Saree',
      kind: 'saree',
      color: '#C81D65',
      price: 29500,
      tag: '₹29.5k',
      featured: false,
      arrival: true,
      signature: false,
      description: 'Vibrant Banarasi rani pink Katan silk saree patterned with classic gold zari shikargah and mango motifs.',
      details: ['Pure Mulberry Katan Silk', 'Gold Zari Kadhua Motifs', 'Contrast woven pallu']
    },
    {
      id: 'antique-gold-tissue',
      pieceId: null,
      lookIdx: null,
      weave: 'Tissue Silk',
      category: 'Sarees',
      name: 'Antique Gold Tissue Banarasi Saree',
      kind: 'saree',
      color: '#C7A96B',
      price: 41000,
      tag: '₹41k',
      featured: true,
      arrival: false,
      signature: true,
      description: 'Molten antique gold Banarasi tissue saree handwoven with fine metallic weft and sculpted floral border.',
      details: ['Pure Gold-Weft Tissue Silk', 'Hand-finished zari selvedge', 'Signature bridal statement']
    },
    {
      id: 'midnight-zari',
      pieceId: null,
      lookIdx: null,
      weave: 'Katan Silk',
      category: 'Sarees',
      name: 'Midnight Navy Zari Banarasi Saree',
      kind: 'saree',
      color: '#1A2444',
      price: 33400,
      tag: '₹33.4k',
      featured: false,
      arrival: true,
      signature: false,
      description: 'Deep midnight indigo-navy Banarasi silk saree illuminated with silver-and-gold Ganga-Jamuna zari vines.',
      details: ['Pure Katan Silk', 'Ganga-Jamuna Dual Zari', 'Evening reception weave']
    },
    {
      id: 'rose-organza',
      pieceId: null,
      lookIdx: null,
      weave: 'Kora Organza',
      category: 'Sarees',
      name: 'Dusty Rose Organza Banarasi Saree',
      kind: 'saree',
      color: '#D5A6A8',
      price: 26200,
      tag: '₹26.2k',
      featured: false,
      arrival: false,
      signature: false,
      description: 'Soft pastel dusty rose Banarasi silk organza saree with delicate handwoven gold floral bel throughout.',
      details: ['Pure Kora Organza Silk', 'Delicate Gold Floral Bel', 'Includes silk blouse piece']
    }
  ];

  // Unified 16-item catalogue (10 sarees + 6 runway companion pieces)
  const COMPANION_META = {
    'p-02': { weave: 'Blouses & Accents', category: 'Blouses', color: '#A51C24', description: 'Tailored crimson zari silk blouse paired with Look 01 Crimson Katan Silk.', details: ['Crimson Katan Silk', 'Zari bordered sleeve cuff'] },
    'p-04': { weave: 'Jangla & Brocade', category: 'Dupattas & Shawls', color: '#0E5A36', description: 'Emerald Banarasi brocade dupatta woven to complement Look 02 Emerald Jangla.', details: ['Handwoven Banarasi Brocade', 'Antique gold zari border'] },
    'p-06': { weave: 'Blouses & Accents', category: 'Blouses', color: '#C7A96B', description: 'Champagne gold zari silk blouse styled for Look 03 Ivory Gold Tissue.', details: ['Zari Brocade Silk', 'Subtle luminous champagne tone'] },
    'p-08': { weave: 'Blouses & Accents', category: 'Blouses', color: '#0D5E82', description: 'Peacock blue Banarasi blouse piece crafted alongside Look 04 Meenakari.', details: ['Pure Katan Silk', 'Zari motif border'] },
    'p-10': { weave: 'Blouses & Accents', category: 'Accessories', color: '#E59A1A', description: 'Marigold zari brocade potli accessory curated for Look 05 Marigold Organza.', details: ['Zari Brocade Exterior', 'Drawstring festive silhouette'] },
    'p-12': { weave: 'Jangla & Brocade', category: 'Dupattas & Shawls', color: '#4D1F3B', description: 'Plum zari Banarasi shawl woven as the evening drape companion for Look 06.', details: ['Deep Plum Brocade Weave', 'Antique Gold Zari Pallu'] }
  };

  function getRailAssets() {
    return window.OLVANE_RAIL_ASSETS || {};
  }

  function buildCatalogue() {
    const assets = getRailAssets();
    const list = RAIL_GARMENTS.map((g, idx) => {
      const ra = assets[g.id] || {};
      const lookPiece = g.pieceId ? ALL_PIECES.find(p => p.id === g.pieceId) : null;
      return {
        id: g.id,
        pieceId: g.pieceId,
        railIdx: idx,
        lookIdx: g.lookIdx,
        name: g.name,
        price: g.price,
        tag: g.tag,
        weave: g.weave,
        category: g.category,
        kind: g.kind,
        color: g.color,
        featured: g.featured,
        arrival: g.arrival,
        signature: g.signature,
        description: g.description,
        details: g.details.slice(),
        front: ra.front || null,
        back: ra.back || null,
        side: ra.side || null,
        sheetBox: lookPiece ? lookPiece.box : null,
        modelBox: g.lookIdx !== null ? LOOKS[g.lookIdx].model : null,
        charSrc: g.lookIdx !== null ? `assets/editorial/char-0${g.lookIdx + 1}.webp?v=20261229c` : null,
        charSideSrc: g.lookIdx !== null ? `assets/editorial/char-0${g.lookIdx + 1}-side.webp?v=20261229c` : null,
        charBackSrc: g.lookIdx !== null ? `assets/editorial/char-0${g.lookIdx + 1}-back.webp?v=20261229c` : null,
        kick: lookPiece ? lookPiece.kick : ('BANARASI RAIL · ' + g.weave.toUpperCase())
      };
    });

    ALL_PIECES.filter(p => !p.railId).forEach(p => {
      const meta = COMPANION_META[p.id];
      list.push({
        id: p.id,
        pieceId: p.id,
        railIdx: null,
        lookIdx: p.lookIdx,
        name: titleCase(p.name),
        price: p.price,
        tag: '₹' + (p.price >= 1000 ? (p.price / 1000).toFixed(p.price % 1000 === 0 ? 0 : 1) + 'k' : p.price),
        weave: meta.weave,
        category: meta.category,
        kind: 'companion',
        color: meta.color,
        featured: false,
        arrival: false,
        signature: false,
        description: meta.description,
        details: meta.details.slice(),
        front: null,
        back: null,
        side: null,
        sheetBox: p.box,
        modelBox: LOOKS[p.lookIdx].model,
        kick: p.kick
      });
    });

    return list;
  }

  function titleCase(str) {
    return str.toLowerCase().replace(/\b\w/g, ch => ch.toUpperCase());
  }

  const COLLECTION_CAPSULES = [
    { slug: 'Katan Silk', title: 'Katan Mulberry Silk', subtitle: 'Heirloom bridal & reception drapes', note: 'Crimson Katan, Rani Pink Katan, and Midnight Navy Ganga-Jamuna zari.' },
    { slug: 'Jangla & Brocade', title: 'Jangla & Brocade', subtitle: 'Dense floral jaal & temple borders', note: 'Emerald Jangla and Deep Plum Brocade handwoven in numbered runs.' },
    { slug: 'Tissue Silk', title: 'Spun-Gold Tissue Silk', subtitle: 'Luminous molten zari weft', note: 'Ivory Gold Tissue and signature Antique Gold Tissue.' },
    { slug: 'Kora Organza', title: 'Kora Silk Organza', subtitle: 'Sheer sunlit festive weaves', note: 'Marigold Organza and Dusty Rose Organza with delicate gold bel.' },
    { slug: 'Meenakari', title: 'Meenakari Heritage', subtitle: 'Jewel-toned enamel threadwork', note: 'Peacock Blue Meenakari Saree with multi-hued pallu motifs.' },
    { slug: 'Blouses & Accents', title: 'Blouses & Atelier Accents', subtitle: 'Tailored runway companions', note: 'Zari silk blouses, potli bags, brocade dupattas, and shawls.' }
  ];

  const JOURNAL_ARTICLES = [
    {
      id: 'kadhua-katan',
      tag: 'ATELIER STUDY · KADHUA WEAVE',
      title: 'The Patience of Kadhua Crimson Katan',
      dek: 'Why real Banarasi Kadhua motifs take 15 to 45 days on pit looms in Varanasi—each buti woven individually by hand without loose floats on the reverse.',
      featuredId: 'crimson-katan',
      paragraphs: [
        'In authentic Varanasi Kadhua weaving, every floral paisley and shikargah motif is interlaced separately with small shuttles rather than carried across the back of the warp. That labour gives Crimson Katan Banarasi Saree and Rani Pink Katan Banarasi Saree a supple drape and razor-clean reverse side.',
        'Olvane weaves its Katan editions in pure mulberry Katan silk paired with antique tested zari—allowing bridal and reception drapes to catch warm chandelier light without stiff synthetic weight.'
      ]
    },
    {
      id: 'ivory-tissue',
      tag: 'MATERIAL NOTES · TISSUE & KORA',
      title: 'Luminous Drape: Spun-Gold Tissue & Kora Organza',
      dek: 'From featherweight Ivory Gold Tissue and Antique Gold Tissue to sunlit Marigold and Dusty Rose Kora silk organza.',
      featuredId: 'ivory-tissue',
      paragraphs: [
        'Banarasi Tissue Silk marries silk warp threads with fine metallic zari weft so the cloth gleams like liquid champagne gold when draped. Ivory Gold Tissue and Antique Gold Tissue sit at the luminous apex of the OLVANE archive.',
        'For daytime ceremonies, Kora silk organza preserves crisp translucent body while carrying handwoven gold zari butis and delicate bel borders.'
      ]
    },
    {
      id: 'meenakari-draping',
      tag: 'STYLING GUIDE · RUNWAY TO RAIL',
      title: 'Pairing Meenakari, Jangla & Tailored Zari Companions',
      dek: 'How OLVANE pairs six runway drapes with zari silk blouses, brocade shawls, and potlis across Look 01 through Look 06.',
      featuredId: 'peacock-meenakari',
      paragraphs: [
        'Peacock Blue Meenakari balances rich cobalt-teal Katan silk with miniature jewel-hued threadwork across the floral brocade pallu, styled alongside a matching Banarasi blouse.',
        'Deep Plum Brocade pairs heavy kadhua temple borders with the Plum Zari Banarasi Shawl for evening ceremonies, while Emerald Jangla carries dense all-over floral gold vines.'
      ]
    },
    {
      id: 'zari-care',
      tag: 'CARE & PRESERVATION · HEIRLOOM GUIDE',
      title: 'Preserving Pure Mulberry Silk & Tested Zari',
      dek: 'Simple atelier storage habits that protect handwoven gold zari and Katan silk sheen across decades.',
      featuredId: 'antique-gold-tissue',
      paragraphs: [
        'Always air a handwoven Banarasi saree briefly in shade after wearing, then refold along alternating creases so zari borders never fatigue along a single fold line.',
        'Wrap each saree individually in clean unbleached cotton or muslin cloth away from direct humidity, heat, and plastic covers, and entrust cleaning strictly to experienced silk dry-cleaners.'
      ]
    }
  ];

  window.OLVANE_DATA = {
    SHEETS,
    LOOKS,
    ALL_PIECES,
    RAIL_GARMENTS,
    COLLECTION_CAPSULES,
    JOURNAL_ARTICLES,
    getCatalogue: buildCatalogue,
    findProduct(id) {
      const cat = buildCatalogue();
      return cat.find(item => item.id === id || item.pieceId === id) || cat[0];
    }
  };
})();
