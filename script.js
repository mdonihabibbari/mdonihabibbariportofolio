/* ==========================================================================
   Portofolio M. Doni Habib'Bari — Animasi Scroll, Count-Up, Grafik & Lightbox
   (Bebas tautan web produksi privat demi keamanan data perusahaan)
   ========================================================================== */

(function () {
  "use strict";

  document.documentElement.classList.add("js-ready");

  const prefersReducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Ringkasan Profil untuk HRD (Bahasa Mudah Dipahami, Bebas URL Privat)
  const RECRUITER_SUMMARY = [
    "M. Doni Habib'Bari — Staf Administrasi Produksi & Vibe Coder",
    "Domisili: Jakarta Barat, DKI Jakarta (11520)",
    "Pendidikan: Mahasiswa Aktif S1 Manajemen — Universitas Bina Sarana Informatika (UBSI)",
    "Kontak: mdonihabibbari@gmail.com | WhatsApp: +62 878-4694-6932",
    "",
    "Karya Nyata — Aplikasi Pencatatan & Pengelolaan Gudang (PT. Sahabat Intim Plasindo):",
    "- 2 aplikasi saling terhubung: Web Admin Kantor (17 menu termasuk Pengiriman Toko & Master Toko) dan FORM APP (6 bagian kerja)",
    "- Skala & Hasil: 3.326 jenis barang di 8 gudang, 629/629 barang audit opname cocok 100%",
    "- Penurunan Selisih Opname WH 07: dari 29,57% (Agustus) turun ke 1,22% (November)",
    "- Pendekatan: Vibe Coding (AI Antigravity), Otomasi n8n, Microsoft Excel",
    "- Demo langsung seluruh aplikasi tersedia saat sesi wawancara."
  ].join("\n");

  // 2. Scroll Progress Bar + Header Elevation
  const progressBar = document.getElementById("scroll-progress");
  const siteHeader = document.getElementById("site-header");

  function onScrollUpdate() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
    if (progressBar) {
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollTop > 16);
    }
  }

  window.addEventListener("scroll", onScrollUpdate, { passive: true });
  onScrollUpdate();

  // 3. Active Navbar Tracking berdasarkan Section yang Sedang Dilihat
  const navLinks = Array.from(document.querySelectorAll("[data-nav-section]"));
  const trackedSections = navLinks
    .map(function (link) { return document.getElementById(link.getAttribute("data-nav-section")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && trackedSections.length) {
    const navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach(function (link) {
          link.classList.toggle("is-active", link.getAttribute("data-nav-section") === id);
        });
      });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });

    trackedSections.forEach(function (sec) {
      navObserver.observe(sec);
    });
  }

  // 4. Animasi Count-Up Angka Utama
  const countEls = Array.from(document.querySelectorAll("[data-count-to]"));

  function animateCounter(el) {
    const target = parseInt(el.getAttribute("data-count-to"), 10);
    if (isNaN(target)) return;
    const useIdFormat = el.getAttribute("data-count-format") === "id";

    if (prefersReducedMotion) {
      el.textContent = useIdFormat ? target.toLocaleString("id-ID") : String(target);
      return;
    }

    const duration = 900;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = useIdFormat ? current.toLocaleString("id-ID") : String(current);
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window && countEls.length) {
    const countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    countEls.forEach(function (el) { countObserver.observe(el); });
  }

  // 5. Grafik Tren % Selisih Opname dengan Animasi Garis Halus
  const OPNAME_DATA = {
    wh07: {
      summary: "<strong>Gudang WH 07 (4 Lantai):</strong> Selisih turun dari <strong>29,57%</strong> (Agustus · 139/470 barang) menjadi <strong>1,22%</strong> (November · 6/490 barang).",
      maxY: 40,
      points: [
        { month: "Agustus", pct: 29.57, detail: "139/470" },
        { month: "September", pct: 21.08, detail: "98/465" },
        { month: "Oktober", pct: 7.82, detail: "38/486" },
        { month: "November", pct: 1.22, detail: "6/490" }
      ]
    },
    wh05: {
      summary: "<strong>Gudang WH 05 (4 Lantai):</strong> Sempat <strong>45,35%</strong> (September), turun ke <strong>0,0%</strong> di Oktober dan terjaga di <strong>5,13%</strong> pada November.",
      maxY: 55,
      points: [
        { month: "Agustus", pct: 37.65, detail: "32/85" },
        { month: "September", pct: 45.35, detail: "39/86" },
        { month: "Oktober", pct: 0.0, detail: "0/85" },
        { month: "November", pct: 5.13, detail: "4/78" }
      ]
    }
  };

  const chartStage = document.getElementById("opname-chart-stage");
  const chartSummary = document.getElementById("opname-chart-summary");
  const chartBtns = Array.from(document.querySelectorAll("[data-chart-wh]"));

  function renderOpnameChart(whKey) {
    if (!chartStage || !OPNAME_DATA[whKey]) return;
    const cfg = OPNAME_DATA[whKey];
    const w = 520;
    const h = 186;
    const padL = 42;
    const padR = 32;
    const padT = 24;
    const padB = 44;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const coords = cfg.points.map(function (pt, idx) {
      const x = padL + (plotW / (cfg.points.length - 1)) * idx;
      const y = padT + plotH - (pt.pct / cfg.maxY) * plotH;
      return { x: x, y: y, month: pt.month, pct: pt.pct, detail: pt.detail, idx: idx };
    });

    const linePath = coords.map(function (c, i) {
      return (i === 0 ? "M" : "L") + c.x.toFixed(1) + " " + c.y.toFixed(1);
    }).join(" ");

    const areaPath = linePath +
      " L" + coords[coords.length - 1].x.toFixed(1) + " " + (padT + plotH).toFixed(1) +
      " L" + coords[0].x.toFixed(1) + " " + (padT + plotH).toFixed(1) + " Z";

    const gridSvg = [0, 0.5, 1].map(function (ratio) {
      const gy = padT + plotH - ratio * plotH;
      const label = Math.round(cfg.maxY * ratio) + "%";
      return (
        '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + gy.toFixed(1) + '" stroke="#E2E8F0" stroke-dasharray="3 3" />' +
        '<text x="' + (padL - 8) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="10">' + label + "</text>"
      );
    }).join("");

    const pointsSvg = coords.map(function (c) {
      const labelText = c.pct.toFixed(2).replace(".", ",") + "%";
      const labelY = Math.max(14, c.y - 11);
      const delayMs = 220 + c.idx * 130;
      return (
        '<g class="chart-dot-animated" style="animation-delay:' + delayMs + 'ms">' +
        '<circle cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="5" fill="#0F4C81" stroke="#FFFFFF" stroke-width="2.5" />' +
        '<text x="' + c.x.toFixed(1) + '" y="' + labelY.toFixed(1) + '" text-anchor="middle" fill="#111827" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600">' + labelText + "</text>" +
        "</g>" +
        '<text x="' + c.x.toFixed(1) + '" y="' + (padT + plotH + 17).toFixed(1) + '" text-anchor="middle" fill="#111827" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5" font-weight="600">' + c.month + "</text>" +
        '<text x="' + c.x.toFixed(1) + '" y="' + (padT + plotH + 32).toFixed(1) + '" text-anchor="middle" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="10">' + c.detail + "</text>"
      );
    }).join("");

    chartStage.innerHTML =
      '<svg viewBox="0 0 ' + w + " " + h + '" width="100%" height="auto" role="img" aria-label="Grafik penurunan selisih stok bulanan">' +
      '<defs><linearGradient id="opnameFill" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#0F4C81" stop-opacity="0.2"/>' +
      '<stop offset="100%" stop-color="#0F4C81" stop-opacity="0.01"/>' +
      "</linearGradient></defs>" +
      gridSvg +
      '<path class="chart-area-animated" d="' + areaPath + '" fill="url(#opnameFill)" />' +
      '<path class="chart-line-animated" d="' + linePath + '" fill="none" stroke="#0F4C81" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />' +
      pointsSvg +
      "</svg>";

    if (chartSummary) {
      chartSummary.innerHTML = cfg.summary;
    }
  }

  chartBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const wh = btn.getAttribute("data-chart-wh");
      chartBtns.forEach(function (b) {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderOpnameChart(wh);
    });
  });

  if ("IntersectionObserver" in window && chartStage) {
    const chartObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          renderOpnameChart("wh07");
          chartObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });
    chartObserver.observe(chartStage);
  } else {
    renderOpnameChart("wh07");
  }

  // 6. Interactive Showcase Slider (Geser/Drag/Swipe + Auto-Slide + Filter + Lightbox)
  const SHOWCASE_SLIDES = [
    {
      src: "assets/admin-dashboard.png",
      cat: "ops",
      badge: "Operasional",
      title: "Dashboard Status Kendaraan",
      desc: "Memantau langsung mobil Belum Diterima (24), Sudah Diterima (604), dan Total Pengiriman harian (628) secara otomatis.",
      fullCaption: "Halaman utama Web Admin dengan pembaruan otomatis: menampilkan daftar mobil yang belum tiba di tujuan, pencarian cepat plat/pengirim/tujuan, dan ringkasan kiriman harian."
    },
    {
      src: "assets/admin-pengiriman.jpg",
      cat: "ops",
      badge: "Operasional",
      title: "Pengiriman Antar Gudang & ke Toko",
      desc: "Mencatat pengiriman antar gudang (103) maupun pengiriman ke toko (525) lengkap dengan foto bukti, filter cepat, dan export Excel.",
      fullCaption: "Daftar pengiriman keluar dengan pemisahan tab Antar Gudang & Pengiriman ke Toko, rincian jumlah karton, foto bukti muatan, status Belum Diterima / Diterima, serta export Excel."
    },
    {
      src: "assets/admin-penerimaan.png",
      cat: "ops",
      badge: "Operasional",
      title: "Penerimaan Barang Masuk",
      desc: "Mencatat barang yang tiba di gudang tujuan lengkap dengan nama penerima, foto bukti bongkar, dan status tercatat otomatis.",
      fullCaption: "Catatan penerimaan barang masuk per nomor plat, asal dan tujuan gudang, nama petugas penerima, foto fisik bongkar, serta penanda status Tercatat."
    },
    {
      src: "assets/admin-data-barang.png",
      cat: "stok",
      badge: "Stok & Riwayat",
      title: "Data Barang & Progres Opname",
      desc: "Menampilkan Stok Awal, Masuk, Keluar, dan Stok Akhir otomatis lengkap dengan tanda sudah/belum opname, usia barang, dan export Excel.",
      fullCaption: "Daftar stok barang per gudang dan lantai dengan fitur Auto-Sinkron, Stok Saldo Gudang, tanda tanggal terakhir opname, usia barang, dan tombol Export Excel."
    },
    {
      src: "assets/admin-rekapan-kode.png",
      cat: "stok",
      badge: "Stok & Riwayat",
      title: "Rekapan Kode Barang Harian",
      desc: "Merangkum total pengiriman per kode barang beserta gudang asal, tujuan, dan seluruh daftar nomor plat yang membawanya.",
      fullCaption: "Laporan ringkasan harian per kode barang: langsung memperlihatkan total boks yang keluar, rute gudang, dan seluruh nomor plat armada dalam satu tabel rapi."
    },
    {
      src: "assets/admin-kartu-stok.png",
      cat: "stok",
      badge: "Stok & Riwayat",
      title: "Kartu Stok & Pelacakan ke Toko",
      desc: "Melacak riwayat keluar-masuk tiap barang per rentang tanggal termasuk kiriman ke toko-toko, nama petugas, dan export Excel.",
      fullCaption: "Pelacakan riwayat pengiriman keluar (205 transaksi) untuk satu barang: terlihat waktu, gudang asal, nama toko tujuan, nomor plat, jumlah keluar, operator, dan bukti foto."
    },
    {
      src: "assets/admin-draf-selisih.png",
      cat: "kontrol",
      badge: "Kontrol Selisih",
      warn: true,
      title: "Draf Selisih Kirim vs Terima",
      desc: "Menahan dan mencatat persetujuan selisih angka antara pengirim dan penerima agar saldo stok tetap akurat.",
      fullCaption: "Menu verifikasi Draf Selisih lengkap dengan tab Menunggu & Riwayat, perbandingan jumlah Kirim vs Terima, keterangan persetujuan (ACC), status Approved, dan Export Excel."
    },
    {
      images: [
        { src: "assets/form-kirim.png", label: "Kirim Langsir" },
        { src: "assets/form-terima.png", label: "Terima Langsir" }
      ],
      cat: "form",
      badge: "FORM APP",
      title: "FORM APP: Kirim & Terima Langsir",
      desc: "Form pengiriman dan penerimaan antar gudang dalam satu alur: plat ritase otomatis (-1/-2), isi kode barang, foto bukti, dan pencocokan langsung.",
      fullCaption: "Kiri: Form Input Data Pengiriman antar gudang lengkap dengan foto bukti wajib. Kanan: Form Input Data Penerimaan yang menarik data plat & asal gudang otomatis."
    },
    {
      images: [
        { src: "assets/form-kirim-toko.png", label: "Pengiriman Toko" },
        { src: "assets/form-checker-toko.png", label: "Checker Toko" }
      ],
      cat: "form",
      badge: "FORM APP",
      title: "FORM APP: Pengiriman & Checker Toko",
      desc: "Form muatan ke toko (Rit 1–4, Lantai 1–4, Master Toko) yang langsung diperiksa ulang oleh Checker sebelum armada berangkat.",
      fullCaption: "Kiri: Form Pengiriman Toko oleh Pengirim (ritase, lantai, nama toko dari Master Toko, & foto picklist). Kanan: Form Checker Pengiriman Toko untuk verifikasi fisik muatan."
    },
    {
      images: [
        { src: "assets/form-bongkaran.png", label: "Bongkaran" },
        { src: "assets/form-retur.png", label: "Retur Toko" }
      ],
      cat: "form",
      badge: "FORM APP",
      title: "FORM APP: Bongkaran & Pengembalian Barang (Retur)",
      desc: "Kiri: Form khusus pengiriman komponen bongkaran (seri BKR-). Kanan: Form pencatatan retur toko lengkap dengan alasan, foto bukti, & persetujuan ACC Admin.",
      fullCaption: "Kiri: Form Input Data Pengiriman gudang bongkaran dengan nomor seri otomatis BKR-. Kanan: Form Pengembalian Barang (Retur) dari toko dengan riwayat persetujuan Admin."
    }
  ];

  const sliderRoot = document.getElementById("showcase-slider");
  const sliderViewport = document.getElementById("slider-viewport");
  const sliderTrack = document.getElementById("slider-track");
  const sliderBadge = document.getElementById("slider-cat-badge");
  const sliderCounter = document.getElementById("slider-counter");
  const sliderTitle = document.getElementById("slider-title");
  const sliderDesc = document.getElementById("slider-desc");
  const sliderCaptionBar = document.getElementById("slider-caption-bar");
  const sliderProgressBar = document.getElementById("slider-progress-bar");
  const sliderAutoplayBtn = document.getElementById("slider-autoplay-btn");
  const sliderAutoplayLabel = document.getElementById("slider-autoplay-label");
  const sliderZoomBtn = document.getElementById("slider-zoom-btn");
  const galleryBtns = Array.from(document.querySelectorAll("[data-gallery-filter]"));

  let filteredSlides = SHOWCASE_SLIDES.slice();
  let currentSlide = 0;
  let autoplayEnabled = !prefersReducedMotion;
  let autoplayTimer = null;
  let isHoveringSlider = false;

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const btnPrevLightbox = document.getElementById("lightbox-prev");
  const btnNextLightbox = document.getElementById("lightbox-next");
  let lightboxIndex = 0;
  let lastTrigger = null;

  function padTwo(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function resetProgressBar() {
    if (!sliderProgressBar) return;
    sliderProgressBar.classList.remove("is-running", "is-paused");
    void sliderProgressBar.offsetWidth;
    if (autoplayEnabled && filteredSlides.length > 1) {
      sliderProgressBar.classList.add("is-running");
      if (isHoveringSlider) {
        sliderProgressBar.classList.add("is-paused");
      }
    }
  }

  function stopAutoplayTimer() {
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  }

  function startAutoplayTimer() {
    stopAutoplayTimer();
    resetProgressBar();
    if (!autoplayEnabled || filteredSlides.length <= 1 || isHoveringSlider) return;
    autoplayTimer = setInterval(function () {
      goToSlide(currentSlide + 1);
    }, 5000);
  }

  function updateAutoplayUI() {
    if (!sliderAutoplayBtn || !sliderAutoplayLabel) return;
    sliderAutoplayBtn.setAttribute("aria-pressed", autoplayEnabled ? "true" : "false");
    sliderAutoplayLabel.textContent = autoplayEnabled ? "Auto-Slide" : "Dijeda";
  }

  function goToSlide(index) {
    if (!filteredSlides.length || !sliderTrack) return;
    currentSlide = (index + filteredSlides.length) % filteredSlides.length;
    sliderTrack.style.transform = "translate3d(-" + (currentSlide * 100) + "%, 0, 0)";

    const item = filteredSlides[currentSlide];
    if (sliderBadge) {
      sliderBadge.textContent = item.badge;
      sliderBadge.classList.toggle("is-warn", Boolean(item.warn));
    }
    if (sliderCounter) {
      sliderCounter.textContent = padTwo(currentSlide + 1) + " / " + padTwo(filteredSlides.length);
    }
    if (sliderCaptionBar && sliderTitle && sliderDesc) {
      sliderCaptionBar.style.opacity = "0.25";
      setTimeout(function () {
        sliderTitle.textContent = item.title;
        sliderDesc.textContent = item.desc;
        sliderCaptionBar.style.opacity = "1";
      }, 90);
    }

    startAutoplayTimer();
  }

  function buildSlider(filterCat) {
    filteredSlides = filterCat === "all"
      ? SHOWCASE_SLIDES.slice()
      : SHOWCASE_SLIDES.filter(function (s) { return s.cat === filterCat; });

    if (!sliderTrack) return;

    sliderTrack.innerHTML = filteredSlides.map(function (slide) {
      if (slide.images && slide.images.length) {
        return (
          '<div class="slider-slide">' +
          '<div class="slider-pair">' +
          slide.images.map(function (img) {
            return '<img src="' + img.src + '" alt="Tangkapan layar asli ' + img.label + '" class="slider-img slider-img-pair" draggable="false">';
          }).join("") +
          "</div>" +
          "</div>"
        );
      }
      return (
        '<div class="slider-slide">' +
        '<img src="' + slide.src + '" alt="Tangkapan layar asli ' + slide.title + '" class="slider-img" draggable="false">' +
        "</div>"
      );
    }).join("");

    goToSlide(0);
  }

  ["slider-prev", "stage-prev"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", function () { goToSlide(currentSlide - 1); });
  });

  ["slider-next", "stage-next"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", function () { goToSlide(currentSlide + 1); });
  });

  if (sliderAutoplayBtn) {
    sliderAutoplayBtn.addEventListener("click", function () {
      autoplayEnabled = !autoplayEnabled;
      updateAutoplayUI();
      startAutoplayTimer();
    });
    updateAutoplayUI();
  }

  if (sliderRoot) {
    sliderRoot.addEventListener("mouseenter", function () {
      isHoveringSlider = true;
      stopAutoplayTimer();
      if (sliderProgressBar) sliderProgressBar.classList.add("is-paused");
    });
    sliderRoot.addEventListener("mouseleave", function () {
      isHoveringSlider = false;
      startAutoplayTimer();
    });
  }

  // Drag Mouse & Swipe Jari di HP
  if (sliderViewport && sliderTrack) {
    let isPointerDown = false;
    let startX = 0;
    let deltaX = 0;
    let hasDragged = false;

    sliderViewport.addEventListener("pointerdown", function (e) {
      if (e.target.closest("button")) return;
      isPointerDown = true;
      hasDragged = false;
      startX = e.clientX;
      deltaX = 0;
      sliderViewport.classList.add("is-dragging");
      stopAutoplayTimer();
      if (sliderViewport.setPointerCapture) {
        try { sliderViewport.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
    });

    sliderViewport.addEventListener("pointermove", function (e) {
      if (!isPointerDown) return;
      deltaX = e.clientX - startX;
      if (Math.abs(deltaX) > 6) hasDragged = true;
      const pctOffset = (deltaX / Math.max(1, sliderViewport.offsetWidth)) * 100;
      sliderTrack.style.transform = "translate3d(" + (-currentSlide * 100 + pctOffset) + "%, 0, 0)";
    });

    function finishDrag(e) {
      if (!isPointerDown) return;
      isPointerDown = false;
      sliderViewport.classList.remove("is-dragging");
      if (Math.abs(deltaX) > 50) {
        goToSlide(deltaX < 0 ? currentSlide + 1 : currentSlide - 1);
      } else {
        sliderTrack.style.transform = "translate3d(-" + (currentSlide * 100) + "%, 0, 0)";
        startAutoplayTimer();
        if (!hasDragged && e.target.classList.contains("slider-img")) {
          openLightbox(currentSlide, sliderViewport);
        }
      }
    }

    sliderViewport.addEventListener("pointerup", finishDrag);
    sliderViewport.addEventListener("pointercancel", finishDrag);

    sliderViewport.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); goToSlide(currentSlide - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); goToSlide(currentSlide + 1); }
    });
  }

  galleryBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const filter = btn.getAttribute("data-gallery-filter");
      galleryBtns.forEach(function (b) {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      buildSlider(filter);
    });
  });

  if (sliderZoomBtn) {
    sliderZoomBtn.addEventListener("click", function () {
      openLightbox(currentSlide, sliderZoomBtn);
    });
  }

  buildSlider("all");

  // 7. Lightbox Penuh (Terhubung langsung ke Slide Aktif)
  const lightboxStage = lightbox ? lightbox.querySelector(".lightbox-stage") : null;

  function renderLightbox(index) {
    if (!filteredSlides.length) return;
    lightboxIndex = (index + filteredSlides.length) % filteredSlides.length;
    const item = filteredSlides[lightboxIndex];
    if (lightboxStage) {
      if (item.images && item.images.length) {
        lightboxStage.innerHTML =
          '<div class="lightbox-pair">' +
          item.images.map(function (img) {
            return '<img src="' + img.src + '" alt="' + img.label + '" class="lightbox-img lightbox-img-pair">';
          }).join("") +
          "</div>";
      } else {
        lightboxStage.innerHTML = '<img src="' + item.src + '" alt="' + item.title + '" id="lightbox-img" class="lightbox-img">';
      }
    } else if (lightboxImg) {
      lightboxImg.src = item.src || (item.images && item.images[0] ? item.images[0].src : "");
      lightboxImg.alt = item.title;
    }
    lightboxTitle.textContent = item.title;
    lightboxCaption.textContent = item.fullCaption || item.desc;
    lightboxCounter.textContent = padTwo(lightboxIndex + 1) + " / " + padTwo(filteredSlides.length);
  }

  function openLightbox(index, triggerEl) {
    lastTrigger = triggerEl || document.activeElement;
    stopAutoplayTimer();
    renderLightbox(typeof index === "number" ? index : currentSlide);
    lightbox.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
    const closeBtn = document.getElementById("lightbox-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (lightbox.hasAttribute("hidden")) return;
    lightbox.setAttribute("hidden", "");
    document.body.style.overflow = "";
    if (btnPrevLightbox) btnPrevLightbox.style.display = "";
    if (btnNextLightbox) btnNextLightbox.style.display = "";
    lightboxMode = "gallery";
    startAutoplayTimer();
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  let lightboxMode = "gallery";

  function openSingleLightbox(src, title, caption, triggerEl) {
    lastTrigger = triggerEl || document.activeElement;
    lightboxMode = "single";
    stopAutoplayTimer();
    if (lightboxStage) {
      lightboxStage.innerHTML = '<img src="' + src + '" alt="' + title + '" id="lightbox-img" class="lightbox-img">';
    } else if (lightboxImg) {
      lightboxImg.src = src;
      lightboxImg.alt = title;
    }
    lightboxTitle.textContent = title;
    lightboxCaption.textContent = caption;
    lightboxCounter.textContent = "Sertifikat";
    if (btnPrevLightbox) btnPrevLightbox.style.display = "none";
    if (btnNextLightbox) btnNextLightbox.style.display = "none";
    lightbox.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
    const closeBtn = document.getElementById("lightbox-close");
    if (closeBtn) closeBtn.focus();
  }

  document.querySelectorAll("[data-cert-preview]").forEach(function (el) {
    el.addEventListener("click", function () {
      openSingleLightbox(
        el.getAttribute("data-cert-src"),
        el.getAttribute("data-cert-title"),
        el.getAttribute("data-cert-caption"),
        el
      );
    });
  });

  document.querySelectorAll("[data-lightbox-close]").forEach(function (el) {
    el.addEventListener("click", closeLightbox);
  });

  if (btnPrevLightbox) btnPrevLightbox.addEventListener("click", function () {
    if (lightboxMode === "gallery") renderLightbox(lightboxIndex - 1);
  });
  if (btnNextLightbox) btnNextLightbox.addEventListener("click", function () {
    if (lightboxMode === "gallery") renderLightbox(lightboxIndex + 1);
  });

  document.addEventListener("keydown", function (event) {
    if (lightbox.hasAttribute("hidden")) return;
    if (event.key === "Escape") closeLightbox();
    else if (lightboxMode === "gallery" && event.key === "ArrowLeft") renderLightbox(lightboxIndex - 1);
    else if (lightboxMode === "gallery" && event.key === "ArrowRight") renderLightbox(lightboxIndex + 1);
  });

  // 9. Menu Mobile
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileOverlay = document.getElementById("mobile-overlay");

  function setMobileMenu(open) {
    if (!mobileToggle || !mobileOverlay) return;
    mobileToggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      mobileOverlay.removeAttribute("hidden");
      document.body.style.overflow = "hidden";
    } else {
      mobileOverlay.setAttribute("hidden", "");
      document.body.style.overflow = "";
    }
  }

  if (mobileToggle && mobileOverlay) {
    mobileToggle.addEventListener("click", function () {
      setMobileMenu(mobileOverlay.hasAttribute("hidden"));
    });
    mobileOverlay.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setMobileMenu(false); });
    });
  }

  // 10. Cetak / Simpan PDF & Salin Ringkasan HRD
  ["btn-print-cv", "btn-print-footer"].forEach(function (id) {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener("click", function () { window.print(); });
  });

  const copyBtn = document.getElementById("btn-copy-summary");
  const copyLabel = document.getElementById("copy-summary-label");

  if (copyBtn && copyLabel) {
    copyBtn.addEventListener("click", function () {
      const reset = function () {
        setTimeout(function () { copyLabel.textContent = "Salin Ringkasan HRD"; }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(RECRUITER_SUMMARY).then(function () {
          copyLabel.textContent = "Ringkasan Disalin";
          reset();
        }).catch(function () {
          copyLabel.textContent = "Gagal Menyalin";
          reset();
        });
      } else {
        const helper = document.createElement("textarea");
        helper.value = RECRUITER_SUMMARY;
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        try {
          document.execCommand("copy");
          copyLabel.textContent = "Ringkasan Disalin";
        } catch (err) {
          copyLabel.textContent = "Gagal Menyalin";
        }
        document.body.removeChild(helper);
        reset();
      }
    });
  }

  // 11. Scroll Reveal Choreography
  const revealEls = Array.from(document.querySelectorAll(".reveal-item"));
  if ("IntersectionObserver" in window && revealEls.length) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });

    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }
})();
