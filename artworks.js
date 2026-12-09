/* ==========================================================================
   ВОЛЖАНИН — СТУДИЙНАЯ ВЕКТОРНАЯ ГРАФИКА И ПОДИУМЫ БАНОК (artworks.js)
   1. Оммаж на реальные росписи стен магазина (венок из хмеля, Волга, колосья)
   2. Студийная отрисовка банок и бутылок для полки (эстетика To Øl)
   3. Клубная карта и fallback-иллюстрация для Hero-сцены
   ========================================================================== */

window.VOLGA_ART = (function () {
  "use strict";

  /* 1. ГЕРБ «ВОЛЖАНИН» (оммаж на реальную роспись стены магазина) */
  function getEmblemSVG() {
    return `
    <svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Герб Волжанин">
      <defs>
        <linearGradient id="vGold" x1="20" y1="20" x2="160" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F7C96E"/>
          <stop offset="55%" stop-color="#E89B2D"/>
          <stop offset="100%" stop-color="#A86110"/>
        </linearGradient>
        <linearGradient id="vRiver" x1="35" y1="88" x2="145" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#1E5D8F"/>
          <stop offset="50%" stop-color="#3894D6"/>
          <stop offset="100%" stop-color="#1B4D76"/>
        </linearGradient>
        <linearGradient id="vHills" x1="40" y1="68" x2="140" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#295B34"/>
          <stop offset="100%" stop-color="#488B53"/>
        </linearGradient>
        <clipPath id="vMedallion">
          <circle cx="90" cy="90" r="62"/>
        </clipPath>
      </defs>

      <!-- Outer architectural ring -->
      <circle cx="90" cy="90" r="84" stroke="url(#vGold)" stroke-width="1.5" stroke-opacity="0.5"/>
      <circle cx="90" cy="90" r="76" stroke="url(#vGold)" stroke-width="1" stroke-dasharray="3 5" stroke-opacity="0.35"/>

      <!-- Medallion sky, Zhiguli hills, Volga river & golden grain field -->
      <g clip-path="url(#vMedallion)">
        <rect x="24" y="24" width="132" height="132" fill="#131820"/>
        <!-- Subtle amber sun glow -->
        <circle cx="90" cy="64" r="34" fill="#E89B2D" fill-opacity="0.14"/>
        <!-- Zhiguli hills -->
        <path d="M24 88 Q52 64 82 76 T156 78 L156 98 L24 98 Z" fill="url(#vHills)"/>
        <!-- Volga water -->
        <path d="M24 90 Q66 84 102 91 T156 89 L156 108 L24 108 Z" fill="url(#vRiver)"/>
        <path d="M40 97 Q75 93 110 98 T146 96" stroke="#9DD5F8" stroke-width="1.2" stroke-opacity="0.55" fill="none"/>
        <!-- Golden wheat field -->
        <path d="M24 103 Q74 96 156 106 L156 156 L24 156 Z" fill="url(#vGold)"/>
        <path d="M26 118 Q84 108 154 122" stroke="#8C4E08" stroke-width="1.4" stroke-opacity="0.45" fill="none"/>
        <path d="M28 134 Q92 122 152 138" stroke="#8C4E08" stroke-width="1.4" stroke-opacity="0.4" fill="none"/>
        <!-- Sweeping wheat stalks across foreground -->
        <g stroke="#FFF1CE" stroke-width="1.8" stroke-linecap="round">
          <path d="M56 148 Q72 114 96 76"/>
          <path d="M68 152 Q86 122 110 88"/>
        </g>
        <g fill="#FFF1CE">
          <ellipse cx="90" cy="84" rx="3.2" ry="6.5" transform="rotate(34 90 84)"/>
          <ellipse cx="83" cy="94" rx="3.2" ry="6.5" transform="rotate(34 83 94)"/>
          <ellipse cx="76" cy="105" rx="3.2" ry="6.5" transform="rotate(34 76 105)"/>
          <ellipse cx="104" cy="95" rx="2.8" ry="5.8" transform="rotate(38 104 95)"/>
          <ellipse cx="97" cy="105" rx="2.8" ry="5.8" transform="rotate(38 97 105)"/>
        </g>
      </g>

      <circle cx="90" cy="90" r="62" stroke="url(#vGold)" stroke-width="2.2"/>

      <!-- Left & Right Hop Wreath (homage to store wall) -->
      <g fill="#488B53" stroke="#9FE2A8" stroke-width="0.9">
        <!-- Left cones -->
        <ellipse cx="26" cy="86" rx="7" ry="10" transform="rotate(-16 26 86)"/>
        <ellipse cx="32" cy="61" rx="6.5" ry="9.5" transform="rotate(14 32 61)"/>
        <ellipse cx="47" cy="40" rx="6" ry="8.8" transform="rotate(40 47 40)"/>
        <ellipse cx="33" cy="113" rx="6.5" ry="9.5" transform="rotate(-42 33 113)"/>
        <ellipse cx="50" cy="135" rx="6" ry="8.5" transform="rotate(-64 50 135)"/>
        <!-- Right cones -->
        <ellipse cx="154" cy="86" rx="7" ry="10" transform="rotate(16 154 86)"/>
        <ellipse cx="148" cy="61" rx="6.5" ry="9.5" transform="rotate(-14 148 61)"/>
        <ellipse cx="133" cy="40" rx="6" ry="8.8" transform="rotate(-40 133 40)"/>
        <ellipse cx="147" cy="113" rx="6.5" ry="9.5" transform="rotate(42 147 113)"/>
        <ellipse cx="130" cy="135" rx="6" ry="8.5" transform="rotate(64 130 135)"/>
      </g>
    </svg>`;
  }

  /* 2. КОМПАКТНЫЙ ЗНАК В ШАПКУ И ФУТЕР (38x38) */
  function getEmblemMiniSVG() {
    return `
    <svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="1.5" y="1.5" width="41" height="41" rx="11" fill="#151920" stroke="#E89B2D" stroke-opacity="0.55" stroke-width="1.5"/>
      <path d="M8 27 Q15 22 22 26 T36 25" stroke="#3894D6" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M10 32 Q17 28 24 31 T35 30" stroke="#E89B2D" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M16 30 Q20 18 28 10" stroke="#F5B84B" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="22.5" cy="16.5" rx="2.4" ry="4.6" transform="rotate(34 22.5 16.5)" fill="#F5B84B"/>
      <ellipse cx="27" cy="12" rx="2" ry="3.8" transform="rotate(34 27 12)" fill="#F5B84B"/>
      <circle cx="13.5" cy="14.5" r="3.2" fill="#488B53"/>
    </svg>`;
  }

  /* 3. ДЕКОР КОЛОСЬЕВ НА ПЕРВОМ ЭКРАНЕ (оммаж на входную стену магазина) */
  function getWheatWallSVG() {
    return `
    <svg viewBox="0 0 240 520" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g stroke="#E89B2D" stroke-width="2" stroke-linecap="round">
        <path d="M55 520 Q68 340 84 120"/>
        <path d="M118 520 Q126 320 148 56"/>
        <path d="M174 520 Q176 370 198 188"/>
      </g>
      <g fill="#F5B84B" fill-opacity="0.85">
        <ellipse cx="83" cy="142" rx="6" ry="15" transform="rotate(-18 83 142)"/>
        <ellipse cx="94" cy="164" rx="6" ry="15" transform="rotate(20 94 164)"/>
        <ellipse cx="78" cy="186" rx="6" ry="15" transform="rotate(-18 78 186)"/>
        <ellipse cx="90" cy="208" rx="6" ry="15" transform="rotate(20 90 208)"/>

        <ellipse cx="148" cy="84" rx="7" ry="17" transform="rotate(-15 148 84)"/>
        <ellipse cx="160" cy="110" rx="7" ry="17" transform="rotate(22 160 110)"/>
        <ellipse cx="142" cy="134" rx="7" ry="17" transform="rotate(-16 142 134)"/>
        <ellipse cx="154" cy="160" rx="7" ry="17" transform="rotate(20 154 160)"/>
        <ellipse cx="136" cy="184" rx="7" ry="17" transform="rotate(-16 136 184)"/>

        <ellipse cx="198" cy="212" rx="5.5" ry="13" transform="rotate(-15 198 212)"/>
        <ellipse cx="208" cy="234" rx="5.5" ry="13" transform="rotate(20 208 234)"/>
        <ellipse cx="192" cy="256" rx="5.5" ry="13" transform="rotate(-15 192 256)"/>
      </g>
      <g stroke="#488B53" stroke-width="2" stroke-opacity="0.7" fill="none">
        <path d="M62 420 Q18 350 12 280"/>
        <path d="M126 390 Q182 325 212 290"/>
      </g>
    </svg>`;
  }

  /* 4. FALLBACK ДЛЯ 3D HERO (если WebGL отключён / до загрузки Three.js) */
  function getHeroFallbackSVG() {
    return `
    <svg viewBox="0 0 240 310" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Бокал свежего Жигулёвского Бойлерного">
      <defs>
        <linearGradient id="beerLiquid" x1="70" y1="75" x2="175" y2="270" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F9CA5A"/>
          <stop offset="45%" stop-color="#E5931E"/>
          <stop offset="100%" stop-color="#8C4A08"/>
        </linearGradient>
        <linearGradient id="glassRim" x1="58" y1="30" x2="182" y2="290" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.5"/>
          <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.08"/>
          <stop offset="100%" stop-color="#F5B84B" stop-opacity="0.4"/>
        </linearGradient>
      </defs>
      <!-- Ambient pedestal shadow -->
      <ellipse cx="120" cy="292" rx="64" ry="10" fill="#000000" fill-opacity="0.55"/>
      <!-- Glass body -->
      <path d="M66 56 L174 56 L158 272 C157 282 146 286 120 286 C94 286 83 282 82 272 Z" fill="url(#beerLiquid)" stroke="url(#glassRim)" stroke-width="2.2"/>
      <!-- Foam crown -->
      <path d="M64 56 C64 38 82 32 95 36 C104 24 132 24 142 36 C158 32 176 40 176 56 L174 74 C150 82 90 82 66 74 Z" fill="#F8F3E6"/>
      <path d="M68 72 C95 79 145 79 172 72" stroke="#E5D8BC" stroke-width="3" stroke-linecap="round"/>
      <!-- Glass highlight streak -->
      <path d="M82 84 L92 264" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="7" stroke-linecap="round"/>
      <path d="M156 88 L148 258" stroke="#FFF4D6" stroke-opacity="0.16" stroke-width="3" stroke-linecap="round"/>
      <!-- Rising carbonation bubbles -->
      <g fill="#FFF5D6" fill-opacity="0.65">
        <circle cx="116" cy="236" r="2.2"/>
        <circle cx="128" cy="210" r="1.8"/>
        <circle cx="108" cy="186" r="2.5"/>
        <circle cx="132" cy="162" r="2"/>
        <circle cx="118" cy="134" r="2.6"/>
        <circle cx="124" cy="104" r="1.7"/>
      </g>
      <!-- Center badge -->
      <rect x="85" y="148" width="70" height="44" rx="6" fill="#0D1015" fill-opacity="0.82" stroke="#F5B84B" stroke-width="1.2"/>
      <text x="120" y="167" text-anchor="middle" fill="#F4EFE6" font-family="Unbounded, sans-serif" font-size="8.5" font-weight="800">ВОЛЖАНИН</text>
      <text x="120" y="182" text-anchor="middle" fill="#F5B84B" font-family="JetBrains Mono, monospace" font-size="7.5">ТАНК +2°C</text>
    </svg>`;
  }

  /* 5. КАРТА КЛУБА ГОСТЕЙ */
  function getClubCardSVG() {
    return `
    <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Карта клуба Волжанин">
      <defs>
        <linearGradient id="cardBg" x1="0" y1="0" x2="320" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#1E232D"/>
          <stop offset="60%" stop-color="#11141A"/>
          <stop offset="100%" stop-color="#1A1510"/>
        </linearGradient>
        <linearGradient id="cardGold" x1="20" y1="10" x2="300" y2="190" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F8CF78"/>
          <stop offset="50%" stop-color="#E89B2D"/>
          <stop offset="100%" stop-color="#9A5B0E"/>
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="316" height="196" rx="18" fill="url(#cardBg)" stroke="url(#cardGold)" stroke-width="1.6"/>
      <circle cx="274" cy="36" r="76" fill="#E89B2D" fill-opacity="0.09"/>
      <circle cx="42" cy="176" r="64" fill="#2D7EB8" fill-opacity="0.1"/>

      <text x="24" y="36" fill="#E89B2D" font-family="JetBrains Mono, monospace" font-size="9" letter-spacing="2">CLUB PASS · SAMARA</text>
      <text x="24" y="64" fill="#F4EFE6" font-family="Unbounded, sans-serif" font-size="18" font-weight="800">ВОЛЖАНИН</text>
      <text x="24" y="83" fill="#9E988D" font-family="Manrope, sans-serif" font-size="10.5">Свежие завозы · Предзаказ без очереди</text>

      <!-- Stylized chip / wave -->
      <rect x="24" y="106" width="38" height="26" rx="5" fill="url(#cardGold)" fill-opacity="0.22" stroke="#E89B2D" stroke-width="1"/>
      <line x1="24" y1="119" x2="62" y2="119" stroke="#E89B2D" stroke-opacity="0.6"/>
      <line x1="43" y1="106" x2="43" y2="132" stroke="#E89B2D" stroke-opacity="0.6"/>

      <!-- Geometric QR-style block -->
      <g transform="translate(238, 114)" fill="#F4EFE6" fill-opacity="0.82">
        <rect x="0" y="0" width="16" height="16" rx="2" fill="none" stroke="#E89B2D" stroke-width="2"/>
        <rect x="4" y="4" width="8" height="8" fill="#E89B2D"/>
        <rect x="22" y="0" width="6" height="6"/>
        <rect x="32" y="0" width="16" height="16" rx="2" fill="none" stroke="#F4EFE6" stroke-width="2"/>
        <rect x="36" y="4" width="8" height="8"/>
        <rect x="0" y="22" width="6" height="6"/>
        <rect x="10" y="22" width="12" height="6"/>
        <rect x="28" y="22" width="8" height="12"/>
        <rect x="40" y="22" width="8" height="8"/>
        <rect x="0" y="34" width="16" height="16" rx="2" fill="none" stroke="#F4EFE6" stroke-width="2"/>
        <rect x="4" y="38" width="8" height="8"/>
        <rect x="22" y="40" width="14" height="10"/>
        <rect x="40" y="36" width="8" height="14" fill="#E89B2D"/>
      </g>

      <text x="24" y="168" fill="#F5B84B" font-family="JetBrains Mono, monospace" font-size="11" letter-spacing="1.5">COLDROOM +2°C · VIP</text>
      <text x="24" y="182" fill="#7C776E" font-family="JetBrains Mono, monospace" font-size="8.5">МОСКОВСКОЕ Ш., 9 · @VASYABIN</text>
    </svg>`;
  }

  /* =========================================================================
     6. СТУДИЙНЫЕ БАНКИ И БУТЫЛКИ ДЛЯ ПОЛКИ (ВДОХНОВЕНИЕ TO ØL)
     Каждая тема получает уникальную графику этикетки, световые блики и капли.
     ========================================================================= */
  const THEMES = {
    laundry:     { bg: "#1B1626", acc: "#F5B84B", acc2: "#E85D2A", ink: "#F8F3E6", short: "АТОМНАЯ", sub: "ПРАЧЕЧНАЯ", motif: "waves" },
    tomato:      { bg: "#6F1814", acc: "#F5C04A", acc2: "#2C5E2E", ink: "#FFF3E0", short: "ЗАВИСИМОСТЬ", sub: "TOMATO GOSE", motif: "tomato" },
    mango:       { bg: "#2B180B", acc: "#FFB703", acc2: "#FB5607", ink: "#FFF8E8", short: "ДОЗА", sub: "MANGO · PASSION", motif: "rings" },
    celebrator:  { bg: "#171412", acc: "#D9A441", acc2: "#8E2920", ink: "#F5ECD8", short: "CELEBRATOR", sub: "DOPPELBOCK", motif: "crest" },
    brauweisse:  { bg: "#13294B", acc: "#F2C14E", acc2: "#4BA3E3", ink: "#FFFFFF", short: "AYINGER", sub: "BRÄUWEISSE", motif: "bavaria" },
    faust:       { bg: "#1C1A16", acc: "#E89B2D", acc2: "#5F6B7A", ink: "#F4EFE6", short: "DR. FAUST", sub: "BELGIAN STRONG", motif: "sun" },
    redrum:      { bg: "#16090B", acc: "#E63946", acc2: "#F4EFE6", ink: "#F4EFE6", short: "REDRUM", sub: "DOUBLE IPA", motif: "bars" },
    flanders:    { bg: "#3B1019", acc: "#E8B364", acc2: "#9B2226", ink: "#FAF1E6", short: "ИЩУ ЧЕЛОВЕКА", sub: "FLANDERS RED", motif: "rings" },
    chekhov:     { bg: "#421120", acc: "#F28482", acc2: "#F6BD60", ink: "#FFF5F5", short: "ЧЕХОВ", sub: "CHERRY ALE", motif: "tomato" },
    tap7:        { bg: "#231911", acc: "#E89B2D", acc2: "#9E2A2B", ink: "#F8EFE2", short: "TAP 7", sub: "WEISSBIER", motif: "crest" },
    zerogravity: { bg: "#0E2219", acc: "#52B788", acc2: "#B7E4C7", ink: "#ECFDF5", short: "ZERO 0.0", sub: "CRAFT IPA", motif: "waves" },
    coffee:      { bg: "#18120F", acc: "#D4A373", acc2: "#8C5A3C", ink: "#FAEDCD", short: "ROAST 0.0", sub: "COFFEE STOUT", motif: "bars" }
  };

  function getMotif(motif, t, cx, cy) {
    switch (motif) {
      case "tomato":
        return `
          <circle cx="${cx}" cy="${cy}" r="22" fill="${t.acc}" fill-opacity="0.22" stroke="${t.acc}" stroke-width="1.4"/>
          <circle cx="${cx}" cy="${cy}" r="11" fill="${t.acc2}" fill-opacity="0.85"/>
          <path d="M${cx - 8} ${cy - 13} L${cx} ${cy - 22} L${cx + 8} ${cy - 13}" stroke="${t.acc}" stroke-width="1.6" fill="none"/>`;
      case "rings":
        return `
          <circle cx="${cx}" cy="${cy}" r="24" stroke="${t.acc}" stroke-width="1.4" stroke-dasharray="4 3" fill="none"/>
          <circle cx="${cx}" cy="${cy}" r="15" fill="${t.acc2}" fill-opacity="0.35" stroke="${t.acc}" stroke-width="1.4"/>
          <circle cx="${cx}" cy="${cy}" r="5" fill="${t.acc}"/>`;
      case "bars":
        return `
          <rect x="${cx - 24}" y="${cy - 14}" width="48" height="5" fill="${t.acc}"/>
          <rect x="${cx - 18}" y="${cy - 3}" width="36" height="5" fill="${t.acc2}" fill-opacity="0.75"/>
          <rect x="${cx - 24}" y="${cy + 8}" width="48" height="5" fill="${t.acc}"/>`;
      case "bavaria":
        return `
          <polygon points="${cx},${cy - 22} ${cx + 22},${cy} ${cx},${cy + 22} ${cx - 22},${cy}" fill="${t.acc2}" fill-opacity="0.45" stroke="${t.acc}" stroke-width="1.4"/>
          <polygon points="${cx},${cy - 11} ${cx + 11},${cy} ${cx},${cy + 11} ${cx - 11},${cy}" fill="${t.acc}"/>`;
      case "crest":
        return `
          <path d="M${cx - 18} ${cy - 16} H${cx + 18} V${cy + 2} C${cx + 18} ${cy + 14} ${cx} ${cy + 22} ${cx} ${cy + 22} C${cx} ${cy + 22} ${cx - 18} ${cy + 14} ${cx - 18} ${cy + 2} Z" fill="${t.acc2}" fill-opacity="0.45" stroke="${t.acc}" stroke-width="1.5"/>
          <circle cx="${cx}" cy="${cy - 2}" r="5" fill="${t.acc}"/>`;
      case "sun":
        return `
          <circle cx="${cx}" cy="${cy}" r="14" fill="${t.acc}" fill-opacity="0.9"/>
          <circle cx="${cx}" cy="${cy}" r="22" stroke="${t.acc}" stroke-width="1" stroke-dasharray="2 4" fill="none"/>`;
      default: // waves
        return `
          <path d="M${cx - 26} ${cy - 6} Q${cx - 12} ${cy - 18} ${cx} ${cy - 6} T${cx + 26} ${cy - 6}" stroke="${t.acc}" stroke-width="2.4" fill="none"/>
          <path d="M${cx - 26} ${cy + 4} Q${cx - 12} ${cy - 8} ${cx} ${cy + 4} T${cx + 26} ${cy + 4}" stroke="${t.acc2}" stroke-width="2.4" fill="none"/>
          <path d="M${cx - 26} ${cy + 14} Q${cx - 12} ${cy + 2} ${cx} ${cy + 14} T${cx + 26} ${cy + 14}" stroke="${t.acc}" stroke-width="1.5" stroke-opacity="0.6" fill="none"/>`;
    }
  }

  function renderCanSVG(item, t) {
    const uid = item.id.replace(/[^a-z0-9]/gi, "");
    return `
    <svg viewBox="0 0 150 230" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${item.name}">
      <defs>
        <linearGradient id="alu_${uid}" x1="26" y1="0" x2="124" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#8C939E"/>
          <stop offset="22%" stop-color="#E8EDF2"/>
          <stop offset="48%" stop-color="#B0B7C3"/>
          <stop offset="82%" stop-color="#6A707A"/>
          <stop offset="100%" stop-color="#A6AEBA"/>
        </linearGradient>
        <linearGradient id="shine_${uid}" x1="26" y1="0" x2="124" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#000000" stop-opacity="0.38"/>
          <stop offset="16%" stop-color="#FFFFFF" stop-opacity="0.28"/>
          <stop offset="30%" stop-color="#FFFFFF" stop-opacity="0.04"/>
          <stop offset="72%" stop-color="#000000" stop-opacity="0.05"/>
          <stop offset="92%" stop-color="#000000" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.16"/>
        </linearGradient>
        <clipPath id="body_${uid}">
          <rect x="26" y="34" width="98" height="172" rx="6"/>
        </clipPath>
      </defs>

      <!-- Ground reflection shadow -->
      <ellipse cx="75" cy="218" rx="46" ry="7" fill="#000" fill-opacity="0.55"/>

      <!-- Aluminum top rim & tapered neck -->
      <path d="M36 16 H114 L124 34 H26 Z" fill="url(#alu_${uid})"/>
      <rect x="34" y="12" width="82" height="6" rx="3" fill="#D8DEE6"/>
      <rect x="64" y="10" width="22" height="3" rx="1.5" fill="#7D8490"/>

      <!-- Aluminum bottom taper -->
      <path d="M26 204 H124 L116 215 H34 Z" fill="url(#alu_${uid})"/>

      <!-- Main label body -->
      <g clip-path="url(#body_${uid})">
        <rect x="26" y="34" width="98" height="172" fill="${t.bg}"/>
        <!-- Top accent stripe -->
        <rect x="26" y="34" width="98" height="14" fill="${t.acc}" fill-opacity="0.16"/>
        <line x1="26" y1="48" x2="124" y2="48" stroke="${t.acc}" stroke-opacity="0.45" stroke-width="1"/>
        <!-- Bespoke motif -->
        ${getMotif(t.motif, t, 75, 96)}
        <!-- Label Typography -->
        <text x="75" y="148" text-anchor="middle" fill="${t.ink}" font-family="Unbounded, sans-serif" font-size="9.5" font-weight="800">${t.short}</text>
        <text x="75" y="162" text-anchor="middle" fill="${t.acc}" font-family="JetBrains Mono, monospace" font-size="7" letter-spacing="0.8">${t.sub}</text>
        <!-- Bottom spec band -->
        <line x1="36" y1="176" x2="114" y2="176" stroke="${t.ink}" stroke-opacity="0.2" stroke-width="1"/>
        <text x="75" y="191" text-anchor="middle" fill="${t.ink}" fill-opacity="0.72" font-family="JetBrains Mono, monospace" font-size="7">${item.abv} · ${item.volume}</text>
        <!-- Cylindrical 3D specular shading -->
        <rect x="26" y="34" width="98" height="172" fill="url(#shine_${uid})"/>
      </g>

      <!-- Subtle cold condensation droplets -->
      <g fill="#FFFFFF" fill-opacity="0.48">
        <circle cx="44" cy="72" r="1.4"/>
        <circle cx="106" cy="86" r="1.6"/>
        <circle cx="52" cy="134" r="1.2"/>
        <circle cx="98" cy="166" r="1.5"/>
      </g>
    </svg>`;
  }

  function renderBottleSVG(item, t) {
    const uid = item.id.replace(/[^a-z0-9]/gi, "");
    return `
    <svg viewBox="0 0 150 230" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${item.name}">
      <defs>
        <linearGradient id="glass_${uid}" x1="34" y1="0" x2="116" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#1D120A"/>
          <stop offset="22%" stop-color="#5A3316"/>
          <stop offset="42%" stop-color="#351C0B"/>
          <stop offset="82%" stop-color="#160C05"/>
          <stop offset="100%" stop-color="#3E220E"/>
        </linearGradient>
        <linearGradient id="bShine_${uid}" x1="34" y1="0" x2="116" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#000" stop-opacity="0.34"/>
          <stop offset="20%" stop-color="#FFF" stop-opacity="0.22"/>
          <stop offset="34%" stop-color="#FFF" stop-opacity="0"/>
          <stop offset="88%" stop-color="#000" stop-opacity="0.38"/>
          <stop offset="100%" stop-color="#FFF" stop-opacity="0.14"/>
        </linearGradient>
      </defs>

      <!-- Ground shadow -->
      <ellipse cx="75" cy="220" rx="40" ry="6.5" fill="#000" fill-opacity="0.58"/>

      <!-- Crown cap -->
      <rect x="61" y="6" width="28" height="9" rx="2.5" fill="${t.acc}"/>
      <rect x="61" y="13" width="28" height="2.5" fill="#000" fill-opacity="0.3"/>

      <!-- Bottle silhouette -->
      <path d="M64 15 H86 L88 54 C90 68 112 78 113 102 V206 C113 213 107 217 98 217 H52 C43 217 37 213 37 206 V102 C38 78 60 68 62 54 Z" fill="url(#glass_${uid})" stroke="#6B4423" stroke-opacity="0.4" stroke-width="1"/>

      <!-- Neck foil collar -->
      <path d="M62 34 H88 L89 52 H61 Z" fill="${t.bg}" stroke="${t.acc}" stroke-width="0.9"/>
      <line x1="62" y1="43" x2="88" y2="43" stroke="${t.acc}" stroke-width="1.2"/>

      <!-- Front Die-cut Paper Label -->
      <rect x="41" y="104" width="68" height="86" rx="4" fill="${t.bg}" stroke="${t.acc}" stroke-width="1.1"/>
      ${getMotif(t.motif, t, 75, 134)}
      <text x="75" y="168" text-anchor="middle" fill="${t.ink}" font-family="Unbounded, sans-serif" font-size="7.6" font-weight="800">${t.short}</text>
      <text x="75" y="179" text-anchor="middle" fill="${t.acc}" font-family="JetBrains Mono, monospace" font-size="6.1">${t.sub}</text>

      <!-- Specular glass highlight -->
      <path d="M51 98 V204" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="4" stroke-linecap="round"/>
      <path d="M67 22 L65 56" stroke="#FFFFFF" stroke-opacity="0.25" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="41" y="104" width="68" height="86" rx="4" fill="url(#bShine_${uid})"/>
    </svg>`;
  }

  function renderVessel(item) {
    if (item && item.image) {
      return `<img src="${item.image}" alt="${item.name}" loading="lazy">`;
    }
    const t = THEMES[item && item.artTheme] || THEMES.laundry;
    return item && item.vessel === "bottle"
      ? renderBottleSVG(item, t)
      : renderCanSVG(item, t);
  }

  /* Автоматическая подстановка статичных data-art слотов */
  function mountStaticArt() {
    document.querySelectorAll("[data-art]").forEach(function (el) {
      const key = el.getAttribute("data-art");
      if (key === "emblem") el.innerHTML = getEmblemSVG();
      else if (key === "emblem-mini") el.innerHTML = getEmblemMiniSVG();
      else if (key === "wheat-wall") el.innerHTML = getWheatWallSVG();
      else if (key === "hero-fallback") el.innerHTML = getHeroFallbackSVG();
      else if (key === "club-card") el.innerHTML = getClubCardSVG();
    });
  }

  document.addEventListener("DOMContentLoaded", mountStaticArt);

  return {
    getEmblemSVG: getEmblemSVG,
    getEmblemMiniSVG: getEmblemMiniSVG,
    getWheatWallSVG: getWheatWallSVG,
    getHeroFallbackSVG: getHeroFallbackSVG,
    getClubCardSVG: getClubCardSVG,
    renderVessel: renderVessel,
    mountStaticArt: mountStaticArt
  };
})();
