const letterText = `On your birthday, I wanted to give you something softer than a gift and warmer than a wish: a few honest words from the heart.

There is a quiet kind of beauty in you that stays with people. It is in your smile, in your calm presence, and in the way even ordinary moments feel a little brighter when you are part of them.

You carry grace so naturally that it almost feels effortless, and yet it leaves such a deep impression. Some people are remembered for what they say, some for what they do, but you are remembered for how beautifully you make the world feel.

I hope this birthday wraps you in the same happiness, tenderness, and light that you bring into the lives around you. I hope your dreams keep growing, your laughter stays radiant, and your heart always finds reasons to smile.

Happy birthday, Aashika. You deserve every beautiful thing this life can offer.`;

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealElements = document.querySelectorAll(".reveal");
const parallaxElements = document.querySelectorAll("[data-parallax]");
const typedLetter = document.getElementById("typedLetter");
const startJourneyButton = document.getElementById("startJourney");
const musicToggle = document.getElementById("musicToggle");
const floatingHearts = document.querySelector(".floating-hearts");
const confettiCanvas = document.getElementById("confettiCanvas");
const finaleSection = document.getElementById("finale");
const tiltCards = document.querySelectorAll("[data-tilt]");
const giftStage = document.getElementById("giftStage");
const giftBox = document.getElementById("giftBox");
const surpriseSection = document.getElementById("surprise");
const surpriseCanvas = document.getElementById("surpriseCanvas");
const surpriseMessageCanvas = document.getElementById("surpriseMessageCanvas");
const surprisePrompt = document.getElementById("surprisePrompt");
const birthdayCake = document.getElementById("birthdayCake");
let audioEngine;

function initRevealObserver() {
  if (prefersReducedMotion) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
    typeLetter(true);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");

          if (entry.target.closest(".letter-section")) {
            typeLetter();
          }
        }
      });
    },
    { threshold: 0.22 }
  );

  revealElements.forEach((element) => observer.observe(element));
}

function typeLetter(showFullImmediately = false) {
  if (!typedLetter || typedLetter.dataset.done === "true") {
    return;
  }

  const formatLetterText = (text) => text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n\n/g, '<span class="typed-letter__paragraph-break"></span>')
    .replace(/\n/g, "<br>");

  if (showFullImmediately) {
    typedLetter.innerHTML = formatLetterText(letterText);
    typedLetter.dataset.done = "true";
    return;
  }

  let index = 0;
  typedLetter.dataset.done = "true";
  typedLetter.innerHTML = '<span class="cursor"></span>';

  const timer = window.setInterval(() => {
    index += 1;
    const visibleText = formatLetterText(letterText.slice(0, index));

    typedLetter.innerHTML = `${visibleText}<span class="cursor"></span>`;

    if (index >= letterText.length) {
      window.clearInterval(timer);
      typedLetter.innerHTML = visibleText;
    }
  }, 34);
}

function initParallax() {
  if (prefersReducedMotion || !parallaxElements.length) {
    return;
  }

  const updateParallax = () => {
    parallaxElements.forEach((element) => {
      const speed = Number(element.dataset.parallax || 0.12);
      const rect = element.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const elementCenter = rect.top + rect.height / 2;
      const offset = elementCenter - viewportCenter;
      const translateY = -offset * speed;
      const scale = element.classList.contains("story-panel__image") ? 1.06 : 1;
      element.style.transform = `translate3d(0, ${translateY}px, 0) scale(${scale})`;
    });
  };

  updateParallax();
  window.addEventListener("scroll", updateParallax, { passive: true });
}

function spawnHeart() {
  if (!floatingHearts) {
    return;
  }

  const heart = document.createElement("span");
  heart.className = "heart";
  heart.style.left = `${Math.random() * 100}%`;
  heart.style.bottom = "-2rem";
  heart.style.opacity = String(Math.random() * 0.4 + 0.25);
  heart.style.animationDuration = `${Math.random() * 5 + 7}s`;
  heart.style.setProperty("--drift", `${Math.random() * 120 - 60}px`);
  const size = Math.random() * 12 + 10;
  heart.style.width = `${size}px`;
  heart.style.height = `${size}px`;
  floatingHearts.appendChild(heart);
  window.setTimeout(() => heart.remove(), 12000);
}

function initFloatingHearts() {
  for (let index = 0; index < 18; index += 1) {
    window.setTimeout(spawnHeart, index * 260);
  }

  window.setInterval(spawnHeart, 1100);
}

function initGalleryFallbacks() {
  document.querySelectorAll(".memory-card__frame img").forEach((image) => {
    const frame = image.closest(".memory-card__frame");

    image.addEventListener("load", () => {
      frame?.classList.add("has-image");
    });

    image.addEventListener("error", () => {
      frame?.classList.remove("has-image");
    });

    if (image.complete && image.naturalWidth > 0) {
      frame?.classList.add("has-image");
    }
  });
}

function initTiltCards() {
  if (prefersReducedMotion) {
    return;
  }

  tiltCards.forEach((card) => {
    const frame = card.querySelector(".memory-card__frame");
    if (!frame) {
      return;
    }

    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      const px = (event.clientX - bounds.left) / bounds.width;
      const py = (event.clientY - bounds.top) / bounds.height;
      const rotateY = (px - 0.5) * 7;
      const rotateX = (0.5 - py) * 6;
      frame.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
      frame.style.boxShadow = "0 22px 54px rgba(0, 0, 0, 0.2)";
    });

    card.addEventListener("pointerleave", () => {
      frame.style.transform = "rotateX(0deg) rotateY(0deg) translateY(0px)";
      frame.style.boxShadow = "";
    });
  });
}

function initSmoothStart() {
  if (!startJourneyButton) {
    return;
  }

  startJourneyButton.addEventListener("click", () => {
    startMusic().catch(() => {
      updateMusicButton(false);
    });
  });
}

let audioInstance = null;

function createAudioEngine() {
  if (audioInstance) {
    return audioInstance;
  }

  const audio = new Audio("Hoshiarpur.m4a");
  audio.loop = true;

  audioInstance = {
    start() {
      audio.play().catch(() => {});
    },
    stop() {
      audio.pause();
    },
    isPlaying() {
      return !audio.paused;
    },
    get context() {
      return { state: "running", resume: async () => {} };
    }
  };

  return audioInstance;
}

async function startMusic() {
  const engine = createAudioEngine();
  if (!engine) {
    return;
  }

  if (engine.context.state === "suspended") {
    await engine.context.resume();
  }

  engine.start();
  updateMusicButton(true);
}

function stopMusic() {
  const engine = createAudioEngine();
  engine?.stop();
  updateMusicButton(false);
}

function updateMusicButton(isPlaying) {
  if (!musicToggle) {
    return;
  }

  musicToggle.classList.toggle("is-muted", !isPlaying);
  musicToggle.setAttribute("aria-pressed", String(isPlaying));
  const label = musicToggle.querySelector(".music-toggle__label");
  if (label) {
    label.textContent = isPlaying ? "Music On" : "Music Off";
  }
}

function initMusicToggle() {
  updateMusicButton(false);

  musicToggle?.addEventListener("click", async () => {
    const engine = createAudioEngine();
    if (!engine) {
      return;
    }

    if (engine.isPlaying()) {
      stopMusic();
      return;
    }

    await startMusic();
  });

  startMusic().catch(() => {
    updateMusicButton(false);
  });
}

function initConfetti() {
  if (!confettiCanvas || !finaleSection) {
    return;
  }

  const context = confettiCanvas.getContext("2d");
  if (!context) {
    return;
  }

  const confettiPieces = [];
  let width = 0;
  let height = 0;
  let animationFrame = 0;
  let running = false;

  const colors = ["#f4c8dd", "#d8c8f2", "#ecd7a4", "#ffffff", "#f1a9c7"];

  const resize = () => {
    width = finaleSection.clientWidth;
    height = finaleSection.clientHeight;
    confettiCanvas.width = width * window.devicePixelRatio;
    confettiCanvas.height = height * window.devicePixelRatio;
    confettiCanvas.style.width = `${width}px`;
    confettiCanvas.style.height = `${height}px`;
    context.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  };

  const createPiece = () => ({
    x: Math.random() * width,
    y: Math.random() * -height,
    size: Math.random() * 10 + 4,
    speedY: Math.random() * 2.6 + 1.6,
    speedX: Math.random() * 1.2 - 0.6,
    rotation: Math.random() * Math.PI,
    rotationSpeed: Math.random() * 0.06 - 0.03,
    color: colors[Math.floor(Math.random() * colors.length)],
  });

  const fillPieces = () => {
    confettiPieces.length = 0;
    for (let index = 0; index < 150; index += 1) {
      confettiPieces.push(createPiece());
    }
  };

  const render = () => {
    context.clearRect(0, 0, width, height);
    confettiPieces.forEach((piece) => {
      piece.y += piece.speedY;
      piece.x += piece.speedX;
      piece.rotation += piece.rotationSpeed;

      if (piece.y > height + 20) {
        Object.assign(piece, createPiece(), { y: -20 });
      }

      context.save();
      context.translate(piece.x, piece.y);
      context.rotate(piece.rotation);
      context.fillStyle = piece.color;
      context.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 0.6);
      context.restore();
    });

    if (running) {
      animationFrame = window.requestAnimationFrame(render);
    }
  };

  resize();
  fillPieces();
  window.addEventListener("resize", resize);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !running) {
          running = true;
          render();
        } else if (!entry.isIntersecting && running) {
          running = false;
          window.cancelAnimationFrame(animationFrame);
        }
      });
    },
    { threshold: 0.3 }
  );

  observer.observe(finaleSection);
}

function initGiftExperience() {
  if (!giftStage || !giftBox) {
    return;
  }

  giftStage.classList.add("is-teasing");
  if (surpriseMessageCanvas && !prefersReducedMotion) {
    giftStage.classList.add("has-canvas-message");
  }
  let hasOpened = false;

  const openGift = async () => {
    if (hasOpened) {
      return;
    }

    hasOpened = true;
    giftStage.classList.remove("is-teasing");
    giftStage.classList.add("is-opening");

    await startMusic().catch(() => {
      updateMusicButton(false);
    });

    window.setTimeout(() => {
      giftStage.classList.remove("is-opening");
      giftStage.classList.add("is-open");
      surpriseSection?.classList.add("is-open");
      surprisePrompt?.setAttribute("aria-hidden", "true");
      birthdayCake?.setAttribute("aria-hidden", "false");
      document.dispatchEvent(new CustomEvent("giftopened"));
    }, 650);
  };

  giftBox.addEventListener("click", openGift);
}

function initSurpriseMessageCanvas() {
  if (!surpriseMessageCanvas || !surpriseSection) {
    return;
  }

  const context = surpriseMessageCanvas.getContext("2d");
  if (!context) {
    return;
  }

  const lines = ["HAPPY", "BIRTHDAY!", "AASHIKA"];
  const letters = [];
  const bursts = [];
  let width = 0;
  let height = 0;
  let animationFrame = 0;
  let started = false;
  let completedAt = 0;

  const resize = () => {
    width = surpriseSection.clientWidth;
    height = surpriseSection.clientHeight;
    surpriseMessageCanvas.width = width * window.devicePixelRatio;
    surpriseMessageCanvas.height = height * window.devicePixelRatio;
    surpriseMessageCanvas.style.width = `${width}px`;
    surpriseMessageCanvas.style.height = `${height}px`;
    context.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    buildLetters();
  };

  const buildLetters = () => {
    letters.length = 0;
    const mobile = width < 760;
    const fontSize = mobile ? Math.max(26, width * 0.07) : Math.min(72, width * 0.07);
    const lineHeight = fontSize * 1.15;
    const topOffset = mobile ? height * 0.27 : height * 0.24;
    context.font = `700 ${fontSize}px Playfair Display`;

    lines.forEach((line, lineIndex) => {
      const metrics = context.measureText(line);
      const startX = width / 2 - metrics.width / 2;
      const baseY = topOffset + lineIndex * lineHeight;

      let cursorX = startX;
      Array.from(line).forEach((character, charIndex) => {
        const charWidth = context.measureText(character).width;
        letters.push({
          character,
          x: cursorX,
          y: baseY,
          delay: lineIndex * 420 + charIndex * 90,
          visible: 0,
          settled: false,
          hue: 195 + ((lineIndex * 40 + charIndex * 12) % 120),
        });
        cursorX += charWidth;
      });
    });
  };

  const createBurst = (x, y, hue) => {
    for (let index = 0; index < 16; index += 1) {
      const angle = (Math.PI * 2 * index) / 16;
      bursts.push({
        x,
        y,
        velocityX: Math.cos(angle) * (Math.random() * 1.8 + 1.2),
        velocityY: Math.sin(angle) * (Math.random() * 1.8 + 1.2),
        alpha: 1,
        decay: Math.random() * 0.02 + 0.02,
        hue,
      });
    }
  };

  const drawLetter = (letter, elapsed) => {
    const revealProgress = Math.min(1, Math.max(0, (elapsed - letter.delay) / 500));
    if (revealProgress <= 0) {
      return false;
    }

    letter.visible = revealProgress;
    const shimmer = 0.82 + Math.sin(elapsed / 280 + letter.x * 0.02) * 0.18;
    const rise = (1 - revealProgress) * 42;
    const alpha = revealProgress;
    const glowLight = 72 + shimmer * 16;

    context.save();
    context.globalAlpha = alpha;
    context.font = context.font;
    context.fillStyle = `hsl(${letter.hue}, 92%, ${glowLight}%)`;
    context.shadowColor = `hsla(${letter.hue}, 100%, 85%, 0.95)`;
    context.shadowBlur = 22 + shimmer * 10;
    context.fillText(letter.character, letter.x, letter.y + rise);
    context.restore();

    if (revealProgress >= 1 && !letter.settled && letter.character.trim()) {
      letter.settled = true;
      createBurst(letter.x + 14, letter.y - 14, letter.hue);
    }

    return true;
  };

  const drawBursts = () => {
    for (let index = bursts.length - 1; index >= 0; index -= 1) {
      const burst = bursts[index];
      burst.x += burst.velocityX;
      burst.y += burst.velocityY;
      burst.velocityY += 0.03;
      burst.alpha -= burst.decay;

      if (burst.alpha <= 0) {
        bursts.splice(index, 1);
        continue;
      }

      context.save();
      context.globalAlpha = burst.alpha;
      context.fillStyle = `hsl(${burst.hue}, 100%, 76%)`;
      context.shadowColor = `hsla(${burst.hue}, 100%, 78%, ${burst.alpha})`;
      context.shadowBlur = 16;
      context.beginPath();
      context.arc(burst.x, burst.y, 2.1, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
  };

  const render = (timestamp) => {
    if (!started) {
      return;
    }

    const elapsed = timestamp - started;
    context.clearRect(0, 0, width, height);
    context.textBaseline = "middle";
    context.textAlign = "left";

    let allVisible = true;
    letters.forEach((letter) => {
      const isVisible = drawLetter(letter, elapsed);
      if (!isVisible || letter.visible < 1) {
        allVisible = false;
      }
    });

    drawBursts();

    if (allVisible && completedAt === 0) {
      completedAt = timestamp;
    }

    if (!allVisible || bursts.length > 0 || timestamp - completedAt < 6000) {
      animationFrame = window.requestAnimationFrame(render);
    }
  };

  resize();
  window.addEventListener("resize", resize);

  document.addEventListener("giftopened", () => {
    if (started) {
      return;
    }

    letters.forEach((letter) => {
      letter.visible = 0;
      letter.settled = false;
    });
    bursts.length = 0;
    completedAt = 0;
    started = performance.now();
    window.cancelAnimationFrame(animationFrame);
    animationFrame = window.requestAnimationFrame(render);
  });

  if (prefersReducedMotion) {
    giftStage?.classList.remove("has-canvas-message");
  }
}

function initSurpriseFireworks() {
  if (!surpriseCanvas || !surpriseSection) {
    return;
  }

  const context = surpriseCanvas.getContext("2d");
  if (!context) {
    return;
  }

  let width = 0;
  let height = 0;
  let animationFrame = 0;
  let fireworks = [];
  let particles = [];
  let hue = 310;
  let autoLaunchTick = 0;
  let running = false;

  const resize = () => {
    width = surpriseSection.clientWidth;
    height = surpriseSection.clientHeight;
    surpriseCanvas.width = width * window.devicePixelRatio;
    surpriseCanvas.height = height * window.devicePixelRatio;
    surpriseCanvas.style.width = `${width}px`;
    surpriseCanvas.style.height = `${height}px`;
    context.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  };

  const random = (min, max) => Math.random() * (max - min) + min;
  const distance = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);

  class Firework {
    constructor(startX, startY, targetX, targetY) {
      this.x = startX;
      this.y = startY;
      this.startX = startX;
      this.startY = startY;
      this.targetX = targetX;
      this.targetY = targetY;
      this.distanceToTarget = distance(startX, startY, targetX, targetY);
      this.distanceTraveled = 0;
      this.coordinates = Array.from({ length: 4 }, () => [this.x, this.y]);
      this.angle = Math.atan2(targetY - startY, targetX - startX);
      this.speed = 2.1;
      this.acceleration = 1.04;
      this.brightness = random(56, 76);
      this.targetRadius = 1.4;
    }

    update(index) {
      this.coordinates.pop();
      this.coordinates.unshift([this.x, this.y]);
      this.targetRadius = this.targetRadius < 8 ? this.targetRadius + 0.24 : 1.4;
      this.speed *= this.acceleration;
      const velocityX = Math.cos(this.angle) * this.speed;
      const velocityY = Math.sin(this.angle) * this.speed;
      this.distanceTraveled = distance(this.startX, this.startY, this.x + velocityX, this.y + velocityY);

      if (this.distanceTraveled >= this.distanceToTarget) {
        createExplosion(this.targetX, this.targetY);
        fireworks.splice(index, 1);
      } else {
        this.x += velocityX;
        this.y += velocityY;
      }
    }

    draw() {
      context.beginPath();
      context.moveTo(this.coordinates[this.coordinates.length - 1][0], this.coordinates[this.coordinates.length - 1][1]);
      context.lineTo(this.x, this.y);
      context.strokeStyle = `hsl(${hue}, 100%, ${this.brightness}%)`;
      context.lineWidth = 2;
      context.stroke();

      context.beginPath();
      context.arc(this.targetX, this.targetY, this.targetRadius, 0, Math.PI * 2);
      context.strokeStyle = `hsla(${hue}, 100%, 80%, 0.45)`;
      context.stroke();
    }
  }

  class Particle {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.coordinates = Array.from({ length: 5 }, () => [x, y]);
      this.angle = random(0, Math.PI * 2);
      this.speed = random(1, 8);
      this.friction = 0.95;
      this.gravity = 0.9;
      this.hue = random(hue - 18, hue + 18);
      this.brightness = random(60, 82);
      this.alpha = 1;
      this.decay = random(0.014, 0.026);
    }

    update(index) {
      this.coordinates.pop();
      this.coordinates.unshift([this.x, this.y]);
      this.speed *= this.friction;
      this.x += Math.cos(this.angle) * this.speed;
      this.y += Math.sin(this.angle) * this.speed + this.gravity;
      this.alpha -= this.decay;

      if (this.alpha <= this.decay) {
        particles.splice(index, 1);
      }
    }

    draw() {
      context.beginPath();
      context.moveTo(this.coordinates[this.coordinates.length - 1][0], this.coordinates[this.coordinates.length - 1][1]);
      context.lineTo(this.x, this.y);
      context.strokeStyle = `hsla(${this.hue}, 100%, ${this.brightness}%, ${this.alpha})`;
      context.lineWidth = 1.8;
      context.stroke();
    }
  }

  const createExplosion = (x, y) => {
    const particleCount = 34;
    for (let index = 0; index < particleCount; index += 1) {
      particles.push(new Particle(x, y));
    }
  };

  const launchFirework = (targetX = random(width * 0.14, width * 0.86), targetY = random(height * 0.08, height * 0.42)) => {
    fireworks.push(new Firework(width / 2, height, targetX, targetY));
  };

  const render = () => {
    context.globalCompositeOperation = "destination-out";
    context.fillStyle = "rgba(0, 0, 0, 0.22)";
    context.fillRect(0, 0, width, height);
    context.globalCompositeOperation = "lighter";

    hue = (hue + 0.6) % 360;

    for (let index = fireworks.length - 1; index >= 0; index -= 1) {
      fireworks[index].draw();
      fireworks[index].update(index);
    }

    for (let index = particles.length - 1; index >= 0; index -= 1) {
      particles[index].draw();
      particles[index].update(index);
    }

    autoLaunchTick += 1;
    if (giftStage?.classList.contains("is-open") && autoLaunchTick >= 30) {
      launchFirework();
      autoLaunchTick = 0;
    }

    if (running) {
      animationFrame = window.requestAnimationFrame(render);
    }
  };

  resize();
  window.addEventListener("resize", resize);

  surpriseSection.addEventListener("pointerdown", (event) => {
    if (!giftStage?.classList.contains("is-open")) {
      return;
    }

    const bounds = surpriseSection.getBoundingClientRect();
    launchFirework(event.clientX - bounds.left, event.clientY - bounds.top);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !running) {
          running = true;
          context.clearRect(0, 0, width, height);
          render();
        } else if (!entry.isIntersecting && running) {
          running = false;
          window.cancelAnimationFrame(animationFrame);
        }
      });
    },
    { threshold: 0.22 }
  );

  observer.observe(surpriseSection);
}

document.addEventListener("DOMContentLoaded", () => {
  initRevealObserver();
  initParallax();
  initFloatingHearts();
  initGalleryFallbacks();
  initTiltCards();
  initSmoothStart();
  initMusicToggle();
  initGiftExperience();
  initSurpriseMessageCanvas();
  initSurpriseFireworks();
  initConfetti();
});