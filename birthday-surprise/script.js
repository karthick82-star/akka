/* =========================================================
   CENTRAL CONFIGURATION OBJECT (EDITABLE)
   Customize her name, date of birth, photo paths, and texts here.
   ========================================================= */
const CONFIG = {
  // Login credentials (Name check is case-insensitive)
  sisterName: "Savitha",
  sisterDob: "2004-12-17", // Format: YYYY-MM-DD

  // Configurable media paths
  sisterPhoto: "images/sister.png",
  musicPath: "audio/birthday-music.mp3",

  // Stage 1: Login
  loginTitle: "A Little Surprise Is Waiting For You ❤️",
  loginSubtitle: "Only the birthday girl can unlock what's inside.",

  // Stage 2: Relationship options & emotional responses
  relationshipTitle: "Who Am I To You? ❤️",
  relationshipMessages: {
    brother: "And I'll always be the brother who protects you and teases you forever! ❤️",
    bestfriend: "The best kind of best friend—the one who knows all your secrets and still loves you! 🌟",
    partner: "Partners in crime since day one... and our adventures are just getting started! 🤫✨",
    everything: "You mean the whole world to me too, little sister. Always and forever! 💖"
  },

  // Stage 3: Start Surprise
  introTitle: "Are You Ready For Something Special?",
  introButton: "START THE SURPRISE ✨",

  // Stage 4: Her Name
  nameSubtext: "Today is not just another day... It's the day someone very special was born.",

  // Stage 5: Her Photo
  photoQuote: "Some people make life beautiful just by being in it. You are one of them. ❤️",

  // Stage 6: Cake
  cakeHeading: "Make a Wish, Birthday Girl! 🎂",
  cakeWishResult: "May all your dreams come true! ✨🎂",

  // Stage 7: Nine Beautiful Memories
  memoriesHeading: "Open This... I Have Something Special For You 💌",
  memories: [
    { src: "images/photo1.jpg", caption: "That sweet smile and endless sister-brother vibes ❤️" },
    { src: "images/photo2.jpg", caption: "Silly fights, hair-pulling drama, and unconditional love 😂" },
    { src: "images/photo3.jpg", caption: "Unfiltered laughter that makes every day brighter ✨" },
    { src: "images/photo4.jpg", caption: "Sharing snacks and teasing each other non-stop 😋" },
    { src: "images/photo5.jpg", caption: "Terrace sunsets and memories I'll treasure forever 🌅" },
    { src: "images/photo6.jpg", caption: "Blessed moments together—always standing by each other 🙏❤️" },
    { src: "images/photo7.jpg", caption: "Goofy video calls even when we're miles apart 🐶📱" },
    { src: "images/photo8.jpg", caption: "No filter, pure madness, and the funniest faces ever 😂" },
    { src: "images/photo9.jpg", caption: "Always smiling on the phone—my forever little sister 💖" }
  ],
  memoriesFinalNote: "Image quality may be low, but our bond is unforgettable ❤️",

  // Stage 8: Fingerprint Promise
  promiseHeading: "One Last Thing... Can You Make A Promise? ❤️",
  promiseInstruction: "Place your finger on the fingerprint and hold it...",
  promiseLines: [
    "Promise me something, sister...",
    "You will always stay my little sister.",
    "No matter how far life takes us, never forget your brother.",
    "We may fight, argue, tease and annoy each other...",
    "But our bond will never change.",
    "You are stuck with me forever! 😂❤️",
    "Don't even think about replacing your brother!",
    "Official Agreement: Lifetime Sister Membership. Non-refundable. No cancellation allowed! 😂",
    "Deal? Forever and Always? ❤️",
    "YOUR BROTHER WILL ALWAYS BE THERE FOR YOU."
  ],

  // Stage 9: Crying Teddy & Handwritten Letter
  teddySadHeading: "Hey... Why Are You Crying? 🥺",
  teddyHappyHeading: "There's That Beautiful Smile! 🧸💖",
  letterParagraphs: [
    "My Dearest Sister ❤️",
    "I may not say it every day, but you are one of the most precious people in my life.",
    "Thank you for all the memories, silly fights, laughter and beautiful moments.",
    "No matter how much we fight, you will always have a special place in my heart.",
    "I promise to annoy you, tease you, support you and stand beside you whenever you need me.",
    "Never stop smiling.",
    "You deserve all the happiness in this world.",
    "I LOVE YOU, SISTER! ❤️",
    "Forever your annoying brother!"
  ],

  // Stage 10: Final Surprise – Santa
  santaEyebrow: "ONE LAST QUESTION... 🎁",
  santaHeading: "WHAT IS YOUR BIRTHDAY WISH?",
  santaFinalTitle: "Happy Birthday, My Dear Sister! ❤️",
  santaBadge: "I AM YOUR SANTA 🎅",
  santaPromiseCopy: "Your wish is my command. Keep smiling, keep shining and never stop dreaming!"
};

/* =========================================================
   MUSIC ENGINE (MP3 + WEB AUDIO MUSIC-BOX FALLBACK)
   ========================================================= */
class BirthdayMusicPlayer {
  constructor(audioEl, toggleBtn, iconEl, labelEl) {
    this.audioEl = audioEl;
    this.toggleBtn = toggleBtn;
    this.iconEl = iconEl;
    this.labelEl = labelEl;
    this.isMuted = false;
    this.isPlaying = false;
    this.useSynth = false;
    this.synthTimer = null;
    this.audioCtx = null;

    this.toggleBtn.addEventListener("click", () => this.toggle());
  }

  async start() {
    this.toggleBtn.classList.remove("hidden");
    this.isPlaying = true;
    this.isMuted = false;
    this.updateUI();

    try {
      this.audioEl.volume = 0.45;
      await this.audioEl.play();
      if (this.audioEl.duration && !Number.isNaN(this.audioEl.duration) && this.audioEl.duration > 1) {
        this.useSynth = false;
        return;
      }
    } catch (_) {
      // Fallback to gentle synthesized music box below
    }

    this.audioEl.pause();
    this.useSynth = true;
    this.startMusicBoxSynth();
  }

  startMusicBoxSynth() {
    if (this.synthTimer) clearInterval(this.synthTimer);
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.audioCtx) this.audioCtx = new AudioCtx();
    if (this.audioCtx.state === "suspended") this.audioCtx.resume();

    // Gentle Happy Birthday melody frequencies (Hz)
    const melody = [
      261.63, 261.63, 293.66, 261.63, 349.23, 329.63, 0,
      261.63, 261.63, 293.66, 261.63, 392.0, 349.23, 0,
      261.63, 261.63, 523.25, 440.0, 349.23, 329.63, 293.66, 0,
      466.16, 466.16, 440.0, 349.23, 392.0, 349.23, 0
    ];
    let step = 0;

    const playNote = (freq) => {
      if (!freq || this.isMuted || !this.isPlaying) return;
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.075, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.7);
    };

    playNote(melody[step++ % melody.length]);
    this.synthTimer = setInterval(() => {
      playNote(melody[step++ % melody.length]);
    }, 520);
  }

  toggle() {
    this.isMuted = !this.isMuted;
    this.audioEl.muted = this.isMuted;
    if (this.audioCtx) {
      if (this.isMuted) this.audioCtx.suspend();
      else this.audioCtx.resume();
    }
    this.updateUI();
  }

  stop() {
    this.isPlaying = false;
    this.audioEl.pause();
    this.audioEl.currentTime = 0;
    if (this.synthTimer) {
      clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
    this.toggleBtn.classList.add("hidden");
  }

  updateUI() {
    this.iconEl.textContent = this.isMuted ? "🔇" : "🔊";
    this.labelEl.textContent = this.isMuted ? "Muted" : "Music On";
  }
}

/* =========================================================
   APPLICATION INITIALIZATION & INTERACTIONS
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  // Apply CONFIG texts & paths
  document.getElementById("login-title").textContent = CONFIG.loginTitle;
  document.getElementById("login-subtitle").textContent = CONFIG.loginSubtitle;
  document.getElementById("relationship-title").textContent = CONFIG.relationshipTitle;
  document.getElementById("intro-title").textContent = CONFIG.introTitle;
  document.querySelector("#btn-start-surprise .btn-text").textContent = CONFIG.introButton;
  document.getElementById("name-subtext").textContent = CONFIG.nameSubtext;
  document.getElementById("sister-main-photo").src = window.PROFILE_DATA_URI || CONFIG.sisterPhoto;
  document.getElementById("photo-quote").textContent = CONFIG.photoQuote;
  document.getElementById("cake-heading").textContent = CONFIG.cakeHeading;
  document.getElementById("cake-wish-result").textContent = CONFIG.cakeWishResult;
  document.getElementById("memories-heading").textContent = CONFIG.memoriesHeading;
  document.getElementById("promise-heading").textContent = CONFIG.promiseHeading;
  document.getElementById("promise-instruction").textContent = CONFIG.promiseInstruction;
  document.getElementById("teddy-heading").textContent = CONFIG.teddySadHeading;
  document.getElementById("santa-eyebrow").textContent = CONFIG.santaEyebrow;
  document.getElementById("santa-heading").textContent = CONFIG.santaHeading;

  const bgMusic = document.getElementById("bg-music");
  bgMusic.querySelector("source").src = CONFIG.musicPath;
  bgMusic.load();

  // Initialize Global Particle Engines
  const bgSparkles = new window.ParticleSystems.BgSparklesEngine(
    document.getElementById("bg-sparkles-canvas")
  );
  const nameEngine = new window.ParticleSystems.NameParticleEngine(
    document.getElementById("name-particle-canvas"),
    CONFIG.sisterName
  );
  new window.ParticleSystems.PhotoSparklesEngine(
    document.getElementById("photo-sparkles-canvas")
  );
  const cakeEffects = new window.ParticleSystems.CakeEffectsEngine(
    document.getElementById("cake-effects-canvas")
  );
  const santaConfetti = new window.ParticleSystems.SantaConfettiEngine(
    document.getElementById("santa-confetti-canvas")
  );
  const sparkleIntroEl = document.getElementById("cinematic-sparkle-intro");
  const btnSkipSparkleIntro = document.getElementById("btn-skip-sparkle-intro");

  function enterStoryFromGalaxyIntro() {
    sparkleIntroEl.classList.add("fade-out");
    storyMain.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "instant" });
    nameEngine.setName(CONFIG.sisterName);
    nameEngine.start();

    setTimeout(() => {
      sparkleIntroEl.classList.add("hidden");
      sparkleIntroEl.classList.remove("fade-out");
    }, 900);
  }

  const galaxyIntro = new window.ParticleSystems.GalaxySparkleIntroEngine(
    document.getElementById("intro-galaxy-canvas"),
    CONFIG.sisterName,
    "BIRTHDAY SURPRISE",
    CONFIG.sisterPhoto,
    enterStoryFromGalaxyIntro
  );

  btnSkipSparkleIntro.addEventListener("click", () => {
    galaxyIntro.stop();
    enterStoryFromGalaxyIntro();
  });

  const musicPlayer = new BirthdayMusicPlayer(
    bgMusic,
    document.getElementById("audio-toggle"),
    document.getElementById("audio-icon"),
    document.getElementById("audio-label")
  );

  // Stage References
  const stageLogin = document.getElementById("stage-login");
  const stageRel = document.getElementById("stage-relationship");
  const stageIntro = document.getElementById("stage-intro");
  const storyMain = document.getElementById("story-main");
  const overlay = document.getElementById("cinematic-overlay");

  function switchFullscreenStage(fromEl, toEl) {
    fromEl.style.opacity = "0";
    setTimeout(() => {
      fromEl.classList.remove("active");
      toEl.classList.add("active");
      requestAnimationFrame(() => {
        toEl.style.opacity = "1";
      });
    }, 550);
  }

  /* -------------------------------------------------------
     STAGE 1: LOGIN VALIDATION
     ------------------------------------------------------- */
  const loginForm = document.getElementById("login-form");
  const loginCard = document.querySelector(".login-card");
  const loginError = document.getElementById("login-error");
  const inputName = document.getElementById("input-name");
  const inputDob = document.getElementById("input-dob");

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const enteredName = inputName.value.trim().toLowerCase();
    const expectedName = CONFIG.sisterName.trim().toLowerCase();
    const enteredDob = inputDob.value.trim();

    if (enteredName === expectedName && enteredDob === CONFIG.sisterDob) {
      loginError.textContent = "";
      bgSparkles.triggerBurst(window.innerWidth / 2, window.innerHeight / 2, 70);
      switchFullscreenStage(stageLogin, stageRel);
    } else {
      loginError.textContent = "Hmm... That doesn't match the birthday girl's details! 💫";
      loginCard.classList.remove("shake");
      void loginCard.offsetWidth;
      loginCard.classList.add("shake");
    }
  });

  /* -------------------------------------------------------
     STAGE 2: RELATIONSHIP QUESTION
     ------------------------------------------------------- */
  const relationCards = document.querySelectorAll(".relation-card");
  const relationMsg = document.getElementById("relation-message");
  const heartsBurst = document.getElementById("hearts-burst");
  let relationLocked = false;
  let selectedRelation = "";

  function spawnHeartsBurst() {
    heartsBurst.innerHTML = "";
    const icons = ["❤️", "💖", "💕", "✨", "🩷"];
    for (let i = 0; i < 18; i++) {
      const span = document.createElement("span");
      span.className = "burst-heart";
      span.textContent = icons[i % icons.length];
      span.style.setProperty("--tx", `${(Math.random() - 0.5) * 260}px`);
      span.style.setProperty("--ty", `${-Math.random() * 160 - 40}px`);
      span.style.setProperty("--rot", `${(Math.random() - 0.5) * 60}deg`);
      heartsBurst.appendChild(span);
    }
  }

  relationCards.forEach((card) => {
    card.addEventListener("click", () => {
      if (relationLocked) return;
      relationLocked = true;

      relationCards.forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");

      const key = card.dataset.relation;
      selectedRelation = key;
      relationMsg.textContent = CONFIG.relationshipMessages[key] || "";
      relationMsg.classList.add("visible");
      spawnHeartsBurst();

      if (window.BirthdayFirebase) {
        window.BirthdayFirebase.saveEvent("relationship_selected", {
          name: CONFIG.sisterName,
          choice: key
        });
      }

      setTimeout(() => {
        switchFullscreenStage(stageRel, stageIntro);
      }, 2200);
    });
  });

  /* -------------------------------------------------------
     STAGE 3: START SURPRISE CINEMATIC TRANSITION + GALAXY INTRO
     ------------------------------------------------------- */
  const btnStartSurprise = document.getElementById("btn-start-surprise");
  btnStartSurprise.addEventListener("click", () => {
    overlay.classList.add("active");
    bgSparkles.triggerBurst(window.innerWidth / 2, window.innerHeight / 2, 120);
    musicPlayer.start();

    setTimeout(() => {
      stageIntro.classList.remove("active");
      sparkleIntroEl.classList.remove("hidden", "fade-out");
      galaxyIntro.start();

      setTimeout(() => {
        overlay.classList.remove("active");
      }, 450);
    }, 1150);
  });

  /* -------------------------------------------------------
     SCROLL REVEALS & PARALLAX (STAGES 4–10)
     ------------------------------------------------------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
        }
      });
    },
    { threshold: 0.16 }
  );

  document.querySelectorAll(".scroll-reveal").forEach((el) => revealObserver.observe(el));

  const parallaxStage = document.getElementById("photo-parallax-stage");
  window.addEventListener(
    "scroll",
    () => {
      if (storyMain.classList.contains("hidden")) return;
      const rect = parallaxStage.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const offset = (rect.top + rect.height / 2 - viewportCenter) * 0.08;
      parallaxStage.style.transform = `translateY(${offset.toFixed(1)}px)`;
    },
    { passive: true }
  );

  /* -------------------------------------------------------
     STAGE 6: BIRTHDAY CAKE & CANDLES
     ------------------------------------------------------- */
  const btnBlowCandles = document.getElementById("btn-blow-candles");
  const candlesRow = document.getElementById("candles-row");
  const sectionCake = document.getElementById("section-cake");
  const cakeWishResult = document.getElementById("cake-wish-result");
  let candlesBlown = false;

  btnBlowCandles.addEventListener("click", () => {
    if (candlesBlown) return;
    candlesBlown = true;

    candlesRow.classList.add("blown");
    cakeEffects.blowOut();

    setTimeout(() => {
      sectionCake.classList.add("lit-celebration");
      cakeWishResult.classList.remove("hidden");
      btnBlowCandles.classList.add("hidden");
    }, 750);
  });

  /* -------------------------------------------------------
     STAGE 7: ENVELOPE & NINE MEMORIES GALLERY
     ------------------------------------------------------- */
  const btnOpenMemories = document.getElementById("btn-open-memories");
  const envelope3d = document.getElementById("envelope-3d");
  const envelopeStage = document.getElementById("envelope-stage");
  const memoriesGallery = document.getElementById("memories-gallery");
  const memoriesFinalNote = document.getElementById("memories-final-note");
  memoriesFinalNote.textContent = CONFIG.memoriesFinalNote;
  let memoriesOpened = false;

  // Build 9 memory cards from CONFIG
  function renderMemories() {
    memoriesGallery.innerHTML = "";
    CONFIG.memories.forEach((mem) => {
      const card = document.createElement("article");
      card.className = "memory-card";
      card.innerHTML = `
        <div class="memory-img-wrap">
          <img src="${mem.src}" alt="${mem.caption}" loading="lazy" />
        </div>
        <p class="memory-caption">${mem.caption}</p>
      `;
      memoriesGallery.appendChild(card);
    });
  }
  renderMemories();

  btnOpenMemories.addEventListener("click", () => {
    if (memoriesOpened) return;
    memoriesOpened = true;
    envelope3d.classList.add("open");

    setTimeout(() => {
      envelopeStage.style.opacity = "0";
      envelopeStage.style.transform = "scale(0.95)";
      setTimeout(() => {
        envelopeStage.classList.add("hidden");
        memoriesGallery.classList.remove("hidden");
        const cards = memoriesGallery.querySelectorAll(".memory-card");
        cards.forEach((card, idx) => {
          setTimeout(() => card.classList.add("revealed"), idx * 220);
        });
        setTimeout(() => {
          memoriesFinalNote.classList.remove("hidden");
          requestAnimationFrame(() => memoriesFinalNote.classList.add("visible"));
        }, cards.length * 220 + 180);
      }, 500);
    }, 1150);
  });

  /* -------------------------------------------------------
     STAGE 8: FINGERPRINT INTERACTION – SISTER PROMISE
     ------------------------------------------------------- */
  const fpBtn = document.getElementById("fingerprint-btn");
  const progressCircle = document.getElementById("scan-progress-circle");
  const scanStatus = document.getElementById("scan-status");
  const promiseLinesEl = document.getElementById("promise-lines");
  const circumference = 2 * Math.PI * 72; // 452.39
  let scanProgress = 0;
  let scanInterval = null;
  let scanCompleted = false;

  function updateProgressRing(pct) {
    const offset = circumference - (pct / 100) * circumference;
    progressCircle.style.strokeDashoffset = offset;
    scanStatus.textContent = `${Math.round(pct)}%`;
  }

  function revealPromiseLines() {
    promiseLinesEl.innerHTML = "";
    CONFIG.promiseLines.forEach((line, idx) => {
      const p = document.createElement("p");
      p.className = "promise-line";
      if (idx === CONFIG.promiseLines.length - 1) {
        p.classList.add("final-promise");
      }
      p.textContent = line;
      promiseLinesEl.appendChild(p);
      setTimeout(() => p.classList.add("visible"), idx * 420);
    });
  }

  function startScan(e) {
    if (scanCompleted) return;
    if (e.cancelable) e.preventDefault();
    fpBtn.classList.add("scanning");
    clearInterval(scanInterval);

    scanInterval = setInterval(() => {
      scanProgress = Math.min(100, scanProgress + 2.4);
      updateProgressRing(scanProgress);
      if (scanProgress >= 100) {
        clearInterval(scanInterval);
        scanCompleted = true;
        fpBtn.classList.remove("scanning");
        fpBtn.classList.add("completed");
        progressCircle.style.stroke = "#ffd97d";
        scanStatus.textContent = "PROMISE SEALED ❤️";
        bgSparkles.triggerBurst(window.innerWidth / 2, window.innerHeight / 2, 70);
        revealPromiseLines();
      }
    }, 45);
  }

  function stopScan() {
    if (scanCompleted) return;
    fpBtn.classList.remove("scanning");
    clearInterval(scanInterval);
    scanInterval = setInterval(() => {
      scanProgress = Math.max(0, scanProgress - 3.5);
      updateProgressRing(scanProgress);
      if (scanProgress <= 0) clearInterval(scanInterval);
    }, 30);
  }

  fpBtn.addEventListener("pointerdown", startScan);
  fpBtn.addEventListener("pointerup", stopScan);
  fpBtn.addEventListener("pointerleave", stopScan);
  fpBtn.addEventListener("pointercancel", stopScan);

  /* -------------------------------------------------------
     STAGE 9: CRYING TEDDY BEAR & HANDWRITTEN LETTER
     ------------------------------------------------------- */
  const btnStopCrying = document.getElementById("btn-stop-crying");
  const teddyBear = document.getElementById("teddy-bear");
  const sectionTeddy = document.getElementById("section-teddy");
  const teddyHeading = document.getElementById("teddy-heading");
  const teddyHeartsLayer = document.getElementById("teddy-hearts-layer");
  const letterWrapper = document.getElementById("letter-wrapper");
  const handwrittenLetter = document.getElementById("handwritten-letter");
  const letterBody = document.getElementById("letter-body");
  let teddyCheered = false;

  function renderLetter() {
    letterBody.innerHTML = "";
    CONFIG.letterParagraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      letterBody.appendChild(p);
    });
  }
  renderLetter();

  function spawnTeddyHearts() {
    const icons = ["❤️", "💖", "🧸", "✨", "🩷"];
    for (let i = 0; i < 16; i++) {
      setTimeout(() => {
        const h = document.createElement("span");
        h.className = "floating-heart";
        h.textContent = icons[i % icons.length];
        h.style.left = `${15 + Math.random() * 70}%`;
        teddyHeartsLayer.appendChild(h);
        setTimeout(() => h.remove(), 3500);
      }, i * 160);
    }
  }

  btnStopCrying.addEventListener("click", () => {
    if (teddyCheered) return;
    teddyCheered = true;

    teddyBear.classList.remove("sad");
    teddyBear.classList.add("happy");
    sectionTeddy.classList.add("happy-mode");
    teddyHeading.textContent = CONFIG.teddyHappyHeading;
    btnStopCrying.classList.add("hidden");
    spawnTeddyHearts();

    setTimeout(() => {
      letterWrapper.classList.remove("hidden");
      requestAnimationFrame(() => {
        handwrittenLetter.classList.add("unfolded");
      });
    }, 900);
  });

  /* -------------------------------------------------------
     STAGE 10: FINAL SURPRISE – I AM YOUR SANTA & REPLAY
     ------------------------------------------------------- */
  const wishForm = document.getElementById("wish-form");
  const wishInput = document.getElementById("wish-input");
  const santaReveal = document.getElementById("santa-reveal");
  const giftBox3d = document.getElementById("gift-box-3d");
  const displayedWishText = document.getElementById("displayed-wish-text");
  const btnReplay = document.getElementById("btn-replay");

  wishForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const wish = wishInput.value.trim();
    if (!wish) return;

    wishForm.classList.add("hidden");
    santaReveal.classList.remove("hidden");
    displayedWishText.textContent = `"${wish}"`;

    if (window.BirthdayFirebase) {
      window.BirthdayFirebase.saveWish(wish, CONFIG.sisterName, selectedRelation);
    }

    setTimeout(() => {
      giftBox3d.classList.add("opened");
      santaConfetti.explodeWish();
      bgSparkles.triggerBurst(window.innerWidth / 2, window.innerHeight / 2, 110);
    }, 280);
  });

  btnReplay.addEventListener("click", () => {
    overlay.classList.add("active");
    setTimeout(() => {
      musicPlayer.stop();
      nameEngine.stop();
      galaxyIntro.stop();
      sparkleIntroEl.classList.add("hidden");
      sparkleIntroEl.classList.remove("fade-out");
      storyMain.classList.add("hidden");

      // Reset Login & Relation & Intro
      inputName.value = "";
      inputDob.value = "";
      loginError.textContent = "";
      relationLocked = false;
      relationCards.forEach((c) => c.classList.remove("selected"));
      relationMsg.classList.remove("visible");
      relationMsg.textContent = "";

      // Reset Cake
      candlesBlown = false;
      candlesRow.classList.remove("blown");
      sectionCake.classList.remove("lit-celebration");
      cakeWishResult.classList.add("hidden");
      btnBlowCandles.classList.remove("hidden");

      // Reset Memories
      memoriesOpened = false;
      envelope3d.classList.remove("open");
      envelopeStage.classList.remove("hidden");
      envelopeStage.style.opacity = "1";
      envelopeStage.style.transform = "none";
      memoriesGallery.classList.add("hidden");
      memoriesFinalNote.classList.add("hidden");
      memoriesFinalNote.classList.remove("visible");
      renderMemories();

      // Reset Fingerprint
      scanCompleted = false;
      scanProgress = 0;
      clearInterval(scanInterval);
      fpBtn.classList.remove("scanning", "completed");
      progressCircle.style.stroke = "";
      updateProgressRing(0);
      promiseLinesEl.innerHTML = "";

      // Reset Teddy & Letter
      teddyCheered = false;
      teddyBear.classList.remove("happy");
      teddyBear.classList.add("sad");
      sectionTeddy.classList.remove("happy-mode");
      teddyHeading.textContent = CONFIG.teddySadHeading;
      btnStopCrying.classList.remove("hidden");
      letterWrapper.classList.add("hidden");
      handwrittenLetter.classList.remove("unfolded");

      // Reset Santa
      wishInput.value = "";
      wishForm.classList.remove("hidden");
      santaReveal.classList.add("hidden");
      giftBox3d.classList.remove("opened");

      // Show Login
      stageRel.classList.remove("active");
      stageIntro.classList.remove("active");
      stageLogin.classList.add("active");
      stageLogin.style.opacity = "1";
      window.scrollTo({ top: 0, behavior: "instant" });

      setTimeout(() => overlay.classList.remove("active"), 450);
    }, 900);
  });
});
