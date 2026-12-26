// Clean, hand-crafted rounded line SVG icons matching the warm indie Vibe Check aesthetic.
window.VibeIcons = (function () {
  const base = (body, cls = 'vc-icon', viewBox = '0 0 24 24', sw = 1.9) =>
    `<svg class="${cls}" viewBox="${viewBox}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

  const map = {
    // Brand wink-sparkle smiley from mockups
    'brand-smile': (cls) =>
      base(
        `<circle cx="12" cy="12" r="9.2"/>
         <path d="M8.4 10.2h.01" stroke-width="2.6"/>
         <path d="M13.8 10.2c.4-.8 1.4-.8 1.8 0"/>
         <path d="M8.3 14.3c1.1 1.7 5.3 1.7 6.8-.4"/>
         <path d="M19.8 3.2l.4 1.3 1.3.4-1.3.4-.4 1.3-.4-1.3-1.3-.4 1.3-.4.4-1.3z" fill="currentColor" stroke="none"/>`,
        cls,
        '0 0 24 24',
        1.9
      ),

    // Mode icons
    teacup: (cls) =>
      base(
        `<path d="M5 11.5h11.5v3.5a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5v-3.5z"/>
         <path d="M16.5 13h1.6a2.3 2.3 0 0 1 0 4.6h-1.8"/>
         <path d="M10.8 11.2V6.6"/>
         <path d="M10.8 8.3c-2.6-.1-4.1-1.7-4-3.7 2.2-.2 3.9 1.1 4 3.7z"/>
         <path d="M10.8 7.5c.4-2.3 2.1-3.6 4.2-3.3.1 2.1-1.4 3.6-4.2 3.3z"/>`,
        cls,
        '0 0 24 24',
        1.85
      ),

    disco: (cls) =>
      base(
        `<circle cx="11.5" cy="13" r="6.8"/>
         <path d="M11.5 2.5v3.7"/>
         <ellipse cx="11.5" cy="13" rx="3.2" ry="6.8"/>
         <path d="M4.8 13h13.4"/>
         <path d="M6.2 9.4h10.6"/>
         <path d="M6.2 16.6h10.6"/>
         <path d="M19.5 4.2l.4 1.2 1.2.4-1.2.4-.4 1.2-.4-1.2-1.2-.4 1.2-.4.4-1.2z" fill="currentColor" stroke="none"/>
         <path d="M4.2 5.8l.3.9.9.3-.9.3-.3.9-.3-.9-.9-.3.9-.3.3-.9z" fill="currentColor" stroke="none"/>`,
        cls,
        '0 0 24 24',
        1.75
      ),

    chili: (cls) =>
      base(
        `<path d="M15.8 7.8c2.2 1.2 3.2 4.3 1.4 8.2-1.7 3.7-5.8 5.9-9.7 4.7 1.3-1.4 2.1-2.5 2.6-3.9 1.2-3.3 1.6-7.6 5.7-9z"/>
         <path d="M15.8 7.8c.4-2 1.4-3.3 2.9-3.9"/>
         <path d="M13.5 9.1c.9-.9 2-.7 2.8-.1"/>
         <path d="M7.6 9.3c.7-1.7 2-3 2.6-4.2 1.3 1.2 2 2.4 2.1 3.7"/>
         <path d="M8.8 12.1c-1.8-.4-2.7-1.8-2.3-3.4.5.8 1.2 1.2 1.9 1.1"/>`,
        cls,
        '0 0 24 24',
        1.85
      ),

    'bolt-warn': (cls) =>
      base(
        `<path d="M13.2 4.2l-5.7 7.8h4.2l-1 7.6 5.7-7.8h-4.2l1-7.6z" transform="translate(-4.6,0) scale(0.95)"/>
         <path d="M15.2 8.2l5 8.8a1.2 1.2 0 0 1-1.05 1.8h-9.9a1.2 1.2 0 0 1-1.05-1.8l5-8.8a1.15 1.15 0 0 1 2 0z" transform="translate(1.2,0.8) scale(0.86)"/>
         <path d="M14.3 11.9v2.8"/>
         <circle cx="14.3" cy="16.4" r=".7" fill="currentColor" stroke="none"/>`,
        cls,
        '0 0 24 24',
        1.8
      ),

    // Question card icons
    'sun-coffee': (cls) =>
      base(
        `<path d="M6.5 14.5h9.5v2.8a4.2 4.2 0 0 1-4.2 4.2h-1.1a4.2 4.2 0 0 1-4.2-4.2v-2.8z"/>
         <path d="M16 15.6h1.3a1.9 1.9 0 0 1 0 3.8h-1.5"/>
         <path d="M4.8 21.5h12.8"/>
         <path d="M7.2 12a4.1 4.1 0 0 1 8.2 0"/>
         <path d="M11.3 5.2V3.4"/>
         <path d="M6.7 7.2L5.5 6"/>
         <path d="M15.9 7.2L17.1 6"/>
         <path d="M4.1 11.4H2.6"/>
         <path d="M20 11.4h-1.5"/>`,
        cls,
        '0 0 24 24',
        1.75
      ),

    cup: (cls) =>
      base(
        `<path d="M5.5 9h10.5v5.3a4.6 4.6 0 0 1-4.6 4.6h-1.3a4.6 4.6 0 0 1-4.6-4.6V9z"/>
         <path d="M16 10.6h1.6a2.1 2.1 0 0 1 0 4.2H16"/>
         <path d="M4.5 21h12.5"/>`,
        cls
      ),

    cloud: (cls) =>
      base(`<path d="M6.8 18h10.6a4.2 4.2 0 0 0 .8-8.3A5.8 5.8 0 0 0 7 8.4a4.5 4.5 0 0 0-.2 9.6z"/>`, cls),
    bowl: (cls) =>
      base(
        `<path d="M4 12.5h16a8 8 0 0 1-16 0z"/>
         <path d="M8.5 8.8c0-1.3 1-1.5 1-2.8"/>
         <path d="M12.5 8.8c0-1.3 1-1.5 1-2.8"/>
         <path d="M16 8.8c0-1.3 1-1.5 1-2.8"/>
         <path d="M8.5 20.5h7"/>`,
        cls
      ),
    compass: (cls) =>
      base(
        `<circle cx="12" cy="12" r="9"/>
         <polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3 15.8 8.2"/>`,
        cls
      ),
    message: (cls) =>
      base(
        `<path d="M20 12.2a7.6 7.6 0 0 1-7.8 7.5c-1.4 0-2.7-.3-3.8-.9L4 20l1.1-3.8A7.4 7.4 0 0 1 4.2 12 7.7 7.7 0 0 1 12 4.5a7.8 7.8 0 0 1 8 7.7z"/>
         <path d="M9 12h.01M12 12h.01M15 12h.01" stroke-width="2.5"/>`,
        cls
      ),
    moon: (cls) =>
      base(`<path d="M19.2 14.7A8 8 0 0 1 9.3 4.8a8.5 8.5 0 1 0 9.9 9.9z"/>`, cls),
    music: (cls) =>
      base(
        `<path d="M9 17.5V6.5l10-2v11"/>
         <circle cx="6.8" cy="17.5" r="2.5"/>
         <circle cx="16.8" cy="15.5" r="2.5"/>`,
        cls
      ),
    leaf: (cls) =>
      base(
        `<path d="M5.5 18.5C5.5 11.2 11 5.5 19 5.5c0 8-5.7 13-13.5 13z"/>
         <path d="M5.5 18.5l8-8"/>`,
        cls
      ),
    camera: (cls) =>
      base(
        `<path d="M4.5 8.5h3l1.6-2.3h5.8l1.6 2.3h3a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z"/>
         <circle cx="12" cy="13.8" r="3.2"/>`,
        cls
      ),
    sparkle: (cls) =>
      base(
        `<path d="M12 3.2l1.9 5.3 5.3 1.9-5.3 1.9-1.9 5.3-1.9-5.3-5.3-1.9 5.3-1.9L12 3.2z"/>
         <path d="M19 16.5l.8 2 .8.8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z" transform="translate(0, -1)"/>`,
        cls
      ),
    sparkles: (cls) =>
      base(
        `<path d="M10.5 3.5l1.6 4.7 4.7 1.6-4.7 1.6-1.6 4.7-1.6-4.7-4.7-1.6 4.7-1.6 1.6-4.7z"/>
         <path d="M18.3 13.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"/>`,
        cls
      ),
    home: (cls) =>
      base(
        `<path d="M4 11l8-6.5L20 11"/>
         <path d="M6.2 9.8V19h11.6V9.8"/>
         <path d="M10 19v-4.5h4V19"/>`,
        cls
      ),
    pen: (cls) =>
      base(
        `<path d="M4.5 19.5l4-.9L19 8.1a2.1 2.1 0 0 0-3-3L5.4 15.6l-.9 3.9z"/>
         <path d="M14.3 6.8l2.9 2.9"/>`,
        cls
      ),
    film: (cls) =>
      base(
        `<rect x="3.5" y="5" width="17" height="14" rx="2.2"/>
         <path d="M7.5 5v14M16.5 5v14M3.5 9.5h4M3.5 14.5h4M16.5 9.5h4M16.5 14.5h4"/>`,
        cls
      ),
    battery: (cls) =>
      base(
        `<rect x="3.5" y="7.5" width="15" height="9" rx="2"/>
         <path d="M21 10.5v3"/>
         <path d="M6.8 10.5v3"/>`,
        cls
      ),
    crown: (cls) =>
      base(`<path d="M4 17.5L2.8 8.2l5.2 4 4-6.2 4 6.2 5.2-4L20 17.5H4z"/>`, cls),
    confetti: (cls) =>
      base(
        `<path d="M4.5 19.5l5.1-13.2 8.1 8.1L4.5 19.5z"/>
         <path d="M14.5 4.8l1-1.3M19 6.5l1.3-.3M18.6 10.7l1.3.7M11.6 3.9l-.3-1.3"/>`,
        cls
      ),
    door: (cls) =>
      base(
        `<path d="M5.5 20V5.2a1.5 1.5 0 0 1 1.5-1.5h10a1.5 1.5 0 0 1 1.5 1.5V20"/>
         <path d="M3.5 20h17"/>
         <circle cx="14.7" cy="12.2" r=".9" fill="currentColor" stroke="none"/>`,
        cls
      ),
    flame: (cls) =>
      base(
        `<path d="M12.2 3.2c1.2 3 4.8 5 4.8 9.8a5.4 5.4 0 0 1-10.8 0c0-2.6 1.5-4.3 2.7-5.5.1 1.5 1 2.2 1.8 2.1-.6-2.4-.2-4.6 1.5-6.4z"/>`,
        cls
      ),
    dice: (cls) =>
      base(
        `<rect x="4" y="4" width="16" height="16" rx="3"/>
         <circle cx="8.5" cy="8.5" r="1" fill="currentColor" stroke="none"/>
         <circle cx="15.5" cy="8.5" r="1" fill="currentColor" stroke="none"/>
         <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>
         <circle cx="8.5" cy="15.5" r="1" fill="currentColor" stroke="none"/>
         <circle cx="15.5" cy="15.5" r="1" fill="currentColor" stroke="none"/>`,
        cls
      ),
    zap: (cls) =>
      base(`<polygon points="13 3 5 13 11 13 10 21 19 10.5 13 10.5 13 3"/>`, cls),
    star: (cls) =>
      base(
        `<polygon points="12 3.5 14.6 8.9 20.5 9.8 16.2 13.9 17.2 19.8 12 17 6.8 19.8 7.8 13.9 3.5 9.8 9.4 8.9 12 3.5"/>`,
        cls
      ),
    trophy: (cls) =>
      base(
        `<path d="M7.5 4.5h9v4.8a4.5 4.5 0 0 1-9 0V4.5z"/>
         <path d="M7.5 6H4.8v1.5A3 3 0 0 0 7.8 10.5M16.5 6h2.7v1.5a3 3 0 0 1-3 3"/>
         <path d="M12 13.8v4.2M8.5 19.5h7"/>`,
        cls
      ),
    heart: (cls) =>
      base(
        `<path d="M12 20s-7.3-4.6-8.7-9.2a4.8 4.8 0 0 1 8.7-4 4.8 4.8 0 0 1 8.7 4C19.3 15.4 12 20 12 20z"/>`,
        cls
      ),
    'broken-heart': (cls) =>
      base(
        `<path d="M12 20s-7.3-4.6-8.7-9.2a4.8 4.8 0 0 1 8.7-4 4.8 4.8 0 0 1 8.7 4C19.3 15.4 12 20 12 20z"/>
         <path d="M12 6.8l-1.8 4 3 1.8-1.5 4.6"/>`,
        cls
      ),
    eyes: (cls) =>
      base(
        `<ellipse cx="8.2" cy="12" rx="3.4" ry="5"/>
         <ellipse cx="15.8" cy="12" rx="3.4" ry="5"/>
         <circle cx="9.2" cy="12.2" r="1.4" fill="currentColor" stroke="none"/>
         <circle cx="16.8" cy="12.2" r="1.4" fill="currentColor" stroke="none"/>`,
        cls
      ),
    flag: (cls) =>
      base(
        `<path d="M6 20.5V4.5"/>
         <path d="M6 5h12l-2.4 4.2L18 13.4H6"/>`,
        cls
      ),
    wine: (cls) =>
      base(
        `<path d="M7.5 3.8h9l-.7 5.5a4 4 0 0 1-7.6 0l-.7-5.5z"/>
         <path d="M12 13v6.5M8.5 19.5h7"/>`,
        cls
      ),
    lips: (cls) =>
      base(
        `<path d="M3.5 12.2c2.2-2.2 4.3-3.4 6-3.4 1.1 0 1.9.6 2.5 1.3.6-.7 1.4-1.3 2.5-1.3 1.7 0 3.8 1.2 6 3.4-2.1 2.8-5.1 4.8-8.5 4.8s-6.4-2-8.5-4.8z"/>
         <path d="M4.5 12.2c2.4.5 4.9.8 7.5.8s5.1-.3 7.5-.8"/>`,
        cls
      ),
    key: (cls) =>
      base(
        `<circle cx="8.3" cy="12" r="4"/>
         <path d="M12.3 12H20M17.2 12v3M20 12v2.4"/>`,
        cls
      ),
    lock: (cls) =>
      base(
        `<rect x="5" y="10.5" width="14" height="9.5" rx="2.2"/>
         <path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/>
         <circle cx="12" cy="15.2" r="1.2" fill="currentColor" stroke="none"/>`,
        cls
      ),
    shield: (cls) =>
      base(`<path d="M12 3.5l7.5 3v5.4c0 4.6-3.1 7.6-7.5 8.8-4.4-1.2-7.5-4.2-7.5-8.8V6.5l7.5-3z"/>`, cls),

    // UI Controls
    close: (cls) => base(`<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>`, cls, '0 0 24 24', 2.2),
    check: (cls) => base(`<path d="M5.5 12.5l4.2 4.2L18.5 8"/>`, cls, '0 0 24 24', 2.6),
    'arrow-right': (cls) => base(`<path d="M5 12h13M13 6.5l5.5 5.5L13 17.5"/>`, cls, '0 0 24 24', 2.2),
    share: (cls) =>
      base(
        `<path d="M12 15.2V4.5M8 8.4l4-4 4 4"/>
         <path d="M6.2 12.4v5.8a1.8 1.8 0 0 0 1.8 1.8h8a1.8 1.8 0 0 0 1.8-1.8v-5.8"/>`,
        cls,
        '0 0 24 24',
        2.0
      ),
    copy: (cls) =>
      base(
        `<rect x="8.8" y="8.8" width="10.7" height="10.7" rx="2"/>
         <path d="M15.2 8.8V6.5a2 2 0 0 0-2-2H6.5a2 2 0 0 0-2 2v6.7a2 2 0 0 0 2 2h2.3"/>`,
        cls
      ),
    send: (cls) =>
      base(
        `<path d="M20.5 4.2L10.3 14.4"/>
         <path d="M20.5 4.2l-6.3 15.6-3.9-5.4-5.4-3.9L20.5 4.2z"/>`,
        cls,
        '0 0 24 24',
        1.85
      ),
    mic: (cls) =>
      base(
        `<rect x="9" y="3.8" width="6" height="10" rx="3"/>
         <path d="M5.8 11.5a6.2 6.2 0 0 0 12.4 0"/>
         <path d="M12 17.7V21M9 21h6"/>`,
        cls,
        '0 0 24 24',
        1.85
      ),
    edit: (cls) =>
      base(
        `<path d="M4.5 19.5l3.8-.8L18.8 8.2a2 2 0 0 0-2.8-2.8L5.5 15.9l-1 3.6z"/>`,
        cls,
        '0 0 24 24',
        1.9
      ),
    link: (cls) =>
      base(
        `<path d="M10.2 13.8a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 0 0-5.7-5.7L11.4 6.9"/>
         <path d="M13.8 10.2a4 4 0 0 0-5.7 0L5.3 13a4 4 0 0 0 5.7 5.7l1.6-1.6"/>`,
        cls,
        '0 0 24 24',
        2.0
      ),
    hash: (cls) => base(`<path d="M5 9.5h14M4.5 14.5h14M10 4.5l-2 15M16 4.5l-2 15"/>`, cls),
    reply: (cls) =>
      base(
        `<path d="M9 14L4 9l5-5"/>
         <path d="M20 20v-7a4 4 0 0 0-4-4H4"/>`,
        cls,
        '0 0 24 24',
        2.1
      ),
    chat: (cls) =>
      base(
        `<path d="M20 11.8a7.4 7.4 0 0 1-7.6 7.2c-1.3 0-2.6-.3-3.7-.9L4 19.6l1.1-3.6A7.2 7.2 0 0 1 4.3 11.6 7.5 7.5 0 0 1 12 4.3a7.6 7.6 0 0 1 8 7.5z"/>`,
        cls,
        '0 0 24 24',
        2.0
      ),
    volume: (cls) =>
      base(
        `<path d="M11 5L6.5 9H3.5v6h3L11 19V5z"/>
         <path d="M15.2 9.2a4 4 0 0 1 0 5.6"/>
         <path d="M18.1 6.7a7.8 7.8 0 0 1 0 10.6"/>`,
        cls,
        '0 0 24 24',
        1.95
      ),
    'volume-off': (cls) =>
      base(
        `<path d="M11 5L6.5 9H3.5v6h3L11 19V5z"/>
         <path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/>`,
        cls,
        '0 0 24 24',
        1.95
      ),
    image: (cls) =>
      base(
        `<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/>
         <circle cx="9" cy="10" r="1.5"/>
         <path d="M20.5 15.5l-4.5-4.5L6.5 19.5"/>`,
        cls,
        '0 0 24 24',
        1.95
      ),
    // Festive warm indie Christmas icons (flat fills + crisp charcoal outlines)
    'brand-smile-xmas': (cls) =>
      `<svg class="${cls}" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
         <circle cx="13.5" cy="16.5" r="8.8" fill="#FAF7F0"/>
         <path d="M10.1 15h.01" stroke-width="2.5"/>
         <path d="M15.2 15c.4-.8 1.4-.8 1.8 0"/>
         <path d="M10.2 18.8c1 1.6 4.8 1.6 6.2-.4"/>
         <path d="M5.6 11.4C6.8 5.2 13.8 2.4 20.6 7.1l1.7 3.6H5.6z" fill="#D85745"/>
         <rect x="4.8" y="9.8" width="16.5" height="3.6" rx="1.8" fill="#FAF7F0"/>
         <circle cx="22.8" cy="10.4" r="2.3" fill="#FAF7F0"/>
       </svg>`,
    holly: (cls) =>
      `<svg class="${cls}" viewBox="0 0 32 22" fill="none" stroke="#1B1B1B" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
         <path d="M15 12.5C11.5 6.8 6.5 5 2 6.8c2.2 3.2 2.4 6.5.2 9.4 4.5.8 9.2-.4 12.8-3.7z" fill="#4A805B"/>
         <path d="M17 12.5C20.5 6.8 25.5 5 30 6.8c-2.2 3.2-2.4 6.5-.2 9.4-4.5.8-9.2-.4-12.8-3.7z" fill="#4A805B"/>
         <circle cx="13.8" cy="13.2" r="2.7" fill="#D85745"/>
         <circle cx="18.2" cy="13.2" r="2.7" fill="#D85745"/>
         <circle cx="16" cy="9.6" r="2.7" fill="#D85745"/>
       </svg>`,
    snowflake: (cls) =>
      base(
        `<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/>
         <path d="M9.5 5.2L12 7.5l2.5-2.3M9.5 18.8L12 16.5l2.5 2.3"/>
         <path d="M5 10.6l2.8-.6-.4-2.8M19 10.6l-2.8-.6.4-2.8"/>`,
        cls,
        '0 0 24 24',
        1.7
      ),
    'xmas-tree': (cls) =>
      `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
         <path d="M12 4.5l5 6.2h-2.2l4 5.3H5.2l4-5.3H7l5-6.2z" fill="#4A805B" stroke="#1B1B1B"/>
         <rect x="10.2" y="16" width="3.6" height="4.2" rx="0.8" fill="#8C5A3C" stroke="#1B1B1B"/>
         <path d="M12 1.8l.7 1.6 1.7.2-1.3 1.1.4 1.7-1.5-.9-1.5.9.4-1.7-1.3-1.1 1.7-.2.7-1.6z" fill="#F4CA4B" stroke="#1B1B1B" stroke-width="1.2"/>
       </svg>`,
  };

  function get(name, cls = 'vc-icon') {
    const fn = map[name] || map.sparkle;
    return fn(cls);
  }

  return { get };
})();
