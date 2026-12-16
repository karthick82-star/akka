/* =========================================================
   CINEMATIC GALAXY SPARKLE INTRO & PORTFOLIO CONTROLLER
   ========================================================= */

const CONFIG = {
  personName: "SAVITHA",
  subtitle: "PORTFOLIO",
  portraitSrc: "profile.jpg",
  introStorageKey: "sparklePortfolioIntroPlayed"
};

(function () {
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  /* -------------------------------------------------------
     1. PERSISTENT BACKGROUND STARFIELD (PORTFOLIO)
     ------------------------------------------------------- */
  const bgCanvas = document.getElementById("bg-stars-canvas");
  const bgCtx = bgCanvas.getContext("2d");
  let bgStars = [];
  let bgW = window.innerWidth;
  let bgH = window.innerHeight;

  function initBgStars() {
    bgW = window.innerWidth;
    bgH = window.innerHeight;
    bgCanvas.width = Math.floor(bgW * DPR);
    bgCanvas.height = Math.floor(bgH * DPR);
    bgCtx.setTransform(DPR, 0, 0, DPR, 0, 0);

    const count = Math.min(140, Math.floor((bgW * bgH) / 11000));
    bgStars = Array.from({ length: count }, () => ({
      x: Math.random() * bgW,
      y: Math.random() * bgH,
      r: Math.random() * 1.5 + 0.4,
      vy: -Math.random() * 0.18 - 0.04,
      vx: (Math.random() - 0.5) * 0.1,
      blue: Math.random() > 0.65,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.025 + 0.01
    }));
  }

  function renderBgStars() {
    bgCtx.clearRect(0, 0, bgW, bgH);
    for (const s of bgStars) {
      s.x += s.vx;
      s.y += s.vy;
      s.phase += s.speed;
      if (s.y < -5) s.y = bgH + 5;
      if (s.x < -5) s.x = bgW + 5;
      if (s.x > bgW + 5) s.x = -5;

      const a = 0.25 + 0.7 * Math.abs(Math.sin(s.phase));
      bgCtx.beginPath();
      bgCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      bgCtx.fillStyle = s.blue ? `rgba(186, 230, 253, ${a})` : `rgba(255, 255, 255, ${a})`;
      bgCtx.fill();
    }
    requestAnimationFrame(renderBgStars);
  }

  initBgStars();
  window.addEventListener("resize", initBgStars);
  requestAnimationFrame(renderBgStars);

  /* -------------------------------------------------------
     2. INTRO STAGE & PORTFOLIO TRANSITION
     ------------------------------------------------------- */
  const introStage = document.getElementById("intro-stage");
  const introCanvas = document.getElementById("intro-canvas");
  const ctx = introCanvas.getContext("2d");
  const portfolioSite = document.getElementById("portfolio-site");
  const btnSkip = document.getElementById("btn-skip-intro");
  const btnReplay = document.getElementById("btn-replay-intro");

  const portraitSource = window.PROFILE_DATA_URI || CONFIG.portraitSrc;
  document.getElementById("nav-brand").textContent = CONFIG.personName;
  document.getElementById("hero-name").textContent = CONFIG.personName;
  document.getElementById("hero-portrait").src = portraitSource;

  function roundRectPath(c, x, y, w, h, r) {
    if (typeof c.roundRect === "function") {
      c.roundRect(x, y, w, h, r);
    } else {
      c.moveTo(x + r, y);
      c.lineTo(x + w - r, y);
      c.quadraticCurveTo(x + w, y, x + w, y + r);
      c.lineTo(x + w, y + h - r);
      c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      c.lineTo(x + r, y + h);
      c.quadraticCurveTo(x, y + h, x, y + h - r);
      c.lineTo(x, y + r);
      c.quadraticCurveTo(x, y, x + r, y);
    }
  }

  let width = window.innerWidth;
  let height = window.innerHeight;
  let introRunning = false;
  let startTime = 0;
  let rafId = null;

  let ambientParticles = [];
  let nameParticles = [];
  let portraitParticles = [];
  let portraitRect = { x: 0, y: 0, size: 300 };
  let loadedImg = null;

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function drawFourPointStar(x, y, radius, color, alpha) {
    const inner = radius * 0.24;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.lineTo(inner, -inner);
    ctx.lineTo(radius, 0);
    ctx.lineTo(inner, inner);
    ctx.lineTo(0, radius);
    ctx.lineTo(-inner, inner);
    ctx.lineTo(-radius, 0);
    ctx.lineTo(-inner, -inner);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function resizeIntro() {
    width = window.innerWidth;
    height = window.innerHeight;
    introCanvas.width = Math.floor(width * DPR);
    introCanvas.height = Math.floor(height * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    buildAmbientParticles();
    buildNameParticles();
    if (loadedImg) buildPortraitParticles(loadedImg);
  }

  function buildAmbientParticles() {
    const maxCount = Math.min(240, Math.floor((width * height) / 6000));
    ambientParticles = Array.from({ length: maxCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -Math.random() * 0.35 - 0.08,
      r: Math.random() * 1.8 + 0.5,
      isStar: Math.random() < 0.25,
      isBlue: Math.random() < 0.38,
      appearAt: (i / maxCount) * 1.9, // Gradually increase particle count
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.04 + 0.015
    }));
  }

  // Sample each letter separately for letter-by-letter particle reveal
  function buildNameParticles() {
    const off = document.createElement("canvas");
    off.width = width;
    off.height = height;
    const octx = off.getContext("2d");

    const letters = CONFIG.personName.split("");
    const fontSize = Math.min(width * 0.13, 96);
    octx.font = `700 ${fontSize}px "Cinzel", Georgia, serif`;
    octx.textBaseline = "middle";
    octx.textAlign = "left";

    const letterSpacing = fontSize * 0.16;
    const widths = letters.map((ch) => octx.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + letterSpacing * (letters.length - 1);
    let cursorX = (width - totalW) / 2;
    const centerY = height * 0.47;

    const gap = width < 640 ? 3 : 3;
    const particles = [];

    letters.forEach((ch, idx) => {
      octx.clearRect(0, 0, width, height);
      octx.fillStyle = "#ffffff";
      octx.fillText(ch, cursorX, centerY);

      const minX = Math.max(0, Math.floor(cursorX - 4));
      const maxX = Math.min(width, Math.ceil(cursorX + widths[idx] + 4));
      const minY = Math.max(0, Math.floor(centerY - fontSize * 0.7));
      const maxY = Math.min(height, Math.ceil(centerY + fontSize * 0.7));
      const imgData = octx.getImageData(0, 0, width, height).data;

      for (let y = minY; y < maxY; y += gap) {
        for (let x = minX; x < maxX; x += gap) {
          if (imgData[(y * width + x) * 4 + 3] > 140) {
            particles.push({
              sx: width / 2 + (Math.random() - 0.5) * width * 0.7,
              sy: centerY + (Math.random() - 0.5) * height * 0.55,
              tx: x,
              ty: y,
              letterIdx: idx,
              size: Math.random() * 1.4 + 0.8,
              isStar: Math.random() < 0.14,
              isBlue: Math.random() < 0.28,
              phase: Math.random() * Math.PI * 2
            });
          }
        }
      }

      cursorX += widths[idx] + letterSpacing;
    });

    nameParticles = particles;
    window.__nameLetterCount = letters.length;
    window.__nameCenterY = centerY;
    window.__nameFontSize = fontSize;
  }

  // Sample original uploaded portrait with true RGB colors
  function buildPortraitParticles(img) {
    const isMobile = width < 640;
    const size = Math.min(width * (isMobile ? 0.74 : 0.42), height * 0.54, 360);
    const px = (width - size) / 2;
    const py = (height - size) / 2;
    portraitRect = { x: px, y: py, size };

    const off = document.createElement("canvas");
    const s = Math.floor(size);
    off.width = s;
    off.height = s;
    const octx = off.getContext("2d");

    const aspect = img.width / img.height;
    let dw = s;
    let dh = s;
    let dx = 0;
    let dy = 0;
    if (aspect > 1) {
      dw = s * aspect;
      dx = (s - dw) / 2;
    } else {
      dh = s / aspect;
      dy = (s - dh) * 0.22;
    }
    octx.drawImage(img, dx, dy, dw, dh);

    const data = octx.getImageData(0, 0, s, s).data;
    const gap = isMobile ? 4 : 3;
    const particles = [];

    for (let y = 0; y < s; y += gap) {
      for (let x = 0; x < s; x += gap) {
        const i = (y * s + x) * 4;
        particles.push({
          sx: Math.random() * width,
          sy: Math.random() * height,
          tx: px + x,
          ty: py + y,
          r: data[i],
          g: data[i + 1],
          b: data[i + 2],
          swirl: (Math.random() - 0.5) * 180,
          size: gap * 0.72,
          delay: Math.random() * 0.28,
          isBlueSpark: Math.random() < 0.25
        });
      }
    }

    portraitParticles = particles;
  }

  function finishIntro() {
    if (!introRunning) return;
    introRunning = false;
    if (rafId) cancelAnimationFrame(rafId);

    sessionStorage.setItem(CONFIG.introStorageKey, "1");
    introStage.classList.add("hidden");
    portfolioSite.classList.add("visible");
  }

  function renderIntro(now) {
    if (!introRunning) return;
    const t = (now - startTime) / 1000; // Seconds elapsed

    ctx.clearRect(0, 0, width, height);

    // Phase 1: Soft cinematic blue-white light burst (1.1s -> 2.7s)
    if (t > 1.0 && t < 3.4) {
      const burstP = clamp01((t - 1.0) / 1.8);
      const radius = burstP * Math.max(width, height) * 0.42;
      const alpha = Math.sin(burstP * Math.PI) * 0.34;
      const grad = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, radius);
      grad.addColorStop(0, `rgba(224, 242, 254, ${alpha})`);
      grad.addColorStop(0.45, `rgba(96, 165, 250, ${alpha * 0.55})`);
      grad.addColorStop(1, "rgba(2, 4, 10, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    // Ambient twinkling galaxy dust & stars
    for (const a of ambientParticles) {
      if (t < a.appearAt) continue;
      a.x += a.vx;
      a.y += a.vy;
      a.phase += a.speed;
      if (a.y < -8) a.y = height + 8;
      if (a.x < -8) a.x = width + 8;
      if (a.x > width + 8) a.x = -8;

      const fadeIn = clamp01((t - a.appearAt) / 0.8);
      const twinkle = (0.3 + 0.7 * Math.abs(Math.sin(a.phase))) * fadeIn;
      const color = a.isBlue ? "#bae6fd" : "#ffffff";

      if (a.isStar) {
        drawFourPointStar(a.x, a.y, a.r * 3.1, color, twinkle);
      } else {
        ctx.fillStyle = a.isBlue ? `rgba(186, 230, 253, ${twinkle})` : `rgba(255, 255, 255, ${twinkle})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Phase 2: Letter-by-letter particle name reveal (1.5s -> 4.9s)
    if (t >= 1.5 && t <= 5.2) {
      const scatterOut = t > 4.2 ? clamp01((t - 4.2) / 0.9) : 0;
      const totalLetters = window.__nameLetterCount || 7;

      for (const p of nameParticles) {
        const letterStart = 1.5 + (p.letterIdx / totalLetters) * 1.55;
        const gather = easeOutCubic(clamp01((t - letterStart) / 0.95));
        if (gather <= 0.01) continue;

        const x = p.sx + (p.tx - p.sx) * gather + (Math.random() - 0.5) * scatterOut * 90;
        const y = p.sy + (p.ty - p.sy) * gather - scatterOut * 65;
        p.phase += 0.05;
        const alpha = gather * (1 - scatterOut) * (0.7 + 0.3 * Math.sin(p.phase));

        if (p.isStar) {
          drawFourPointStar(x, y, p.size * 2.2, p.isBlue ? "#bae6fd" : "#ffffff", alpha);
        } else {
          ctx.fillStyle = p.isBlue ? `rgba(186, 230, 253, ${alpha})` : `rgba(255, 255, 255, ${alpha})`;
          ctx.fillRect(x, y, p.size, p.size);
        }
      }

      // PORTFOLIO subtitle underneath
      const subAlpha = clamp01((t - 2.9) / 0.7) * (1 - scatterOut);
      if (subAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = subAlpha;
        ctx.fillStyle = "#bae6fd";
        ctx.textAlign = "center";
        ctx.font = `500 ${Math.max(12, Math.round((window.__nameFontSize || 64) * 0.22))}px "Plus Jakarta Sans", sans-serif`;
        const subY = (window.__nameCenterY || height * 0.47) + (window.__nameFontSize || 64) * 0.85;
        ctx.fillText(CONFIG.subtitle.split("").join("  "), width / 2, subY);
        ctx.restore();
      }
    }

    // Phase 3: Thousands of white particles gather into original portrait (4.5s -> 8.8s)
    if (t >= 4.5 && loadedImg) {
      const { x: px, y: py, size } = portraitRect;
      const gatherGlobal = clamp01((t - 4.5) / 2.4);

      // Subtle blue-white halo behind portrait
      const haloAlpha = easeInOutCubic(gatherGlobal) * 0.48;
      const halo = ctx.createRadialGradient(
        px + size / 2,
        py + size / 2,
        size * 0.2,
        px + size / 2,
        py + size / 2,
        size * 0.78
      );
      halo.addColorStop(0, `rgba(186, 230, 253, ${haloAlpha})`);
      halo.addColorStop(0.55, `rgba(59, 130, 246, ${haloAlpha * 0.45})`);
      halo.addColorStop(1, "rgba(2, 4, 10, 0)");
      ctx.fillStyle = halo;
      ctx.fillRect(px - size * 0.4, py - size * 0.4, size * 1.8, size * 1.8);

      // Particle convergence with smooth white -> true RGB color morph
      const clarityBlend = clamp01((t - 6.3) / 1.2);
      if (clarityBlend < 1) {
        for (const p of portraitParticles) {
          const lp = easeInOutCubic(clamp01((gatherGlobal - p.delay) / (1 - p.delay)));
          const arc = Math.sin(lp * Math.PI) * p.swirl;
          const x = p.sx + (p.tx - p.sx) * lp + arc * 0.35;
          const y = p.sy + (p.ty - p.sy) * lp - arc * 0.2;

          const startR = p.isBlueSpark ? 186 : 255;
          const startG = p.isBlueSpark ? 230 : 255;
          const startB = 255;
          const colorMix = clamp01((lp - 0.45) / 0.55);
          const r = Math.round(startR + (p.r - startR) * colorMix);
          const g = Math.round(startG + (p.g - startG) * colorMix);
          const b = Math.round(startB + (p.b - startB) * colorMix);

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.35 + 0.65 * lp})`;
          ctx.fillRect(x, y, p.size, p.size);
        }
      }

      // Preserve 100% original face, skin tone, hairstyle & clothing cleanly inside rounded frame
      if (clarityBlend > 0.01) {
        ctx.save();
        ctx.globalAlpha = easeInOutCubic(clarityBlend);
        const radius = 26;
        ctx.beginPath();
        roundRectPath(ctx, px, py, size, size, radius);
        ctx.clip();

        const aspect = loadedImg.width / loadedImg.height;
        let dw = size;
        let dh = size;
        let dx = px;
        let dy = py;
        if (aspect > 1) {
          dw = size * aspect;
          dx = px + (size - dw) / 2;
        } else {
          dh = size / aspect;
          dy = py + (size - dh) * 0.22;
        }
        ctx.drawImage(loadedImg, dx, dy, dw, dh);
        ctx.restore();

        // Crisp subtle border around portrait
        ctx.save();
        ctx.globalAlpha = easeInOutCubic(clarityBlend) * 0.55;
        ctx.strokeStyle = "#bae6fd";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        roundRectPath(ctx, px, py, size, size, radius);
        ctx.stroke();
        ctx.restore();
      }
    }

    // End intro and transition smoothly into main portfolio
    if (t >= 9.0) {
      finishIntro();
      return;
    }

    rafId = requestAnimationFrame(renderIntro);
  }

  function startIntro() {
    introStage.classList.remove("hidden");
    portfolioSite.classList.remove("visible");
    resizeIntro();
    introRunning = true;
    startTime = performance.now();
    rafId = requestAnimationFrame(renderIntro);
  }

  btnSkip.addEventListener("click", finishIntro);
  btnReplay.addEventListener("click", () => {
    sessionStorage.removeItem(CONFIG.introStorageKey);
    window.scrollTo({ top: 0, behavior: "instant" });
    startIntro();
  });

  window.addEventListener("resize", () => {
    if (introRunning) resizeIntro();
  });

  // Load portrait and play intro only on initial load
  const img = new Image();
  const launch = () => {
    let alreadyPlayed = false;
    try {
      alreadyPlayed = sessionStorage.getItem(CONFIG.introStorageKey) === "1";
    } catch (_) {}

    if (alreadyPlayed) {
      introStage.classList.add("hidden");
      portfolioSite.classList.add("visible");
    } else {
      startIntro();
    }
  };
  img.onload = () => {
    loadedImg = img;
    launch();
  };
  img.onerror = launch;
  img.src = portraitSource;
})();
