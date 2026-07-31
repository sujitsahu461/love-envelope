/* =====================================================================
   LOVE ENVELOPE — script.js
   Organized in clear sections so it's easy to re-theme / extend.
   Sections: 1) Config  2) Ambient background  3) Cursor & parallax
             4) Audio (chime + ambient pad, synthesized — no external files)
             5) Envelope open sequence  6) Letter typewriter reveal
             7) Replay
===================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------
     1) CONFIG — swap copy / timings here without touching logic below
  ------------------------------------------------------------------ */
  const LETTER_PARAGRAPHS = [
    "Some people come into your life quietly and somehow rearrange everything for the better — that's exactly what you did to mine.",
    "Every little thing about you, the way you laugh at your own jokes before finishing them, the way you care so fiercely for the people you love, has become my favorite part of every single day.",
    "On this Girlfriend's Day, I just want you to know that you are not just my girlfriend, Tanu — you are my favorite person, my calm in the chaos, and my happiest \"what if\" turned into the best \"what is.\"",
    "Thank you for choosing me, again and again, on the easy days and the hard ones. I promise to keep choosing you back, in every version of us that's still to come."
  ];
  const TYPE_SPEED_MS = 18;        // ms per character for typewriter
  const PARA_GAP_MS   = 260;       // pause between paragraphs

  const isMobile = matchMedia("(hover: none), (max-width: 640px)").matches;

  /* ------------------------------------------------------------------
     2) AMBIENT BACKGROUND — floating hearts, petals, light particles
  ------------------------------------------------------------------ */
  const heartsLayer = document.getElementById("floatingHearts");
  const petalsLayer = document.getElementById("rosePetals");

  function spawnHeart(){
    const el = document.createElement("div");
    el.className = "f-heart";
    el.textContent = "❤";
    const size = 10 + Math.random() * 18;
    el.style.left = Math.random() * 100 + "vw";
    el.style.fontSize = size + "px";
    el.style.setProperty("--dx", (Math.random() * 80 - 40) + "px");
    el.style.setProperty("--rot", (Math.random() * 240 - 120) + "deg");
    el.style.setProperty("--s", (0.6 + Math.random() * 0.8).toFixed(2));
    const dur = 10 + Math.random() * 10;
    el.style.animationDuration = dur + "s";
    heartsLayer.appendChild(el);
    setTimeout(() => el.remove(), dur * 1000 + 200);
  }

  function spawnPetal(){
    const el = document.createElement("div");
    el.className = "petal";
    el.style.left = Math.random() * 100 + "vw";
    el.style.setProperty("--dx", (Math.random() * 140 - 70) + "px");
    el.style.setProperty("--rot", (Math.random() * 360) + "deg");
    const dur = 9 + Math.random() * 8;
    el.style.animationDuration = dur + "s";
    petalsLayer.appendChild(el);
    setTimeout(() => el.remove(), dur * 1000 + 200);
  }

  function spawnFlower(){
    const el = document.createElement("div");
    el.className = "f-flower";
    const symbols = ["💐", "🌹", "🌸", "🌷", "🌺"];
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    const size = 12 + Math.random() * 18;
    el.style.left = Math.random() * 100 + "vw";
    el.style.fontSize = size + "px";
    el.style.setProperty("--dx", (Math.random() * 100 - 50) + "px");
    el.style.setProperty("--rot", (Math.random() * 360) + "deg");
    el.style.setProperty("--s", (0.5 + Math.random() * 0.7).toFixed(2));
    const dur = 12 + Math.random() * 10;
    el.style.animationDuration = dur + "s";
    heartsLayer.appendChild(el);
    setTimeout(() => el.remove(), dur * 1000 + 200);
  }

  // seed a few immediately, then keep a gentle steady trickle
  for (let i = 0; i < 6; i++) setTimeout(spawnHeart, i * 500);
  for (let i = 0; i < 4; i++) setTimeout(spawnPetal, i * 900);
  for (let i = 0; i < 3; i++) setTimeout(spawnFlower, i * 1200);
  setInterval(spawnHeart, isMobile ? 2600 : 1700);
  setInterval(spawnPetal, isMobile ? 3400 : 2200);
  setInterval(spawnFlower, isMobile ? 4000 : 2800);

  // soft floating light particles on canvas — cheap, GPU-friendly
  const canvas = document.getElementById("particleCanvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvas(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
  }
  function initParticles(){
    const count = isMobile ? 26 : 55;
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: 0.6 + Math.random() * 1.8,
      vy: -(0.06 + Math.random() * 0.14),
      vx: (Math.random() - 0.5) * 0.06,
      a: 0.15 + Math.random() * 0.35,
      tw: Math.random() * Math.PI * 2
    }));
  }
  function tickParticles(){
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of particles){
      p.y += p.vy; p.x += p.vx; p.tw += 0.02;
      if (p.y < -10) p.y = innerHeight + 10;
      if (p.x < -10) p.x = innerWidth + 10;
      if (p.x > innerWidth + 10) p.x = -10;
      const flicker = p.a * (0.7 + 0.3 * Math.sin(p.tw));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(247, 217, 222, ${flicker})`;
      ctx.shadowColor = "rgba(232,180,200,0.6)";
      ctx.shadowBlur = 6;
      ctx.fill();
    }
    requestAnimationFrame(tickParticles);
  }
  resizeCanvas(); initParticles(); tickParticles();
  addEventListener("resize", () => { resizeCanvas(); initParticles(); });

  /* ------------------------------------------------------------------
     3) CURSOR GLOW + MOUSE PARALLAX ON THE ENVELOPE
  ------------------------------------------------------------------ */
  const cursorGlow = document.getElementById("cursorGlow");
  const envelopeWrap = document.getElementById("envelopeWrap");
  const envelope = document.getElementById("envelope");

  if (!isMobile){
    addEventListener("pointermove", (e) => {
      gsap.to(cursorGlow, { x: e.clientX, y: e.clientY, duration: 0.5, ease: "power2.out" });

      const rect = envelopeWrap.getBoundingClientRect();
      const relX = (e.clientX - (rect.left + rect.width / 2)) / rect.width;
      const relY = (e.clientY - (rect.top + rect.height / 2)) / rect.height;
      if (Math.abs(relX) < 3 && Math.abs(relY) < 3 && !envelope.classList.contains("opened")){
        gsap.to(envelope, {
          rotateY: relX * 10,
          rotateX: -relY * 10,
          duration: 0.6,
          ease: "power2.out",
          overwrite: "auto"
        });
      }
    });
  }

  /* ------------------------------------------------------------------
     4) AUDIO ENGINE & CONTROL — Mobile friendly audio unlocking & playback
  ------------------------------------------------------------------ */
  let audioCtx = null;
  let padNodes = null;
  let isMusicPlaying = false;
  const musicToggleBtn = document.getElementById("musicToggle");
  const bgMusic = document.getElementById("bgMusic");

  function ensureAudioCtx(){
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function updateMusicToggleUI(playing){
    isMusicPlaying = playing;
    if (musicToggleBtn){
      if (playing){
        musicToggleBtn.classList.add("playing");
        musicToggleBtn.setAttribute("aria-label", "Pause background music");
      } else {
        musicToggleBtn.classList.remove("playing");
        musicToggleBtn.setAttribute("aria-label", "Play background music");
      }
    }
  }

  function playOpenChime(){
    try {
      const ctx = ensureAudioCtx();
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6 — gentle arpeggio
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const t = now + i * 0.14;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 1.2);
      });
    } catch(e) {
      console.warn("Chime playback error:", e);
    }
  }

  function startAmbientPad(){
    try {
      const ctx = ensureAudioCtx();
      if (padNodes) return;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 2.5);
      master.connect(ctx.destination);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 900;
      filter.connect(master);

      const freqs = [261.63, 329.63, 392.0]; // soft C major triad
      const oscs = freqs.map((f) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = f;
        osc.connect(filter);
        osc.start();
        return osc;
      });

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.07;
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain).connect(filter.frequency);
      lfo.start();

      padNodes = { master, oscs, lfo };
      updateMusicToggleUI(true);
    } catch(e) {
      console.warn("Ambient pad playback error:", e);
    }
  }

  function stopAmbientPad(){
    if (!padNodes) return;
    try {
      const ctx = audioCtx;
      if (ctx) padNodes.master.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
      setTimeout(() => {
        if (padNodes){
          padNodes.oscs.forEach((o) => o.stop());
          padNodes.lfo.stop();
          padNodes = null;
        }
      }, 1100);
    } catch(e) {
      padNodes = null;
    }
  }

  function playMusic(){
    if (bgMusic && bgMusic.getAttribute("src")){
      bgMusic.volume = 0.5;
      const promise = bgMusic.play();
      if (promise !== undefined){
        promise.then(() => {
          updateMusicToggleUI(true);
        }).catch((err) => {
          console.warn("HTML5 audio playback blocked/failed, attempting fallback synth:", err);
          startAmbientPad();
        });
      } else {
        updateMusicToggleUI(true);
      }
    } else {
      startAmbientPad();
    }
  }

  function pauseMusic(){
    if (bgMusic && !bgMusic.paused){
      bgMusic.pause();
    }
    stopAmbientPad();
    updateMusicToggleUI(false);
  }

  function toggleMusic(){
    if (isMusicPlaying || (bgMusic && !bgMusic.paused)){
      pauseMusic();
    } else {
      playMusic();
    }
  }

  function primeAudioOnGesture(){
    if (bgMusic && bgMusic.paused){
      bgMusic.load();
    }
    if (window.AudioContext || window.webkitAudioContext){
      ensureAudioCtx();
    }
  }

  const unlockEvents = ["touchstart", "touchend", "click", "pointerdown"];
  function handleFirstGesture(){
    primeAudioOnGesture();
    unlockEvents.forEach(evt => document.removeEventListener(evt, handleFirstGesture));
  }
  unlockEvents.forEach(evt => document.addEventListener(evt, handleFirstGesture, { passive: true }));

  if (musicToggleBtn){
    musicToggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMusic();
    });
  }

  /* ------------------------------------------------------------------
     5) ENVELOPE OPEN SEQUENCE
  ------------------------------------------------------------------ */
  const stage       = document.getElementById("stage");
  const envelopeGlow = document.getElementById("envelopeGlow");
  const flap        = document.getElementById("envelopeFlap");
  const seal        = document.getElementById("seal");
  const paper       = document.getElementById("paper");
  const paperPhotoFrame = document.getElementById("paperPhotoFrame");
  const envelopePhoto = document.getElementById("envelopePhoto");
  const closingPhoto = document.getElementById("closingPhoto");
  const closingPhotoFrame = document.getElementById("closingPhotoFrame");
  const promptText  = document.getElementById("promptText");
  const letterScene = document.getElementById("letterScene");
  const letterSheet = document.getElementById("letterSheet");
  const openBtn     = document.getElementById("openBtn");
  const passwordModal = document.getElementById("passwordModal");
  const passwordInput = document.getElementById("passwordInput");
  const passwordSubmit = document.getElementById("passwordSubmit");
  const passwordCancel = document.getElementById("passwordCancel");
  const passwordError = document.getElementById("passwordError");
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.hidden = true;
  document.body.appendChild(fileInput);

  function useSelectedPhoto(file){
    if (!file) return;
    const photoCard = envelopePhoto.closest(".paper-photo");
    const closingCard = closingPhoto?.closest(".closing-photo");
    const objectUrl = URL.createObjectURL(file);
    if (envelopePhoto){
      envelopePhoto.src = objectUrl;
      photoCard?.classList.remove("missing");
    }
    if (closingPhoto){
      closingPhoto.src = objectUrl;
      closingCard?.classList.remove("missing");
    }
    const releaseUrl = () => URL.revokeObjectURL(objectUrl);
    if (envelopePhoto) envelopePhoto.onload = releaseUrl;
    if (closingPhoto) closingPhoto.onload = releaseUrl;
  }

  function openPhotoPicker(){
    fileInput.click();
  }

  fileInput.addEventListener("change", () => {
    const file = fileInput.files && fileInput.files[0];
    if (file) useSelectedPhoto(file);
  });

  if (paperPhotoFrame) {
    paperPhotoFrame.addEventListener("click", openPhotoPicker);
    paperPhotoFrame.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " "){
        event.preventDefault();
        openPhotoPicker();
      }
    });
  }

  let hasOpened = false;

  function showPasswordModal(){
    if (!passwordModal) return;
    passwordError.textContent = "";
    passwordInput.value = "";
    passwordModal.classList.add("visible");
    passwordModal.setAttribute("aria-hidden", "false");
    setTimeout(() => passwordInput.focus(), 0);
  }

  function hidePasswordModal(){
    if (!passwordModal) return;
    passwordModal.classList.remove("visible");
    passwordModal.setAttribute("aria-hidden", "true");
  }

  function submitPassword(){
    const entered = passwordInput.value.trim();
    if (entered !== "2311"){
      passwordError.textContent = "Wrong password";
      passwordInput.focus();
      passwordInput.select();
      return;
    }
    hidePasswordModal();
    beginOpenSequence();
  }

  function heartBurst(originEl, count = 22){
    const rect = originEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    for (let i = 0; i < count; i++){
      const el = document.createElement("div");
      el.className = "burst-heart";
      el.textContent = "❤";
      el.style.left = cx + "px";
      el.style.top = cy + "px";
      el.style.fontSize = (14 + Math.random() * 16) + "px";
      el.style.color = Math.random() > 0.5 ? "var(--rose-deep)" : "var(--gold)";
      document.body.appendChild(el);

      const angle = Math.random() * Math.PI * 2;
      const dist = 120 + Math.random() * 260;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 60;

      gsap.to(el, {
        x: dx, y: dy,
        rotation: (Math.random() - 0.5) * 240,
        opacity: 0,
        scale: 0.3 + Math.random() * 0.6,
        duration: 1.4 + Math.random() * 0.8,
        ease: "power2.out",
        onComplete: () => el.remove()
      });
    }
  }

  function beginOpenSequence(){
    if (hasOpened) return;
    hasOpened = true;

    // Trigger audio playback (with mobile gesture authorization)
    playMusic();
    playOpenChime();

    envelopeGlow.classList.add("active");
    openBtn.setAttribute("disabled", "true");

    const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

    // envelope reacts to the click first
    tl.to(envelope, { scale: 1.06, duration: 0.35, ease: "power2.out" })
      // seal cracks & disappears
      .add(() => seal.classList.add("cracked"), "-=0.05")
      // flap swings open (CSS handles the rotateX transition)
      .add(() => envelope.classList.add("opened"), "+=0.05")
      .to(envelope, { scale: 1.0, duration: 0.5 }, "-=0.4")
      // heart burst right as the flap opens
      .add(() => heartBurst(envelope, isMobile ? 16 : 26), "-=0.7")
      // paper rises out of the envelope
      .to(paper, {
        opacity: 1, y: "-70%", scale: 1.08,
        duration: 1.1, ease: "power3.out"
      }, "-=0.5")
      // fade the prompt text away
      .to(promptText, { opacity: 0, y: 10, duration: 0.5 }, "-=0.9")
      // camera "zoom" — the whole stage pushes forward and dissolves
      .to(stage, { scale: 1.18, filter: "blur(14px)", opacity: 0, duration: 1.0, ease: "power2.in" }, "-=0.35")
      .add(() => {
        stage.classList.add("stage-exit");
        letterScene.classList.add("visible");
        letterScene.setAttribute("aria-hidden", "false");
      })
      .to(letterSheet, { opacity: 1, duration: 0.1 })
      .add(() => letterSheet.classList.add("unfolded"))
      .add(revealLetter, "+=0.3");
  }

  function requestOpen(){
    if (hasOpened) return;
    showPasswordModal();
  }

  envelope.addEventListener("click", requestOpen);
  openBtn.addEventListener("click", requestOpen);
  passwordSubmit.addEventListener("click", submitPassword);
  passwordCancel.addEventListener("click", hidePasswordModal);
  passwordInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") submitPassword();
    if (event.key === "Escape") hidePasswordModal();
  });

  /* ------------------------------------------------------------------
     6) LETTER REVEAL — fade-in kicker/title, then typewriter paragraphs,
        then signature + final note, with sparkles sprinkled in
  ------------------------------------------------------------------ */
  const letterBody = document.getElementById("letterBody");
  const letterSignature = document.getElementById("letterSignature");
  const finalNote = document.getElementById("finalNote");
  const replayBtn = document.getElementById("replayBtn");
  const closingPhotoWrap = document.querySelector(".closing-photo-wrap");
  const sparklesLayer = document.getElementById("sparkles");

  function spawnSparkle(){
    const el = document.createElement("div");
    el.className = "spark";
    el.style.left = Math.random() * 100 + "%";
    el.style.top = Math.random() * 100 + "%";
    el.style.animationDelay = (Math.random() * 2) + "s";
    sparklesLayer.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }
  let sparkleInterval = null;

  function typeParagraph(container, text){
    return new Promise((resolve) => {
      const p = document.createElement("p");
      p.className = "letter-para";
      const cursor = document.createElement("span");
      cursor.className = "type-cursor";
      container.appendChild(p);

      gsap.to(p, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "power2.out" });

      let i = 0;
      p.appendChild(cursor);
      const timer = setInterval(() => {
        cursor.before(document.createTextNode(text[i]));
        i++;
        if (i >= text.length){
          clearInterval(timer);
          cursor.remove();
          resolve();
        }
      }, TYPE_SPEED_MS);
    });
  }

  async function revealLetter(){
    const kicker = document.querySelector(".letter-kicker");
    const title = document.querySelector(".letter-title");

    gsap.to(kicker, { opacity: 1, duration: 0.8 });
    await wait(300);
    gsap.to(title, { opacity: 1, duration: 0.9, ease: "power2.out" });
    await wait(600);

    sparkleInterval = setInterval(spawnSparkle, 350);

    for (const para of LETTER_PARAGRAPHS){
      await typeParagraph(letterBody, para);
      await wait(PARA_GAP_MS);
    }

    await wait(200);
    gsap.to(letterSignature, { opacity: 1, y: 0, duration: 1, ease: "power2.out" });
    await wait(900);
    gsap.to(finalNote, { opacity: 1, scale: 1, duration: 0.9, ease: "back.out(1.6)" });
    heartBurst(finalNote, 14);
    await wait(400);
    if (closingPhotoWrap) {
      gsap.to(closingPhotoWrap, { opacity: 1, y: 0, duration: 1, ease: "power2.out" });
    }
    await wait(500);
    gsap.to(replayBtn, { opacity: 1, duration: 0.6 });
  }

  function wait(ms){ return new Promise((r) => setTimeout(r, ms)); }

  /* ------------------------------------------------------------------
     7) REPLAY — reset everything back to the opening scene
  ------------------------------------------------------------------ */
  function resetExperience(){
    if (sparkleInterval) clearInterval(sparkleInterval);
    pauseMusic();
    if (bgMusic){
      bgMusic.currentTime = 0;
    }

    letterScene.classList.remove("visible");
    letterSheet.classList.remove("unfolded");
    letterBody.innerHTML = "";
    [".letter-kicker", ".letter-title"].forEach((sel) => gsap.set(document.querySelector(sel), { opacity: 0 }));
    gsap.set(letterSignature, { opacity: 0, y: 12 });
    gsap.set(finalNote, { opacity: 0, scale: 0.9 });
    if (closingPhotoWrap) gsap.set(closingPhotoWrap, { opacity: 0, y: 15 });
    gsap.set(replayBtn, { opacity: 0 });
    gsap.set(letterSheet, { opacity: 0 });

    envelope.classList.remove("opened");
    seal.classList.remove("cracked");
    envelopeGlow.classList.remove("active");
    gsap.set(paper, { opacity: 0, y: "0%", scale: 0.88 });
    gsap.set(promptText, { opacity: 1, y: 0 });
    gsap.set(stage, { scale: 1, filter: "blur(0px)", opacity: 1 });
    stage.classList.remove("stage-exit");
    openBtn.removeAttribute("disabled");

    hasOpened = false;
  }

  replayBtn.addEventListener("click", resetExperience);
})();
