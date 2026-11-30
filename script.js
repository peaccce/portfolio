const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealElements = document.querySelectorAll(".reveal");
const entranceElements = document.querySelectorAll(".hero-copy, .hero-visual, .page-intro");

document.body.classList.remove("page-leaving");

window.requestAnimationFrame(() => {
  entranceElements.forEach((element) => element.classList.add("is-visible"));
});

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealElements.forEach((element) => element.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );

  revealElements.forEach((element) => {
    if (!entranceElements.length || !element.matches(".hero-copy, .hero-visual, .page-intro")) {
      observer.observe(element);
    }
  });
}

const yearTarget = document.querySelector("[data-current-year]");

if (yearTarget) {
  yearTarget.textContent = new Date().getFullYear();
}

const openProjectWithTransition = (link, destination) => {
  const image = link.querySelector(".project-image img");

  if (!image) {
    window.location.href = destination.href;
    return;
  }

  const imageRect = image.getBoundingClientRect();
  const navigationRail = document.querySelector(".site-header");
  const isMobile = window.matchMedia("(max-width: 700px)").matches;
  const targetLeft = isMobile || !navigationRail ? 0 : navigationRail.getBoundingClientRect().width;
  const clone = document.createElement("div");

  clone.className = "project-transition-clone";
  clone.setAttribute("aria-hidden", "true");
  clone.style.top = `${imageRect.top}px`;
  clone.style.left = `${imageRect.left}px`;
  clone.style.width = `${imageRect.width}px`;
  clone.style.height = `${imageRect.height}px`;
  clone.style.backgroundImage = `url("${image.currentSrc || image.src}")`;
  clone.style.backgroundPosition = getComputedStyle(image).objectPosition;
  clone.style.setProperty("--transition-left", `${targetLeft}px`);
  clone.style.setProperty("--transition-width", `${window.innerWidth - targetLeft}px`);

  document.body.appendChild(clone);
  document.body.classList.add("project-opening");

  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => clone.classList.add("is-expanding"));
  });

  window.setTimeout(() => {
    window.location.href = destination.href;
  }, 780);
};

if (!reduceMotion) {
  document.querySelectorAll("a[href]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        link.target === "_blank" ||
        link.hasAttribute("download")
      ) {
        return;
      }

      const destination = new URL(link.href, window.location.href);
      const current = new URL(window.location.href);
      const isInternalPage = destination.origin === current.origin;
      const isSamePage = destination.pathname === current.pathname;

      if (!isInternalPage || (isSamePage && destination.hash)) return;

      event.preventDefault();

      if (link.matches(".works-page .project-card")) {
        openProjectWithTransition(link, destination);
        return;
      }

      document.body.classList.add("page-leaving");
      window.setTimeout(() => {
        window.location.href = destination.href;
      }, 160);
    });
  });
}

window.addEventListener("pageshow", () => {
  document.body.classList.remove("page-leaving");
});
