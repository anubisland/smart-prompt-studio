// Full-canvas scenic & architectural SVG backdrop generator
// Used in live HTML preview (Document & Slides) AND rasterized to crisp 1600x900 PNGs for PowerPoint (.pptx)!

export function buildBackdropSvg(theme, { isCover = false, width = 1600, height = 900 } = {}) {
  const c = theme.colors;
  const style = theme.frameStyle;
  const bg = isCover ? c.primary : c.bg;
  const bg2 = isCover ? c.secondary : c.surface;
  const strokeMain = isCover ? c.accent : c.accent;
  const watermarkColor = isCover ? '#FFFFFF' : c.primary;
  const watermarkOpacity = isCover ? 0.11 : 0.065;

  // 1. ISLAMIC 8-POINT STAR & ARABESQUE FULL FRAME + TILED WATERMARK
  if (style === 'islamic-star' || style === 'islamic-arabesque') {
    const isStar = style === 'islamic-star';
    const cornerStar = (cx, cy) => `
      <g transform="translate(${cx},${cy})">
        <circle r="44" fill="${bg}" stroke="${strokeMain}" stroke-width="2.5" opacity="0.95"/>
        <rect x="-26" y="-26" width="52" height="52" fill="${strokeMain}" fill-opacity="0.16" stroke="${strokeMain}" stroke-width="2.2"/>
        <rect x="-26" y="-26" width="52" height="52" transform="rotate(45)" fill="${strokeMain}" fill-opacity="0.16" stroke="${strokeMain}" stroke-width="2.2"/>
        <rect x="-14" y="-14" width="28" height="28" fill="none" stroke="${strokeMain}" stroke-width="1.6"/>
        <rect x="-14" y="-14" width="28" height="28" transform="rotate(45)" fill="none" stroke="${strokeMain}" stroke-width="1.6"/>
        <circle r="6" fill="${strokeMain}"/>
      </g>
    `;

    const tilePattern = isStar
      ? `
        <pattern id="islamicBgPat" width="140" height="140" patternUnits="userSpaceOnUse">
          <g transform="translate(70,70)" fill="none" stroke="${watermarkColor}" stroke-width="1.5" opacity="${watermarkOpacity}">
            <rect x="-36" y="-36" width="72" height="72"/>
            <rect x="-36" y="-36" width="72" height="72" transform="rotate(45)"/>
            <circle r="18"/>
            <circle r="54" stroke-dasharray="6 6"/>
          </g>
          <g transform="translate(0,0)" fill="none" stroke="${watermarkColor}" stroke-width="1.2" opacity="${watermarkOpacity}">
            <rect x="-20" y="-20" width="40" height="40" transform="rotate(45)"/>
          </g>
          <g transform="translate(140,140)" fill="none" stroke="${watermarkColor}" stroke-width="1.2" opacity="${watermarkOpacity}">
            <rect x="-20" y="-20" width="40" height="40" transform="rotate(45)"/>
          </g>
        </pattern>
      `
      : `
        <pattern id="islamicBgPat" width="120" height="120" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="${watermarkColor}" stroke-width="1.5" opacity="${watermarkOpacity}">
            <path d="M60 8 C84 28 112 36 112 60 C112 84 84 92 60 112 C36 92 8 84 8 60 C8 36 36 28 60 8 Z"/>
            <circle cx="60" cy="60" r="22"/>
            <rect x="44" y="44" width="32" height="32" transform="rotate(45 60 60)"/>
            <path d="M0 0 Q30 30 0 60 M120 0 Q90 30 120 60 M0 120 Q30 90 0 60 M120 120 Q90 90 120 60"/>
          </g>
        </pattern>
      `;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${bg}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
        ${tilePattern}
      </defs>
      <rect width="${width}" height="${height}" fill="url(#bgGrad)"/>
      <rect width="${width}" height="${height}" fill="url(#islamicBgPat)"/>
      <!-- Large subtle central Islamic rosette watermark -->
      <g transform="translate(${width / 2},${height / 2})" fill="none" stroke="${strokeMain}" stroke-width="2" opacity="${isCover ? 0.16 : 0.08}">
        <circle r="270"/>
        <rect x="-190" y="-190" width="380" height="380"/>
        <rect x="-190" y="-190" width="380" height="380" transform="rotate(45)"/>
        <rect x="-135" y="-135" width="270" height="270" transform="rotate(22.5)"/>
        <rect x="-135" y="-135" width="270" height="270" transform="rotate(67.5)"/>
      </g>
      <!-- Full 4-Sided Double Ornamental Frame -->
      <rect x="24" y="24" width="${width - 48}" height="${height - 48}" rx="18" fill="none" stroke="${strokeMain}" stroke-width="5"/>
      <rect x="38" y="38" width="${width - 76}" height="${height - 76}" rx="12" fill="none" stroke="${strokeMain}" stroke-width="2" stroke-dasharray="10 6"/>
      ${cornerStar(42, 42)}
      ${cornerStar(width - 42, 42)}
      ${cornerStar(42, height - 42)}
      ${cornerStar(width - 42, height - 42)}
    </svg>`;
  }

  // 2. PHARAONIC / ANCIENT EGYPTIAN SCENIC BACKDROP (PYRAMIDS, TEMPLE COLUMNS, WINGED SUN, LOTUS)
  if (style === 'pharaonic-papyrus' || style === 'pharaonic-temple') {
    const isTempleDark = style === 'pharaonic-temple' || isCover;
    const silhouetteColor = isTempleDark ? '#E8B838' : '#8C6A28';
    const silhouetteOpacity = isTempleDark ? 0.14 : 0.11;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="egyptGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${bg}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
        <pattern id="lotusFrieze" width="64" height="28" patternUnits="userSpaceOnUse">
          <path d="M32 3 C26 12 20 16 18 25 L32 19 L46 25 C44 16 38 12 32 3 Z" fill="${strokeMain}" opacity="0.85"/>
          <path d="M32 8 C29 13 26 16 25 21 L32 18 L39 21 C38 16 35 13 32 8 Z" fill="${c.primary}" opacity="0.55"/>
          <circle cx="4" cy="14" r="3" fill="${strokeMain}" opacity="0.7"/>
          <circle cx="60" cy="14" r="3" fill="${strokeMain}" opacity="0.7"/>
        </pattern>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#egyptGrad)"/>

      <!-- Winged Solar Disk subtle watermark at top center -->
      <g transform="translate(${width / 2}, 155)" fill="${silhouetteColor}" opacity="${silhouetteOpacity * 1.1}">
        <circle cx="0" cy="0" r="34"/>
        <path d="M-40 -10 C-140 -35 -260 -15 -340 22 C-240 28 -130 16 -40 12 Z"/>
        <path d="M40 -10 C140 -35 260 -15 340 22 C240 28 130 16 40 12 Z"/>
      </g>

      <!-- Scenic Giza Pyramids & Temple Silhouette across lower horizon -->
      <g fill="${silhouetteColor}" opacity="${silhouetteOpacity}">
        <!-- Great Pyramid -->
        <polygon points="${width * 0.14},${height - 54} ${width * 0.34},${height - 340} ${width * 0.54},${height - 54}"/>
        <polygon points="${width * 0.34},${height - 340} ${width * 0.42},${height - 54} ${width * 0.54},${height - 54}" fill="#000000" opacity="0.16"/>
        <!-- Second Pyramid -->
        <polygon points="${width * 0.46},${height - 54} ${width * 0.64},${height - 285} ${width * 0.82},${height - 54}"/>
        <!-- Third Small Pyramid -->
        <polygon points="${width * 0.72},${height - 54} ${width * 0.83},${height - 195} ${width * 0.94},${height - 54}"/>
        <!-- Horizon dunes -->
        <path d="M40 ${height - 54} Q${width * 0.3} ${height - 95} ${width * 0.6} ${height - 62} T${width - 40} ${height - 54} L${width - 40} ${height - 40} L40 ${height - 40} Z"/>
      </g>

      <!-- Side Temple Papyrus Columns (Left & Right) -->
      <g opacity="${isCover ? 0.35 : 0.24}">
        <rect x="28" y="64" width="22" height="${height - 128}" fill="${strokeMain}" opacity="0.35"/>
        <rect x="24" y="54" width="30" height="18" rx="4" fill="${strokeMain}"/>
        <rect x="24" y="${height - 72}" width="30" height="18" rx="4" fill="${strokeMain}"/>

        <rect x="${width - 50}" y="64" width="22" height="${height - 128}" fill="${strokeMain}" opacity="0.35"/>
        <rect x="${width - 54}" y="54" width="30" height="18" rx="4" fill="${strokeMain}"/>
        <rect x="${width - 54}" y="${height - 72}" width="30" height="18" rx="4" fill="${strokeMain}"/>
      </g>

      <!-- Top & Bottom Egyptian Lotus Friezes -->
      <rect x="24" y="20" width="${width - 48}" height="28" fill="url(#lotusFrieze)"/>
      <rect x="24" y="${height - 48}" width="${width - 48}" height="28" fill="url(#lotusFrieze)"/>

      <!-- Outer Temple Frame -->
      <rect x="20" y="18" width="${width - 40}" height="${height - 36}" rx="12" fill="none" stroke="${strokeMain}" stroke-width="4.5"/>
    </svg>`;
  }

  // 3. DARK TECH / INVESTOR PITCH DECK (MESH GLOW + GEOMETRIC RINGS)
  if (style === 'dark-tech') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="glow1" cx="15%" cy="15%" r="55%">
          <stop offset="0%" stop-color="${c.accent}" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="${c.primary}" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="glow2" cx="88%" cy="85%" r="50%">
          <stop offset="0%" stop-color="#3B82F6" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="${c.primary}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="${bg}"/>
      <rect width="${width}" height="${height}" fill="url(#glow1)"/>
      <rect width="${width}" height="${height}" fill="url(#glow2)"/>
      <circle cx="${width - 140}" cy="140" r="220" fill="none" stroke="${c.accent}" stroke-width="1.5" opacity="0.2"/>
      <circle cx="${width - 140}" cy="140" r="150" fill="none" stroke="${c.accent}" stroke-width="1" stroke-dasharray="8 8" opacity="0.22"/>
      <rect x="18" y="18" width="${width - 36}" height="${height - 36}" rx="18" fill="none" stroke="${c.accent}" stroke-width="2" opacity="0.5"/>
    </svg>`;
  }

  // 4. ENGINEERING BLUEPRINT GRID + CORNER BRACKETS
  if (style === 'blueprint-grid') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id="bpGrid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="${isCover ? '#FFFFFF' : c.accent}" stroke-width="1" opacity="${isCover ? 0.14 : 0.16}"/>
        </pattern>
      </defs>
      <rect width="${width}" height="${height}" fill="${bg}"/>
      <rect width="${width}" height="${height}" fill="url(#bpGrid)"/>
      <!-- Technical Corner Brackets -->
      <g fill="none" stroke="${strokeMain}" stroke-width="4">
        <path d="M30 80 V30 H80"/>
        <path d="M${width - 80} 30 H${width - 30} V80"/>
        <path d="M30 ${height - 80} V${height - 30} H80"/>
        <path d="M${width - 80} ${height - 30} H${width - 30} V${height - 80}"/>
      </g>
    </svg>`;
  }

  // 5. EXECUTIVE SPLIT / SIDEBAR ACCENT
  if (style === 'executive-bar') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice">
      <rect width="${width}" height="${height}" fill="${bg}"/>
      <rect x="0" y="0" width="42" height="${height}" fill="${c.primary}"/>
      <rect x="42" y="0" width="8" height="${height}" fill="${c.accent}"/>
      <circle cx="${width - 90}" cy="${height - 90}" r="180" fill="${c.accent}" opacity="0.06"/>
    </svg>`;
  }

  // 6. MINIMAL SWISS / SOFT PASTEL / ACADEMIC / ROYAL GOLD
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="stdGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#stdGrad)"/>
    <circle cx="${width - 110}" cy="110" r="240" fill="${c.accent}" opacity="${isCover ? 0.14 : 0.07}"/>
    <circle cx="110" cy="${height - 100}" r="190" fill="${c.primary}" opacity="${isCover ? 0.18 : 0.05}"/>
    <rect x="20" y="20" width="${width - 40}" height="${height - 40}" rx="16" fill="none" stroke="${c.accent}" stroke-width="${style === 'royal-gold' ? 4 : 2}" opacity="${style === 'royal-gold' ? 0.85 : 0.35}"/>
  </svg>`;
}

export function svgToDataUri(svgString) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
}

// Rasterizes any SVG backdrop into a crisp 1600x900 PNG Data URL for PowerPoint (.pptx)
export async function renderBackdropPngDataUrl(theme, { isCover = false } = {}) {
  const svgString = buildBackdropSvg(theme, { isCover, width: 1600, height: 900 });
  const svgUrl = svgToDataUri(svgString);

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 1600;
        canvas.height = 900;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, 1600, 900);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = svgUrl;
  });
}
