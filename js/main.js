/* ==========================================================================
   R³ The Cosmic Mind — Parenting Beyond Boundaries
   Interactive Behavior & Direct Razorpay Payment Link Configuration
   ========================================================================== */

(function () {
  "use strict";

  /**
   * Direct Razorpay Payment Page Link
   * Paste your Razorpay Payment Page URL below once ready (e.g. "https://rzp.io/l/...").
   * While empty, CTA buttons smoothly scroll to the registration details section (#register).
   */
  const RAZORPAY_PAGE_URL = "https://pages.razorpay.com/Parenting-Beyond-Boundaries";

  const header = document.getElementById("site-header");
  const hero = document.getElementById("hero");
  const stickyBar = document.getElementById("mobile-sticky-bar");
  const scards = Array.from(document.querySelectorAll(".scard"));
  const paymentLinks = Array.from(document.querySelectorAll("[data-razorpay-link]"));

  if (RAZORPAY_PAGE_URL && paymentLinks.length) {
    paymentLinks.forEach((link) => {
      link.setAttribute("href", RAZORPAY_PAGE_URL);
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    });
  }

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let scrollRaf = null;

  // Sticky Header & Mobile Bottom Bar visibility (batched reads/writes in rAF)
  function updateScrollState() {
    scrollRaf = null;
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle("scrolled", scrollY > 12);
    }
    if (stickyBar && hero) {
      const heroBottom = hero.getBoundingClientRect().bottom;
      stickyBar.classList.toggle("on", heroBottom < 60);
    }
    if (scards.length && !reducedMotionQuery.matches) {
      const tops = scards.map((card) => card.getBoundingClientRect().top);
      scards.forEach((card, index) => {
        if (index === scards.length - 1) {
          card.style.transform = "";
          card.style.filter = "";
          return;
        }
        const overlap = Math.max(0, Math.min(1, 1 - (tops[index + 1] - tops[index]) / 240));
        const scale = 1 - overlap * 0.035;
        const dim = 1 - overlap * 0.08;
        card.style.transform = `scale(${scale.toFixed(4)})`;
        card.style.filter = `brightness(${dim.toFixed(3)})`;
      });
    }
  }

  function scheduleScrollUpdate() {
    if (scrollRaf) return;
    scrollRaf = window.requestAnimationFrame(updateScrollUpdateSafe);
  }

  function updateScrollUpdateSafe() {
    updateScrollState();
  }

  window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
  window.addEventListener("resize", scheduleScrollUpdate, { passive: true });
  updateScrollState();

  // Subtle Entrance Animations
  const revealNodes = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && revealNodes.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealNodes.forEach((node) => observer.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  }

  // Interactive Auto-Sliding Parent Testimonials Carousel
  const tTrack = document.getElementById("testimonials-track");
  const tDotsWrap = document.getElementById("testimonials-dots");
  const tPrev = document.getElementById("t-prev");
  const tNext = document.getElementById("t-next");

  if (tTrack && tDotsWrap) {
    const cards = Array.from(tTrack.querySelectorAll(".tcard"));
    const tWrap = tTrack.closest(".tcarousel");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let autoTimer = null;
    let paused = false;

    function perViewCount() {
      if (window.innerWidth <= 860) return 1;
      if (window.innerWidth <= 960) return 2;
      return 3;
    }

    function pageCount() {
      return Math.max(1, cards.length - perViewCount() + 1);
    }

    function currentIndex() {
      if (!cards.length) return 0;
      const cardStep = cards[0].getBoundingClientRect().width + 20;
      if (cardStep <= 0) return 0;
      return Math.max(
        0,
        Math.min(pageCount() - 1, Math.round(tTrack.scrollLeft / cardStep))
      );
    }

    function scrollToIndex(idx) {
      if (!cards.length) return;
      const pages = pageCount();
      const target = ((idx % pages) + pages) % pages;
      const cardStep = cards[0].getBoundingClientRect().width + 20;
      tTrack.scrollTo({ left: target * cardStep, behavior: "smooth" });
    }

    function renderDotsAndButtons() {
      const pages = pageCount();
      const idx = currentIndex();

      tDotsWrap.replaceChildren();
      for (let i = 0; i < pages; i += 1) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "tdot" + (i === idx ? " active" : "");
        dot.setAttribute("aria-label", `Show review set ${i + 1}`);
        dot.addEventListener("click", () => {
          scrollToIndex(i);
          restartAutoSlide();
        });
        tDotsWrap.appendChild(dot);
      }

      if (tPrev) tPrev.disabled = pages <= 1;
      if (tNext) tNext.disabled = pages <= 1;
      const controlsWrap = tDotsWrap.closest(".tcontrols");
      if (controlsWrap) {
        controlsWrap.style.display = pages <= 1 ? "none" : "flex";
      }
    }

    function startAutoSlide() {
      if (reducedMotion || autoTimer || paused || pageCount() <= 1) return;
      autoTimer = window.setInterval(() => {
        if (paused || document.hidden) return;
        const nextIdx = (currentIndex() + 1) % pageCount();
        scrollToIndex(nextIdx);
      }, 3600);
    }

    function stopAutoSlide() {
      if (autoTimer) {
        window.clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    function restartAutoSlide() {
      stopAutoSlide();
      startAutoSlide();
    }

    if (tPrev) {
      tPrev.addEventListener("click", () => {
        scrollToIndex(currentIndex() - 1);
        restartAutoSlide();
      });
    }
    if (tNext) {
      tNext.addEventListener("click", () => {
        scrollToIndex(currentIndex() + 1);
        restartAutoSlide();
      });
    }

    if (tWrap) {
      tWrap.addEventListener("mouseenter", () => {
        paused = true;
        stopAutoSlide();
      });
      tWrap.addEventListener("mouseleave", () => {
        paused = false;
        startAutoSlide();
      });
      tWrap.addEventListener("focusin", () => {
        paused = true;
        stopAutoSlide();
      });
      tWrap.addEventListener("focusout", () => {
        paused = false;
        startAutoSlide();
      });
    }

    let scrollTick = null;
    tTrack.addEventListener(
      "scroll",
      () => {
        if (scrollTick) return;
        scrollTick = window.requestAnimationFrame(() => {
          renderDotsAndButtons();
          scrollTick = null;
        });
      },
      { passive: true }
    );

    window.addEventListener("resize", renderDotsAndButtons, { passive: true });
    renderDotsAndButtons();
    startAutoSlide();
  }

  // Animated Trainer Impact Counters (11 Years, 7,000+, 20K+)
  const counterNodes = Array.from(document.querySelectorAll("[data-count-target]"));
  if (counterNodes.length) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const formatValue = (val, suffix) => `${val.toLocaleString("en-US")}${suffix}`;

    const animateCounter = (el) => {
      if (el.dataset.counted === "true") return;
      el.dataset.counted = "true";

      const target = Number(el.dataset.countTarget);
      const suffix = el.dataset.countSuffix || "";
      if (!Number.isFinite(target) || reducedMotion) {
        el.textContent = formatValue(target, suffix);
        return;
      }

      const duration = 1400;
      const startTime = performance.now();
      el.textContent = formatValue(0, suffix);

      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        el.textContent = formatValue(current, suffix);
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = formatValue(target, suffix);
        }
      };

      window.requestAnimationFrame(step);
    };

    if ("IntersectionObserver" in window) {
      const counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.35 }
      );
      counterNodes.forEach((node) => counterObserver.observe(node));
    } else {
      counterNodes.forEach(animateCounter);
    }
  }

  // Click-to-Enlarge Lightbox for Session Feedback Photos
  const lightbox = document.getElementById("feedback-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  if (lightbox && lightboxImg && lightboxCaption) {
    document.querySelectorAll("[data-lightbox-src]").forEach((btn) => {
      btn.addEventListener("click", () => {
        lightboxImg.src = btn.dataset.lightboxSrc || "";
        lightboxImg.alt = btn.dataset.lightboxAlt || "";
        lightboxCaption.textContent = btn.dataset.lightboxCaption || "";
        lightbox.showModal();
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener("click", () => lightbox.close());
    }

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });
  }
})();
