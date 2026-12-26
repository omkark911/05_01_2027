const PagePassKey = "05012027";
const LETTER_CONTENT = {
  date: "05/01/2027",
  title: "Happiest Birthday, Salu",
  salutation: "Hello Salu,",
  paragraphs: [
    "I don't know if you will ever get my first letter or not. So I'm sending this, Good use of IPad. Happiest Birthday to the love of my life.",
    "You're the first in your bloodline to create your own life away from home. First in your bloodline to earn at this age. First in your bloodline to earn 1 Lakh/month. First female in your bloodline to go out and build it on her own. I am super proud to be your MAN.",
    "You always showed me how to do the right things. I love you the way you are. I promise I will keep you just as you are now. I will never be the reason for you to change.",
    "I always loved you as a husband, protected you as a father, enjoyed every moment as friends, and cared for you as a mother. I will be your all-in-one human forever.",
    "You started your B.Tech with me. Graduated with me. I saw your first day at your job. On that day, I just felt like a parent—how my Cutu grew up so fast.",
    "I have fallen in love with the most beautiful soul I've ever met. I promise to give you all the love, laughs, joy, happiness, and every success you deserve in life.",
  ],
  closing: "Happiest Birthday, Beautiful",
  signature: "Forever Your Man",
  postscript:
    "P.S. Carry your lantern to the bottom of the page—there is a hidden seal waiting in the dark.",
  btnIlluminate: "Illuminate the Page",
  btnDarken: "Return to Darkness",
};

/* ==========================================================================
           APPLICATION LOGIC: RENDERING, LANTERN PHYSICS, SPOTLIGHT & EMBERS
           ========================================================================== */
(function () {
  // 1. Populate the parchment letter from LETTER_CONTENT
  function renderLetter() {
    document.getElementById("letter-date").textContent = LETTER_CONTENT.date;
    document.getElementById("letter-title").textContent = LETTER_CONTENT.title;
    document.getElementById("letter-salutation").textContent =
      LETTER_CONTENT.salutation;

    const bodyContainer = document.getElementById("letter-body");
    bodyContainer.innerHTML = "";
    LETTER_CONTENT.paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      bodyContainer.appendChild(p);
    });

    document.getElementById("letter-closing").textContent =
      LETTER_CONTENT.closing;
    document.getElementById("letter-signature").textContent =
      LETTER_CONTENT.signature;

    const psEl = document.getElementById("letter-postscript");
    if (LETTER_CONTENT.postscript) {
      psEl.textContent = LETTER_CONTENT.postscript;
    } else {
      psEl.style.display = "none";
    }

    document.getElementById("btn-label").textContent =
      LETTER_CONTENT.btnIlluminate;
  }

  renderLetter();

  // 2. DOM References
  const overlay = document.getElementById("darkness-overlay");
  const lanternEl = document.getElementById("lantern-cursor");
  const emberCanvas = document.getElementById("ember-canvas");
  const ctx = emberCanvas.getContext("2d");
  const illuminateBtn = document.getElementById("illuminate-btn");
  const btnLabel = document.getElementById("btn-label");

  // 3. State Variables
  let hasPointerMoved = false;
  let isIlluminated = false;

  // Target pointer coordinates (viewport-relative)
  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;

  // Smoothed lantern coordinates
  let currentX = targetX;
  let currentY = targetY;
  let prevX = targetX;
  let tiltAngle = 0;

  // Illumination transition progress: 0 = pitch dark with lantern, 1 = fully lit
  let illuminationProgress = 0;
  let illuminationTarget = 0;
  let transitionOriginX = window.innerWidth / 2;
  let transitionOriginY = window.innerHeight / 2;

  // Floating ember particles
  const embers = [];
  const MAX_EMBERS = 22;

  // Resize ember canvas to match viewport
  function resizeCanvas() {
    emberCanvas.width = window.innerWidth;
    emberCanvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  // 4. Pointer & Touch Tracking
  function handlePointerMove(clientX, clientY) {
    targetX = clientX;
    targetY = clientY;

    if (!hasPointerMoved) {
      hasPointerMoved = true;
      currentX = clientX;
      currentY = clientY;
      prevX = clientX;
      if (!isIlluminated) {
        lanternEl.style.opacity = "1";
      }
    }
  }

  window.addEventListener(
    "mousemove",
    (e) => {
      handlePointerMove(e.clientX, e.clientY);
    },
    { passive: true },
  );

  window.addEventListener("mouseleave", () => {
    if (!isIlluminated) {
      lanternEl.style.opacity = "0";
    }
  });

  window.addEventListener("mouseenter", () => {
    if (hasPointerMoved && !isIlluminated) {
      lanternEl.style.opacity = "1";
    }
  });

  // Mobile touch support: dragging moves the lantern smoothly
  window.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length > 0) {
        handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: true },
  );

  window.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches.length > 0) {
        handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: true },
  );

  // 5. Hidden Button Click: Illuminate / Return to Darkness
  illuminateBtn.addEventListener("click", (e) => {
    const rect = illuminateBtn.getBoundingClientRect();
    transitionOriginX = rect.left + rect.width / 2;
    transitionOriginY = rect.top + rect.height / 2;

    isIlluminated = !isIlluminated;
    illuminationTarget = isIlluminated ? 1 : 0;
    illuminateBtn.setAttribute("aria-pressed", String(isIlluminated));

    if (isIlluminated) {
      document.body.classList.remove("dark-mode");
      lanternEl.style.opacity = "0";
      btnLabel.textContent = LETTER_CONTENT.btnDarken;
    } else {
      document.body.classList.add("dark-mode");
      if (hasPointerMoved) {
        lanternEl.style.opacity = "1";
      }
      btnLabel.textContent = LETTER_CONTENT.btnIlluminate;
    }
  });

  // 6. Ember Particle Helpers
  function spawnEmber(flameX, flameY) {
    if (embers.length >= MAX_EMBERS) return;
    embers.push({
      x: flameX + (Math.random() - 0.5) * 34,
      y: flameY + (Math.random() - 0.5) * 24,
      vx: (Math.random() - 0.5) * 0.45,
      vy: -0.35 - Math.random() * 0.75,
      size: 1 + Math.random() * 2.1,
      life: 0,
      maxLife: 40 + Math.random() * 45,
    });
  }

  function updateAndDrawEmbers(flameX, flameY) {
    ctx.clearRect(0, 0, emberCanvas.width, emberCanvas.height);

    // Only emit embers while dark mode is active and pointer has moved
    if (hasPointerMoved && illuminationProgress < 0.4 && Math.random() < 0.35) {
      spawnEmber(flameX, flameY);
    }

    for (let i = embers.length - 1; i >= 0; i--) {
      const p = embers[i];
      p.life++;
      p.x += p.vx + Math.sin(p.life * 0.08) * 0.25;
      p.y += p.vy;

      const progress = p.life / p.maxLife;
      const alpha =
        Math.sin(progress * Math.PI) * 0.75 * (1 - illuminationProgress);

      if (p.life >= p.maxLife || alpha <= 0.01) {
        embers.splice(i, 1);
        continue;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 206, 112, ${alpha.toFixed(3)})`;
      ctx.shadowColor = "rgba(255, 165, 50, 0.8)";
      ctx.shadowBlur = 6;
      ctx.fill();
    }
  }

  // 7. Main Animation Loop (Spotlight Mask, Flicker & Lantern Sway)
  function animate(timestamp) {
    // Smoothly interpolate lantern position
    const ease = 0.22;
    currentX += (targetX - currentX) * ease;
    currentY += (targetY - currentY) * ease;

    // Physics-based horizontal sway tilt
    const velocityX = currentX - prevX;
    prevX = currentX;
    const desiredTilt = Math.max(-18, Math.min(18, -velocityX * 1.15));
    tiltAngle += (desiredTilt - tiltAngle) * 0.14;

    // Position lantern SVG so the carrying handle sits near the cursor
    // and the glowing flame sits at (currentX, currentY + 18)
    const flameOffsetY = 18;
    const flameX = currentX;
    const flameY = currentY + flameOffsetY;

    lanternEl.style.transform = `translate3d(${currentX - 34}px, ${currentY - 34}px, 0) rotate(${tiltAngle.toFixed(2)}deg)`;

    // Smoothly animate full-page illumination progress
    illuminationProgress += (illuminationTarget - illuminationProgress) * 0.055;
    if (Math.abs(illuminationTarget - illuminationProgress) < 0.002) {
      illuminationProgress = illuminationTarget;
    }

    // Organic candle/oil flame flicker
    const t = timestamp * 0.004;
    const flicker =
      Math.sin(t * 2.7) * 5.5 +
      Math.sin(t * 6.3) * 3.0 +
      Math.cos(t * 11.1) * 1.8;

    // Render darkness overlay
    if (illuminationProgress >= 0.995) {
      overlay.style.opacity = "0";
    } else if (!hasPointerMoved && illuminationProgress < 0.01) {
      // Pitch black before any mouse/touch movement
      overlay.style.opacity = "1";
      overlay.style.background = "#000000";
    } else {
      overlay.style.opacity = String(1 - Math.pow(illuminationProgress, 3));

      // Base lantern light radius adapts slightly for smaller screens
      const isSmallScreen = window.innerWidth < 640;
      const baseRadius = (isSmallScreen ? 135 : 175) + flicker;

      // When illuminating, expand the radial light smoothly across the entire viewport
      const maxViewportRadius =
        Math.hypot(window.innerWidth, window.innerHeight) * 1.15;
      const easedExpand = illuminationProgress * illuminationProgress;
      const currentRadius =
        baseRadius + (maxViewportRadius - baseRadius) * easedExpand;

      // Blend spotlight center from lantern flame toward button origin during expansion
      const cx = flameX + (transitionOriginX - flameX) * easedExpand;
      const cy = flameY + (transitionOriginY - flameY) * easedExpand;

      const innerStop = Math.max(0, currentRadius * 0.25);
      const midStop = Math.max(0, currentRadius * 0.62);
      const outerStop = Math.max(1, currentRadius);

      overlay.style.background = `radial-gradient(circle at ${cx.toFixed(1)}px ${cy.toFixed(1)}px,
                        rgba(255, 200, 105, 0.05) 0px,
                        rgba(255, 175, 75, 0.04) ${innerStop.toFixed(1)}px,
                        rgba(18, 9, 2, 0.72) ${midStop.toFixed(1)}px,
                        rgba(0, 0, 0, 1) ${outerStop.toFixed(1)}px)`;
    }

    // Update floating golden embers
    updateAndDrawEmbers(flameX, flameY);

    requestAnimationFrame(animate);
  }

  // Start the animation loop on load
  window.onload = function () {
    requestAnimationFrame(animate);
  };
})();

(() => {
  const accessGate = document.getElementById("accessGate");
  const accessForm = document.getElementById("accessForm");
  const accessCode = document.getElementById("accessCode");
  const accessError = document.getElementById("accessError");
  const accessCookieName = "anniversary_access";
  const accessCookiePath = new URL(".", document.currentScript.src).pathname;
  const secureCookie = location.protocol === "https:" ? "; Secure" : "";
  let accessTimeout;

  function getAccessExpiry() {
    const cookiePrefix = `${accessCookieName}=`;
    const cookie = document.cookie
      .split(";")
      .map((value) => value.trim())
      .find((value) => value.startsWith(cookiePrefix));
    if (!cookie) return 0;

    const expiry = Number(cookie.slice(cookiePrefix.length));
    return Number.isSafeInteger(expiry) && expiry > Date.now() ? expiry : 0;
  }

  function clearAccessCookie() {
    document.cookie = `${accessCookieName}=; Max-Age=0; Path=${accessCookiePath}; SameSite=Lax${secureCookie}`;
  }

  function lockPage() {
    clearTimeout(accessTimeout);
    clearAccessCookie();
    document.documentElement.classList.add("access-locked");
    accessGate.hidden = false;
    accessCode.value = "";
    accessError.textContent = "";
    accessError.hidden = true;
    accessCode.focus();
  }

  function unlockPage(expiresAt) {
    clearTimeout(accessTimeout);
    document.documentElement.classList.remove("access-locked");
    accessGate.hidden = true;
    accessError.textContent = "";
    accessError.hidden = true;
    accessTimeout = setTimeout(lockPage, Math.max(0, expiresAt - Date.now()));
  }

  const savedExpiry = getAccessExpiry();
  if (savedExpiry) {
    unlockPage(savedExpiry);
  } else {
    clearAccessCookie();
    accessCode.focus();
  }

  accessForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (accessCode.value !== PagePassKey) {
      accessError.textContent = "That code did not open the page. Try again.";
      accessError.hidden = false;
      accessCode.select();
      return;
    }

    const expiresAt = Date.now() + 86400000;
    document.cookie = `${accessCookieName}=${expiresAt}; Max-Age=86400; Path=${accessCookiePath}; SameSite=Lax${secureCookie}`;
    if (getAccessExpiry() !== expiresAt) {
      accessError.textContent =
        "Could not save access. Please enable cookies and try again.";
      accessError.hidden = false;
      return;
    }

    unlockPage(expiresAt);
  });

  accessCode.addEventListener("input", () => {
    accessError.textContent = "";
    accessError.hidden = true;
  });
})();
