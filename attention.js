const attentionHome = document.querySelector(".attention-home");

if (attentionHome) {
  const canvas = document.querySelector("[data-attention-canvas]");
  const context = canvas?.getContext("2d");
  const hero = document.querySelector(".attention-hero");
  const reticle = document.querySelector(".focus-reticle");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sections = [...document.querySelectorAll("[data-field-section]")];
  const navLinks = [...document.querySelectorAll("[data-field-link]")];
  const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, active: false };
  let particles = [];
  let frameId = null;
  let scrollTicking = false;

  const clamp = (value, minimum, maximum) => Math.min(Math.max(value, minimum), maximum);

  const resizeCanvas = () => {
    if (!canvas || !context) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * pixelRatio);
    canvas.height = Math.round(window.innerHeight * pixelRatio);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const count = window.innerWidth < 700 ? 46 : 88;
    particles = Array.from({ length: count }, (_, index) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      baseX: Math.random() * window.innerWidth,
      baseY: Math.random() * window.innerHeight,
      radius: index % 13 === 0 ? 1.5 : 0.65 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.003 + Math.random() * 0.006,
    }));
  };

  const drawField = (time = 0) => {
    if (!canvas || !context || reduceMotion) return;
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);

    particles.forEach((particle, index) => {
      const driftX = Math.cos(time * particle.speed + particle.phase) * 7;
      const driftY = Math.sin(time * particle.speed * 0.8 + particle.phase) * 5;
      let targetX = particle.baseX + driftX;
      let targetY = particle.baseY + driftY;
      const dx = pointer.x - particle.x;
      const dy = pointer.y - particle.y;
      const distance = Math.hypot(dx, dy);

      if (pointer.active && distance < 190) {
        const pull = (1 - distance / 190) * 0.035;
        targetX += dx * pull;
        targetY += dy * pull;
      }

      particle.x += (targetX - particle.x) * 0.025;
      particle.y += (targetY - particle.y) * 0.025;

      const nearFocus = pointer.active && distance < 110;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius * (nearFocus ? 1.65 : 1), 0, Math.PI * 2);
      context.fillStyle = nearFocus ? "rgba(225, 93, 56, 0.82)" : `rgba(239, 237, 231, ${index % 7 === 0 ? 0.42 : 0.2})`;
      context.fill();

      if (nearFocus) {
        context.beginPath();
        context.moveTo(particle.x, particle.y);
        context.lineTo(pointer.x, pointer.y);
        context.strokeStyle = `rgba(225, 93, 56, ${0.13 * (1 - distance / 110)})`;
        context.lineWidth = 0.7;
        context.stroke();
      }
    });

    if (pointer.active) {
      const pulse = 8 + Math.sin(time * 0.004) * 2;
      context.beginPath();
      context.arc(pointer.x, pointer.y, pulse, 0, Math.PI * 2);
      context.strokeStyle = "rgba(225, 93, 56, 0.38)";
      context.lineWidth = 1;
      context.stroke();
    }

    frameId = window.requestAnimationFrame(drawField);
  };

  const updateHero = () => {
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    const travel = Math.max(hero.offsetHeight - window.innerHeight, 1);
    const progress = clamp(-rect.top / travel, 0, 1);
    attentionHome.style.setProperty("--hero-progress", progress.toFixed(4));
    scrollTicking = false;
  };

  const requestHeroUpdate = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateHero);
  };

  const updatePointer = (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    attentionHome.style.setProperty("--focus-x", `${event.clientX}px`);
    attentionHome.style.setProperty("--focus-y", `${event.clientY}px`);
    attentionHome.style.setProperty("--focus-energy", "1");
  };

  if (!reduceMotion && canvas && context) {
    resizeCanvas();
    frameId = window.requestAnimationFrame(drawField);
    window.addEventListener("pointermove", updatePointer, { passive: true });
    document.addEventListener("mouseleave", () => {
      pointer.active = false;
      attentionHome.style.setProperty("--focus-energy", "0");
    });
    window.addEventListener("resize", resizeCanvas);
  } else if (reticle) {
    reticle.setAttribute("hidden", "");
  }

  updateHero();
  window.addEventListener("scroll", requestHeroUpdate, { passive: true });
  window.addEventListener("resize", requestHeroUpdate);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!current) return;
        const id = current.target.dataset.fieldSection;
        navLinks.forEach((link) => {
          if (link.dataset.fieldLink === id) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      },
      { rootMargin: "-30% 0px -55%", threshold: [0, 0.15, 0.35] },
    );

    sections.forEach((section) => observer.observe(section));
  }

  window.addEventListener("pagehide", () => {
    if (frameId) window.cancelAnimationFrame(frameId);
  });
}
