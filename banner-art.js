/**
 * Generator SVG DataURL untuk contoh pratinjau Template Design Banner Sidang.
 * Menghasilkan 2-3 slide realistis per template (Desain Utama, Detail Tipografi, Mockup X-Banner)
 * sehingga katalog langsung tampak seperti showcase desain sungguhan tanpa bergantung pada gambar eksternal.
 */
(function (global) {
  function svgToDataUrl(svg) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.trim());
  }

  function buildMainBannerSVG(cfg) {
    const {
      bg = "#141414",
      fg = "#ffffff",
      accent = "#ff5a1f",
      accent2 = "#ffa802",
      badge = "SIDANG SKRIPSI",
      headline1 = "SELAMAT",
      headline2 = "SIDANG!",
      sub = "NAMA MAHASISWA, S.KOM",
      quote = "Akhirnya ACC juga setelah revisi jilid 7",
      tag = "60 x 160 cm",
      pattern = "grid",
    } = cfg;

    let patternLayer = "";
    if (pattern === "grid") {
      patternLayer = `
        <defs>
          <pattern id="p" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="${fg}" stroke-opacity="0.08" stroke-width="1"/>
          </pattern>
        </defs>
        <rect width="600" height="800" fill="url(#p)"/>
      `;
    } else if (pattern === "dots") {
      patternLayer = `
        <defs>
          <pattern id="p" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="4" r="2" fill="${fg}" fill-opacity="0.14"/>
          </pattern>
        </defs>
        <rect width="600" height="800" fill="url(#p)"/>
      `;
    } else if (pattern === "poster") {
      patternLayer = `
        <circle cx="520" cy="120" r="140" fill="${accent}" opacity="0.9"/>
        <path d="M0 640 A160 160 0 0 1 160 800 L0 800 Z" fill="${accent2}" opacity="0.88"/>
        <rect x="420" y="590" width="140" height="140" rx="70" fill="none" stroke="${fg}" stroke-opacity="0.22" stroke-width="14"/>
      `;
    } else if (pattern === "editorial") {
      patternLayer = `
        <line x1="48" y1="96" x2="552" y2="96" stroke="${fg}" stroke-opacity="0.25" stroke-width="1.5"/>
        <line x1="48" y1="690" x2="552" y2="690" stroke="${fg}" stroke-opacity="0.25" stroke-width="1.5"/>
        <rect x="48" y="340" width="504" height="220" rx="18" fill="${accent}" opacity="0.15" stroke="${accent}" stroke-opacity="0.4"/>
      `;
    } else if (pattern === "meme") {
      patternLayer = `
        <rect x="28" y="28" width="544" height="744" rx="28" fill="none" stroke="${fg}" stroke-width="6"/>
        <rect x="44" y="44" width="512" height="712" rx="20" fill="none" stroke="${accent}" stroke-width="3" stroke-dasharray="10 8"/>
        <circle cx="505" cy="145" r="56" fill="${accent2}" stroke="${fg}" stroke-width="4"/>
        <text x="505" y="140" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="18" fill="#111">100%</text>
        <text x="505" y="160" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="14" fill="#111">LULUS!</text>
      `;
    }

    return svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="600" height="800">
        <rect width="600" height="800" fill="${bg}"/>
        ${patternLayer}
        <g transform="translate(52, 56)">
          <rect width="196" height="36" rx="18" fill="${accent}"/>
          <text x="98" y="23" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="13" letter-spacing="1.8" fill="#ffffff">${badge}</text>
        </g>
        <text x="548" y="80" text-anchor="end" font-family="monospace" font-weight="700" font-size="13" fill="${fg}" opacity="0.65">${tag}</text>

        <text x="52" y="220" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="76" letter-spacing="-3" fill="${fg}">${headline1}</text>
        <text x="52" y="298" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="76" letter-spacing="-3" fill="${accent}">${headline2}</text>

        <g transform="translate(52, 350)">
          <rect width="496" height="215" rx="22" fill="${fg}" fill-opacity="0.08" stroke="${fg}" stroke-opacity="0.18" stroke-width="1.5"/>
          <circle cx="96" cy="108" r="56" fill="${accent2}" fill-opacity="0.28" stroke="${accent2}" stroke-width="3"/>
          <circle cx="96" cy="92" r="20" fill="${fg}" opacity="0.85"/>
          <path d="M62 146 C66 122 126 122 130 146" fill="${fg}" opacity="0.85"/>
          <rect x="176" y="56" width="276" height="14" rx="7" fill="${fg}" opacity="0.2"/>
          <text x="176" y="106" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="22" fill="${fg}">${sub}</text>
          <text x="176" y="138" font-family="system-ui, -apple-system, sans-serif" font-weight="500" font-size="15" fill="${fg}" opacity="0.72">Area Foto Wisudawan /</text>
          <text x="176" y="159" font-family="system-ui, -apple-system, sans-serif" font-weight="500" font-size="15" fill="${fg}" opacity="0.72">Ganti Nama &amp; Gelar Bebas</text>
        </g>

        <rect x="52" y="604" width="496" height="68" rx="16" fill="${accent}" fill-opacity="0.14"/>
        <text x="300" y="644" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-weight="700" font-size="18" fill="${fg}">“${quote}”</text>

        <g transform="translate(52, 718)">
          <rect width="14" height="14" rx="3" fill="${accent}"/>
          <rect x="20" width="14" height="14" rx="3" fill="${accent2}"/>
          <rect x="40" width="14" height="14" rx="3" fill="${fg}" opacity="0.5"/>
          <text x="496" y="12" text-anchor="end" font-family="monospace" font-size="12" fill="${fg}" opacity="0.6">SIAP CETAK · CMYK 300 DPI</text>
        </g>
      </svg>
    `);
  }

  function buildDetailSlideSVG(cfg) {
    const { bg = "#141414", fg = "#ffffff", accent = "#ff5a1f", accent2 = "#ffa802", headline1 = "SELAMAT", sub = "NAMA, S.KOM" } = cfg;
    return svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="600" height="800">
        <rect width="600" height="800" fill="#eeeeeb"/>
        <text x="44" y="64" font-family="monospace" font-weight="700" font-size="14" fill="#555">SLIDE 02 — DETAIL TIPOGRAFI &amp; PALET WARNA</text>
        <rect x="44" y="92" width="512" height="390" rx="28" fill="${bg}"/>
        <text x="80" y="236" font-family="system-ui, sans-serif" font-weight="900" font-size="94" letter-spacing="-4" fill="${fg}">${headline1}</text>
        <text x="80" y="314" font-family="system-ui, sans-serif" font-weight="800" font-size="36" fill="${accent}">${sub}</text>
        <rect x="80" y="366" width="210" height="44" rx="22" fill="${accent2}"/>
        <text x="185" y="394" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="800" font-size="15" fill="#111">HIGH-RES VECTOR</text>

        <g transform="translate(44, 514)">
          <rect width="160" height="118" rx="18" fill="${bg}" stroke="#00000018"/>
          <text x="18" y="96" font-family="monospace" font-size="13" fill="${fg}">${bg}</text>
          <rect x="176" width="160" height="118" rx="18" fill="${accent}"/>
          <text x="194" y="96" font-family="monospace" font-size="13" fill="#fff">${accent}</text>
          <rect x="352" width="160" height="118" rx="18" fill="${accent2}"/>
          <text x="370" y="96" font-family="monospace" font-size="13" fill="#111">${accent2}</text>
        </g>

        <rect x="44" y="660" width="512" height="92" rx="20" fill="#ffffff" stroke="#00000014"/>
        <text x="72" y="700" font-family="system-ui, sans-serif" font-weight="800" font-size="19" fill="#0e0e0e">Bisa Ganti Foto, Nama, Gelar &amp; Ucapan</text>
        <text x="72" y="728" font-family="system-ui, sans-serif" font-size="15" fill="#666">Cocok untuk X-Banner 60x160 cm, Roll-Up Banner, &amp; Spanduk</text>
      </svg>
    `);
  }

  function buildMockupSlideSVG(cfg) {
    const { bg = "#141414", fg = "#ffffff", accent = "#ff5a1f", headline1 = "SELAMAT", headline2 = "SIDANG!" } = cfg;
    return svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="600" height="800">
        <defs>
          <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f6f5f2"/>
            <stop offset="72%" stop-color="#e5e3dc"/>
            <stop offset="72.5%" stop-color="#d4d1c7"/>
            <stop offset="100%" stop-color="#c6c2b7"/>
          </linearGradient>
        </defs>
        <rect width="600" height="800" fill="url(#wall)"/>
        <text x="44" y="64" font-family="monospace" font-weight="700" font-size="14" fill="#555">SLIDE 03 — SIMULASI TERPASANG DI X-BANNER</text>
        <ellipse cx="300" cy="705" rx="135" ry="20" fill="#00000022"/>
        <!-- Stand legs -->
        <line x1="210" y1="695" x2="300" y2="480" stroke="#222" stroke-width="8" stroke-linecap="round"/>
        <line x1="390" y1="695" x2="300" y2="480" stroke="#222" stroke-width="8" stroke-linecap="round"/>
        <line x1="300" y1="675" x2="300" y2="460" stroke="#333" stroke-width="7" stroke-linecap="round"/>
        <!-- Banner sheet -->
        <g transform="translate(175, 110)">
          <rect width="250" height="545" rx="8" fill="${bg}" stroke="#00000024" stroke-width="2"/>
          <circle cx="14" cy="14" r="4" fill="#999"/>
          <circle cx="236" cy="14" r="4" fill="#999"/>
          <circle cx="14" cy="531" r="4" fill="#999"/>
          <circle cx="236" cy="531" r="4" fill="#999"/>
          <rect x="24" y="42" width="96" height="22" rx="11" fill="${accent}"/>
          <text x="24" y="138" font-family="system-ui, sans-serif" font-weight="900" font-size="40" letter-spacing="-1.5" fill="${fg}">${headline1}</text>
          <text x="24" y="182" font-family="system-ui, sans-serif" font-weight="900" font-size="40" letter-spacing="-1.5" fill="${accent}">${headline2}</text>
          <rect x="24" y="216" width="202" height="190" rx="14" fill="${fg}" fill-opacity="0.12" stroke="${fg}" stroke-opacity="0.2"/>
          <circle cx="125" cy="292" r="34" fill="${accent}" opacity="0.85"/>
          <rect x="52" y="348" width="146" height="14" rx="7" fill="${fg}" opacity="0.7"/>
          <rect x="76" y="372" width="98" height="10" rx="5" fill="${fg}" opacity="0.4"/>
          <rect x="24" y="438" width="202" height="62" rx="12" fill="${accent}" fill-opacity="0.2"/>
        </g>
      </svg>
    `);
  }

  function createBannerSlides(cfg) {
    return [
      buildMainBannerSVG(cfg),
      buildDetailSlideSVG(cfg),
      buildMockupSlideSVG(cfg),
    ];
  }

  global.BannerArt = {
    createBannerSlides,
    buildMainBannerSVG,
  };
})(window);
