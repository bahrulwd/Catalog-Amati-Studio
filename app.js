/**
 * SidangFrame v3 — Stride + Rawit Book + Nera Ops Craft Fusion
 * 16 Template Asli (29 Foto PNG Asli + WebP Thumbs) · 100% PRD MVP + Penting
 */
(function () {
  const STORAGE_KEY = "sidangframe_catalog_v4";
  const AUTH_KEY = "sidangframe_admin_session_v1";

  const SLOT_BUCKETS = [
    { id: "all", label: "Semua Slot", min: 0, max: 99 },
    { id: "1-2", label: "1–2 Orang", min: 1, max: 2 },
    { id: "3-4", label: "3–4 Orang", min: 3, max: 4 },
    { id: "5-6", label: "5–6 Orang", min: 5, max: 6 },
    { id: "7-9", label: "7–9 Orang", min: 7, max: 9 },
  ];

  const DEMO_ADMIN = {
    nama: "Nadia Pratama",
    email: "admin@sidangstudio.id",
    password: "admin123",
  };

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (n, m) => ((n % m) + m) % m;

  // Stride exact Newton-solved cubic-bezier for arc slide & radial reveal
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1,
      bx = 3 * (x2 - x1) - cx,
      ax = 1 - cx - bx;
    const cy = 3 * y1,
      by = 3 * (y2 - y1) - cy,
      ay = 1 - cy - by;
    return (t) => {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      let s = t;
      for (let i = 0; i < 8; i++) {
        const x = ((ax * s + bx) * s + cx) * s - t;
        const d = (3 * ax * s + 2 * bx) * s + cx;
        if (Math.abs(x) < 1e-5 || !d) break;
        s -= x / d;
      }
      return ((ay * s + by) * s + cy) * s;
    };
  }
  const easeGlide = bezier(0.25, 0.75, 0.2, 1);

  function hexToRgb(h) {
    const clean = (h || "#ff6a2b").replace("#", "");
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return [255, 106, 43];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function imgItem(filename, label, slots = null) {
    const stem = filename.replace(/\.png$/i, "");
    return {
      thumb: `./image/thumbs/${encodeURIComponent(stem)}.webp`,
      full: `./image/${encodeURIComponent(filename)}`,
      label: label || "Desain Utama",
      slots: slots,
    };
  }

  function normalizeImg(item, idx = 0) {
    if (typeof item === "string") return { thumb: item, full: item, label: `Slide ${idx + 1}`, slots: null };
    return {
      thumb: item?.thumb || item?.full || "",
      full: item?.full || item?.thumb || "",
      label: item?.label || `Slide ${idx + 1}`,
      slots: typeof item?.slots === "number" && item.slots > 0 ? item.slots : null,
    };
  }

  function getTemplateSlots(tpl) {
    const nums = (tpl.gambar || []).map((g) => normalizeImg(g).slots).filter((n) => n != null);
    return [...new Set(nums)].sort((a, b) => a - b);
  }

  function matchesSlotBucket(tpl, bucketId) {
    if (bucketId === "all") return true;
    const b = SLOT_BUCKETS.find((x) => x.id === bucketId);
    if (!b) return true;
    const slots = getTemplateSlots(tpl);
    return slots.some((n) => n >= b.min && n <= b.max);
  }

  function findBestSlideForSlot(tpl, bucketId) {
    const imgs = (tpl.gambar || []).map((g, i) => normalizeImg(g, i));
    if (bucketId === "all" || !imgs.length) return 0;
    const b = SLOT_BUCKETS.find((x) => x.id === bucketId);
    if (!b) return 0;
    const idx = imgs.findIndex((im) => im.slots != null && im.slots >= b.min && im.slots <= b.max);
    return idx !== -1 ? idx : 0;
  }

  function createSeedData() {
    const now = new Date();
    const daysAgo = (d) => new Date(now.getTime() - d * 86400000).toISOString();

    const categories = [
      { id: "cat-film", nama: "Film & Series Parodi", deskripsi: "Poster film, serial Netflix, dan dokumenter ikonik.", warna: "#b8333a", dibuat_pada: daysAgo(14), diperbarui_pada: daysAgo(14) },
      { id: "cat-meme", nama: "Meme & Viral Kampus", deskripsi: "Konsep humoris & tren viral mahasiswa Indonesia.", warna: "#5b8a2f", dibuat_pada: daysAgo(13), diperbarui_pada: daysAgo(13) },
      { id: "cat-aesthetic", nama: "Aesthetic & Y2K", deskripsi: "Coquette, scrapbook, locker pink, dan denim collage.", warna: "#cf7898", dibuat_pada: daysAgo(12), diperbarui_pada: daysAgo(12) },
      { id: "cat-pop", nama: "Kompetisi & Pop Culture", deskripsi: "Gaya megah panggung kompetisi bergengsi.", warna: "#1c486b", dibuat_pada: daysAgo(11), diperbarui_pada: daysAgo(11) },
      { id: "cat-fantasi", nama: "Elegan & Fantasi", deskripsi: "Nuansa klasik emas, kerajaan akademik, hingga Hogwarts.", warna: "#7c5a2b", dibuat_pada: daysAgo(10), diperbarui_pada: daysAgo(10) },
    ];

    const templates = [
      {
        id: "tpl-gradflix",
        judul: "Gradflix Series",
        kategori_id: "cat-film",
        warna: "#9e2d2f",
        deskripsi:
          "Template parodi halaman serial Netflix ('When Life Gives You Degrees') lengkap dengan daftar cast teman-teman sidang dan tombol Play.\n\nTersedia 3 varian: 6 Orang, 9 Orang, dan Special Couple/Squad. Ukuran standar X-Banner 60×160 cm.",
        gambar: [
          imgItem("DESAIN BANNER SIDANG GRADFLIX (6 Orang) 2.png", "6 Orang", 6),
          imgItem("DESAIN BANNER SIDANG GRADFLIX (9 Orang) 2.png", "9 Orang", 9),
          imgItem("When Life Give You Degrees 1.png", "2 Orang · Couple", 2),
        ],
        dibuat_pada: daysAgo(1),
        diperbarui_pada: daysAgo(1),
      },
      {
        id: "tpl-coc",
        judul: "Clash of Champions",
        kategori_id: "cat-pop",
        warna: "#1b4466",
        deskripsi:
          "Konsep panggung megah ala Clash of Champions dengan sorotan biru-cyan dramatis dan bingkai profil peserta.\n\nTersedia 3 pilihan slot (5, 6, dan 7 orang) lengkap dengan nama serta program studi.",
        gambar: [
          imgItem("Salinan dari TEMPLATE BANNER SIDANG COC (6) 2.png", "7 Orang", 7),
          imgItem("Salinan dari TEMPLATE BANNER SIDANG COC (7) 2.png", "6 Orang", 6),
          imgItem("Salinan dari TEMPLATE BANNER SIDANG COC (8) 2.png", "5 Orang", 5),
        ],
        dibuat_pada: daysAgo(2),
        diperbarui_pada: daysAgo(1),
      },
      {
        id: "tpl-agak-lega",
        judul: "Agak Lega",
        kategori_id: "cat-film",
        warna: "#27694b",
        deskripsi:
          "Parodi poster film komedi box-office 'Agak Laen' menjadi 'Agak Lega: Menyala Skripsiku!' lengkap dengan daftar kredit nama & gelar di bawah.\n\nTersedia varian 5 orang dan 6 orang.",
        gambar: [
          imgItem("TEMPLATE BANNER SIDANG AGAK LEGA 2.png", "5 Orang", 5),
          imgItem("TEMPLATE BANNER SIDANG AGAK LEGA 3.png", "6 Orang", 6),
        ],
        dibuat_pada: daysAgo(2),
        diperbarui_pada: daysAgo(2),
      },
      {
        id: "tpl-mbg",
        judul: "MBG Graduate",
        kategori_id: "cat-meme",
        warna: "#527d29",
        deskripsi:
          "Banner sidang viral bertema ompreng makan siang dengan pilihan tajuk 'Masa Bebas Gangguan' dan 'Modal Bismillah Graduate'.\n\nTersedia 3 varian kapasitas (2, 3, dan 5 orang).",
        gambar: [
          imgItem("1 16.png", "2 Orang", 2),
          imgItem("2 12.png", "3 Orang", 3),
          imgItem("3 73107844.png", "5 Orang", 5),
        ],
        dibuat_pada: daysAgo(3),
        diperbarui_pada: daysAgo(2),
      },
      {
        id: "tpl-incess",
        judul: "Incess Signing Out",
        kategori_id: "cat-aesthetic",
        warna: "#cf7898",
        deskripsi:
          "Desain coquette pastel pink bergaya ID card & buku catatan lengkap dengan pita dan stempel 'COMPLETED'.\n\nTersedia varian 2, 3, dan 4 orang.",
        gambar: [
          imgItem("4 5.png", "2 Orang", 2),
          imgItem("5 3.png", "3 Orang", 3),
          imgItem("6 3.png", "4 Orang", 4),
        ],
        dibuat_pada: daysAgo(3),
        diperbarui_pada: daysAgo(3),
      },
      {
        id: "tpl-wiss-udah",
        judul: "Akhirnya Wiss-Udah",
        kategori_id: "cat-aesthetic",
        warna: "#283966",
        deskripsi:
          "Gaya kolase scrapbook & sobekan kertas elegan dengan kutipan ikonik 'Stay pretty, stay educated, dress well, get money.'\n\nHadir dalam 2 palet warna eksklusif: Midnight Navy & Maroon Burgundy.",
        gambar: [
          imgItem("7 2.png", "2 Orang · Navy", 2),
          imgItem("8 2.png", "2 Orang · Maroon", 2),
        ],
        dibuat_pada: daysAgo(4),
        diperbarui_pada: daysAgo(3),
      },
      {
        id: "tpl-tunggu-sukses",
        judul: "Tunggu Kami Sukses",
        kategori_id: "cat-meme",
        warna: "#2a6ea6",
        deskripsi:
          "Desain kolase dinamis berlatar langit biru cerah dan tipografi kuning bold yang penuh semangat. Tersedia varian 3, 4, dan 5 orang.",
        gambar: [
          imgItem("1 18.png", "3 Orang", 3),
          imgItem("2 14.png", "4 Orang", 4),
          imgItem("3 73107846.png", "5 Orang", 5),
        ],
        dibuat_pada: daysAgo(4),
        diperbarui_pada: daysAgo(4),
      },
      {
        id: "tpl-final-boss",
        judul: "Skripsi Final Boss",
        kategori_id: "cat-aesthetic",
        warna: "#c94b6d",
        deskripsi:
          "Tema Y2K playful bertajuk 'Skripsi Final Boss' dengan bingkai polaroid & stiker lucu. Tersedia varian Pink Locker (4 orang) dan Denim Collage (3 orang).",
        gambar: [
          imgItem("11 1.png", "4 Orang · Pink", 4),
          imgItem("4 3.png", "3 Orang · Denim", 3),
        ],
        dibuat_pada: daysAgo(5),
        diperbarui_pada: daysAgo(4),
      },
      {
        id: "tpl-hogwarts",
        judul: "Harry Kelulusan",
        kategori_id: "cat-fantasi",
        warna: "#3f3224",
        deskripsi:
          "Konsep fantasi ala Hogwarts Class of 2026 ('From Hogwarts To Reality!') lengkap dengan kastil ikonik dan tipografi emas klasik.",
        gambar: [imgItem("TEMPLATE BANNER SIDANG MAGICAL GRADUATION 1.png", "3 Orang", 3)],
        dibuat_pada: daysAgo(5),
        diperbarui_pada: daysAgo(5),
      },
      {
        id: "tpl-royal-court",
        judul: "Royal Thesis Court",
        kategori_id: "cat-fantasi",
        warna: "#755427",
        deskripsi:
          "Bingkai lukisan emas bergaya kerajaan klasik di atas latar kayu hangat. Kesan mewah, elegan, dan timeless untuk foto keluarga.",
        gambar: [imgItem("5 1.png", "3 Orang", 3)],
        dibuat_pada: daysAgo(6),
        diperbarui_pada: daysAgo(5),
      },
      {
        id: "tpl-fakir-colokan",
        judul: "Fakir Colokan",
        kategori_id: "cat-meme",
        warna: "#a33238",
        deskripsi:
          "Parodi antarmuka aplikasi pesan kopi kekinian bertajuk 'Skripsi Tinggal Kenangan' untuk para pejuang skripsi di kafe.",
        gambar: [imgItem("Pasukan Fakir Colokan 1.png", "4 Orang", 4)],
        dibuat_pada: daysAgo(6),
        diperbarui_pada: daysAgo(6),
      },
      {
        id: "tpl-finding-degree",
        judul: "Finding Degree",
        kategori_id: "cat-film",
        warna: "#1b78a8",
        deskripsi:
          "Parodi animasi bawah laut 'Finding Nemo' menjadi 'Finding Degree — Just Keep Studying' dengan warna biru laut segar.",
        gambar: [imgItem("10 1.png", "4 Orang", 4)],
        dibuat_pada: daysAgo(7),
        diperbarui_pada: daysAgo(6),
      },
      {
        id: "tpl-our-story",
        judul: "Our Story Squad",
        kategori_id: "cat-film",
        warna: "#3574b8",
        deskripsi:
          "Parodi karakter Toy Story ('Manusia-manusia Kuat Akhirnya S.Kom') dengan latar awan biru ikonik dan slot foto rame-rame.",
        gambar: [imgItem("12 1.png", "3 Orang", 3)],
        dibuat_pada: daysAgo(7),
        diperbarui_pada: daysAgo(7),
      },
      {
        id: "tpl-detective",
        judul: "Next Sarjana Board",
        kategori_id: "cat-film",
        warna: "#332c28",
        deskripsi:
          "Gaya papan investigasi detektif dengan benang merah penghubung foto dan tajuk 'This Is Not The Final Chapter'.",
        gambar: [imgItem("9 1.png", "4 Orang", 4)],
        dibuat_pada: daysAgo(8),
        diperbarui_pada: daysAgo(7),
      },
      {
        id: "tpl-checkout",
        judul: "Checkout to S.Kom",
        kategori_id: "cat-meme",
        warna: "#bf3b2b",
        deskripsi:
          "Tema supermarket / keranjang belanja penuh warna merah cerah yang super eye-catching untuk 3 sahabat.",
        gambar: [imgItem("6 1.png", "3 Orang", 3)],
        dibuat_pada: daysAgo(8),
        diperbarui_pada: daysAgo(8),
      },
      {
        id: "tpl-eiffel",
        judul: "Sidang I'm In Love",
        kategori_id: "cat-film",
        warna: "#b85d7a",
        deskripsi:
          "Parodi poster film romantis legendaris 'Eiffel... I'm In Love' lengkap dengan kolase foto kenangan dan kutipan manis.",
        gambar: [imgItem("TEMPLATE BANNER SIDANG EIFFEL I'M IN LOVE 1.png", "2 Orang", 2)],
        dibuat_pada: daysAgo(9),
        diperbarui_pada: daysAgo(8),
      },
    ];

    return {
      settings: { brandName: "Amati Studio Kreatif", whatsappNumber: "6282147967841", defaultPrice: 15000 },
      categories,
      templates: templates.map((t) => ({ ...t, harga: t.harga ?? 15000 })),
    };
  }

  /* -------------------- State & Persistence -------------------- */
  let state = loadState();
  let heroRaf = 0;
  let scrollSpyBound = false;

  let uiState = {
    search: "",
    categoryId: "all",
    slotFilter: "all",
    sort: "newest",
    cardSlideMap: {},
    shortlist: [null, null, null],
    lastPickId: null,
    compareStage: "pick", // "pick" | "showdown" | "winner"
    compareWinnerId: null,
    adminTab: "templates",
    adminSearch: "",
    adminCategoryFilter: "all",
    detailSlideIdx: 0,
    detailLightMode: false,
    detailViewMode: "3d",
    lightboxImages: [],
    lightboxIdx: 0,
    lightboxTitle: "",
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.categories) && Array.isArray(parsed.templates)) {
          if (!parsed.settings) parsed.settings = {};
          if (!parsed.settings.whatsappNumber || parsed.settings.whatsappNumber === "6281234567890") {
            parsed.settings.whatsappNumber = "6282147967841";
          }
          if (!parsed.settings.defaultPrice) parsed.settings.defaultPrice = 15000;
          parsed.templates = parsed.templates.map((t) => ({ ...t, harga: Number(t.harga) > 0 ? Number(t.harga) : 15000 }));
          return parsed;
        }
      }
    } catch {}
    const seed = createSeedData();
    saveState(seed);
    return seed;
  }

  function saveState(next = state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return true;
    } catch {
      showToast("Kapasitas penyimpanan browser penuh. Kurangi ukuran/jumlah gambar unggahan.", "error");
      return false;
    }
  }

  function isLoggedIn() {
    try { return Boolean(localStorage.getItem(AUTH_KEY)); } catch { return false; }
  }
  function setLoggedIn(v) {
    try {
      if (v) localStorage.setItem(AUTH_KEY, JSON.stringify({ email: DEMO_ADMIN.email, nama: DEMO_ADMIN.nama, at: Date.now() }));
      else localStorage.removeItem(AUTH_KEY);
    } catch {}
  }

  /* -------------------- Utilities -------------------- */
  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function formatDate(iso) {
    if (!iso) return "-";
    try { return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso)); }
    catch { return iso; }
  }
  function getCategory(id) { return state.categories.find((c) => c.id === id) || null; }
  function getTemplate(id) { return state.templates.find((t) => t.id === id) || null; }
  function countTemplatesInCategory(catId) { return state.templates.filter((t) => t.kategori_id === catId).length; }
  function refreshIcons() { if (window.lucide?.createIcons) window.lucide.createIcons(); }

  function showToast(message, type = "default") {
    const root = document.getElementById("toast-root");
    const el = document.createElement("div");
    el.className = `toast ${type === "error" ? "toast--error" : type === "success" ? "toast--success" : ""}`;
    el.innerHTML = `<i data-lucide="${type === "error" ? "alert-circle" : "check-circle-2"}" style="width:17px;height:17px;flex:none"></i><span>${esc(message)}</span>`;
    root.appendChild(el);
    refreshIcons();
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "all .25s ease";
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  /* ---------- Stride Character-Split Text Swap ---------- */
  function swapText(el, text, dir = 1, instant = false) {
    let wrap = el.querySelector(".swap");
    if (!wrap) {
      wrap = document.createElement("span");
      wrap.className = "swap";
      el.appendChild(wrap);
    }
    const old = [...wrap.querySelectorAll(".ln:not(.out)")];
    const fresh = document.createElement("span");
    fresh.className = "ln";
    fresh.innerHTML = text
      .split(" ")
      .map((w) => `<span style="display:inline-block;white-space:nowrap">${[...w].map((ch) => `<span class="c">${esc(ch)}</span>`).join("")}</span>`)
      .join(" ");

    if (instant || reduce || !old.length) {
      wrap.innerHTML = "";
      wrap.appendChild(fresh);
      return;
    }
    old.forEach((o) => {
      o.classList.add("out");
      [...o.querySelectorAll(".c")].forEach((c, i) =>
        c.animate(
          [{ transform: "translateY(0)", opacity: 1 }, { transform: `translateY(${-110 * dir}%)`, opacity: 0 }],
          { duration: 280, delay: i * 11, easing: "cubic-bezier(.45,0,.75,.3)", fill: "forwards" }
        )
      );
      setTimeout(() => o.remove(), 650);
    });
    wrap.appendChild(fresh);
    [...fresh.querySelectorAll(".c")].forEach((c, i) =>
      c.animate(
        [{ transform: `translateY(${110 * dir}%)`, opacity: 0 }, { transform: "translateY(0)", opacity: 1 }],
        { duration: 560, delay: 90 + i * 20, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }
      )
    );
  }

  function fadeSwap(el, text) {
    if (reduce) { el.textContent = text; return; }
    el.animate([{ opacity: 1, translate: "0 0" }, { opacity: 0, translate: "0 -10px" }], { duration: 190, fill: "forwards" });
    setTimeout(() => {
      el.textContent = text;
      el.animate([{ opacity: 0, translate: "0 14px" }, { opacity: 1, translate: "0 0" }], { duration: 340, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" });
    }, 220);
  }

  /* ---------- Stride Adaptive Pill Highlight ---------- */
  function moveNavHighlight(sec) {
    const pill = document.getElementById("nav-pill");
    const hl = document.getElementById("nav-hl");
    if (!pill || !hl) return;
    const links = [...pill.querySelectorAll("a")];
    const active = links.find((a) => a.dataset.sec === sec) || links[0];
    links.forEach((a) => a.classList.toggle("on", a === active));
    if (active) {
      hl.style.left = active.offsetLeft + "px";
      hl.style.width = active.offsetWidth + "px";
    }
  }

  function updateNavBadge() {
    const cnt = uiState.shortlist.filter(Boolean).length;
    const badge = document.getElementById("nav-badge");
    if (!badge) return;
    badge.textContent = String(cnt);
    badge.classList.toggle("on", cnt > 0);
  }

  /* ---------- Stride Fly-to-Shortlist Animation ---------- */
  function flyToShortlist(srcImgEl, onLand) {
    const targetBtn = document.getElementById("nav-shortlist-btn");
    if (reduce || !srcImgEl || !targetBtn) { onLand(); return; }
    const r = srcImgEl.getBoundingClientRect();
    const br = targetBtn.getBoundingClientRect();
    const clone = document.createElement("img");
    clone.src = srcImgEl.src;
    clone.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;object-fit:contain;border-radius:6px;z-index:90;pointer-events:none;box-shadow:0 12px 24px rgba(0,0,0,.35)`;
    document.body.appendChild(clone);
    const dx = br.left + br.width / 2 - (r.left + r.width / 2);
    const dy = br.top + br.height / 2 - (r.top + r.height / 2);
    const anim = clone.animate(
      [
        { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 },
        { transform: `translate(${dx * 0.55}px, ${dy * 0.35 - 70}px) scale(0.55) rotate(-10deg)`, opacity: 0.95, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.14) rotate(8deg)`, opacity: 0.2 },
      ],
      { duration: 640, easing: "cubic-bezier(.22,.8,.24,1)", fill: "forwards" }
    );
    anim.onfinish = () => {
      clone.remove();
      onLand();
      targetBtn.animate([{ transform: "scale(1)" }, { transform: "scale(1.22)" }, { transform: "scale(1)" }], { duration: 300 });
    };
  }

  /* -------------------- Routing -------------------- */
  function parseRoute() {
    const hash = window.location.hash || "#/";
    const clean = hash.replace(/^#/, "");
    if (clean === "/admin/login") return { name: "admin-login" };
    if (clean.startsWith("/admin")) return { name: "admin" };
    if (clean.startsWith("/template/")) {
      const id = decodeURIComponent(clean.replace("/template/", "").split("?")[0]);
      return { name: "detail", id };
    }
    return { name: "catalog", anchor: clean.startsWith("/#") ? clean.slice(2) : "" };
  }

  function navigate(hash) {
    if (window.location.hash === hash) renderApp();
    else window.location.hash = hash;
  }

  function stopHeroLoop() {
    if (heroRaf) {
      cancelAnimationFrame(heroRaf);
      heroRaf = 0;
    }
  }

  /* -------------------- Render Dispatcher -------------------- */
  function renderApp() {
    stopHeroLoop();
    if (window.Showcase3D) window.Showcase3D.unmountAll();
    const route = parseRoute();
    const nav = document.getElementById("public-nav");
    const pill = document.getElementById("nav-pill");
    const root = document.getElementById("app-root");

    if (route.name === "admin" && !isLoggedIn()) { navigate("#/admin/login"); return; }
    if (route.name === "admin-login" && isLoggedIn()) { navigate("#/admin"); return; }

    const isAdmin = route.name === "admin";
    nav.hidden = isAdmin;
    document.body.classList.toggle("is-admin-mode", isAdmin);
    pill.hidden = route.name !== "catalog";

    if (route.name === "catalog") {
      nav.className = "nav";
      renderCatalogPage(root);
      requestAnimationFrame(() => {
        moveNavHighlight("hero");
        bindScrollSpy();
        if (route.anchor) {
          document.getElementById(route.anchor)?.scrollIntoView({ behavior: "smooth" });
        }
      });
    } else if (route.name === "detail") {
      uiState.detailSlideIdx = uiState.cardSlideMap[route.id] ?? 0;
      nav.className = uiState.detailLightMode ? "nav light" : "nav dark";
      renderDetailPage(root, route.id);
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (route.name === "admin-login") {
      nav.className = "nav light";
      renderAdminLoginPage(root);
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (route.name === "admin") {
      renderAdminPanel(root);
    }

    updateNavBadge();
    refreshIcons();
  }

  function bindScrollSpy() {
    if (scrollSpyBound) return;
    scrollSpyBound = true;
    window.addEventListener(
      "scroll",
      () => {
        if (parseRoute().name !== "catalog") return;
        const nav = document.getElementById("public-nav");
        const kat = document.getElementById("katalog");
        const bnd = document.getElementById("bandingkan");
        const how = document.getElementById("cara-pakai");
        const foot = document.getElementById("footer");
        if (!kat || !bnd) return;
        const y = window.scrollY + 120;
        if (foot && y >= foot.offsetTop) {
          nav.className = "nav dark";
          moveNavHighlight("bandingkan");
        } else if (how && y >= how.offsetTop) {
          nav.className = "nav light";
          moveNavHighlight("bandingkan");
        } else if (y >= bnd.offsetTop) {
          nav.className = "nav dark";
          moveNavHighlight("bandingkan");
        } else if (y >= kat.offsetTop) {
          nav.className = "nav light";
          moveNavHighlight("katalog");
        } else {
          nav.className = "nav";
          moveNavHighlight("hero");
        }
        // Loudcloth Scroll-Scrubbed Progress Line on #lc-steps
        updateProcessScrollProgress();
        // Toggle Floating Mini-Dock while scrolling deep inside #katalog
        const floatDock = document.getElementById("float-dock");
        const cmdDeck = document.getElementById("cmd-deck");
        if (floatDock && cmdDeck) {
          const deckBottom = cmdDeck.getBoundingClientRect().bottom;
          const bndTop = bnd.getBoundingClientRect().top;
          const showDock = deckBottom < 20 && bndTop > window.innerHeight * 0.45;
          floatDock.classList.toggle("is-visible", showDock);
        }
      },
      { passive: true }
    );
  }

  /* ========================================================================
     1. PUBLIC CATALOG PAGE (3D Arc Hero + Color-Blocked 3D Cards + Glow Builder)
     ======================================================================== */
  function renderCatalogPage(root) {
    const featured = state.templates.slice(0, 6);
    if (!featured.length) {
      root.innerHTML = `<main class="grab" style="min-height:100svh;padding-top:120px"><div class="empty-box"><h1 class="disp">Katalog Kosong</h1><a class="primary-pill" href="#/admin">Tambah Template di Admin</a></div></main>`;
      return;
    }

    root.innerHTML = `
      <main>
        <!-- BAB 1: Interactive 3D Arc Hero (Stride exact craft) -->
        <section class="hero" id="hero" aria-label="Template Unggulan">
          <div class="reveal" id="hero-reveal"></div>
          <div class="rings" aria-hidden="true"></div>
          <div class="arc-stage" id="arc-stage"></div>

          <div class="hero-ui">
            <p class="hero-tag mono">ONLY TEMPLATE CANVA<br/>60×160 CM · SIAP EDIT</p>

            <button class="hero-auto" id="hero-auto" type="button" aria-pressed="true" aria-label="Autoplay carousel">
              <i>
                <svg class="pa" viewBox="0 0 10 10"><rect x="1.5" y="1" width="2.4" height="8" rx=".6"/><rect x="6.1" y="1" width="2.4" height="8" rx=".6"/></svg>
                <svg class="pl" viewBox="0 0 10 10"><path d="M2.4 1v8L9 5z"/></svg>
              </i>
              <span>Autoplay</span>
            </button>

            <div class="hero-play-row">
              <button class="hero-next-btn" id="hero-prev" type="button" aria-label="Desain sebelumnya">
                <i data-lucide="arrow-left" style="width:18px;height:18px"></i>
              </button>
              <a class="hero-detail-chip" id="hero-detail-link" href="#/template/${encodeURIComponent(featured[0].id)}">
                <span>Inspeksi 3D &amp; Detail</span>
                <i data-lucide="arrow-up-right" style="width:15px;height:15px"></i>
              </a>
              <button class="hero-next-btn" id="hero-next" type="button" aria-label="Desain berikutnya">
                <i data-lucide="arrow-right" style="width:18px;height:18px"></i>
              </button>
            </div>

            <h1 class="hero-title disp" id="hero-title" aria-live="polite"></h1>
            <div class="hero-count disp" id="hero-count" aria-hidden="true">01</div>
          </div>
        </section>

        <!-- Editorial Kinetic Marquee Strip (Loudcloth / Onda — GPU CSS) -->
        <div class="marquee-band" aria-hidden="true">
          <div class="marquee-track mono">
            ${[0, 1]
              .map(
                () => `
              <div class="marquee-group">
                <span class="marquee-item"><strong>100% TEMPLATE CANVA</strong> · EDIT DI HP ATAU LAPTOP <span class="marquee-dot"></span></span>
                <span class="marquee-item"><strong>${state.templates.length} TEMPLATE</strong> · 29 VARIAN DESAIN ASLI BY AMATI STUDIO KREATIF <span class="marquee-dot"></span></span>
                <span class="marquee-item">PILIH <strong>1–9 SLOT ORANG</strong> · TINGGAL DRAG &amp; DROP FOTO <span class="marquee-dot"></span></span>
                <span class="marquee-item"><strong>RASIO 60×160 CM</strong> · EXPORT PDF &amp; CETAK MANDIRI <span class="marquee-dot"></span></span>
              </div>
            `
              )
              .join("")}
          </div>
        </div>

        <!-- BAB 2: Katalog — Tactile Command Deck (Nara Saku-8 / Pelesir / Stride) + Loudcloth Lookbook (KTL-1..KTL-7) -->
        <section class="grab" id="katalog" aria-label="Katalog Lengkap">
          <div class="grab-head" data-reveal>
            <h2 class="grab-h2 disp">PILIH<br/>GAYA MU</h2>
            <div class="grab-counter" aria-live="polite">
              <div class="grab-counter-num disp">
                <span id="cat-count-cur" class="grab-counter-cur">${String(state.templates.length).padStart(2, "0")}</span>
                <span id="cat-count-tot" class="grab-counter-tot">/${String(state.templates.length).padStart(2, "0")}</span>
              </div>
              <div class="grab-counter-meta mono">
                <strong>TEMPLATE COCOK</strong>
                <span>29 DESAIN CANVA · 60×160 CM</span>
              </div>
            </div>
          </div>

          <div class="cmd-deck" id="cmd-deck" data-reveal>
            <!-- Part 1: Dark-Ink Tactile Slot Rail -->
            <div class="slot-rail-card">
              <div class="slot-rail-info">
                <div class="slot-rail-kicker mono">
                  <span>SLOT ORANG</span>
                  <div class="slot-dots" id="slot-dots" aria-hidden="true">
                    ${Array.from({ length: 9 }, () => `<span class="slot-dot"></span>`).join("")}
                  </div>
                </div>
                <div class="slot-rail-active">
                  <span id="slot-active-title" class="slot-rail-title">Semua Slot</span>
                  <span id="slot-active-badge" class="slot-rail-badge mono">16 tpl</span>
                </div>
              </div>

              <div class="slot-scrubber">
                <div class="rail-track-wrap">
                  <div class="rail-track-bg"><div class="rail-track-fill" id="rail-fill"></div></div>
                  <div class="rail-ticks" id="rail-ticks" aria-hidden="true">
                    ${SLOT_BUCKETS.map(() => `<span class="rail-tick"></span>`).join("")}
                  </div>
                  <input
                    id="slot-range"
                    class="slot-range-input"
                    type="range"
                    min="0"
                    max="${SLOT_BUCKETS.length - 1}"
                    step="1"
                    value="${Math.max(0, SLOT_BUCKETS.findIndex((b) => b.id === uiState.slotFilter))}"
                    aria-label="Geser untuk memilih jumlah slot orang"
                  />
                </div>
                <div id="rail-stops" class="rail-stops" role="tablist" aria-label="Pilih bucket jumlah orang"></div>
              </div>

              <div class="rail-tools">
                <div class="exp-search ${uiState.search ? "is-open" : ""}" id="exp-search">
                  <button id="exp-search-btn" class="exp-search-trigger" type="button" aria-label="Cari template">
                    <i data-lucide="search" style="width:16px;height:16px"></i>
                  </button>
                  <input
                    id="cat-search"
                    type="text"
                    value="${esc(uiState.search)}"
                    placeholder="Cari Gradflix, MBG..."
                    aria-label="Cari template banner sidang"
                  />
                  <button id="cat-search-clear" class="search-clear" type="button" ${uiState.search ? "" : "hidden"} aria-label="Hapus pencarian">
                    <i data-lucide="x" style="width:12px;height:12px"></i>
                  </button>
                </div>
                <button id="cat-sort-btn" class="sort-toggle" type="button" aria-label="Ubah urutan template">
                  <i data-lucide="arrow-up-down" style="width:14px;height:14px"></i>
                  <span id="cat-sort-label">${uiState.sort === "az" ? "A–Z" : "Terbaru"}</span>
                </button>
                <button id="cat-reset-inline" class="reset-inline-btn" type="button" hidden>
                  <i data-lucide="rotate-ccw" style="width:13px;height:13px"></i>
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <!-- Part 2: Sliding Pill Style Dock -->
            <div class="style-dock-row">
              <div id="style-dock" class="style-dock" role="tablist" aria-label="Filter kategori gaya">
                <span id="style-hl" class="style-hl" aria-hidden="true"></span>
                <div id="cat-pills" style="display:contents"></div>
              </div>
            </div>
          </div>

          <div id="cards-host"></div>

          <!-- Sticky Floating Mini-Dock -->
          <div id="float-dock" class="float-dock" aria-label="Kontrol filter cepat">
            <div class="float-dock-stepper">
              <button id="float-slot-prev" class="float-step-btn" type="button" aria-label="Slot orang sebelumnya">
                <i data-lucide="chevron-left" style="width:15px;height:15px"></i>
              </button>
              <span id="float-slot-label" class="float-step-label">Semua Slot</span>
              <button id="float-slot-next" class="float-step-btn" type="button" aria-label="Slot orang berikutnya">
                <i data-lucide="chevron-right" style="width:15px;height:15px"></i>
              </button>
            </div>
            <span class="float-dock-sep" aria-hidden="true"></span>
            <button id="float-top-btn" class="float-dock-btn" type="button">
              <i data-lucide="sliders-horizontal" style="width:13px;height:13px"></i>
              <span id="float-cat-label">Semua Gaya</span>
            </button>
            <span id="float-cnt" class="float-dock-cnt mono">16/16</span>
            <button id="float-reset-btn" class="float-dock-btn is-ember" type="button" hidden>Reset</button>
          </div>
        </section>

        <!-- BAB 3: Panggung Adu Gaya & Keputusan Akhir (3-Stage Category Showdown) -->
        <section class="build" id="bandingkan" aria-label="Panggung Adu Gaya dan Keputusan Akhir">
          <div id="dec-steps" class="dec-steps mono" role="tablist" aria-label="Tahap keputusan"></div>
          <div id="dec-stage-host" class="dec-stage-host"></div>
        </section>

        <!-- BAB 4: Cara Pakai — Exact Loudcloth #process Editorial Timeline -->
        <section class="process-sec" id="cara-pakai" aria-label="Cara Pakai Template Canva">
          <div class="process-head">
            <div class="process-copy" data-reveal>
              <h2 class="process-h2 disp">DARI LINK CANVA<br/>KE FILE SIAP CETAK<br/>DALAM 5 MENIT.</h2>
              <p class="process-lead">
                Semua desain di Amati Studio Kreatif adalah <mark data-mark>100% produk digital Template Canva</mark>—tanpa jasa cetak fisik. Cukup buka di HP atau laptop, ganti foto &amp; nama, lalu export PDF Print 60×160 cm sendiri.
              </p>
            </div>

            <!-- Exact Icon Folder Interactive Card (references/Icon Folder Interactive Card.html) -->
            <div class="ifolder-stage" data-reveal>
              <div
                id="ifolder-root"
                class="ifolder-root"
                role="button"
                tabindex="0"
                aria-expanded="false"
                aria-label="Folder Template Canva Amati Studio Kreatif"
              >
                <div class="ifolder-glow" aria-hidden="true"></div>

                <!-- Back Plate -->
                <div id="ifolder-back" class="ifolder-back">
                  <svg class="ifolder-svg" aria-hidden="true">
                    <path id="ifolder-back-path" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2" />
                  </svg>
                </div>

                <!-- Fanned Real Banner Cards Layer -->
                <div class="ifolder-fan-layer">
                  ${featured
                    .slice(0, 4)
                    .map((t, idx) => {
                      const f = normalizeImg(t.gambar?.[0]);
                      const shortName = t.judul.split(" ").slice(0, 2).join(" ");
                      return `
                        <div class="ifolder-fan-item" data-fidx="${idx}">
                          <a class="ifolder-tile" href="#/template/${encodeURIComponent(t.id)}" title="Buka ${esc(t.judul)}">
                            <div class="ifolder-tile-inner">
                              <img src="${f.thumb}" alt="${esc(t.judul)}" loading="lazy" />
                            </div>
                            <span class="ifolder-pill-label">${esc(t.judul)}</span>
                          </a>
                        </div>
                      `;
                    })
                    .join("")}
                </div>

                <!-- Frosted Glass Front Pocket -->
                <div id="ifolder-front" class="ifolder-front">
                  <svg class="ifolder-svg" aria-hidden="true">
                    <defs>
                      <linearGradient id="ifolder-edge-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stop-color="rgba(255,255,255,0.42)" />
                        <stop offset="0.35" stop-color="rgba(255,255,255,0.12)" />
                        <stop offset="1" stop-color="rgba(255,255,255,0)" />
                      </linearGradient>
                    </defs>
                    <path id="ifolder-front-path" fill="none" stroke="url(#ifolder-edge-grad)" stroke-width="2" />
                  </svg>

                  <h3 class="ifolder-title">Template Canva</h3>

                  <div class="ifolder-tags">
                    ${featured
                      .slice(0, 4)
                      .map((t, idx) => `<span class="ifolder-tag" data-ftag="${idx}">${esc(t.judul)}</span>`)
                      .join("")}
                  </div>

                  <span class="ifolder-mini-pill" aria-hidden="true">
                    ${featured
                      .slice(0, 4)
                      .map((t) => `<span class="ifolder-mini-thumb"><img src="${normalizeImg(t.gambar?.[0]).thumb}" alt="" loading="lazy" /></span>`)
                      .join("")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <ol class="lc-steps" id="lc-steps">
            <li class="lc-step" data-step="0">
              <span class="lc-step__dot" aria-hidden="true"></span>
              <p class="lc-step__time mono">MENIT 01</p>
              <h3 class="lc-step__title">Pilih desain &amp; dapatkan link</h3>
              <p class="lc-step__text">Saring template sesuai jumlah geng (1–9 orang) dan gaya favoritmu, lalu hubungi Amati Studio Kreatif via WhatsApp untuk akses link Canva.</p>
            </li>
            <li class="lc-step" data-step="1">
              <span class="lc-step__dot" aria-hidden="true"></span>
              <p class="lc-step__time mono">MENIT 03</p>
              <h3 class="lc-step__title">Drag &amp; drop foto di Canva</h3>
              <p class="lc-step__text">Buka link di aplikasi Canva HP atau laptop. Tinggal masukkan foto ke frame, ubah nama, gelar, dan teks tanpa perlu jago desain.</p>
            </li>
            <li class="lc-step" data-step="2">
              <span class="lc-step__dot" aria-hidden="true"></span>
              <p class="lc-step__time mono">MENIT 05</p>
              <h3 class="lc-step__title">Export PDF &amp; cetak mandiri</h3>
              <p class="lc-step__text">Unduh format PDF Print rasio presisi 60×160 cm, lalu tinggal kirim filenya ke percetakan terdekat di kotamu.</p>
            </li>
          </ol>
        </section>

        <!-- Exact Loudcloth Editorial Footer (.foot) -->
        <footer class="foot" id="footer">
          <div class="foot__top">
            <div data-reveal>
              <h2 class="foot__title">Desain sidang baru siap edit di Canva setiap musim wisuda.</h2>
              <a
                class="foot__btn"
                href="https://wa.me/${(state.settings?.whatsappNumber || "6282147967841").replace(/\D/g, "")}?text=${encodeURIComponent("Halo Amati Studio Kreatif, saya ingin tanya akses Template Canva banner sidang.")}"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Hubungi Amati via WA</span>
                <i data-lucide="arrow-up-right" style="width:16px;height:16px"></i>
              </a>
            </div>

            <div class="foot__3d" title="Logo 3D Amati Studio Kreatif (geser untuk putar 360°)">
              <canvas id="footer-megaphone-canvas" aria-label="Logo 3D Megaphone Amati Studio Kreatif"></canvas>
            </div>

            <nav class="foot__cols" aria-label="Navigasi Footer" data-reveal>
              <div>
                <h3 class="mono">Katalog</h3>
                <ul>
                  <li><a class="foot__link" href="#/" data-scroll-sec="hero">Unggulan</a></li>
                  <li><a class="foot__link" href="#/#katalog" data-scroll-sec="katalog">Semua Template (${state.templates.length})</a></li>
                  <li><a class="foot__link" href="#/#bandingkan" data-scroll-sec="bandingkan">Bandingkan 3 Pilihan</a></li>
                </ul>
              </div>
              <div>
                <h3 class="mono">Panduan</h3>
                <ul>
                  <li><a class="foot__link" href="#/#cara-pakai" data-scroll-sec="cara-pakai">3 Langkah di Canva</a></li>
                  <li><a class="foot__link" href="#/#katalog" data-scroll-sec="katalog">Filter 1–9 Slot Orang</a></li>
                  <li><a class="foot__link" href="#/#katalog" data-scroll-sec="katalog">Semua Template Rp 15.000</a></li>
                </ul>
              </div>
              <div>
                <h3 class="mono">Studio</h3>
                <ul>
                  <li><a class="foot__link" href="https://wa.me/${(state.settings?.whatsappNumber || "6282147967841").replace(/\D/g, "")}?text=${encodeURIComponent("Halo Amati Studio Kreatif, saya ingin tanya akses Template Canva banner sidang.")}" target="_blank" rel="noopener noreferrer">Chat Admin via WA</a></li>
                  <li><a class="foot__link" href="https://wa.me/${(state.settings?.whatsappNumber || "6282147967841").replace(/\D/g, "")}?text=${encodeURIComponent("Halo Amati Studio Kreatif, saya ingin tanya layanan Jasa Custom Desain.")}" target="_blank" rel="noopener noreferrer">Jasa Custom Desain</a></li>
                  <li><a class="foot__link" href="#/" data-scroll-sec="hero">Kembali ke Atas ↑</a></li>
                </ul>
              </div>
            </nav>
          </div>

          <div class="foot__mark" data-reveal>
            <span class="foot__wordmark disp">AMATI STUDIO</span>
          </div>

          <div class="foot__base">
            <div class="footer-brand">
              <span class="footer-logo-wrap"><img src="./image/logo-amati.png" alt="Amati Studio Kreatif" /></span>
              <span class="mono" style="font-size:11.5px">© 2026 AMATI STUDIO KREATIF · ONLY TEMPLATE CANVA</span>
            </div>
            <div class="foot__base-links">
              <span class="mono" style="font-size:11px;opacity:.75">RASIO 60×160 CM · PRODUK DIGITAL · RP 15.000</span>
            </div>
          </div>
        </footer>
      </main>
    `;

    initHeroArc(featured);
    bindCatalogControls();
    renderCatalogGrid();
    renderComparisonBuilder();
    const megaCv = document.getElementById("footer-megaphone-canvas");
    const mountMega = () => { if (megaCv && window.Showcase3D) window.Showcase3D.mountMegaphone(megaCv); };
    if (window.Showcase3D) mountMega();
    else window.addEventListener("showcase3d:ready", mountMega, { once: true });
    bindProcessSteps();
    initIconFolderCard();
    initScrollReveals();
    document.querySelectorAll("[data-scroll-sec]").forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("data-scroll-sec");
        const target = document.getElementById(id);
        if (target) {
          e.preventDefault();
          smoothScrollToEl(target);
        }
      });
    });
  }

  /* ---------- Exact Icon Folder Interactive Card Geometry & Fan Physics ---------- */
  function initIconFolderCard() {
    const rootEl = document.getElementById("ifolder-root");
    const frontEl = document.getElementById("ifolder-front");
    const backEl = document.getElementById("ifolder-back");
    const frontPathEl = document.getElementById("ifolder-front-path");
    const backPathEl = document.getElementById("ifolder-back-path");
    if (!rootEl || !frontEl || !backEl) return;

    const fanItems = [...rootEl.querySelectorAll(".ifolder-fan-item")];
    const tagBadges = [...rootEl.querySelectorAll(".ifolder-tag")];
    const fState = { open: false, hover: false, hi: null, spread: 72, total: fanItems.length };

    function pathL(w, h, r, d, tw, s) {
      return `M0 ${r}A${r} ${r} 0 0 1 ${r} 0L${tw} 0C${tw + s * 0.55} 0 ${tw + s * 0.45} ${d} ${tw + s} ${d}L${w - r} ${d}A${r} ${r} 0 0 1 ${w} ${d + r}L${w} ${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}L${r} ${h}A${r} ${r} 0 0 1 0 ${h - r}Z`;
    }
    function pathR(w, h, r, d, tw, s) {
      const x = w - tw;
      return `M0 ${d + r}A${r} ${r} 0 0 1 ${r} ${d}L${x - s} ${d}C${x - s * 0.45} ${d} ${x - s * 0.55} 0 ${x} 0L${w - r} 0A${r} ${r} 0 0 1 ${w} ${r}L${w} ${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}L${r} ${h}A${r} ${r} 0 0 1 0 ${h - r}Z`;
    }

    function updateShapes() {
      const fw = frontEl.offsetWidth, fh = frontEl.offsetHeight;
      const bw = backEl.offsetWidth, bh = backEl.offsetHeight;
      if (fw > 0 && fh > 0) {
        const fPath = pathL(fw, fh, 24, 24, Math.round(fw * 0.42), 46);
        frontPathEl.setAttribute("d", fPath);
        frontEl.style.clipPath = `path('${fPath}')`;
      }
      if (bw > 0 && bh > 0) {
        const bPath = pathR(bw, bh, 24, 24, Math.round(bw * 0.4), 46);
        backPathEl.setAttribute("d", bPath);
        backEl.style.clipPath = `path('${bPath}')`;
      }
    }

    function renderFolder() {
      const wide = fState.open || fState.hover;
      const rs = fState.total > 1 ? 25 / (fState.total - 1) : 0;
      rootEl.setAttribute("aria-expanded", fState.open ? "true" : "false");
      rootEl.style.zIndex = wide ? "3" : "";
      rootEl.style.transform = wide ? "translateY(-6px) scale(1.02)" : "none";
      frontEl.style.transform = wide ? "translateY(8px)" : "none";

      fanItems.forEach((item, i) => {
        const k = i - (fState.total - 1) / 2;
        const gap = wide ? fState.spread * 1.18 : fState.spread;
        const y = k * k * 9 - (wide ? 10 : 0);
        const rot = k * rs * (wide ? 1.2 : 1);
        item.style.zIndex = fState.hi === i ? "6" : "";
        item.style.transform = `translate3d(${k * gap}px, ${y}px, 0) rotate(${rot}deg)`;
        item.style.transitionDelay = wide ? `${i * 0.04}s` : `${0.18 + i * 0.06}s`;

        const tile = item.querySelector(".ifolder-tile");
        const pill = item.querySelector(".ifolder-pill-label");
        if (fState.hi === i) {
          tile.style.transform = `translateY(-28px) rotate(${-rot}deg) scale(1.12)`;
          tile.style.filter = "none";
          pill.style.opacity = "1";
          pill.style.transform = "translateX(-50%) translateY(0px)";
        } else if (fState.hi !== null) {
          tile.style.transform = "scale(0.96)";
          tile.style.filter = "saturate(0.72) brightness(0.84)";
          pill.style.opacity = "0";
          pill.style.transform = "translateX(-50%) translateY(6px)";
        } else {
          tile.style.transform = "none";
          tile.style.filter = "none";
          pill.style.opacity = "0";
          pill.style.transform = "translateX(-50%) translateY(6px)";
        }
      });

      tagBadges.forEach((tagEl, idx) => {
        tagEl.classList.toggle("is-hi", fState.hi === idx);
      });
    }

    rootEl.addEventListener("click", (e) => {
      if (!e.target.closest(".ifolder-tile")) {
        fState.open = !fState.open;
        renderFolder();
      }
    });
    rootEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fState.open = !fState.open;
        renderFolder();
      }
    });
    rootEl.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") { fState.hover = true; renderFolder(); }
    });
    rootEl.addEventListener("pointerleave", () => {
      fState.hover = false;
      fState.hi = null;
      renderFolder();
    });
    fanItems.forEach((item, idx) => {
      const tile = item.querySelector(".ifolder-tile");
      tile.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "mouse") { fState.hi = idx; renderFolder(); }
      });
      tile.addEventListener("pointerleave", () => {
        if (fState.hi === idx) { fState.hi = null; renderFolder(); }
      });
    });

    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(updateShapes);
      ro.observe(rootEl);
      ro.observe(frontEl);
      ro.observe(backEl);
    }
    updateShapes();
    renderFolder();
  }

  let processHoverLock = false;
  function updateProcessScrollProgress() {
    const list = document.getElementById("lc-steps");
    if (!list || processHoverLock) return;
    const steps = [...list.querySelectorAll(".lc-step")];
    if (!steps.length) return;
    const r = list.getBoundingClientRect();
    const vh = window.innerHeight;
    const startY = vh * 0.88;
    const endY = vh * 0.42;
    const raw = (startY - r.top) / Math.max(1, startY - endY);
    const atBottom = window.scrollY + vh >= document.documentElement.scrollHeight - 24;
    const prog = reduce || atBottom ? 1 : clamp(raw, 0, 1);

    list.classList.remove("is-manual");
    list.style.setProperty("--prog", prog.toFixed(4));

    const isNarrow = window.innerWidth <= 820;
    let activeIdx = -1;
    steps.forEach((s, i) => {
      const b = s.getBoundingClientRect();
      const mark = isNarrow
        ? (b.top - r.top) / Math.max(1, r.height)
        : (b.left - r.left) / Math.max(1, r.width);
      const isOn = prog >= mark - 0.02;
      s.classList.toggle("is-on", isOn);
      if (isOn) activeIdx = i;
    });
    steps.forEach((s, i) => s.classList.toggle("is-current", i === activeIdx));
  }

  let revealObserver = null;
  function observeRevealTargets(scope = document) {
    const targets = [...scope.querySelectorAll("[data-reveal], [data-mark], [data-card-reveal]")];
    if (!targets.length) return;
    if (reduce || typeof IntersectionObserver !== "function") {
      targets.forEach((el) => el.classList.add("is-in"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            // Replayable: add .is-in on enter, remove when fully scrolled out of view
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
            } else {
              entry.target.classList.remove("is-in");
            }
          });
        },
        { threshold: 0.06, rootMargin: "0px 0px -4% 0px" }
      );
    }
    targets.forEach((el) => revealObserver.observe(el));
  }

  function initScrollReveals() {
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }
    observeRevealTargets(document);
    requestAnimationFrame(updateProcessScrollProgress);
  }

  function bindProcessSteps() {
    const list = document.getElementById("lc-steps");
    if (!list) return;
    const steps = [...list.querySelectorAll(".lc-step")];
    const progs = [0.16, 0.56, 1];
    function activate(idx) {
      processHoverLock = true;
      list.classList.add("is-manual");
      list.style.setProperty("--prog", String(progs[idx] ?? 1));
      steps.forEach((el, i) => {
        el.classList.toggle("is-on", i <= idx);
        el.classList.toggle("is-current", i === idx);
      });
    }
    steps.forEach((el, i) => {
      el.addEventListener("mouseenter", () => activate(i));
      el.addEventListener("click", () => activate(i));
    });
    list.addEventListener("mouseleave", () => {
      processHoverLock = false;
      updateProcessScrollProgress();
    });
  }

  /* ---------- Interactive 3D Arc Hero Engine (Stride physics) ---------- */
  function initHeroArc(items) {
    const stage = document.getElementById("arc-stage");
    const revealEl = document.getElementById("hero-reveal");
    const titleEl = document.getElementById("hero-title");
    const countEl = document.getElementById("hero-count");
    const detailLink = document.getElementById("hero-detail-link");
    const autoBtn = document.getElementById("hero-auto");

    const N = items.length;
    const SLOTS = [
      { dx: 0, dy: 0, sc: 1.08, rz: 0, ry: 0, z: 40 },
      { dx: 290, dy: 28, sc: 0.85, rz: 5, ry: -20, z: -40 },
      { dx: 545, dy: 64, sc: 0.72, rz: 10, ry: -32, z: -120 },
      { dx: 775, dy: 110, sc: 0.58, rz: 15, ry: -42, z: -210 },
    ];

    const els = items.map((tpl, i) => {
      const f = normalizeImg(tpl.gambar?.[0]);
      const div = document.createElement("div");
      div.className = "arc-item";
      div.innerHTML = `<div class="arc-sheet"><img src="${f.thumb}" alt="${esc(tpl.judul)}" draggable="false"/><div class="arc-sheen"></div></div><div class="arc-shadow"></div>`;
      div.addEventListener("click", () => {
        if (wasDragged) return;
        const activeIdx = mod(Math.round(target), N);
        if (i === activeIdx) {
          navigate(`#/template/${encodeURIComponent(tpl.id)}`);
        } else {
          let diff = i - activeIdx;
          if (diff > N / 2) diff -= N;
          if (diff < -N / 2) diff += N;
          goTo(target + diff);
        }
      });
      stage.appendChild(div);
      return div;
    });

    let pos = 0,
      target = 0,
      tween = null,
      rv = null,
      autoplay = !reduce,
      lastInteract = performance.now(),
      wasDragged = false;

    function setHeroColor(c) {
      document.documentElement.style.setProperty("--flav", c);
    }

    function startReveal(c) {
      const w = stage.clientWidth,
        h = stage.clientHeight;
      rv = { c, cx: w / 2, cy: h * 0.44, R: Math.hypot(w, h) * 0.88, start: performance.now() };
      revealEl.style.setProperty("--rv", c);
    }

    function onActiveChange(idx, dir, instant = false) {
      const tpl = items[idx];
      const col = tpl.warna || "#9e2d2f";
      detailLink.href = `#/template/${encodeURIComponent(tpl.id)}`;
      if (instant || reduce) {
        setHeroColor(col);
        swapText(titleEl, tpl.judul.toUpperCase(), dir, true);
        countEl.textContent = String(idx + 1).padStart(2, "0");
      } else {
        startReveal(col);
        swapText(titleEl, tpl.judul.toUpperCase(), dir, false);
        fadeSwap(countEl, String(idx + 1).padStart(2, "0"));
      }
    }

    function goTo(nextTarget) {
      const prevIdx = mod(Math.round(target), N);
      const dir = nextTarget > target ? 1 : -1;
      const from = pos;
      target = nextTarget;
      const nextIdx = mod(Math.round(target), N);
      if (nextIdx !== prevIdx) onActiveChange(nextIdx, dir, false);
      tween = { from, to: target, start: performance.now(), dur: reduce ? 0 : 620 };
      lastInteract = performance.now();
    }

    // Drag & Flick inertia (Stride)
    let drag = null;
    stage.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      wasDragged = false;
      drag = { id: e.pointerId, x0: e.clientX, pos0: pos, moved: false, lx: e.clientX, lt: performance.now(), v: 0 };
    });
    window.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0;
      if (!drag.moved && Math.abs(dx) > 8) {
        drag.moved = true;
        wasDragged = true;
        tween = null;
        drag.pos0 = pos;
        drag.x0 = e.clientX;
        document.body.classList.add("dragging");
      }
      if (!drag.moved) return;
      const slotPx = Math.max(160, Math.min(260, window.innerWidth * 0.2));
      const now = performance.now();
      pos = drag.pos0 - (e.clientX - drag.x0) / slotPx;
      drag.v = lerp(drag.v, -(e.clientX - drag.lx) / slotPx / Math.max(1, now - drag.lt), 0.4);
      drag.lx = e.clientX;
      drag.lt = now;
      lastInteract = now;
    });
    function endDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      document.body.classList.remove("dragging");
      if (!d.moved) return;
      const to = Math.round(pos + clamp(d.v * 200, -2, 2));
      goTo(to);
      setTimeout(() => { wasDragged = false; }, 60);
    }
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    document.getElementById("hero-next").addEventListener("click", () => goTo(target + 1));
    document.getElementById("hero-prev").addEventListener("click", () => goTo(target - 1));
    autoBtn.addEventListener("click", () => {
      autoplay = !autoplay;
      autoBtn.classList.toggle("off", !autoplay);
      autoBtn.setAttribute("aria-pressed", String(autoplay));
      lastInteract = performance.now();
    });

    onActiveChange(0, 1, true);

    function slotSample(k) {
      const a = Math.min(Math.abs(k), 3);
      const i = Math.min(Math.floor(a), 2);
      const t = a - i;
      const s = Math.sign(k) || 1;
      const A = SLOTS[i], B = SLOTS[i + 1];
      const L = (p) => A[p] + (B[p] - A[p]) * t;
      const unit = Math.min(window.innerWidth / 1440, 1.05);
      return {
        dx: s * L("dx") * Math.max(0.7, unit),
        dy: L("dy") * Math.max(0.7, unit),
        sc: L("sc"),
        rz: s * L("rz"),
        ry: s * L("ry"),
        z: L("z"),
        a,
      };
    }

    function tick(now) {
      if (tween) {
        const t = tween.dur ? clamp((now - tween.start) / tween.dur) : 1;
        pos = lerp(tween.from, tween.to, easeGlide(t));
        if (t >= 1) tween = null;
      } else if (autoplay && !drag && now - lastInteract > 3600 && window.scrollY < window.innerHeight * 0.6) {
        goTo(target + 1);
      }

      // Feathered radial color wash
      if (rv) {
        const t = clamp((now - rv.start) / 460);
        const r = rv.R * easeGlide(t);
        const f = Math.max(60, r * 0.36);
        const mask = `radial-gradient(circle at ${rv.cx}px ${rv.cy}px, #000 ${Math.max(0, r - f)}px, transparent ${r}px)`;
        revealEl.style.webkitMaskImage = revealEl.style.maskImage = mask;
        if (t >= 1) {
          setHeroColor(rv.c);
          revealEl.style.setProperty("--rv", "transparent");
          revealEl.style.webkitMaskImage = revealEl.style.maskImage = "none";
          rv = null;
        }
      }

      // Position each 3D banner along the curved arc
      els.forEach((el, i) => {
        let k = i - mod(pos, N);
        if (k > N / 2) k -= N;
        if (k < -N / 2) k += N;
        const s = slotSample(k);
        const bob = reduce ? 0 : Math.sin((now / 4200) * Math.PI * 2 + i * 1.4) * 6;
        const op = s.a <= 2.4 ? 1 : Math.max(0, 1 - (s.a - 2.4) / 0.6);
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = String(20 - Math.round(s.a * 5));
        el.style.transform = `translate3d(${s.dx.toFixed(1)}px, ${(s.dy + bob).toFixed(1)}px, ${s.z.toFixed(1)}px) rotateY(${s.ry.toFixed(1)}deg) rotateZ(${s.rz.toFixed(1)}deg) scale(${s.sc.toFixed(3)})`;
      });

      heroRaf = requestAnimationFrame(tick);
    }
    heroRaf = requestAnimationFrame(tick);
  }

  /* ---------- Bab 2: Tactile Slot Rail + Sliding Pill Dock + Lookbook ---------- */
  function moveStyleHighlight() {
    const dock = document.getElementById("style-dock");
    const hl = document.getElementById("style-hl");
    if (!dock || !hl) return;
    const active = dock.querySelector(".style-tab.is-active");
    if (!active) return;
    hl.style.left = active.offsetLeft + "px";
    hl.style.width = active.offsetWidth + "px";
  }

  function bindCatalogControls() {
    const expWrap = document.getElementById("exp-search");
    const expBtn = document.getElementById("exp-search-btn");
    const inp = document.getElementById("cat-search");
    const clr = document.getElementById("cat-search-clear");
    const range = document.getElementById("slot-range");

    expBtn.addEventListener("click", () => {
      expWrap.classList.add("is-open");
      inp.focus();
    });
    inp.addEventListener("blur", () => {
      if (!inp.value.trim()) {
        expWrap.classList.remove("is-open");
        expWrap.scrollLeft = 0;
      }
    });
    inp.addEventListener("input", () => {
      uiState.search = inp.value;
      clr.hidden = !uiState.search;
      expWrap.classList.toggle("is-open", Boolean(uiState.search) || document.activeElement === inp);
      renderCatalogGrid();
    });
    clr.addEventListener("click", () => {
      uiState.search = "";
      inp.value = "";
      clr.hidden = true;
      inp.focus();
      renderCatalogGrid();
    });

    range.addEventListener("input", () => {
      const idx = Number(range.value) || 0;
      const bucket = SLOT_BUCKETS[idx] || SLOT_BUCKETS[0];
      if (uiState.slotFilter !== bucket.id) {
        uiState.slotFilter = bucket.id;
        uiState.cardSlideMap = {};
        renderCatalogGrid();
      }
    });

    document.getElementById("cat-sort-btn").addEventListener("click", () => {
      uiState.sort = uiState.sort === "newest" ? "az" : "newest";
      document.getElementById("cat-sort-label").textContent = uiState.sort === "az" ? "A–Z" : "Terbaru";
      renderCatalogGrid();
    });
    document.getElementById("cat-reset-inline").addEventListener("click", resetCatalogFilters);

    // Floating Mini-Dock controls
    function stepFloatSlot(delta) {
      const cur = Math.max(0, SLOT_BUCKETS.findIndex((b) => b.id === uiState.slotFilter));
      const idx = clamp(cur + delta, 0, SLOT_BUCKETS.length - 1);
      uiState.slotFilter = SLOT_BUCKETS[idx].id;
      uiState.cardSlideMap = {};
      renderCatalogGrid();
      const kat = document.getElementById("katalog");
      if (kat && window.scrollY > kat.offsetTop + 260) {
        kat.scrollIntoView({ behavior: "smooth" });
      }
    }
    document.getElementById("float-slot-prev")?.addEventListener("click", () => stepFloatSlot(-1));
    document.getElementById("float-slot-next")?.addEventListener("click", () => stepFloatSlot(1));
    document.getElementById("float-top-btn")?.addEventListener("click", () => {
      document.getElementById("katalog")?.scrollIntoView({ behavior: "smooth" });
    });
    document.getElementById("float-reset-btn")?.addEventListener("click", resetCatalogFilters);
    window.addEventListener("resize", moveStyleHighlight);
  }

  function resetCatalogFilters() {
    uiState.search = "";
    uiState.categoryId = "all";
    uiState.slotFilter = "all";
    uiState.cardSlideMap = {};
    const inp = document.getElementById("cat-search");
    if (inp) inp.value = "";
    const clr = document.getElementById("cat-search-clear");
    if (clr) clr.hidden = true;
    const expWrap = document.getElementById("exp-search");
    if (expWrap) {
      expWrap.classList.remove("is-open");
      expWrap.scrollLeft = 0;
    }
    renderCatalogGrid();
  }

  function getFilteredTemplates() {
    const q = uiState.search.trim().toLowerCase();
    let list = state.templates.filter((t) => {
      if (uiState.categoryId !== "all" && t.kategori_id !== uiState.categoryId) return false;
      if (!matchesSlotBucket(t, uiState.slotFilter)) return false;
      if (!q) return true;
      const cat = getCategory(t.kategori_id);
      const slotTxt = getTemplateSlots(t).map((s) => `${s} orang`).join(" ");
      return `${t.judul} ${t.deskripsi} ${cat ? cat.nama : ""} ${slotTxt}`.toLowerCase().includes(q);
    });
    if (uiState.sort === "az") list = [...list].sort((a, b) => a.judul.localeCompare(b.judul, "id"));
    else list = [...list].sort((a, b) => new Date(b.diperbarui_pada) - new Date(a.diperbarui_pada));
    return list;
  }

  function getTemplatePrice(t) {
    const val = Number(t?.harga);
    return Number.isFinite(val) && val > 0 ? val : (Number(state.settings?.defaultPrice) || 15000);
  }

  function formatRupiah(num) {
    const n = Number(num) || 15000;
    return "Rp " + n.toLocaleString("id-ID");
  }

  function renderCatalogGrid() {
    const stopsEl = document.getElementById("rail-stops");
    const pillsEl = document.getElementById("cat-pills");
    const resetInline = document.getElementById("cat-reset-inline");
    if (!pillsEl || !stopsEl) return;

    const hasActiveFilter = Boolean(uiState.search.trim() || uiState.categoryId !== "all" || uiState.slotFilter !== "all");
    if (resetInline) resetInline.hidden = !hasActiveFilter;

    // 1. Update Tactile Slot Rail (Nara Saku-8 / Pelesir)
    const slotIdx = Math.max(0, SLOT_BUCKETS.findIndex((b) => b.id === uiState.slotFilter));
    const activeBucket = SLOT_BUCKETS[slotIdx] || SLOT_BUCKETS[0];
    const activeSlotCount = state.templates.filter((t) => matchesSlotBucket(t, activeBucket.id)).length;
    const rangeEl = document.getElementById("slot-range");
    if (rangeEl) rangeEl.value = String(slotIdx);

    const fillEl = document.getElementById("rail-fill");
    if (fillEl) fillEl.style.setProperty("--fill", `${(slotIdx / (SLOT_BUCKETS.length - 1)) * 100}%`);

    document.querySelectorAll("#rail-ticks .rail-tick").forEach((tk, i) => {
      tk.classList.toggle("is-passed", i <= slotIdx);
      tk.classList.toggle("is-current", i === slotIdx);
    });

    const titleSlotEl = document.getElementById("slot-active-title");
    const badgeSlotEl = document.getElementById("slot-active-badge");
    if (titleSlotEl) titleSlotEl.textContent = activeBucket.label;
    if (badgeSlotEl) badgeSlotEl.textContent = `${activeSlotCount} tpl`;

    const litTarget = activeBucket.id === "all" ? 0 : activeBucket.max;
    document.querySelectorAll("#slot-dots .slot-dot").forEach((dot, i) => {
      dot.classList.toggle("is-all", activeBucket.id === "all");
      dot.classList.toggle("is-lit", activeBucket.id !== "all" && i < litTarget);
    });

    const shortLabels = { all: "Semua", "1-2": "1–2 org", "3-4": "3–4 org", "5-6": "5–6 org", "7-9": "7–9 org" };
    stopsEl.innerHTML = SLOT_BUCKETS.map((b, i) => {
      const cnt = state.templates.filter((t) => matchesSlotBucket(t, b.id)).length;
      const active = i === slotIdx;
      return `
        <button class="rail-stop-btn ${active ? "is-active" : ""}" data-slot="${b.id}" role="tab" aria-selected="${active}" type="button">
          <span>${esc(shortLabels[b.id] || b.label)}</span>
          <span class="rail-stop-cnt mono">${cnt}</span>
        </button>
      `;
    }).join("");

    stopsEl.querySelectorAll(".rail-stop-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        uiState.slotFilter = btn.getAttribute("data-slot");
        uiState.cardSlideMap = {};
        renderCatalogGrid();
      });
    });

    // 2. Sliding Pill Style Dock (Stride / Rawit Book)
    const allBtn = `
      <button class="style-tab ${uiState.categoryId === "all" ? "is-active" : ""}" data-cat="all" role="tab" aria-selected="${uiState.categoryId === "all"}" type="button">
        <span>Semua Gaya</span><span class="style-tab-cnt mono">${state.templates.length}</span>
      </button>
    `;
    pillsEl.innerHTML =
      allBtn +
      state.categories
        .map(
          (c) => `
        <button class="style-tab ${uiState.categoryId === c.id ? "is-active" : ""}" data-cat="${esc(c.id)}" role="tab" aria-selected="${uiState.categoryId === c.id}" type="button">
          <span class="cat-dot" style="background:${esc(c.warna || "#ff6a2b")}"></span>
          <span>${esc(c.nama)}</span>
          <span class="style-tab-cnt mono">${countTemplatesInCategory(c.id)}</span>
        </button>
      `
        )
        .join("");

    pillsEl.querySelectorAll(".style-tab").forEach((b) => {
      b.addEventListener("click", () => {
        uiState.categoryId = b.getAttribute("data-cat");
        renderCatalogGrid();
      });
    });
    requestAnimationFrame(moveStyleHighlight);

    const items = getFilteredTemplates();

    // Update Kinetic Header Counter & Floating Mini-Dock
    const curEl = document.getElementById("cat-count-cur");
    const totEl = document.getElementById("cat-count-tot");
    const nextStr = String(items.length).padStart(2, "0");
    if (curEl) {
      if (curEl.textContent !== nextStr && !reduce) {
        curEl.textContent = nextStr;
        curEl.animate(
          [{ transform: "translateY(10px) scale(0.92)", opacity: 0.3 }, { transform: "translateY(0) scale(1)", opacity: 1 }],
          { duration: 300, easing: "cubic-bezier(.22,1,.36,1)" }
        );
      } else {
        curEl.textContent = nextStr;
      }
    }
    if (totEl) totEl.textContent = `/${String(state.templates.length).padStart(2, "0")}`;

    const fPrev = document.getElementById("float-slot-prev");
    const fNext = document.getElementById("float-slot-next");
    const fSlot = document.getElementById("float-slot-label");
    const fCat = document.getElementById("float-cat-label");
    const fCnt = document.getElementById("float-cnt");
    const fReset = document.getElementById("float-reset-btn");
    if (fPrev) fPrev.disabled = slotIdx === 0;
    if (fNext) fNext.disabled = slotIdx === SLOT_BUCKETS.length - 1;
    if (fSlot) fSlot.textContent = activeBucket.label;
    if (fCat) fCat.textContent = uiState.categoryId === "all" ? "Semua Gaya" : getCategory(uiState.categoryId)?.nama || "Gaya";
    if (fCnt) fCnt.textContent = `${items.length}/${state.templates.length}`;
    if (fReset) fReset.hidden = !hasActiveFilter;

    const host = document.getElementById("cards-host");
    if (!items.length) {
      host.innerHTML = `
        <div class="empty-box">
          <h3 class="disp" style="font-size:28px">BELUM ADA TEMPLATE YANG COCOK</h3>
          <p class="mono" style="font-size:13px;opacity:.7;max-width:46ch">
            Tidak ditemukan template untuk kombinasi filter slot orang, kategori, atau kata kunci tersebut.
          </p>
          <button id="reset-cat-btn" class="primary-pill" type="button" style="margin-top:8px">Reset Semua Filter</button>
        </div>
      `;
      document.getElementById("reset-cat-btn")?.addEventListener("click", resetCatalogFilters);
      return;
    }

    host.innerHTML = `<div class="lookbook-grid" id="cards-grid"></div>`;
    const grid = document.getElementById("cards-grid");

    items.forEach((t, itemIdx) => {
      const cat = getCategory(t.kategori_id);
      const imgs = (t.gambar || []).map((g, i) => normalizeImg(g, i));
      const activeIdx =
        uiState.cardSlideMap[t.id] != null
          ? Math.min(uiState.cardSlideMap[t.id], Math.max(0, imgs.length - 1))
          : findBestSlideForSlot(t, uiState.slotFilter);
      const activeImg = imgs[activeIdx] || { thumb: "", label: "" };
      const slotsList = getTemplateSlots(t);
      const slotText = slotsList.length ? `${slotsList.join(" · ")} ORG` : `${imgs.length} VARIAN`;
      const saved = uiState.shortlist.includes(t.id);
      const tabSide = itemIdx % 2 === 0 ? "tab-l" : "tab-r";

      let currentSlideIdx = activeIdx;
      const card = document.createElement("article");
      card.className = "look-item";
      card.setAttribute("data-card-reveal", "");
      card.style.setProperty("--col-d", String(itemIdx % 4));
      card.innerHTML = `
        <figure class="look-frame ${tabSide}">
          <img class="look-img" src="${activeImg.thumb}" alt="Pratinjau ${esc(t.judul)} (${esc(activeImg.label)})" loading="lazy" />
          <div class="look-gloss" aria-hidden="true"></div>
          <div class="look-actions">
            <button class="look-zoom-btn" type="button" title="Zoom Resolusi Penuh 60×160 cm" aria-label="Perbesar ${esc(t.judul)}">
              <i data-lucide="maximize-2" style="width:15px;height:15px"></i>
            </button>
            <button class="look-add-btn ${saved ? "is-saved" : ""}" type="button" title="${saved ? "Sudah di Bandingkan" : "Tambah ke Bandingkan (maks 3)"}" aria-label="Tambah ${esc(t.judul)} ke Bandingkan">
              <i data-lucide="${saved ? "check" : "plus"}" style="width:17px;height:17px"></i>
            </button>
          </div>
        </figure>

        <figcaption class="look-cap">
          <div class="look-meta-row mono">
            <span style="display:inline-flex;align-items:center;gap:6px">
              <span class="cat-dot" style="background:${esc(cat?.warna || "#ff6a2b")}"></span>
              ${esc(cat?.nama || "Banner")}
            </span>
            <span class="look-slot-tag">${esc(slotText)}</span>
          </div>
          <div class="look-title-wrap">
            <h3 class="look-title">${esc(t.judul)}</h3>
            <span class="look-price mono">${esc(formatRupiah(getTemplatePrice(t)))}</span>
          </div>
          ${
            imgs.length > 1
              ? `
            <div class="look-vars" aria-label="Intip varian cepat">
              ${imgs
                .map(
                  (im, idx) => `
                <button class="look-var-btn mono ${idx === activeIdx ? "is-active" : ""}" data-var-idx="${idx}" type="button">
                  ${esc(im.slots ? `${im.slots} org` : im.label)}
                </button>
              `
                )
                .join("")}
            </div>
          `
              : ""
          }
        </figcaption>
      `;

      // Interactive 3D Magnetic Tilt + Specular Gloss Sheen (Stride / Rawit Book)
      const frameEl = card.querySelector(".look-frame");
      if (!reduce && frameEl) {
        card.addEventListener("pointermove", (e) => {
          if (e.pointerType !== "mouse") return;
          const r = frameEl.getBoundingClientRect();
          const px = clamp((e.clientX - r.left) / r.width, 0, 1);
          const py = clamp((e.clientY - r.top) / r.height, 0, 1);
          const ry = ((px - 0.5) * 11).toFixed(2);
          const rx = ((0.5 - py) * 9).toFixed(2);
          card.classList.add("is-tilting");
          frameEl.style.setProperty("--rx", `${rx}deg`);
          frameEl.style.setProperty("--ry", `${ry}deg`);
          frameEl.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
          frameEl.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
        });
        card.addEventListener("pointerleave", () => {
          card.classList.remove("is-tilting");
          frameEl.style.setProperty("--rx", "0deg");
          frameEl.style.setProperty("--ry", "0deg");
          frameEl.style.setProperty("--gx", "50%");
          frameEl.style.setProperty("--gy", "30%");
        });
      }

      // Quick-Switch Variant Tabs with smooth micro-slide crossfade
      card.querySelectorAll(".look-var-btn").forEach((vp) => {
        vp.addEventListener("click", (e) => {
          e.stopPropagation();
          const idx = Number(vp.getAttribute("data-var-idx")) || 0;
          if (idx === currentSlideIdx) return;
          const dir = idx > currentSlideIdx ? 1 : -1;
          currentSlideIdx = idx;
          uiState.cardSlideMap[t.id] = idx;
          const imgEl = card.querySelector(".look-img");
          if (imgEl && imgs[idx]) {
            imgEl.src = imgs[idx].thumb;
            imgEl.alt = `Pratinjau ${t.judul} (${imgs[idx].label})`;
            if (!reduce) {
              imgEl.animate(
                [
                  { opacity: 0.45, transform: `translateX(${dir * 16}px) scale(1.03)` },
                  { opacity: 1, transform: "translateX(0) scale(1)" },
                ],
                { duration: 300, easing: "cubic-bezier(.22,1,.36,1)" }
              );
            }
          }
          card.querySelectorAll(".look-var-btn").forEach((b, bi) => b.classList.toggle("is-active", bi === idx));
        });
      });

      // Quick Zoom Full-Res Lightbox directly from catalog
      const zoomBtn = card.querySelector(".look-zoom-btn");
      zoomBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        openLightbox(imgs, currentSlideIdx, t.judul);
      });

      card.addEventListener("click", (e) => {
        if (e.target.closest(".look-actions") || e.target.closest(".look-var-btn")) return;
        uiState.cardSlideMap[t.id] = currentSlideIdx;
        navigate(`#/template/${encodeURIComponent(t.id)}`);
      });

      const addBtn = card.querySelector(".look-add-btn");
      addBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (uiState.shortlist.includes(t.id)) {
          showToast(`“${t.judul}” sudah ada di daftar Bandingkan.`, "default");
          return;
        }
        const emptyIdx = uiState.shortlist.indexOf(null);
        if (emptyIdx === -1) {
          showToast("Slot Bandingkan penuh (maksimal 3). Hapus salah satu di bagian Bandingkan.", "error");
          return;
        }
        flyToShortlist(card.querySelector(".look-img"), () => {
          uiState.shortlist[emptyIdx] = t.id;
          uiState.lastPickId = t.id;
          updateNavBadge();
          renderCatalogGrid();
          renderComparisonBuilder();
          showToast(`“${t.judul}” masuk ke slot Bandingkan #${emptyIdx + 1}`, "success");
        });
      });

      grid.appendChild(card);
    });

    observeRevealTargets(grid);
    refreshIcons();
  }

  /* ---------- Bab 3: 3-Stage Category-Reactive Showdown & Final Winner ---------- */
  function getCategoryShowdownTheme(activeIds) {
    const counts = {};
    activeIds.forEach((id) => {
      const t = getTemplate(id);
      const cat = getCategory(t?.kategori_id);
      const name = (cat?.nama || "").toLowerCase();
      let key = "film";
      if (name.includes("kompetisi") || name.includes("pop")) key = "arena";
      else if (name.includes("meme") || name.includes("viral")) key = "meme";
      else if (name.includes("aesthetic") || name.includes("y2k")) key = "aesthetic";
      else if (name.includes("elegan") || name.includes("fantasi")) key = "elegan";
      counts[key] = (counts[key] || 0) + 1;
    });
    const topKey = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "film";
    const THEMES = {
      film: { key: "film", label: "NOW SHOWING · PILIH POSTER UTAMA", accent: "#e53935" },
      arena: { key: "arena", label: "FINAL ARENA · TENTUKAN JUARANYA", accent: "#3b82f6" },
      meme: { key: "meme", label: "VIRAL SHOWDOWN · MANA PALING NGENA?", accent: "#a3e635" },
      aesthetic: { key: "aesthetic", label: "AESTHETIC CURATION · PILIH VIBE-MU", accent: "#f472b6" },
      elegan: { key: "elegan", label: "SIGNATURE EDITION · PILIH YANG TERBAIK", accent: "#f3d27a" },
    };
    return THEMES[topKey] || THEMES.film;
  }

  function renderComparisonBuilder() {
    const stepsEl = document.getElementById("dec-steps");
    const hostEl = document.getElementById("dec-stage-host");
    if (!stepsEl || !hostEl) return;

    const activeIds = uiState.shortlist.filter(Boolean);
    if (!activeIds.length && uiState.compareStage !== "pick") {
      uiState.compareStage = "pick";
      uiState.compareWinnerId = null;
    }
    if (uiState.compareStage === "winner" && (!uiState.compareWinnerId || !getTemplate(uiState.compareWinnerId))) {
      uiState.compareStage = activeIds.length ? "showdown" : "pick";
    }

    const stg = uiState.compareStage;
    if (stg !== "winner" && window.Showcase3D) window.Showcase3D.unmountAll();
    const stepOrder = { pick: 0, showdown: 1, winner: 2 };
    const curStepIdx = stepOrder[stg] ?? 0;

    stepsEl.innerHTML = [
      { id: "pick", label: `01 · Pilih Kandidat (${activeIds.length}/3)` },
      { id: "showdown", label: "02 · Adu Gaya" },
      { id: "winner", label: "03 · Keputusan Akhir" },
    ]
      .map((s, idx) => {
        const isActive = s.id === stg;
        const isDone = idx < curStepIdx;
        const canJump = isDone || (s.id === "showdown" && activeIds.length >= 1) || (s.id === "winner" && Boolean(uiState.compareWinnerId));
        return `<button class="dec-step ${isActive ? "is-active" : isDone ? "is-done" : ""}" data-jump-stage="${s.id}" ${canJump || isActive ? "" : "disabled"} type="button">${s.label}</button>`;
      })
      .join("");

    stepsEl.querySelectorAll("[data-jump-stage]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-jump-stage");
        if (next === uiState.compareStage) return;
        uiState.compareStage = next;
        renderComparisonBuilder();
      });
    });

    const waNum = (state.settings?.whatsappNumber || "6282147967841").replace(/\D/g, "");

    /* ==================== STAGE 1: PICK CANDIDATES ==================== */
    if (stg === "pick") {
      const glowTpl = getTemplate(uiState.lastPickId) || getTemplate(activeIds[activeIds.length - 1]) || state.templates[0];
      const [r, g, b] = hexToRgb(glowTpl?.warna || "#f3d27a");

      const fanPositions = [
        [{ x: 0, y: 0, r: 0 }],
        [{ x: -66, y: 8, r: -8 }, { x: 66, y: 8, r: 8 }],
        [{ x: -102, y: 18, r: -11 }, { x: 0, y: -12, r: 0 }, { x: 102, y: 18, r: 11 }],
      ];
      const layout = fanPositions[Math.max(0, activeIds.length - 1)] || [];

      hostEl.innerHTML = `
        <div class="dec-pick-layout">
          <div class="build-copy">
            <h2 class="build-h2 disp">
              BANDINGKAN<br/>
              <span class="box">3</span>PILIHAN<br/>
              FAVORITMU
            </h2>
            <p class="build-sub">
              Kumpulkan 2–3 kandidat desain Canva favoritmu, lalu klik <strong>Mulai Adu Gaya</strong> untuk melihat panggung perbandingan sesuai kategorinya sampai kamu mengunci 1 pemenang akhir.
            </p>

            <div class="pick-rail-head">
              <span class="pick-rail-label mono">PILIH KANDIDAT (${state.templates.length} TEMPLATE) · GESER →</span>
              <button id="auto-fill-compare-btn" class="pick-auto-btn" type="button">
                <i data-lucide="sparkles" style="width:13px;height:13px"></i>
                <span>Isi 3 Terpopuler</span>
              </button>
            </div>
            <div id="pick-strip" class="pick-strip">
              ${state.templates
                .map((t) => {
                  const f = normalizeImg(t.gambar?.[0]);
                  const slotIdx = uiState.shortlist.indexOf(t.id);
                  const picked = slotIdx !== -1;
                  return `
                    <button class="pick-th ${picked ? "is-picked" : ""}" data-pick="${esc(t.id)}" type="button" style="--c:${esc(t.warna || "#2c2c2e")}">
                      <span class="pick-sq"><img src="${f.thumb}" alt="${esc(t.judul)}" loading="lazy" /></span>
                      <b>${esc(t.judul)}</b>
                      <span class="pick-ck mono ${picked ? "on" : ""}">${picked ? slotIdx + 1 : ""}</span>
                    </button>
                  `;
                })
                .join("")}
            </div>

            <div class="build-actions">
              <button id="start-showdown-btn" class="buy-btn buy-btn--gold" type="button" ${activeIds.length === 0 ? "disabled" : ""}>
                <i data-lucide="sparkles" style="width:16px;height:16px"></i>
                <span>${activeIds.length >= 2 ? `Mulai Adu Gaya (${activeIds.length} Kandidat) →` : activeIds.length === 1 ? "Lanjut ke Panggung (1 Kandidat) →" : "Pilih Minimal 1 Kandidat"}</span>
              </button>
              <button id="clear-compare-btn" class="ghost-dark-btn" type="button" ${activeIds.length === 0 ? "disabled" : ""}>Reset</button>
            </div>
          </div>

          <div class="fan-deck-stage" style="--g:rgba(${r},${g},${b},${activeIds.length ? 0.45 : 0.18})">
            ${
              activeIds.length
                ? `
              <div class="fan-deck-cards">
                ${activeIds
                  .map((id, idx) => {
                    const tpl = getTemplate(id);
                    const f = normalizeImg(tpl?.gambar?.[uiState.cardSlideMap[id] || 0] || tpl?.gambar?.[0]);
                    const pos = layout[idx] || { x: 0, y: 0, r: 0 };
                    return `
                      <div class="fan-deck-card" style="--fx:${pos.x}px;--fy:${pos.y}px;--fr:${pos.r}deg;z-index:${idx === 1 ? 3 : idx + 1}">
                        <img src="${f.thumb}" alt="${esc(tpl?.judul || "")}" />
                        <button class="fan-deck-rm" data-rm-id="${esc(id)}" type="button" aria-label="Hapus ${esc(tpl?.judul || "")}">
                          <i data-lucide="x" style="width:13px;height:13px"></i>
                        </button>
                      </div>
                    `;
                  })
                  .join("")}
              </div>
              <span class="fan-deck-caption mono">${activeIds.length} DARI 3 KANDIDAT SIAP DIADU</span>
            `
                : `
              <button id="fan-empty-auto" class="fan-empty-prompt" type="button">
                <div class="fan-ghost-silhouettes">
                  <div class="fan-ghost-card"></div>
                  <div class="fan-ghost-card"><i data-lucide="plus" style="width:24px;height:24px"></i></div>
                  <div class="fan-ghost-card"></div>
                </div>
                <span class="fan-deck-caption mono">PILIH KANDIDAT DI KIRI · ATAU KLIK UNTUK ISI 3 POPULER</span>
              </button>
            `
            }
          </div>
        </div>
      `;

      hostEl.querySelectorAll("[data-pick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-pick");
          const existingIdx = uiState.shortlist.indexOf(id);
          if (existingIdx !== -1) {
            uiState.shortlist[existingIdx] = null;
          } else {
            const emptyIdx = uiState.shortlist.indexOf(null);
            if (emptyIdx === -1) {
              showToast("Maksimal 3 kandidat. Hapus salah satu untuk mengganti.", "error");
              return;
            }
            uiState.shortlist[emptyIdx] = id;
            uiState.lastPickId = id;
          }
          updateNavBadge();
          renderComparisonBuilder();
          renderCatalogGrid();
        });
      });

      hostEl.querySelectorAll("[data-rm-id]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const id = btn.getAttribute("data-rm-id");
          const idx = uiState.shortlist.indexOf(id);
          if (idx !== -1) uiState.shortlist[idx] = null;
          updateNavBadge();
          renderComparisonBuilder();
          renderCatalogGrid();
        });
      });

      const fillTop3 = () => {
        const top3 = state.templates.slice(0, 3).map((t) => t.id);
        uiState.shortlist = [top3[0] || null, top3[1] || null, top3[2] || null];
        uiState.lastPickId = top3[0] || null;
        updateNavBadge();
        renderComparisonBuilder();
        renderCatalogGrid();
        showToast("3 kandidat terpopuler siap diadu!", "success");
      };
      document.getElementById("auto-fill-compare-btn")?.addEventListener("click", fillTop3);
      document.getElementById("fan-empty-auto")?.addEventListener("click", fillTop3);

      document.getElementById("start-showdown-btn")?.addEventListener("click", () => {
        if (!activeIds.length) return;
        uiState.compareStage = "showdown";
        renderComparisonBuilder();
      });

      document.getElementById("clear-compare-btn")?.addEventListener("click", () => {
        uiState.shortlist = [null, null, null];
        uiState.compareWinnerId = null;
        updateNavBadge();
        renderComparisonBuilder();
        renderCatalogGrid();
      });
    }

    /* ==================== STAGE 2: SELASAR PROPERTI EXPANDING BLADES ==================== */
    else if (stg === "showdown") {
      const theme = getCategoryShowdownTheme(activeIds);
      let openBladeIdx = Math.min(uiState.compareActiveBlade || 0, Math.max(0, activeIds.length - 1));
      hostEl.innerHTML = `
        <div class="showdown-wrap fx-${theme.key}" style="--fx-accent:${theme.accent}">
          <div class="showdown-fx-veil fx-${theme.key}" aria-hidden="true"></div>

          <div class="showdown-bar">
            <div class="showdown-theme-pill mono">
              <span class="showdown-theme-dot"></span>
              <span>${theme.label} · KLIK BILAH UNTUK MELEBARKAN</span>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <button id="back-to-pick-btn" class="ghost-dark-btn" style="height:40px" type="button">← Ubah Kandidat</button>
              <button id="showdown-vote-btn" class="ghost-dark-btn" style="height:40px;border-color:rgba(243,210,122,.45);color:#f3d27a" type="button">
                <i data-lucide="share-2" style="width:14px;height:14px"></i>
                <span>Share Voting Grup WA</span>
              </button>
            </div>
          </div>

          <div class="bilah-stage" id="bilah-stage">
            ${activeIds
              .map((id, idx) => {
                const tpl = getTemplate(id);
                const cat = getCategory(tpl?.kategori_id);
                const imgs = (tpl?.gambar || []).map((g, i) => normalizeImg(g, i));
                const activeImg = imgs[uiState.cardSlideMap[id] || 0] || imgs[0] || { thumb: "" };
                const slots = getTemplateSlots(tpl);
                const slotTxt = slots.length ? `${slots.join(" · ")} Orang` : `${imgs.length} Varian`;
                const [r, g, b] = hexToRgb(tpl?.warna || "#f3d27a");
                const isOpen = idx === openBladeIdx;
                return `
                  <article class="bilah-item ${isOpen ? "is-open" : ""}" data-blade-idx="${idx}" style="--ci:${idx};--blade-glow:rgba(${r},${g},${b},0.46)">
                    <div class="bilah-closed-strip" aria-hidden="${isOpen}">
                      <span class="bilah-closed-num mono">0${idx + 1}</span>
                      <img class="bilah-closed-poster" src="${activeImg.thumb}" alt="${esc(tpl?.judul || "")}" />
                      <span class="bilah-closed-title">${esc(tpl?.judul || "")}</span>
                    </div>

                    <div class="bilah-open-body">
                      <img class="bilah-hero-poster" data-zoom-id="${esc(id)}" src="${activeImg.thumb}" alt="${esc(tpl?.judul || "")}" title="Klik untuk perbesar resolusi penuh" />
                      <div class="bilah-copy">
                        <span class="bilah-idx disp">0${idx + 1}</span>
                        <h3 class="bilah-title disp">${esc(tpl?.judul || "")}</h3>
                        <div class="bilah-specs">
                          <div class="bilah-spec-row"><span class="mono">Gaya</span><strong>${esc(cat?.nama || "Template Canva")}</strong></div>
                          <div class="bilah-spec-row"><span class="mono">Kapasitas</span><strong>${esc(slotTxt)}</strong></div>
                          <div class="bilah-spec-row"><span class="mono">Format</span><strong>Link Canva · 60×160 cm</strong></div>
                        </div>
                        <div class="bilah-actions">
                          <button class="buy-btn buy-btn--gold" data-lock-winner="${esc(id)}" type="button">
                            <span>Kunci Pemenang →</span>
                          </button>
                          <button class="ghost-dark-btn" data-zoom-id="${esc(id)}" type="button">
                            <i data-lucide="maximize-2" style="width:14px;height:14px"></i>
                            <span>Zoom</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                `;
              })
              .join("")}
          </div>
        </div>
      `;

      // Smooth live flex-grow blade expansion without DOM re-render
      const bladeEls = [...hostEl.querySelectorAll(".bilah-item")];
      bladeEls.forEach((el, idx) => {
        el.addEventListener("click", (e) => {
          if (e.target.closest("[data-lock-winner]") || e.target.closest("[data-zoom-id]")) return;
          if (el.classList.contains("is-open")) return;
          uiState.compareActiveBlade = idx;
          bladeEls.forEach((b, bi) => {
            const open = bi === idx;
            b.classList.toggle("is-open", open);
            b.querySelector(".bilah-closed-strip")?.setAttribute("aria-hidden", String(open));
          });
        });
      });

      document.getElementById("back-to-pick-btn")?.addEventListener("click", () => {
        uiState.compareStage = "pick";
        renderComparisonBuilder();
      });

      document.getElementById("showdown-vote-btn")?.addEventListener("click", () => {
        const lines = activeIds
          .map((id, idx) => {
            const t = getTemplate(id);
            const slots = getTemplateSlots(t);
            return `${idx + 1}. *${t?.judul || id}*${slots.length ? ` (${slots.join("/")} orang)` : ""}`;
          })
          .join("\n");
        const msg = `Geng, bantu vote Template Canva banner sidang kita dong! Mana yang paling oke?\n\n${lines}\n\nBalas nomor 1–${activeIds.length} ya! 🎓`;
        if (navigator.clipboard?.writeText) navigator.clipboard.writeText(msg).catch(() => {});
        window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
        showToast("Format voting WA dibuka & disalin ke clipboard!", "success");
      });

      hostEl.querySelectorAll("[data-zoom-id]").forEach((el) => {
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          const id = el.getAttribute("data-zoom-id");
          const tpl = getTemplate(id);
          if (!tpl) return;
          const imgs = (tpl.gambar || []).map((g, i) => normalizeImg(g, i));
          openLightbox(imgs, uiState.cardSlideMap[id] || 0, tpl.judul);
        });
      });

      hostEl.querySelectorAll("[data-lock-winner]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          uiState.compareWinnerId = btn.getAttribute("data-lock-winner");
          uiState.compareStage = "winner";
          renderComparisonBuilder();
        });
      });
    }

    /* ==================== STAGE 3: BORDERLESS EDITORIAL WINNER REVEAL ==================== */
    else if (stg === "winner") {
      const winTpl = getTemplate(uiState.compareWinnerId);
      const cat = getCategory(winTpl?.kategori_id);
      const imgs = (winTpl?.gambar || []).map((g, i) => normalizeImg(g, i));
      const activeImg = imgs[uiState.cardSlideMap[winTpl.id] || 0] || imgs[0] || { thumb: "", label: "" };
      const slots = getTemplateSlots(winTpl);
      const slotTxt = slots.length ? `${slots.join(" · ")} Orang` : `${imgs.length} Varian`;
      const [r, g, b] = hexToRgb(winTpl?.warna || "#f3d27a");
      const winPriceTxt = formatRupiah(getTemplatePrice(winTpl));
      const waWinUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(
        `Halo Amati Studio Kreatif, saya sudah memilih pemenang Template Canva banner sidang saya:\n\n• Template: ${winTpl.judul}\n• Kategori: ${cat?.nama || "-"}\n• Slot: ${slotTxt}\n• Harga: ${winPriceTxt}\n• Kode: ${winTpl.id}\n\nBoleh info cara mendapatkan link Canva-nya?`
      )}`;

      hostEl.innerHTML = `
        <div class="winner-layout">
          <div class="winner-spotlight winner-spotlight--3d" style="--g:rgba(${r},${g},${b},0.55)">
            <canvas id="winner-3d-canvas" class="winner-3d-canvas" aria-label="Panggung 3D Pemenang ${esc(winTpl.judul)}"></canvas>
            <div class="winner-3d-bar">
              <span class="winner-3d-hint mono">GESER PANGGUNG 3D · PUTAR 360°</span>
              <button id="winner-celebrate-btn" class="winner-celebrate-btn mono" type="button" title="Putar ulang efek perayaan konfeti">✨ Rayakan Lagi</button>
            </div>
          </div>

          <div class="winner-editorial">
            <span class="winner-eyebrow mono">★ PILIHAN FINALMU · AMATI STUDIO KREATIF</span>
            <h2 class="winner-title disp">${esc(winTpl.judul)}</h2>
            <div class="bilah-specs" style="max-width:440px">
              <div class="bilah-spec-row"><span class="mono">Kategori Gaya</span><strong>${esc(cat?.nama || "Template Canva")}</strong></div>
              <div class="bilah-spec-row"><span class="mono">Kapasitas Slot</span><strong>${esc(slotTxt)}</strong></div>
              <div class="bilah-spec-row"><span class="mono">Format Produk</span><strong>Link Template Canva · 60×160 cm</strong></div>
              <div class="bilah-spec-row"><span class="mono">Harga Template</span><strong>${esc(winPriceTxt)} · Sekali Bayar</strong></div>
            </div>
            <p class="winner-note">
              <strong>Only Template Canva:</strong> Dapatkan link akses Canva, tinggal drag &amp; drop foto gengmu di HP atau laptop dalam 5 menit, lalu export PDF Print untuk cetak mandiri.
            </p>
            <div class="winner-actions">
              <a class="buy-btn buy-btn--gold" href="${waWinUrl}" target="_blank" rel="noopener noreferrer">
                <i data-lucide="message-circle" style="width:17px;height:17px"></i>
                <span>Dapatkan Link Canva (${esc(winPriceTxt)}) via WA →</span>
              </a>
              <a class="ghost-dark-btn" href="#/template/${encodeURIComponent(winTpl.id)}">
                <i data-lucide="move-3d" style="width:15px;height:15px"></i>
                <span>Inspeksi 3D Penuh</span>
              </a>
              <button id="winner-back-btn" class="ghost-dark-btn" type="button">← Ulangi Adu Gaya</button>
            </div>
          </div>
        </div>
      `;

      const wCv = document.getElementById("winner-3d-canvas");
      const mountWin = () => { if (wCv && window.Showcase3D) window.Showcase3D.mountWinnerStage(wCv, activeImg.full || activeImg.thumb); };
      if (window.Showcase3D) mountWin();
      else window.addEventListener("showcase3d:ready", mountWin, { once: true });

      document.getElementById("winner-celebrate-btn")?.addEventListener("click", () => {
        if (wCv && window.Showcase3D) window.Showcase3D.celebrateWinner(wCv);
      });

      document.getElementById("winner-back-btn")?.addEventListener("click", () => {
        if (window.Showcase3D) window.Showcase3D.unmountAll();
        uiState.compareStage = "showdown";
        renderComparisonBuilder();
      });
    }

    refreshIcons();
  }

  /* ========================================================================
     2. DETAIL PAGE — RAWIT BOOK TACTILE 3D INSPECTION STAGE (DTL-1..DTL-5)
     ======================================================================== */
  function renderDetailPage(root, id) {
    if (window.Showcase3D) window.Showcase3D.unmountAll();
    const tpl = getTemplate(id);

    // DTL-4: Template tidak ditemukan
    if (!tpl) {
      root.innerHTML = `
        <main class="detail-page">
          <div class="detail-wrap">
            <div class="empty-box" style="border-color:rgba(255,255,255,.2);margin-top:40px">
              <p class="mono" style="color:var(--ember);font-size:12px">ERROR 404 · DTL-4</p>
              <h1 class="disp" style="font-size:clamp(32px,4.5vw,56px)">TEMPLATE TIDAK DITEMUKAN</h1>
              <p style="opacity:.72;max-width:44ch">
                Template dengan kode <code class="mono">${esc(id)}</code> tidak tersedia atau sudah dihapus oleh pengelola.
              </p>
              <a class="buy-btn" href="#/" style="margin-top:12px">← Kembali ke Katalog</a>
            </div>
          </div>
        </main>
      `;
      return;
    }

    const cat = getCategory(tpl.kategori_id);
    const images = (tpl.gambar || []).map((g, i) => normalizeImg(g, i));
    const activeIdx = Math.min(uiState.detailSlideIdx, Math.max(0, images.length - 1));
    const activeImg = images[activeIdx] || { thumb: "", full: "", label: "" };
    const [r, g, b] = hexToRgb(tpl.warna || "#ff6a2b");

    const priceTxt = formatRupiah(getTemplatePrice(tpl));
    const waNum = (state.settings?.whatsappNumber || "6282147967841").replace(/\D/g, "");
    const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(
      `Halo Amati Studio Kreatif, saya ingin mendapatkan link Template Canva banner sidang:\n\n• Judul: ${tpl.judul}\n• Varian: ${activeImg.label}\n• Kategori: ${cat?.nama || "-"}\n• Harga: ${priceTxt}\n• Kode: ${tpl.id}\n\nBoleh info cara mendapatkan akses link Canva-nya?`
    )}`;

    root.innerHTML = `
      <main class="detail-page ${uiState.detailLightMode ? "is-light-mode" : ""}">
        <div class="detail-wrap">
          <a class="detail-back" href="#/">
            <i data-lucide="arrow-left" style="width:16px;height:16px"></i>
            <span>Kembali ke Katalog</span>
          </a>

          <div class="detail-grid">
            <div>
              <!-- Interactive 3D X-Banner 60x160 cm / 2D Flat Stage -->
              <div class="tactile-stage ${uiState.detailViewMode === "3d" ? "is-3d-xbanner" : ""}" id="tactile-stage" style="--stage-glow:rgba(${r},${g},${b},.34)">
                ${
                  uiState.detailViewMode === "3d"
                    ? `<canvas id="detail-xbanner-canvas" class="xbanner-3d-canvas" aria-label="Inspeksi 3D X-Banner 60×160 cm ${esc(tpl.judul)}"></canvas>`
                    : `<div class="tactile-banner" id="tactile-banner">
                         <img src="${activeImg.full}" alt="Pratinjau ${esc(tpl.judul)} — ${esc(activeImg.label)}" draggable="false" />
                         <div class="tactile-glare" id="tactile-glare"></div>
                       </div>`
                }

                <div class="stage-bar">
                  <div style="display:flex;gap:6px;flex-wrap:wrap">
                    <button id="btn-mode-3d" class="stage-pill ${uiState.detailViewMode === "3d" ? "is-active" : ""}" type="button">
                      <i data-lucide="box" style="width:14px;height:14px"></i>
                      <span>3D X-Banner</span>
                    </button>
                    <button id="btn-mode-2d" class="stage-pill ${uiState.detailViewMode === "2d" ? "is-active" : ""}" type="button">
                      <i data-lucide="image" style="width:14px;height:14px"></i>
                      <span>2D Flat</span>
                    </button>
                  </div>
                  <div style="display:flex;gap:8px;flex-wrap:wrap">
                    <button id="btn-toggle-stage" class="stage-pill" type="button">
                      <span class="theme-toggle-icon"><i data-lucide="${uiState.detailLightMode ? "moon" : "sun"}" style="width:14px;height:14px"></i></span>
                      <span class="theme-toggle-label">${uiState.detailLightMode ? "Mode Gelap" : "Mode Terang"}</span>
                    </button>
                    <button id="btn-open-zoom" class="stage-pill" type="button">
                      <i data-lucide="maximize-2" style="width:14px;height:14px"></i>
                      <span>Zoom PNG (${activeIdx + 1}/${images.length})</span>
                    </button>
                  </div>
                </div>
              </div>

              ${
                images.length > 1
                  ? `
                <div class="variant-strip" role="list" aria-label="Pilih varian desain">
                  ${images
                    .map(
                      (img, idx) => `
                    <button class="variant-btn ${idx === activeIdx ? "is-active" : ""}" data-slide="${idx}" type="button">
                      <img src="${img.thumb}" alt="${esc(img.label)}" />
                      <span>${esc(img.label)}</span>
                    </button>
                  `
                    )
                    .join("")}
                </div>
              `
                  : ""
              }
            </div>

            <div class="detail-panel">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
                <span class="mono" style="font-size:12px;display:inline-flex;align-items:center;gap:7px">
                  <span class="cat-dot" style="background:${esc(cat?.warna || "#ff6a2b")}"></span>
                  ${esc((cat?.nama || "Kategori").toUpperCase())}
                </span>
                <span class="mono" style="font-size:11.5px;opacity:.6">KODE: ${esc(tpl.id.toUpperCase())}</span>
              </div>

              <h1 class="detail-h1 disp">${esc(tpl.judul)}</h1>
              <div class="detail-price-row">
                <span class="detail-price disp">${esc(priceTxt)}</span>
                <span class="detail-price-sub mono">/ link template Canva · sekali bayar</span>
              </div>
              <p class="detail-desc">${esc(tpl.deskripsi || "Template Canva banner sidang siap edit sendiri di HP atau laptop.")}</p>

              <div class="spec-grid">
                <div class="spec-item"><span>Format Produk</span><strong>Link Template Canva</strong></div>
                <div class="spec-item"><span>Ukuran Export</span><strong>60 × 160 cm (PDF Print)</strong></div>
                <div class="spec-item"><span>Jumlah Varian</span><strong>${images.length} Varian Desain</strong></div>
                <div class="spec-item"><span>Cara Edit</span><strong>Canva HP &amp; Laptop</strong></div>
              </div>

              <div class="canva-disclaimer">
                <div class="canva-disclaimer__eyebrow">
                  <span class="canva-disclaimer__dot" aria-hidden="true"></span>
                  <span>Only Template Canva · 100% Produk Digital</span>
                </div>
                <div class="canva-disclaimer__rows">
                  <div class="canva-disclaimer__row">
                    <span class="canva-disclaimer__mark" aria-hidden="true">→</span>
                    <span><strong>Termasuk:</strong> Link template siap edit mandiri (foto, nama, gelar).</span>
                  </div>
                  <div class="canva-disclaimer__row is-muted">
                    <span class="canva-disclaimer__mark" aria-hidden="true">—</span>
                    <span>Tidak termasuk jasa cetak fisik (export PDF Print untuk cetak mandiri).</span>
                  </div>
                </div>
              </div>

              <div style="display:flex;flex-direction:column;gap:10px;margin-top:4px">
                <a class="wa-btn" href="${waUrl}" target="_blank" rel="noopener noreferrer">
                  <i data-lucide="message-circle" style="width:18px;height:18px"></i>
                  <span>Dapatkan Template Canva — ${esc(priceTxt)}</span>
                </a>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
                  <button id="detail-add-shortlist" class="stage-pill" style="height:44px;justify-content:center" type="button">
                    <i data-lucide="bookmark-plus" style="width:15px;height:15px"></i>
                    <span>Bandingkan</span>
                  </button>
                  <button id="detail-copy-link" class="stage-pill" style="height:44px;justify-content:center" type="button">
                    <i data-lucide="link" style="width:15px;height:15px"></i>
                    <span>Salin Tautan</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    `;

    // Mount 3D X-Banner or 2D Tactile Tilt Stage
    const stage = document.getElementById("tactile-stage");
    if (uiState.detailViewMode === "3d") {
      const cv = document.getElementById("detail-xbanner-canvas");
      const mountNow = () => { if (cv && window.Showcase3D) window.Showcase3D.mountXBanner(cv, activeImg.full); };
      if (window.Showcase3D) mountNow();
      else window.addEventListener("showcase3d:ready", mountNow, { once: true });
    } else {
      const banner = document.getElementById("tactile-banner");
      const glare = document.getElementById("tactile-glare");
      let rotY = 0, rotX = 0, dragging = false, sx = 0, sy = 0;
      function applyTilt() {
        banner.style.transform = `rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg)`;
        const gx = 50 + rotY * 1.6, gy = 30 - rotX * 1.6;
        glare.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.28) 0%, transparent 55%)`;
      }
      stage.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button")) return;
        dragging = true; sx = e.clientX; sy = e.clientY;
        stage.setPointerCapture(e.pointerId);
      });
      stage.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        rotY = clamp(rotY + (e.clientX - sx) * 0.35, -36, 36);
        rotX = clamp(rotX - (e.clientY - sy) * 0.25, -18, 18);
        sx = e.clientX; sy = e.clientY; applyTilt();
      });
      const endTilt = () => {
        if (!dragging) return;
        dragging = false; rotY = 0; rotX = 0;
        banner.style.transition = "transform 0.65s cubic-bezier(.2,1.35,.4,1)";
        applyTilt();
        setTimeout(() => { banner.style.transition = "transform 0.14s ease-out"; }, 660);
      };
      stage.addEventListener("pointerup", endTilt);
      stage.addEventListener("pointercancel", endTilt);
    }

    document.getElementById("btn-mode-3d").addEventListener("click", () => {
      if (uiState.detailViewMode === "3d") return;
      uiState.detailViewMode = "3d"; renderDetailPage(root, id); refreshIcons();
    });
    document.getElementById("btn-mode-2d").addEventListener("click", () => {
      if (uiState.detailViewMode === "2d") return;
      uiState.detailViewMode = "2d"; renderDetailPage(root, id); refreshIcons();
    });

    // Variant switcher
    root.querySelectorAll(".variant-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        uiState.detailSlideIdx = Number(btn.getAttribute("data-slide")) || 0;
        renderDetailPage(root, id);
        refreshIcons();
      });
    });

    const toggleBtn = document.getElementById("btn-toggle-stage");
    toggleBtn.addEventListener("click", (ev) => {
      const rect = toggleBtn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy));
      document.documentElement.style.setProperty("--vt-x", `${cx.toFixed(1)}px`);
      document.documentElement.style.setProperty("--vt-y", `${cy.toFixed(1)}px`);
      document.documentElement.style.setProperty("--vt-r", `${Math.ceil(maxR)}px`);

      const applyTheme = () => {
        uiState.detailLightMode = !uiState.detailLightMode;
        const page = root.querySelector(".detail-page");
        if (page) page.classList.toggle("is-light-mode", uiState.detailLightMode);
        document.getElementById("public-nav").className = uiState.detailLightMode ? "nav light" : "nav dark";
        const iconWrap = toggleBtn.querySelector(".theme-toggle-icon");
        const labelEl = toggleBtn.querySelector(".theme-toggle-label");
        if (iconWrap) iconWrap.innerHTML = `<i data-lucide="${uiState.detailLightMode ? "moon" : "sun"}" style="width:14px;height:14px"></i>`;
        if (labelEl) labelEl.textContent = uiState.detailLightMode ? "Mode Gelap" : "Mode Terang";
        refreshIcons();
        toggleBtn.classList.remove("is-spinning");
        void toggleBtn.offsetWidth;
        toggleBtn.classList.add("is-spinning");
      };

      const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (document.startViewTransition && !prefersReduced) {
        document.startViewTransition(applyTheme);
      } else {
        applyTheme();
      }
    });

    document.getElementById("btn-open-zoom").addEventListener("click", () => openLightbox(images, activeIdx, tpl.judul));

    document.getElementById("detail-add-shortlist").addEventListener("click", () => {
      if (uiState.shortlist.includes(tpl.id)) { showToast("Template ini sudah ada di Bandingkan.", "default"); return; }
      const empty = uiState.shortlist.indexOf(null);
      if (empty === -1) { showToast("Slot Bandingkan penuh (maks 3).", "error"); return; }
      uiState.shortlist[empty] = tpl.id;
      uiState.lastPickId = tpl.id;
      updateNavBadge();
      showToast(`“${tpl.judul}” ditambahkan ke Bandingkan.`, "success");
    });

    document.getElementById("detail-copy-link").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast("Tautan template disalin!", "success");
      } catch {
        showToast("Salin tautan dari address bar browser Anda.", "default");
      }
    });
  }

  /* ========================================================================
     3. ADMIN LOGIN (AUTH-1..AUTH-4) & NERA OPS PANEL (TPL-1..9, KAT-1..5)
     ======================================================================== */
  function renderAdminLoginPage(root) {
    root.innerHTML = `
      <main class="login-page">
        <div class="login-card">
          <div>
            <p class="mono" style="color:#5b2be0;font-size:11.5px;font-weight:700;letter-spacing:.08em;margin-bottom:6px">AMATI STUDIO KREATIF · ADMIN</p>
            <h1 class="disp" style="font-size:28px;line-height:1.05">MASUK ADMIN</h1>
            <p style="font-size:14px;color:var(--muted);margin-top:6px">Kelola koleksi template Canva banner sidang, varian slot orang, dan kategori.</p>
          </div>
          <div class="demo-hint">
            <div><strong>Akun Demo:</strong><br/><span class="mono">${DEMO_ADMIN.email}</span> · <span class="mono">${DEMO_ADMIN.password}</span></div>
            <button id="autofill-demo-btn" class="mini-btn" type="button">Isi Otomatis</button>
          </div>
          <form id="admin-login-form" class="form-stack" novalidate>
            <div id="login-error-box" class="form-error" hidden></div>
            <div class="field">
              <label for="login-email">Email Pengelola <span class="req">*</span></label>
              <input id="login-email" type="email" placeholder="admin@sidangstudio.id" required />
            </div>
            <div class="field">
              <label for="login-pass">Kata Sandi <span class="req">*</span></label>
              <input id="login-pass" type="password" placeholder="Masukkan kata sandi" required />
            </div>
            <button class="primary-pill" type="submit" style="width:100%;height:48px">Masuk ke Panel</button>
          </form>
          <div style="text-align:center;font-size:13.5px;color:var(--muted)">
            <a href="#/" style="text-decoration:underline">← Kembali ke Katalog Publik</a>
          </div>
        </div>
      </main>
    `;

    const emailEl = document.getElementById("login-email");
    const passEl = document.getElementById("login-pass");
    const errEl = document.getElementById("login-error-box");

    document.getElementById("autofill-demo-btn").addEventListener("click", () => {
      emailEl.value = DEMO_ADMIN.email;
      passEl.value = DEMO_ADMIN.password;
      errEl.hidden = true;
    });

    document.getElementById("admin-login-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const email = emailEl.value.trim().toLowerCase();
      const pass = passEl.value;
      if (!email || !pass) {
        errEl.textContent = "Email dan kata sandi wajib diisi.";
        errEl.hidden = false;
        return;
      }
      if (email !== DEMO_ADMIN.email || pass !== DEMO_ADMIN.password) {
        errEl.textContent = "Email atau kata sandi salah. Silakan periksa kembali.";
        errEl.hidden = false;
        return;
      }
      setLoggedIn(true);
      showToast(`Selamat datang, ${DEMO_ADMIN.nama}!`, "success");
      navigate("#/admin");
    });
  }

  function renderAdminPanel(root) {
    const totalTemplates = state.templates.length;
    const totalCategories = state.categories.length;
    const totalImages = state.templates.reduce((acc, t) => acc + (t.gambar?.length || 0), 0);
    let topCatName = "-", topCatCount = 0;
    state.categories.forEach((c) => {
      const cnt = countTemplatesInCategory(c.id);
      if (cnt > topCatCount) { topCatCount = cnt; topCatName = c.nama; }
    });

    root.innerHTML = `
      <div class="admin-shell">
        <aside class="admin-rail">
          <a href="#/" class="brand" style="color:#fff;padding:0 8px">
            <svg viewBox="0 0 36 36"><circle fill="#fff" cx="18" cy="18" r="18"/><path fill="#141518" d="M11 25V11h14v4h-9.5v3.2H23v3.8h-7.5V25z"/></svg>
            <span>SIDANGFRAME</span>
          </a>
          <nav class="rail-nav">
            <button class="rail-item ${uiState.adminTab === "templates" ? "is-active" : ""}" data-tab="templates" type="button">
              <i data-lucide="layout-grid" style="width:17px;height:17px"></i><span>Manajemen Template</span><span class="rail-badge mono">${totalTemplates}</span>
            </button>
            <button class="rail-item ${uiState.adminTab === "categories" ? "is-active" : ""}" data-tab="categories" type="button">
              <i data-lucide="tags" style="width:17px;height:17px"></i><span>Manajemen Kategori</span><span class="rail-badge mono">${totalCategories}</span>
            </button>
            <button class="rail-item ${uiState.adminTab === "settings" ? "is-active" : ""}" data-tab="settings" type="button">
              <i data-lucide="sliders-horizontal" style="width:17px;height:17px"></i><span>Kontak &amp; Data</span>
            </button>
          </nav>
          <div class="rail-foot">
            <a class="rail-item" href="#/"><i data-lucide="external-link" style="width:17px;height:17px"></i><span>Lihat Katalog Publik</span></a>
            <div class="rail-user"><strong>${esc(DEMO_ADMIN.nama)}</strong><span class="mono">${esc(DEMO_ADMIN.email)}</span></div>
            <button id="admin-logout-btn" class="rail-item" style="color:#fca5a5" type="button"><i data-lucide="log-out" style="width:17px;height:17px"></i><span>Keluar (Logout)</span></button>
          </div>
        </aside>

        <main class="admin-main">
          <div class="admin-topbar">
            <div>
              <p class="mono" style="font-size:11.5px;color:var(--muted)">PANEL PENGELOLA KATALOG</p>
              <h1 class="admin-title">${uiState.adminTab === "templates" ? "Manajemen Template" : uiState.adminTab === "categories" ? "Manajemen Kategori" : "Pengaturan Kontak & Data"}</h1>
            </div>
            <div>
              ${uiState.adminTab === "templates" ? `<button id="btn-add-template" class="primary-pill" type="button">+ Tambah Template</button>` : uiState.adminTab === "categories" ? `<button id="btn-add-category" class="primary-pill" type="button">+ Tambah Kategori</button>` : ""}
            </div>
          </div>

          <section class="kpi-row">
            <div class="kpi-card kpi-card--focal"><span class="kpi-label">Total Template Tayang</span><div class="kpi-value mono">${totalTemplates}</div><span class="kpi-sub">Tersinkron langsung ke publik</span></div>
            <div class="kpi-card"><span class="kpi-label">Total Kategori</span><div class="kpi-value mono">${totalCategories}</div><span class="kpi-sub">Pengelompokan aktif</span></div>
            <div class="kpi-card"><span class="kpi-label">Total Gambar Pratinjau</span><div class="kpi-value mono">${totalImages}</div><span class="kpi-sub">Multi-varian (TPL-9)</span></div>
            <div class="kpi-card"><span class="kpi-label">Kategori Terbanyak</span><div class="kpi-value" style="font-size:19px;line-height:1.2">${esc(topCatName)}</div><span class="kpi-sub mono">${topCatCount} template</span></div>
          </section>

          <section id="admin-tab-content"></section>
        </main>
      </div>
    `;

    root.querySelectorAll(".rail-item[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        uiState.adminTab = btn.getAttribute("data-tab");
        renderAdminPanel(root);
        refreshIcons();
      });
    });
    document.getElementById("admin-logout-btn").addEventListener("click", () => {
      setLoggedIn(false);
      showToast("Anda telah keluar dari Panel Pengelola.", "default");
      navigate("#/admin/login");
    });
    document.getElementById("btn-add-template")?.addEventListener("click", () => openTemplateModal(null));
    document.getElementById("btn-add-category")?.addEventListener("click", () => openCategoryModal(null));

    const host = document.getElementById("admin-tab-content");
    if (uiState.adminTab === "templates") renderAdminTemplatesTab(host);
    else if (uiState.adminTab === "categories") renderAdminCategoriesTab(host);
    else renderAdminSettingsTab(host);
  }

  function renderAdminTemplatesTab(host) {
    const q = uiState.adminSearch.trim().toLowerCase();
    const list = state.templates.filter((t) => {
      if (uiState.adminCategoryFilter !== "all" && t.kategori_id !== uiState.adminCategoryFilter) return false;
      if (!q) return true;
      return `${t.judul} ${t.deskripsi}`.toLowerCase().includes(q);
    });

    host.innerHTML = `
      <div class="admin-panel-card">
        <div class="filter-row">
          <div class="search-wrap"><i data-lucide="search"></i><input id="admin-tpl-search" type="text" value="${esc(uiState.adminSearch)}" placeholder="Cari judul atau deskripsi..." /></div>
          <select id="admin-tpl-cat" class="sort-pill">
            <option value="all" ${uiState.adminCategoryFilter === "all" ? "selected" : ""}>Semua Kategori</option>
            ${state.categories.map((c) => `<option value="${esc(c.id)}" ${uiState.adminCategoryFilter === c.id ? "selected" : ""}>${esc(c.nama)}</option>`).join("")}
          </select>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>Template</th><th>Kategori</th><th>Warna Kartu</th><th>Varian</th><th style="text-align:right">Aksi</th></tr></thead>
            <tbody>
              ${list
                .map((t) => {
                  const cat = getCategory(t.kategori_id);
                  const f = normalizeImg(t.gambar?.[0]);
                  return `
                    <tr>
                      <td><div class="row-title-cell"><img class="row-thumb" src="${f.thumb}" alt="${esc(t.judul)}" /><div><strong>${esc(t.judul)}</strong><br/><span class="mono" style="font-size:11px;color:var(--muted)">${esc(t.id)}</span></div></div></td>
                      <td>${esc(cat?.nama || "-")}</td>
                      <td><span style="display:inline-flex;align-items:center;gap:6px" class="mono"><span style="width:14px;height:14px;border-radius:50%;background:${esc(t.warna || "#2c2c2e")};display:inline-block"></span>${esc(t.warna || "#2c2c2e")}</span></td>
                      <td class="mono">${t.gambar?.length || 0} gambar</td>
                      <td style="text-align:right">
                        <div class="row-actions">
                          <a class="mini-btn" href="#/template/${encodeURIComponent(t.id)}"><i data-lucide="eye" style="width:13px;height:13px"></i> Lihat</a>
                          <button class="mini-btn" data-edit-tpl="${esc(t.id)}" type="button"><i data-lucide="pencil" style="width:13px;height:13px"></i> Ubah</button>
                          <button class="mini-btn mini-btn--danger" data-del-tpl="${esc(t.id)}" type="button"><i data-lucide="trash-2" style="width:13px;height:13px"></i> Hapus</button>
                        </div>
                      </td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById("admin-tpl-search").addEventListener("input", (e) => { uiState.adminSearch = e.target.value; renderAdminTemplatesTab(host); refreshIcons(); });
    document.getElementById("admin-tpl-cat").addEventListener("change", (e) => { uiState.adminCategoryFilter = e.target.value; renderAdminTemplatesTab(host); refreshIcons(); });
    host.querySelectorAll("[data-edit-tpl]").forEach((b) => b.addEventListener("click", () => openTemplateModal(getTemplate(b.getAttribute("data-edit-tpl")))));
    host.querySelectorAll("[data-del-tpl]").forEach((b) => b.addEventListener("click", () => confirmDeleteTemplate(getTemplate(b.getAttribute("data-del-tpl")))));
  }

  function renderAdminCategoriesTab(host) {
    host.innerHTML = `
      <div class="admin-panel-card">
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>Nama Kategori</th><th>Deskripsi</th><th>Template</th><th style="text-align:right">Aksi</th></tr></thead>
            <tbody>
              ${state.categories
                .map((c) => `
                  <tr>
                    <td><div style="display:flex;align-items:center;gap:10px"><span class="cat-dot" style="width:12px;height:12px;background:${esc(c.warna || "#ff6a2b")}"></span><strong>${esc(c.nama)}</strong></div></td>
                    <td style="color:var(--muted);max-width:360px">${esc(c.deskripsi || "-")}</td>
                    <td class="mono"><strong>${countTemplatesInCategory(c.id)}</strong> template</td>
                    <td style="text-align:right">
                      <div class="row-actions">
                        <button class="mini-btn" data-edit-cat="${esc(c.id)}" type="button"><i data-lucide="pencil" style="width:13px;height:13px"></i> Ubah</button>
                        <button class="mini-btn mini-btn--danger" data-del-cat="${esc(c.id)}" type="button"><i data-lucide="trash-2" style="width:13px;height:13px"></i> Hapus</button>
                      </div>
                    </td>
                  </tr>
                `)
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
    host.querySelectorAll("[data-edit-cat]").forEach((b) => b.addEventListener("click", () => openCategoryModal(getCategory(b.getAttribute("data-edit-cat")))));
    host.querySelectorAll("[data-del-cat]").forEach((b) => b.addEventListener("click", () => attemptDeleteCategory(getCategory(b.getAttribute("data-del-cat")))));
  }

  function renderAdminSettingsTab(host) {
    host.innerHTML = `
      <div class="admin-panel-card" style="max-width:600px">
        <h2 style="font-size:19px;font-weight:700">Kanal Pemesanan WhatsApp (DTL-5)</h2>
        <form id="settings-form" class="form-stack">
          <div class="field">
            <label for="set-wa">Nomor WhatsApp Admin (tanpa +)</label>
            <input id="set-wa" type="tel" value="${esc(state.settings?.whatsappNumber || "6282147967841")}" />
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button class="primary-pill" type="submit">Simpan Pengaturan</button>
            <button id="btn-reset-demo" class="plain-pill" type="button">Reset ke Data Katalog Asli</button>
          </div>
        </form>
      </div>
    `;
    document.getElementById("settings-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const wa = document.getElementById("set-wa").value.replace(/\D/g, "");
      if (wa.length < 9) { showToast("Nomor WhatsApp minimal 9 digit.", "error"); return; }
      state.settings.whatsappNumber = wa;
      if (saveState()) showToast("Nomor WhatsApp diperbarui.", "success");
    });
    document.getElementById("btn-reset-demo").addEventListener("click", () => {
      openConfirmDialog({
        title: "Reset ke Data Asli?",
        message: "Seluruh perubahan akan dikembalikan ke 16 template (29 foto asli).",
        confirmLabel: "Ya, Reset",
        danger: true,
        onConfirm: () => { state = createSeedData(); saveState(); showToast("Data dikembalikan.", "success"); renderApp(); },
      });
    });
  }

  /* ---------- Admin Modals (TPL-2..9, KAT-2..5) ---------- */
  function openTemplateModal(existing) {
    const isEdit = Boolean(existing);
    let draftImages = existing ? existing.gambar.map((g, i) => normalizeImg(g, i)) : [];
    const swatches = ["#9e2d2f", "#1b4466", "#27694b", "#527d29", "#cf7898", "#283966", "#755427", "#c94b6d", "#2c2c2e"];
    const curColor = existing?.warna || swatches[0];

    const modal = document.getElementById("form-modal");
    document.getElementById("form-modal-eyebrow").textContent = isEdit ? "UBAH TEMPLATE (TPL-4)" : "TAMBAH TEMPLATE (TPL-2)";
    document.getElementById("form-modal-title").textContent = isEdit ? `Ubah: ${existing.judul}` : "Tambah Template Banner Sidang";

    document.getElementById("form-modal-body").innerHTML = `
      <form id="tpl-form" class="form-stack" novalidate>
        <div id="tpl-form-err" class="form-error" hidden></div>
        <div class="field"><label for="f-tpl-judul">Judul Template <span class="req">*</span></label><input id="f-tpl-judul" type="text" value="${esc(existing?.judul || "")}" required /></div>
        <div class="field"><label for="f-tpl-harga">Harga Template (Rp) <span class="req">*</span></label><input id="f-tpl-harga" type="number" min="0" step="1000" value="${esc(String(getTemplatePrice(existing)))}" required /></div>
        <div class="field">
          <label for="f-tpl-cat">Kategori <span class="req">*</span></label>
          <select id="f-tpl-cat" required>
            <option value="">— Pilih Kategori —</option>
            ${state.categories.map((c) => `<option value="${esc(c.id)}" ${existing?.kategori_id === c.id ? "selected" : ""}>${esc(c.nama)}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label>Warna Tema Kartu &amp; Panggung 3D</label>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            ${swatches.map((col) => `<label style="cursor:pointer;display:inline-flex;align-items:center"><input type="radio" name="tpl_color" value="${col}" ${col === curColor ? "checked" : ""} style="margin-right:4px;accent-color:${col}" /><span style="width:22px;height:22px;border-radius:50%;background:${col};display:inline-block;border:2px solid rgba(0,0,0,.15)"></span></label>`).join("")}
          </div>
        </div>
        <div class="field"><label for="f-tpl-desc">Deskripsi</label><textarea id="f-tpl-desc" rows="3">${esc(existing?.deskripsi || "")}</textarea></div>
        <div class="field">
          <label>Gambar Pratinjau Multi-Varian (JPG/PNG/WebP, maks 2 MB) <span class="req">*</span></label>
          <div id="tpl-dropzone" class="dropzone" tabindex="0">
            <i data-lucide="upload-cloud" style="width:24px;height:24px;color:var(--ember)"></i>
            <strong style="font-size:13.5px">Klik atau seret gambar ke sini</strong>
            <input id="f-tpl-files" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden />
          </div>
          <div id="tpl-img-list" class="upload-preview-grid"></div>
        </div>
        <div class="dialog-actions">
          <button id="tpl-cancel-btn" class="plain-pill" type="button">Batal</button>
          <button class="primary-pill" type="submit">${isEdit ? "Simpan Perubahan" : "Simpan Template"}</button>
        </div>
      </form>
    `;
    modal.hidden = false;
    refreshIcons();

    const errBox = document.getElementById("tpl-form-err");
    const showErr = (m) => { errBox.textContent = m; errBox.hidden = false; };
    const imgListEl = document.getElementById("tpl-img-list");

    function renderDraftImages() {
      if (!draftImages.length) { imgListEl.innerHTML = `<p style="grid-column:1/-1;font-size:13px;color:var(--muted)">Belum ada gambar pratinjau.</p>`; return; }
      imgListEl.innerHTML = draftImages
        .map((img, i) => `
          <div style="display:flex;flex-direction:column;gap:5px">
            <div class="upload-thumb">
              <img src="${img.thumb}" alt="" />
              <span class="upload-order-tag">#${i + 1}</span>
              <div class="upload-thumb-bar">
                <button type="button" data-mv="${i}" ${i === 0 ? "disabled style='opacity:.4'" : ""}>←</button>
                <button type="button" data-rm="${i}">✕</button>
              </div>
            </div>
            <input type="number" min="1" max="20" placeholder="Slot org" value="${img.slots || ""}" data-slot-input="${i}" style="width:100%;padding:5px 7px;border-radius:8px;border:1px solid var(--line-strong);font-size:11.5px;text-align:center" title="Jumlah orang pada varian ini" />
          </div>
        `)
        .join("");
      imgListEl.querySelectorAll("[data-mv]").forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.mv; if (i > 0) { [draftImages[i - 1], draftImages[i]] = [draftImages[i], draftImages[i - 1]]; renderDraftImages(); } }));
      imgListEl.querySelectorAll("[data-rm]").forEach((b) => b.addEventListener("click", () => { draftImages.splice(+b.dataset.rm, 1); renderDraftImages(); }));
      imgListEl.querySelectorAll("[data-slot-input]").forEach((inp) => inp.addEventListener("input", () => {
        const i = +inp.dataset.slotInput;
        const v = parseInt(inp.value, 10);
        draftImages[i].slots = Number.isFinite(v) && v > 0 ? v : null;
        if (draftImages[i].slots) draftImages[i].label = `${draftImages[i].slots} Orang`;
      }));
    }
    renderDraftImages();

    const fileInput = document.getElementById("f-tpl-files");
    const dropzone = document.getElementById("tpl-dropzone");
    const handleFiles = (fl) => {
      errBox.hidden = true;
      Array.from(fl || []).forEach((file) => {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { showErr(`Format “${file.name}” tidak didukung.`); return; }
        if (file.size > 2 * 1024 * 1024) { showErr(`Ukuran “${file.name}” melebihi 2 MB.`); return; }
        const r = new FileReader();
        r.onload = () => { draftImages.push({ thumb: r.result, full: r.result, label: file.name.replace(/\.[^.]+$/, "") }); renderDraftImages(); };
        r.readAsDataURL(file);
      });
    };
    dropzone.addEventListener("click", () => fileInput.click());
    dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("is-dragover"); });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("is-dragover"));
    dropzone.addEventListener("drop", (e) => { e.preventDefault(); dropzone.classList.remove("is-dragover"); handleFiles(e.dataTransfer.files); });
    fileInput.addEventListener("change", () => { handleFiles(fileInput.files); fileInput.value = ""; });

    document.getElementById("tpl-cancel-btn").addEventListener("click", closeFormModal);
    document.getElementById("tpl-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const judul = document.getElementById("f-tpl-judul").value.trim();
      const hargaRaw = parseInt(document.getElementById("f-tpl-harga").value, 10);
      const harga = Number.isFinite(hargaRaw) && hargaRaw > 0 ? hargaRaw : 15000;
      const kategori_id = document.getElementById("f-tpl-cat").value;
      const deskripsi = document.getElementById("f-tpl-desc").value.trim();
      const warna = document.querySelector('input[name="tpl_color"]:checked')?.value || "#2c2c2e";
      if (!judul) return showErr("Judul template wajib diisi.");
      if (!kategori_id) return showErr("Kategori template wajib dipilih.");
      if (!draftImages.length) return showErr("Unggah minimal 1 gambar pratinjau.");

      const now = new Date().toISOString();
      if (isEdit) {
        const idx = state.templates.findIndex((t) => t.id === existing.id);
        if (idx !== -1) state.templates[idx] = { ...state.templates[idx], judul, harga, kategori_id, deskripsi, warna, gambar: draftImages, diperbarui_pada: now };
      } else {
        state.templates.unshift({ id: "tpl-" + String(Date.now()).slice(-5), judul, harga, kategori_id, deskripsi, warna, gambar: draftImages, dibuat_pada: now, diperbarui_pada: now });
      }
      if (saveState()) { closeFormModal(); showToast(isEdit ? "Template diperbarui." : "Template ditambahkan!", "success"); renderApp(); }
    });
  }

  function confirmDeleteTemplate(tpl) {
    openConfirmDialog({
      title: "Hapus Template?",
      message: `Template “${tpl.judul}” akan dihapus permanen dari katalog publik.`,
      confirmLabel: "Ya, Hapus",
      danger: true,
      onConfirm: () => {
        state.templates = state.templates.filter((t) => t.id !== tpl.id);
        uiState.shortlist = uiState.shortlist.map((id) => (id === tpl.id ? null : id));
        if (saveState()) { showToast(`Template “${tpl.judul}” dihapus.`, "success"); renderApp(); }
      },
    });
  }

  function openCategoryModal(existing) {
    const isEdit = Boolean(existing);
    const modal = document.getElementById("form-modal");
    document.getElementById("form-modal-eyebrow").textContent = isEdit ? "UBAH KATEGORI (KAT-3)" : "TAMBAH KATEGORI (KAT-2)";
    document.getElementById("form-modal-title").textContent = isEdit ? `Ubah: ${existing.nama}` : "Tambah Kategori Baru";
    const colors = ["#b8333a", "#5b8a2f", "#cf7898", "#1c486b", "#7c5a2b", "#ff6a2b", "#1c1a1f"];
    const cur = existing?.warna || colors[0];
    document.getElementById("form-modal-body").innerHTML = `
      <form id="cat-form" class="form-stack" novalidate>
        <div id="cat-form-err" class="form-error" hidden></div>
        <div class="field"><label for="f-cat-nama">Nama Kategori <span class="req">*</span></label><input id="f-cat-nama" type="text" value="${esc(existing?.nama || "")}" required /></div>
        <div class="field"><label for="f-cat-desc">Deskripsi</label><textarea id="f-cat-desc" rows="3">${esc(existing?.deskripsi || "")}</textarea></div>
        <div class="field"><label>Warna Penanda</label><div style="display:flex;gap:10px;flex-wrap:wrap">${colors.map((c) => `<label style="cursor:pointer;display:inline-flex;align-items:center"><input type="radio" name="cat_c" value="${c}" ${c === cur ? "checked" : ""} style="margin-right:4px" /><span style="width:22px;height:22px;border-radius:50%;background:${c};display:inline-block"></span></label>`).join("")}</div></div>
        <div class="dialog-actions"><button id="cat-cancel-btn" class="plain-pill" type="button">Batal</button><button class="primary-pill" type="submit">${isEdit ? "Simpan" : "Tambah"}</button></div>
      </form>
    `;
    modal.hidden = false;
    document.getElementById("cat-cancel-btn").addEventListener("click", closeFormModal);
    document.getElementById("cat-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const nama = document.getElementById("f-cat-nama").value.trim();
      const deskripsi = document.getElementById("f-cat-desc").value.trim();
      const warna = document.querySelector('input[name="cat_c"]:checked')?.value || "#ff6a2b";
      if (!nama) { const er = document.getElementById("cat-form-err"); er.textContent = "Nama kategori wajib diisi."; er.hidden = false; return; }
      const now = new Date().toISOString();
      if (isEdit) {
        const idx = state.categories.findIndex((c) => c.id === existing.id);
        if (idx !== -1) state.categories[idx] = { ...state.categories[idx], nama, deskripsi, warna, diperbarui_pada: now };
      } else {
        state.categories.push({ id: "cat-" + String(Date.now()).slice(-5), nama, deskripsi, warna, dibuat_pada: now, diperbarui_pada: now });
      }
      if (saveState()) { closeFormModal(); showToast(isEdit ? "Kategori diperbarui." : "Kategori ditambahkan.", "success"); renderApp(); }
    });
  }

  function attemptDeleteCategory(cat) {
    const used = countTemplatesInCategory(cat.id);
    if (used > 0) {
      openConfirmDialog({
        title: "Kategori Tidak Dapat Dihapus",
        message: `Kategori “${cat.nama}” masih digunakan oleh ${used} template. Pindahkan atau hapus template terkait terlebih dahulu.`,
        alertOnly: true,
        warning: true,
      });
      return;
    }
    openConfirmDialog({
      title: "Hapus Kategori?",
      message: `Kategori “${cat.nama}” akan dihapus permanen.`,
      confirmLabel: "Ya, Hapus",
      danger: true,
      onConfirm: () => {
        state.categories = state.categories.filter((c) => c.id !== cat.id);
        if (saveState()) { showToast(`Kategori “${cat.nama}” dihapus.`, "success"); renderApp(); }
      },
    });
  }

  function closeFormModal() { document.getElementById("form-modal").hidden = true; }

  function openConfirmDialog({ title, message, confirmLabel = "Konfirmasi", danger = false, warning = false, alertOnly = false, onConfirm }) {
    const modal = document.getElementById("confirm-modal");
    const iconWrap = document.getElementById("confirm-icon-wrap");
    iconWrap.className = `dialog-icon-wrap ${warning ? "is-warning" : ""}`;
    iconWrap.innerHTML = `<i data-lucide="${warning ? "shield-alert" : "alert-triangle"}"></i>`;
    document.getElementById("confirm-title").textContent = title;
    document.getElementById("confirm-message").textContent = message;
    const actions = document.getElementById("confirm-actions");
    if (alertOnly) {
      actions.innerHTML = `<button id="confirm-ok-only" class="primary-pill" type="button">Mengerti</button>`;
      document.getElementById("confirm-ok-only").addEventListener("click", () => { modal.hidden = true; });
    } else {
      actions.innerHTML = `<button id="confirm-cancel" class="plain-pill" type="button">Batal</button><button id="confirm-ok" class="${danger ? "danger-pill" : "primary-pill"}" type="button">${esc(confirmLabel)}</button>`;
      document.getElementById("confirm-cancel").addEventListener("click", () => { modal.hidden = true; });
      document.getElementById("confirm-ok").addEventListener("click", () => { modal.hidden = true; onConfirm?.(); });
    }
    modal.hidden = false;
    refreshIcons();
  }

  /* ---------- Lightbox ---------- */
  function openLightbox(images, startIdx, title) {
    uiState.lightboxImages = images;
    uiState.lightboxIdx = startIdx;
    uiState.lightboxTitle = title;
    updateLightbox();
    document.getElementById("lightbox-modal").hidden = false;
    refreshIcons();
  }
  function updateLightbox() {
    const total = uiState.lightboxImages.length;
    const cur = uiState.lightboxImages[uiState.lightboxIdx];
    document.getElementById("lightbox-img").src = cur?.full || "";
    document.getElementById("lightbox-caption").textContent = `${uiState.lightboxTitle} — ${cur?.label || ""} (${uiState.lightboxIdx + 1}/${total})`;
    document.getElementById("lightbox-prev").style.visibility = total > 1 ? "visible" : "hidden";
    document.getElementById("lightbox-next").style.visibility = total > 1 ? "visible" : "hidden";
  }
  function closeLightbox() { document.getElementById("lightbox-modal").hidden = true; }

  /* ========================================================================
     LENIS INERTIAL SMOOTH SCROLL (29/79 References Standard — 60fps GPU)
     ======================================================================== */
  let lenis = null;
  function initLenis() {
    if (reduce || lenis || typeof window.Lenis !== "function") return;
    lenis = new window.Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    function rafLenis(time) {
      if (lenis) {
        if (!document.body.classList.contains("is-admin-mode") && document.getElementById("lightbox-modal")?.hidden) {
          lenis.raf(time);
        }
        requestAnimationFrame(rafLenis);
      }
    }
    requestAnimationFrame(rafLenis);
  }

  function smoothScrollToEl(el) {
    if (!el) return;
    if (lenis && !document.body.classList.contains("is-admin-mode")) {
      lenis.scrollTo(el, { duration: 1.1 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  /* -------------------- Global Bindings -------------------- */
  document.getElementById("nav-shortlist-btn").addEventListener("click", () => {
    if (parseRoute().name !== "catalog") navigate("#/#bandingkan");
    else smoothScrollToEl(document.getElementById("bandingkan"));
  });

  document.querySelectorAll("#nav-pill a").forEach((a) => {
    a.addEventListener("click", (e) => {
      const sec = a.dataset.sec;
      if (parseRoute().name === "catalog") {
        e.preventDefault();
        smoothScrollToEl(document.getElementById(sec));
      }
    });
  });

  document.getElementById("form-modal-close").addEventListener("click", closeFormModal);
  document.getElementById("form-modal").addEventListener("click", (e) => { if (e.target.id === "form-modal") closeFormModal(); });
  document.getElementById("confirm-modal").addEventListener("click", (e) => { if (e.target.id === "confirm-modal") e.currentTarget.hidden = true; });
  document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
  document.getElementById("lightbox-modal").addEventListener("click", (e) => { if (e.target.id === "lightbox-modal") closeLightbox(); });
  document.getElementById("lightbox-prev").addEventListener("click", () => {
    const l = uiState.lightboxImages.length;
    if (l > 1) { uiState.lightboxIdx = (uiState.lightboxIdx - 1 + l) % l; updateLightbox(); }
  });
  document.getElementById("lightbox-next").addEventListener("click", () => {
    const l = uiState.lightboxImages.length;
    if (l > 1) { uiState.lightboxIdx = (uiState.lightboxIdx + 1) % l; updateLightbox(); }
  });

  window.addEventListener("keydown", (e) => {
    if (!document.getElementById("lightbox-modal").hidden) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") document.getElementById("lightbox-prev").click();
      if (e.key === "ArrowRight") document.getElementById("lightbox-next").click();
      return;
    }
    if (e.key === "Escape") { closeFormModal(); document.getElementById("confirm-modal").hidden = true; }
  });

  window.addEventListener("resize", () => {
    if (parseRoute().name === "catalog") {
      const on = document.querySelector("#nav-pill a.on");
      if (on) moveNavHighlight(on.dataset.sec);
    }
  });

  window.addEventListener("hashchange", renderApp);
  window.addEventListener("DOMContentLoaded", () => {
    initLenis();
    renderApp();
  });
})();
