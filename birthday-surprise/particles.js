/* =========================================================
   CANVAS PARTICLE ENGINES – SPARKLES, NAME, SMOKE & CONFETTI
   ========================================================= */

window.ParticleSystems = (function () {
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvas(canvas, width, height) {
    const w = width || canvas.clientWidth || window.innerWidth;
    const h = height || canvas.clientHeight || window.innerHeight;
    canvas.width = Math.floor(w * DPR);
    canvas.height = Math.floor(h * DPR);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    return { ctx, w, h };
  }

  /* -------------------------------------------------------
     1. GLOBAL WHITE SPARKLES & STARFIELD
     ------------------------------------------------------- */
  class BgSparklesEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.particles = [];
      this.bursts = [];
      this.w = 0;
      this.h = 0;
      this.init();
      window.addEventListener("resize", () => this.init());
      this.animate();
    }

    init() {
      const sized = resizeCanvas(this.canvas, window.innerWidth, window.innerHeight);
      this.ctx = sized.ctx;
      this.w = sized.w;
      this.h = sized.h;

      const count = Math.min(180, Math.floor((this.w * this.h) / 9000));
      this.particles = Array.from({ length: count }, () => ({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        r: Math.random() * 2.1 + 0.5,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -Math.random() * 0.35 - 0.08,
        alpha: Math.random() * 0.7 + 0.2,
        twinkleSpeed: Math.random() * 0.03 + 0.01,
        phase: Math.random() * Math.PI * 2
      }));
    }

    triggerBurst(x = this.w / 2, y = this.h / 2, count = 75) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5.2 + 1.2;
        this.bursts.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: Math.random() * 2.6 + 1,
          alpha: 1,
          decay: Math.random() * 0.018 + 0.01
        });
      }
    }

    animate() {
      const { ctx, w, h } = this;
      ctx.clearRect(0, 0, w, h);

      for (const p of this.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.twinkleSpeed;

        if (p.y < -10) p.y = h + 10;
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        const a = p.alpha * (0.55 + 0.45 * Math.sin(p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${a})`;
        ctx.shadowBlur = p.r * 5;
        ctx.shadowColor = "rgba(255, 255, 255, 0.9)";
        ctx.fill();
      }

      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const b = this.bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.97;
        b.vy *= 0.97;
        b.alpha -= b.decay;
        if (b.alpha <= 0) {
          this.bursts.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${b.alpha})`;
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#ffffff";
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      requestAnimationFrame(() => this.animate());
    }
  }

  /* -------------------------------------------------------
     2. HER NAME – WHITE SPARKLE PARTICLE FORMATION
     ------------------------------------------------------- */
  class NameParticleEngine {
    constructor(canvas, nameText) {
      this.canvas = canvas;
      this.nameText = nameText || "Princess";
      this.particles = [];
      this.dust = [];
      this.explosions = [];
      this.pointer = { x: -9999, y: -9999, active: false };
      this.scatterMode = false;
      this.running = false;
      this.bindPointer();
      window.addEventListener("resize", () => {
        if (this.running) this.buildNameParticles();
      });
    }

    setName(name) {
      this.nameText = name || "Princess";
      if (this.running) this.buildNameParticles();
    }

    bindPointer() {
      const updatePos = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        this.pointer.x = clientX - rect.left;
        this.pointer.y = clientY - rect.top;
        this.pointer.active = true;
      };
      this.canvas.addEventListener("pointermove", updatePos);
      this.canvas.addEventListener("touchmove", updatePos, { passive: true });
      this.canvas.addEventListener("pointerleave", () => {
        this.pointer.active = false;
      });
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.buildNameParticles();

      // Periodic scatter & reform + sparkle explosions
      this.cycleTimer = setInterval(() => {
        this.scatterMode = true;
        this.spawnExplosion();
        setTimeout(() => {
          this.scatterMode = false;
        }, 1250);
      }, 6500);

      this.animate();
    }

    stop() {
      this.running = false;
      if (this.cycleTimer) clearInterval(this.cycleTimer);
    }

    buildNameParticles() {
      const sized = resizeCanvas(this.canvas);
      this.ctx = sized.ctx;
      this.w = sized.w;
      this.h = sized.h;

      const off = document.createElement("canvas");
      off.width = this.w;
      off.height = this.h;
      const octx = off.getContext("2d");

      const fontSize = Math.min(this.w * 0.19, 165);
      octx.fillStyle = "#ffffff";
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.font = `700 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
      octx.fillText(this.nameText, this.w / 2, this.h / 2);

      const imgData = octx.getImageData(0, 0, this.w, this.h).data;
      const gap = this.w < 600 ? 4 : 5;
      const targets = [];

      for (let y = 0; y < this.h; y += gap) {
        for (let x = 0; x < this.w; x += gap) {
          const alpha = imgData[(y * this.w + x) * 4 + 3];
          if (alpha > 140) {
            targets.push({ x, y });
          }
        }
      }

      this.particles = targets.map((t) => ({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        tx: t.x,
        ty: t.y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        size: Math.random() * 1.9 + 0.9,
        ease: Math.random() * 0.045 + 0.055,
        floatOffset: Math.random() * Math.PI * 2
      }));

      // Ambient glowing white dust
      this.dust = Array.from({ length: 140 }, () => ({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        r: Math.random() * 2 + 0.5,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        alpha: Math.random() * 0.6 + 0.15
      }));

      this.spawnExplosion();
    }

    spawnExplosion() {
      if (!this.particles.length) return;
      for (let k = 0; k < 3; k++) {
        const origin = this.particles[Math.floor(Math.random() * this.particles.length)];
        for (let i = 0; i < 28; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = Math.random() * 3.8 + 0.8;
          this.explosions.push({
            x: origin.tx,
            y: origin.ty,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            r: Math.random() * 2.2 + 0.8,
            alpha: 1
          });
        }
      }
    }

    animate() {
      if (!this.running) return;
      const { ctx, w, h } = this;
      ctx.clearRect(0, 0, w, h);

      const now = performance.now() * 0.002;

      // White dust
      for (const d of this.dust) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0) d.x = w;
        if (d.x > w) d.x = 0;
        if (d.y < 0) d.y = h;
        if (d.y > h) d.y = 0;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${d.alpha})`;
        ctx.fill();
      }

      // Letter-forming particles
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "rgba(255, 255, 255, 0.95)";
      ctx.shadowBlur = 10;

      for (const p of this.particles) {
        if (this.scatterMode) {
          p.vx += (Math.random() - 0.5) * 1.1;
          p.vy += (Math.random() - 0.5) * 1.1;
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.94;
          p.vy *= 0.94;
        } else {
          const floatX = Math.sin(now + p.floatOffset) * 1.1;
          const floatY = Math.cos(now + p.floatOffset) * 1.1;
          const dx = p.tx + floatX - p.x;
          const dy = p.ty + floatY - p.y;
          p.vx = p.vx * 0.78 + dx * p.ease;
          p.vy = p.vy * 0.78 + dy * p.ease;

          if (this.pointer.active) {
            const pdx = p.x - this.pointer.x;
            const pdy = p.y - this.pointer.y;
            const dist = Math.hypot(pdx, pdy);
            if (dist < 70 && dist > 0) {
              const force = (70 - dist) / 70;
              p.vx += (pdx / dist) * force * 4.5;
              p.vy += (pdy / dist) * force * 4.5;
            }
          }

          p.x += p.vx;
          p.y += p.vy;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sparkling explosions
      for (let i = this.explosions.length - 1; i >= 0; i--) {
        const e = this.explosions[i];
        e.x += e.vx;
        e.y += e.vy;
        e.alpha -= 0.02;
        if (e.alpha <= 0) {
          this.explosions.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${e.alpha})`;
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      requestAnimationFrame(() => this.animate());
    }
  }

  /* -------------------------------------------------------
     3. PHOTO OVERLAY SPARKLES
     ------------------------------------------------------- */
  class PhotoSparklesEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.particles = [];
      this.init();
      window.addEventListener("resize", () => this.init());
      this.animate();
    }

    init() {
      const sized = resizeCanvas(this.canvas);
      this.ctx = sized.ctx;
      this.w = sized.w;
      this.h = sized.h;

      this.particles = Array.from({ length: 130 }, () => ({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        r: Math.random() * 2.2 + 0.5,
        vy: -Math.random() * 0.45 - 0.1,
        vx: (Math.random() - 0.5) * 0.25,
        phase: Math.random() * Math.PI * 2
      }));
    }

    animate() {
      const { ctx, w, h } = this;
      ctx.clearRect(0, 0, w, h);

      for (const p of this.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += 0.04;
        if (p.y < -5) p.y = h + 5;
        if (p.x < -5) p.x = w + 5;
        if (p.x > w + 5) p.x = -5;

        const a = 0.25 + 0.75 * Math.abs(Math.sin(p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${a})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = "#ffffff";
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      requestAnimationFrame(() => this.animate());
    }
  }

  /* -------------------------------------------------------
     4. CAKE WIND, SMOKE & CELEBRATION SPARKLES
     ------------------------------------------------------- */
  class CakeEffectsEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.wind = [];
      this.smoke = [];
      this.sparkles = [];
      this.init();
      window.addEventListener("resize", () => this.init());
      this.animate();
    }

    init() {
      const sized = resizeCanvas(this.canvas);
      this.ctx = sized.ctx;
      this.w = sized.w;
      this.h = sized.h;
    }

    blowOut() {
      const cx = this.w / 2;
      const cy = this.h * 0.43;

      // Blowing wind streaks from left to right
      for (let i = 0; i < 65; i++) {
        this.wind.push({
          x: cx - 260 - Math.random() * 140,
          y: cy + (Math.random() - 0.5) * 90,
          vx: Math.random() * 9 + 7,
          len: Math.random() * 45 + 22,
          alpha: 0.75
        });
      }

      // Rising smoke from 3 candle wicks
      const wickOffsets = [-40, 0, 40];
      for (let step = 0; step < 36; step++) {
        setTimeout(() => {
          for (const ox of wickOffsets) {
            this.smoke.push({
              x: cx + ox + (Math.random() - 0.5) * 6,
              y: cy - 10,
              vx: (Math.random() - 0.4) * 0.9,
              vy: -(Math.random() * 1.4 + 0.7),
              r: Math.random() * 6 + 4,
              alpha: 0.45
            });
          }
        }, step * 45);
      }

      // Golden celebration sparkles
      for (let i = 0; i < 110; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = Math.random() * 5 + 1.5;
        this.sparkles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.2,
          r: Math.random() * 3 + 1.2,
          color: "255, 255, 255",
          alpha: 1
        });
      }
    }

    animate() {
      const { ctx, w, h } = this;
      ctx.clearRect(0, 0, w, h);

      // Wind
      for (let i = this.wind.length - 1; i >= 0; i--) {
        const b = this.wind[i];
        b.x += b.vx;
        b.alpha -= 0.022;
        if (b.alpha <= 0) {
          this.wind.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x + b.len, b.y);
        ctx.strokeStyle = `rgba(220, 240, 255, ${b.alpha})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Smoke
      for (let i = this.smoke.length - 1; i >= 0; i--) {
        const s = this.smoke[i];
        s.x += s.vx + Math.sin(s.y * 0.04) * 0.4;
        s.y += s.vy;
        s.r += 0.18;
        s.alpha -= 0.0055;
        if (s.alpha <= 0) {
          this.smoke.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(215, 222, 235, ${s.alpha})`;
        ctx.fill();
      }

      // Celebration sparkles
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const p = this.sparkles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.alpha -= 0.012;
        if (p.alpha <= 0) {
          this.sparkles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#ffd97d";
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      requestAnimationFrame(() => this.animate());
    }
  }

  /* -------------------------------------------------------
     5. SANTA GOLDEN & WHITE CONFETTI
     ------------------------------------------------------- */
  class SantaConfettiEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.confetti = [];
      this.ambient = [];
      this.init();
      window.addEventListener("resize", () => this.init());
      this.animate();
    }

    init() {
      const sized = resizeCanvas(this.canvas);
      this.ctx = sized.ctx;
      this.w = sized.w;
      this.h = sized.h;

      this.ambient = Array.from({ length: 90 }, () => ({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        r: Math.random() * 2.2 + 0.6,
        vy: -Math.random() * 0.4 - 0.1,
        gold: false,
        phase: Math.random() * Math.PI * 2
      }));
    }

    explodeWish() {
      const cx = this.w / 2;
      const cy = this.h * 0.52;
      for (let i = 0; i < 160; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = Math.random() * 8 + 2;
        this.confetti.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 3,
          w: Math.random() * 8 + 4,
          h: Math.random() * 5 + 3,
          rot: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.2,
          color: "#ffffff",
          alpha: 1
        });
      }
    }

    animate() {
      const { ctx, w, h } = this;
      ctx.clearRect(0, 0, w, h);

      for (const a of this.ambient) {
        a.y += a.vy;
        a.phase += 0.03;
        if (a.y < -8) a.y = h + 8;
        const alpha = 0.3 + 0.65 * Math.abs(Math.sin(a.phase));
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = a.gold
          ? `rgba(255, 217, 125, ${alpha})`
          : `rgba(255, 255, 255, ${alpha})`;
        ctx.fill();
      }

      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.x += c.vx;
        c.y += c.vy;
        c.vy += 0.12;
        c.vx *= 0.99;
        c.rot += c.vRot;
        c.alpha -= 0.006;

        if (c.alpha <= 0 || c.y > h + 30) {
          this.confetti.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.globalAlpha = c.alpha;
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      requestAnimationFrame(() => this.animate());
    }
  }

  /* -------------------------------------------------------
     6. CINEMATIC GALAXY SPARKLE INTRO (NAME + PHOTO REVEAL)
     ------------------------------------------------------- */
  class GalaxySparkleIntroEngine {
    constructor(canvas, personName, subtitle, portraitSrc, onComplete) {
      this.canvas = canvas;
      this.personName = (personName || "SAVITHA").toUpperCase();
      this.subtitle = subtitle || "BIRTHDAY SURPRISE";
      this.portraitSrc = window.PROFILE_DATA_URI || portraitSrc;
      this.onComplete = onComplete;
      this.running = false;
      this.rafId = null;
      this.loadedImg = null;
      this.ambient = [];
      this.nameParticles = [];
      this.portraitParticles = [];
      this.portraitRect = { x: 0, y: 0, size: 300 };

      this.preloadImage();
      window.addEventListener("resize", () => {
        if (this.running) this.setup();
      });
    }

    preloadImage() {
      const img = new Image();
      img.onload = () => {
        this.loadedImg = img;
        if (this.running) this.buildPortraitParticles(img);
      };
      img.src = this.portraitSrc;
    }

    clamp01(v) {
      return v < 0 ? 0 : v > 1 ? 1 : v;
    }

    easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    roundRectPath(c, x, y, w, h, r) {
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

    drawFourPointStar(x, y, radius, color, alpha) {
      const ctx = this.ctx;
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

    setup() {
      const sized = resizeCanvas(this.canvas, window.innerWidth, window.innerHeight);
      this.ctx = sized.ctx;
      this.w = sized.w;
      this.h = sized.h;

      const maxCount = Math.min(220, Math.floor((this.w * this.h) / 6000));
      this.ambient = Array.from({ length: maxCount }, (_, i) => ({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -Math.random() * 0.35 - 0.08,
        r: Math.random() * 1.8 + 0.5,
        isStar: Math.random() < 0.25,
        isBlue: Math.random() < 0.38,
        appearAt: (i / maxCount) * 1.8,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.04 + 0.015
      }));

      this.buildNameParticles();
      if (this.loadedImg) this.buildPortraitParticles(this.loadedImg);
    }

    buildNameParticles() {
      const off = document.createElement("canvas");
      off.width = this.w;
      off.height = this.h;
      const octx = off.getContext("2d");

      const letters = this.personName.split("");
      const fontSize = Math.min(this.w * 0.13, 96);
      octx.font = `700 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
      octx.textBaseline = "middle";
      octx.textAlign = "left";

      const letterSpacing = fontSize * 0.16;
      const widths = letters.map((ch) => octx.measureText(ch).width);
      const totalW = widths.reduce((a, b) => a + b, 0) + letterSpacing * (letters.length - 1);
      let cursorX = (this.w - totalW) / 2;
      const centerY = this.h * 0.47;

      const gap = 3;
      const particles = [];

      letters.forEach((ch, idx) => {
        octx.clearRect(0, 0, this.w, this.h);
        octx.fillStyle = "#ffffff";
        octx.fillText(ch, cursorX, centerY);

        const minX = Math.max(0, Math.floor(cursorX - 4));
        const maxX = Math.min(this.w, Math.ceil(cursorX + widths[idx] + 4));
        const minY = Math.max(0, Math.floor(centerY - fontSize * 0.7));
        const maxY = Math.min(this.h, Math.ceil(centerY + fontSize * 0.7));
        const imgData = octx.getImageData(0, 0, this.w, this.h).data;

        for (let y = minY; y < maxY; y += gap) {
          for (let x = minX; x < maxX; x += gap) {
            if (imgData[(y * this.w + x) * 4 + 3] > 140) {
              particles.push({
                sx: this.w / 2 + (Math.random() - 0.5) * this.w * 0.7,
                sy: centerY + (Math.random() - 0.5) * this.h * 0.55,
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

      this.nameParticles = particles;
      this.nameLetterCount = letters.length;
      this.nameCenterY = centerY;
      this.nameFontSize = fontSize;
    }

    buildPortraitParticles(img) {
      const isMobile = this.w < 640;
      const size = Math.min(this.w * (isMobile ? 0.78 : 0.46), this.h * 0.62, 420);
      const px = (this.w - size) / 2;
      const py = (this.h - size) / 2;
      this.portraitRect = { x: px, y: py, size };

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
        dy = (s - dh) * 0.14;
      }
      octx.drawImage(img, dx, dy, dw, dh);

      try {
        const imgData = octx.getImageData(0, 0, s, s);
        const data = imgData.data;

        // Flood-fill outer black background from corners -> transparent sticker cutout
        const visited = new Uint8Array(s * s);
        const queue = [0, s - 1, (s - 1) * s, s * s - 1];
        for (const q of queue) visited[q] = 1;

        let head = 0;
        while (head < queue.length) {
          const idx = queue[head++];
          const p4 = idx * 4;
          if (data[p4] < 24 && data[p4 + 1] < 24 && data[p4 + 2] < 24) {
            data[p4 + 3] = 0;
            const x = idx % s;
            const y = (idx - x) / s;
            if (x > 0 && !visited[idx - 1]) { visited[idx - 1] = 1; queue.push(idx - 1); }
            if (x < s - 1 && !visited[idx + 1]) { visited[idx + 1] = 1; queue.push(idx + 1); }
            if (y > 0 && !visited[idx - s]) { visited[idx - s] = 1; queue.push(idx - s); }
            if (y < s - 1 && !visited[idx + s]) { visited[idx + s] = 1; queue.push(idx + s); }
          }
        }
        octx.putImageData(imgData, 0, 0);
        this.stickerCanvas = off;

        const gap = isMobile ? 4 : 3;
        const particles = [];

        for (let y = 0; y < s; y += gap) {
          for (let x = 0; x < s; x += gap) {
            const i = (y * s + x) * 4;
            if (data[i + 3] < 128) continue; // Only sample sticker pixels
            particles.push({
              sx: Math.random() * this.w,
              sy: Math.random() * this.h,
              tx: px + x,
              ty: py + y,
              r: data[i],
              g: data[i + 1],
              b: data[i + 2],
              swirl: (Math.random() - 0.5) * 180,
              size: gap * 0.72,
              delay: Math.random() * 0.28
            });
          }
        }
        this.portraitParticles = particles;
      } catch (_) {
        this.stickerCanvas = null;
        this.portraitParticles = [];
      }
    }

    start() {
      this.setup();
      this.running = true;
      this.startTime = performance.now();
      this.rafId = requestAnimationFrame((now) => this.animate(now));
    }

    stop() {
      this.running = false;
      if (this.rafId) cancelAnimationFrame(this.rafId);
    }

    animate(now) {
      if (!this.running) return;
      const t = (now - this.startTime) / 1000;
      const { ctx, w, h } = this;
      ctx.clearRect(0, 0, w, h);

      // Soft central pure white light burst
      if (t > 0.9 && t < 3.3) {
        const burstP = this.clamp01((t - 0.9) / 1.8);
        const radius = burstP * Math.max(w, h) * 0.42;
        const alpha = Math.sin(burstP * Math.PI) * 0.28;
        const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, radius);
        grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        grad.addColorStop(0.5, `rgba(255, 255, 255, ${alpha * 0.35})`);
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      // Ambient twinkling pure white stars
      for (const a of this.ambient) {
        if (t < a.appearAt) continue;
        a.x += a.vx;
        a.y += a.vy;
        a.phase += a.speed;
        if (a.y < -8) a.y = h + 8;
        if (a.x < -8) a.x = w + 8;
        if (a.x > w + 8) a.x = -8;

        const fadeIn = this.clamp01((t - a.appearAt) / 0.8);
        const twinkle = (0.3 + 0.7 * Math.abs(Math.sin(a.phase))) * fadeIn;
        if (a.isStar) {
          this.drawFourPointStar(a.x, a.y, a.r * 3.0, "#ffffff", twinkle);
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${twinkle})`;
          ctx.beginPath();
          ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Letter-by-letter pure white particle name reveal (1.4s -> 5.0s)
      if (t >= 1.4 && t <= 5.1) {
        const scatterOut = t > 4.1 ? this.clamp01((t - 4.1) / 0.9) : 0;
        const totalLetters = this.nameLetterCount || 7;

        for (const p of this.nameParticles) {
          const letterStart = 1.4 + (p.letterIdx / totalLetters) * 1.5;
          const gather = this.easeOutCubic(this.clamp01((t - letterStart) / 0.9));
          if (gather <= 0.01) continue;

          const x = p.sx + (p.tx - p.sx) * gather + (Math.random() - 0.5) * scatterOut * 90;
          const y = p.sy + (p.ty - p.sy) * gather - scatterOut * 65;
          p.phase += 0.05;
          const alpha = gather * (1 - scatterOut) * (0.7 + 0.3 * Math.sin(p.phase));

          if (p.isStar) {
            this.drawFourPointStar(x, y, p.size * 2.2, "#ffffff", alpha);
          } else {
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            ctx.fillRect(x, y, p.size, p.size);
          }
        }

        const subAlpha = this.clamp01((t - 2.8) / 0.7) * (1 - scatterOut);
        if (subAlpha > 0.01) {
          ctx.save();
          ctx.globalAlpha = subAlpha;
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.font = `500 ${Math.max(12, Math.round((this.nameFontSize || 64) * 0.22))}px "Plus Jakarta Sans", sans-serif`;
          const subY = (this.nameCenterY || h * 0.47) + (this.nameFontSize || 64) * 0.85;
          ctx.fillText(this.subtitle.split("").join("  "), w / 2, subY);
          ctx.restore();
        }
      }

      // White particle convergence -> floating cutout sticker (4.4s -> 8.8s)
      if (t >= 4.4 && this.loadedImg) {
        const { x: px, y: py, size } = this.portraitRect;
        const floatY = Math.sin(t * 2.2) * 7;
        const gatherGlobal = this.clamp01((t - 4.4) / 2.4);

        const haloAlpha = this.easeInOutCubic(gatherGlobal) * 0.32;
        const halo = ctx.createRadialGradient(
          px + size / 2,
          py + size / 2 + floatY,
          size * 0.18,
          px + size / 2,
          py + size / 2 + floatY,
          size * 0.75
        );
        halo.addColorStop(0, `rgba(255, 255, 255, ${haloAlpha})`);
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = halo;
        ctx.fillRect(px - size * 0.4, py - size * 0.4 + floatY, size * 1.8, size * 1.8);

        const clarityBlend = this.clamp01((t - 6.2) / 1.2);
        if (clarityBlend < 1 && this.portraitParticles.length) {
          for (const p of this.portraitParticles) {
            const lp = this.easeInOutCubic(this.clamp01((gatherGlobal - p.delay) / (1 - p.delay)));
            const arc = Math.sin(lp * Math.PI) * p.swirl;
            const x = p.sx + (p.tx - p.sx) * lp + arc * 0.35;
            const y = p.sy + (p.ty + floatY - p.sy) * lp - arc * 0.2;

            const colorMix = this.clamp01((lp - 0.45) / 0.55);
            const r = Math.round(255 + (p.r - 255) * colorMix);
            const g = Math.round(255 + (p.g - 255) * colorMix);
            const b = Math.round(255 + (p.b - 255) * colorMix);

            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.35 + 0.65 * lp})`;
            ctx.fillRect(x, y, p.size, p.size);
          }
        }

        if (clarityBlend > 0.01 && this.stickerCanvas) {
          ctx.save();
          ctx.globalAlpha = this.easeInOutCubic(clarityBlend);
          ctx.shadowColor = "rgba(255, 255, 255, 0.45)";
          ctx.shadowBlur = 24;
          ctx.drawImage(this.stickerCanvas, px, py + floatY, size, size);
          ctx.restore();
        }
      }

      if (t >= 8.8) {
        this.stop();
        if (typeof this.onComplete === "function") this.onComplete();
        return;
      }

      this.rafId = requestAnimationFrame((ts) => this.animate(ts));
    }
  }

  return {
    BgSparklesEngine,
    NameParticleEngine,
    PhotoSparklesEngine,
    CakeEffectsEngine,
    SantaConfettiEngine,
    GalaxySparkleIntroEngine
  };
})();
