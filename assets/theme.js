const themeState = {
  headerInitialized: false,
  countdowns: new Map(),
  observer: null,
  body: null,
};

const prefersReducedMotion = window.matchMedia
  ? window.matchMedia("(prefers-reduced-motion: reduce)")
  : { matches: false, addEventListener: () => {} };

const toBoolean = (value, fallback = false) => {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value === "boolean") return value;
  return value === "true" || value === true;
};

function initHeader() {
  if (themeState.headerInitialized) return;
  const header = document.querySelector(".site-header");
  if (!header) return;

  let lastScrollY = window.scrollY;
  const handleScroll = () => {
    const current = window.scrollY;
    if (current > lastScrollY && current > 120) {
      header.classList.add("site-header--hidden");
    } else {
      header.classList.remove("site-header--hidden");
    }
    lastScrollY = current;
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  themeState.headerInitialized = true;
}

function animateInView(root = document) {
  const nodes = root.querySelectorAll("[data-animate]");
  if (!nodes.length) return;

  const animationsEnabled = toBoolean(
    themeState.body?.dataset.animationsEnabled,
    true,
  );

  const respectReducedMotion = toBoolean(
    themeState.body?.dataset.respectReducedMotion,
    true,
  );

  if (!animationsEnabled) {
    nodes.forEach((node) => node.classList.add("is-visible"));
    return;
  }

  if (respectReducedMotion && prefersReducedMotion.matches) {
    nodes.forEach((node) => node.classList.add("is-visible"));
    return;
  }

  if (!themeState.observer) {
    const easing = (t) => 1 - Math.pow(1 - t, 3);
    themeState.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            entry.target.style.setProperty(
              "--animate-delay",
              `${0.08 + easing(entry.intersectionRatio) * 0.18}s`,
            );
            entry.target.style.setProperty(
              "--animate-offset",
              `${16 - easing(entry.intersectionRatio) * 8}px`,
            );
            themeState.observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "0px 0px -12% 0px",
        threshold: [0.15, 0.45, 0.75],
      },
    );
  }

  nodes.forEach((node, index) => {
    if (!node.classList.contains("is-visible")) {
      node.style.setProperty("--animate-index", index);
      themeState.observer.observe(node);
    }
  });
}

function destroyCountdown(element) {
  const id = element.dataset.countdownId;
  if (!id) return;
  const timer = themeState.countdowns.get(id);
  if (timer) {
    clearInterval(timer.interval);
    themeState.countdowns.delete(id);
  }
}

function initCountdowns(root = document) {
  const countdowns = root.querySelectorAll("[data-countdown]");
  if (!countdowns.length) return;

  countdowns.forEach((countdown, index) => {
    const target = countdown.dataset.countdownTarget;
    if (!target) return;

    const targetDate = new Date(target);
    if (Number.isNaN(targetDate.getTime())) return;

    const id = `countdown-${Date.now()}-${index}`;
    countdown.dataset.countdownId = id;

    const values = {
      days: countdown.querySelector("[data-countdown-days]"),
      hours: countdown.querySelector("[data-countdown-hours]"),
      minutes: countdown.querySelector("[data-countdown-minutes]"),
      seconds: countdown.querySelector("[data-countdown-seconds]"),
    };

    const update = () => {
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();

      if (diff <= 0) {
        Object.values(values).forEach(
          (node) => node && (node.textContent = "00"),
        );
        destroyCountdown(countdown);
        return;
      }

      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      if (values.days) values.days.textContent = String(days).padStart(2, "0");
      if (values.hours)
        values.hours.textContent = String(hours).padStart(2, "0");
      if (values.minutes)
        values.minutes.textContent = String(minutes).padStart(2, "0");
      if (values.seconds)
        values.seconds.textContent = String(seconds).padStart(2, "0");
    };

    update();
    const interval = setInterval(update, 1000);
    themeState.countdowns.set(id, { interval, element: countdown });
  });
}

function initFaq(root = document) {
  const toggles = root.querySelectorAll("[data-faq-toggle]");
  if (!toggles.length) return;

  const openLabel = themeState.body?.dataset.faqOpenLabel;
  const closeLabel = themeState.body?.dataset.faqCloseLabel;

  toggles.forEach((toggle) => {
    toggle.removeEventListener("click", toggle.__faqHandler);

    toggle.__faqHandler = () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      const container = document.getElementById(
        toggle.getAttribute("aria-controls"),
      );
      if (!container) return;

      toggle.setAttribute("aria-expanded", expanded ? "false" : "true");
      container.hidden = expanded;
      toggle.classList.toggle("is-open", !expanded);
      if (toggle.querySelector(".faq__icon")) {
        toggle.querySelector(".faq__icon").textContent = expanded ? "+" : "−";
      }
      if (openLabel && closeLabel) {
        toggle.setAttribute("aria-label", expanded ? openLabel : closeLabel);
      }
    };

    toggle.addEventListener("click", toggle.__faqHandler);
  });
}

function cleanupSection(section) {
  const countdowns = section.querySelectorAll("[data-countdown]");
  countdowns.forEach(destroyCountdown);
}

function initTheme(root = document) {
  themeState.body = document.body;
  themeState.body.classList.remove("no-js");

  initHeader();
  animateInView(root);
  initCountdowns(root);
  initFaq(root);

  const parallaxNodes = root.querySelectorAll("[data-parallax]");
  parallaxNodes.forEach((node) => {
    if (node.__parallaxHandler) {
      window.removeEventListener("mousemove", node.__parallaxHandler);
    }

    node.__parallaxHandler = (event) => {
      const rect = node.getBoundingClientRect();
      const offsetX = (event.clientX - (rect.left + rect.width / 2)) / rect.width;
      const offsetY = (event.clientY - (rect.top + rect.height / 2)) / rect.height;
      node.style.setProperty("--parallax-x", `${offsetX * 8}px`);
      node.style.setProperty("--parallax-y", `${offsetY * 8}px`);
    };

    window.addEventListener("mousemove", node.__parallaxHandler, { passive: true });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
});

document.addEventListener("shopify:section:load", (event) => {
  initTheme(event.target);
});

document.addEventListener("shopify:section:unload", (event) => {
  cleanupSection(event.target);
});

if (prefersReducedMotion.addEventListener) {
  prefersReducedMotion.addEventListener("change", () => {
    if (themeState.observer) {
      themeState.observer.disconnect();
      themeState.observer = null;
    }
    animateInView();
  });
}
