/* ============================================================
   BUBBLIER — Premium Cinematic JavaScript
   FIXES APPLIED:
     FIX 2 · Canvas frame-sequence scroll video
     FIX 3 · GSAP infinite marquee loop (replaces CSS animation)
     FIX 5 · Gallery "View More" toggle
     FIX 6 · Global mobile perf + touch-safe interactions
     FIX 7 · Debounced scroll events, lazy load, non-blocking
   ============================================================ */

(function () {
  "use strict";

  /* ============================================================
     UTILITY — debounce
  ============================================================ */
  function debounce(fn, ms) {
    let t;
    return function () {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, arguments), ms);
    };
  }

  /* ============================================================
     DETECT TOUCH
  ============================================================ */
  const isTouch = ("ontouchstart" in window) || navigator.maxTouchPoints > 0;

  /* ============================================================
     1. LENIS SMOOTH SCROLL
  ============================================================ */
  const lenis = new Lenis({
    duration: 1.4,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: "vertical",
    gestureDirection: "vertical",
    smooth: true,
    mouseMultiplier: 1.0,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
  });

  gsap.ticker.add((time) => { lenis.raf(time * 1000); });
  gsap.ticker.lagSmoothing(0);
  lenis.on("scroll", ScrollTrigger.update);

  /* ============================================================
     2. CUSTOM CURSOR — desktop only
  ============================================================ */
  if (!isTouch) {
    const cursor = document.getElementById("cursor");
    const follower = document.getElementById("cursor-follower");
    let mouseX = 0, mouseY = 0;
    let followerX = 0, followerY = 0;

    document.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      gsap.to(cursor, { x: mouseX, y: mouseY, duration: 0.08, ease: "power2.out" });
    });

    (function animateFollower() {
      followerX += (mouseX - followerX) * 0.1;
      followerY += (mouseY - followerY) * 0.1;
      gsap.set(follower, { x: followerX, y: followerY });
      requestAnimationFrame(animateFollower);
    })();

    document.querySelectorAll("a, button, .menu-card, .masonry-item, .feature-card").forEach(function (el) {
      el.addEventListener("mouseenter", function () { gsap.to(cursor, { scale: 2, duration: 0.3, ease: "power2.out" }); });
      el.addEventListener("mouseleave", function () { gsap.to(cursor, { scale: 1, duration: 0.3, ease: "power2.out" }); });
    });
  }

  /* ============================================================
     3. LOADER ANIMATION
  ============================================================ */
  const loaderTl = gsap.timeline();
  const loaderCircles = document.querySelectorAll(".loader-logo circle:not(:first-child)");

  loaderTl
    .to(loaderCircles, { opacity: 1, stagger: 0.15, duration: 0.6, ease: "power2.out" })
    .to(".loader-text", { opacity: 1, duration: 0.5, y: 0 }, "-=0.2")
    .to(loaderCircles, { opacity: 0, stagger: 0.1, duration: 0.3, ease: "power2.in" }, "+=0.6")
    .to("#loader", {
      opacity: 0,
      duration: 0.8,
      ease: "power2.inOut",
      onComplete: function () {
        document.getElementById("loader").style.display = "none";
        initHeroAnimations();
      },
    });

  /* ============================================================
     4. HERO ANIMATIONS
  ============================================================ */
  function initHeroAnimations() {
    var heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });
    heroTl
      .to(".hero-eyebrow", { opacity: 1, y: 0, duration: 0.8 })
      .to(".line", { opacity: 1, y: "0%", duration: 1, stagger: 0.15, ease: "power4.out" }, "-=0.4")
      .to(".hero-sub", { opacity: 1, y: 0, duration: 0.8 }, "-=0.4")
      .to(".btn-primary", { opacity: 1, y: 0, duration: 0.7 }, "-=0.4")
      .to(".scroll-indicator", { opacity: 1, duration: 0.6 }, "-=0.2")
      .to(".hero-badge", { opacity: 1, duration: 0.6 }, "-=0.3");
  }

  /* ============================================================
     5. NAVBAR SCROLL BEHAVIOR
  ============================================================ */
  var navbar = document.getElementById("navbar");
  lenis.on("scroll", function (s) {
    navbar.classList.toggle("scrolled", s.scroll > 80);
  });

  /* ============================================================
     6. HAMBURGER MENU
  ============================================================ */
  var hamburger = document.getElementById("hamburger");
  var mobileNav = document.getElementById("mobileNav");

  hamburger.addEventListener("click", function () {
    var isOpen = hamburger.classList.toggle("open");
    mobileNav.classList.toggle("open", isOpen);
    document.body.style.overflow = isOpen ? "hidden" : "";
  });
  document.querySelectorAll(".mobile-link").forEach(function (link) {
    link.addEventListener("click", function () {
      hamburger.classList.remove("open");
      mobileNav.classList.remove("open");
      document.body.style.overflow = "";
    });
  });

  /* ============================================================
     7. SMOOTH SCROLL ANCHOR LINKS
  ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      var target = document.querySelector(this.getAttribute("href"));
      if (target) {
        lenis.scrollTo(target, {
          offset: -80,
          duration: 1.6,
          easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        });
      }
    });
  });

  /* ============================================================
     FIX 2 · CANVAS-BASED FRAME-SEQUENCE SCROLL VIDEO
     ─────────────────────────────────────────────────────────
     HOW TO ACTIVATE — add before <script src="script.js">:
       <script>
         window.BUBBLE_FRAMES_PATH  = "assets/frames/frame";
         window.BUBBLE_FRAMES_EXT   = ".jpg";
         window.BUBBLE_FRAME_COUNT  = 120;
         window.BUBBLE_FRAME_DIGITS = 3;
       </script>
     Frames must be named e.g. frame001.jpg … frame120.jpg
     Canvas auto-activates; <video> hides automatically.
  ============================================================ */
  (function initScrollCanvas() {
    var FRAMES_PATH  = window.BUBBLE_FRAMES_PATH  || null;
    var FRAMES_EXT   = window.BUBBLE_FRAMES_EXT   || ".jpg";
    var FRAME_COUNT  = window.BUBBLE_FRAME_COUNT  || 0;
    var FRAME_DIGITS = window.BUBBLE_FRAME_DIGITS || 3;

    if (!FRAMES_PATH || FRAME_COUNT < 2) return;

    var canvas  = document.getElementById("heroCanvas");
    var video   = document.getElementById("heroVideo");
    if (!canvas || !video) return;

    var ctx = canvas.getContext("2d");
    var images = new Array(FRAME_COUNT);
    var loadedCount = 0;
    var currentFrame = 0;
    var rafId = null;

    function padNum(n, digits) {
      return String(n + 1).padStart(digits, "0");
    }

    function framePath(i) {
      return FRAMES_PATH + padNum(i, FRAME_DIGITS) + FRAMES_EXT;
    }

    function resizeCanvas() {
      var dpr = Math.min(devicePixelRatio || 1, 2); // cap at 2x for perf
      canvas.width  = canvas.offsetWidth  * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderFrame(currentFrame);
    }

    function renderFrame(index) {
      var img = images[index];
      if (!img || !img.complete) return;

      var cw = canvas.offsetWidth;
      var ch = canvas.offsetHeight;
      var iw = img.naturalWidth;
      var ih = img.naturalHeight;

      // object-fit: cover
      var scale = Math.max(cw / iw, ch / ih);
      var sw = iw * scale;
      var sh = ih * scale;
      var sx = (cw - sw) / 2;
      var sy = (ch - sh) / 2;

      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, sx, sy, sw, sh);
    }

    function loadFrame(i, priority) {
      var img = new Image();
      img.decoding = priority ? "sync" : "async";
      img.onload = function () {
        images[i] = img;
        loadedCount++;
        if (loadedCount === 1 && i === 0) {
          canvas.style.display = "block";
          video.style.display  = "none";
          video.pause();
          resizeCanvas();
        }
      };
      img.onerror = function () { loadedCount++; };
      img.src = framePath(i);
    }

    // Load first frame with priority, stagger rest (FIX 7 — avoid main-thread blocks)
    loadFrame(0, true);

    var qi = 1;
    function loadNext() {
      if (qi < FRAME_COUNT) {
        loadFrame(qi++, false);
        if (qi % 4 === 0) { setTimeout(loadNext, 16); }
        else { loadNext(); }
      }
    }
    setTimeout(loadNext, 80);

    ScrollTrigger.create({
      trigger: "#hero",
      start: "top top",
      end: "bottom top",
      scrub: 0.5,
      onUpdate: function (self) {
        var targetFrame = Math.round(self.progress * (FRAME_COUNT - 1));
        if (targetFrame === currentFrame) return;
        if (rafId) cancelAnimationFrame(rafId);
        currentFrame = targetFrame;
        rafId = requestAnimationFrame(function () { renderFrame(currentFrame); });
      },
    });

    window.addEventListener("resize", debounce(resizeCanvas, 150));
  })();

  /* ============================================================
     8. HERO VIDEO PARALLAX (active when canvas frame mode is off)
  ============================================================ */
  gsap.registerPlugin(ScrollTrigger);

  var heroVideoEl = document.getElementById("heroVideo");
  if (heroVideoEl) {
    gsap.to(heroVideoEl, {
      scale: 1.12, ease: "none",
      scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true },
    });
  }

  /* ============================================================
     MARQUEE — SCROLL-DIRECTION-REACTIVE INFINITE LOOP
     ─────────────────────────────────────────────────────────
     Behaviour:
       • Scroll DOWN  → track moves LEFT  (normal direction)
       • Scroll UP    → track moves RIGHT (reverse direction)
       • No scroll    → gentle constant drift to the left
       • No visible seam, no jump, buttery smooth
     Method:
       • Maintain a cumulative `xPos` variable in pixels
       • Each gsap.ticker frame: xPos += velocity contribution
       • velocity decays to a base drift when scroll stops
       • Wrap: when |xPos| >= one clone width, snap back by that width
       • All three .marquee-item clones sit at (i * itemW + xPos) mod totalW
  ============================================================ */
  (function initMarquee() {
    var track = document.getElementById("marqueeTrack");
    if (!track) return;

    var items = Array.from(track.querySelectorAll(".marquee-item"));
    if (items.length < 2) return;

    var itemW     = 0;   // width of one clone (measured after layout)
    var xPos      = 0;   // cumulative offset in px (negative = moved left)
    var velocity  = 0;   // current scroll velocity contribution (px/frame)
    var BASE_DRIFT = -0.45; // gentle constant leftward drift (px/frame @ 60fps)
    var lastScrollY = window.scrollY;
    var lastScrollTime = performance.now();
    var scrollVel = 0;   // raw scroll velocity (px/frame)

    // ── Measure ──────────────────────────────────────────────
    function measure() {
      itemW = items[0].getBoundingClientRect().width;
      // Lay all clones end-to-end from xPos=0
      items.forEach(function (item, i) {
        gsap.set(item, { x: i * itemW });
      });
      xPos = 0;
      scrollVel = 0;
      velocity = BASE_DRIFT;
    }

    // ── Track scroll velocity ─────────────────────────────────
    // We read scroll position on every scroll event and derive a
    // velocity in px/frame. Positive = scrolled down, negative = up.
    function onScroll() {
      var now = performance.now();
      var dt  = Math.max(now - lastScrollTime, 1);  // ms since last event
      var dy  = window.scrollY - lastScrollY;       // px scrolled
      // Convert to px/frame (assume 60fps → 16.67ms per frame)
      scrollVel = (dy / dt) * 16.67;
      lastScrollY   = window.scrollY;
      lastScrollTime = now;
    }
    window.addEventListener("scroll", onScroll, { passive: true });

    // ── Per-frame tick ────────────────────────────────────────
    function tick() {
      if (!itemW) return;

      // Blend scroll velocity into motion velocity.
      // scrollVel > 0 → scrolling down → move left (negative x)
      // scrollVel < 0 → scrolling up   → move right (positive x)
      var targetVelocity = BASE_DRIFT - scrollVel * 1.6;

      // Clamp so it never goes absurdly fast
      targetVelocity = Math.max(-8, Math.min(8, targetVelocity));

      // Lerp: smooth easing toward target velocity
      velocity += (targetVelocity - velocity) * 0.08;

      // Advance position
      xPos += velocity;

      // Seamless wrap: keep xPos in range [-itemW, 0]
      var totalW = itemW * items.length;
      // Normalise xPos into (-totalW, 0] range
      xPos = ((xPos % totalW) + totalW) % totalW;
      // Shift so it's always negative (left-biased offset)
      if (xPos > 0) xPos -= totalW;

      // Apply to each item: natural position + offset, wrap individually
      items.forEach(function (item, i) {
        var x = i * itemW + xPos;
        // If this item has scrolled fully off the left, teleport to the right
        if (x < -itemW) x += totalW;
        gsap.set(item, { x: x });
      });

      // Decay scroll velocity toward zero (no new scroll events)
      scrollVel *= 0.88;
    }

    // ── Init & start ─────────────────────────────────────────
    // Wait one rAF for layout to settle before measuring
    requestAnimationFrame(function () {
      measure();
      gsap.ticker.add(tick);
    });

    // Rebuild on resize
    window.addEventListener("resize", debounce(function () {
      measure();
    }, 200));
  })();

  /* ============================================================
     8. HERO SCROLL DEPTH ZOOM (PART 2)
  ============================================================ */
  gsap.registerPlugin(ScrollTrigger);

  var heroVideoEl = document.getElementById("heroVideo");
  if (heroVideoEl) {
    gsap.to(heroVideoEl, {
      scale: 1.14, ease: "none",
      scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true },
    });
  }
  var heroCanvasEl = document.getElementById("heroCanvas");
  if (heroCanvasEl) {
    gsap.to(heroCanvasEl, {
      scale: 1.14, ease: "none",
      scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true },
    });
  }

  /* ============================================================
     PART 2 — FRAMER-LIKE MICRO-INTERACTIONS
  ============================================================ */

  // Button press (mousedown → scale 0.95, mouseup → spring back)
  document.querySelectorAll(".btn-primary, .btn-outline, .btn-glow, .btn-view-menu, .menu-cta").forEach(function (btn) {
    btn.addEventListener("mousedown", function () {
      gsap.to(btn, { scale: 0.95, duration: 0.1, ease: "power2.out" });
    });
    ["mouseup", "mouseleave"].forEach(function (ev) {
      btn.addEventListener(ev, function () {
        gsap.to(btn, { scale: 1, duration: 0.25, ease: "back.out(2)" });
      });
    });
  });

  // Stagger children reveal per section
  document.querySelectorAll(".features-section, .menu-section, .about-section, .gallery-section, .cta-section").forEach(function (section) {
    var children = section.querySelectorAll("h2, h3, p, .section-tag, .about-p, .value-item");
    gsap.fromTo(children,
      { opacity: 0, y: 28 },
      { opacity: 1, y: 0, duration: 0.75, ease: "power3.out", stagger: 0.07,
        scrollTrigger: { trigger: section, start: "top 78%", once: true } }
    );
  });

  /* ============================================================
     9. FEATURES CARDS — SCROLL REVEAL + TILT
  ============================================================ */
  gsap.fromTo(".features-section .section-header",
    { opacity: 0, y: 50 },
    { opacity: 1, y: 0, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: ".features-section", start: "top 80%" } }
  );

  gsap.fromTo(".feature-card",
    { opacity: 0, y: 60 },
    { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.12,
      scrollTrigger: { trigger: ".features-grid", start: "top 80%" } }
  );

  // FIX 6: Tilt disabled on touch devices
  if (!isTouch) {
    document.querySelectorAll("[data-tilt]").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var rect = card.getBoundingClientRect();
        var rotateX = (((e.clientY - rect.top)  / rect.height) - 0.5) * -16;
        var rotateY = (((e.clientX - rect.left) / rect.width)  - 0.5) * 16;
        gsap.to(card, { rotateX: rotateX, rotateY: rotateY, transformPerspective: 800, duration: 0.4, ease: "power2.out" });
      });
      card.addEventListener("mouseleave", function () {
        gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.6, ease: "power3.out" });
      });
    });
  }

  /* ============================================================
     10. MENU CARDS — SCROLL REVEAL + VIEW FULL MENU (PART 4)
  ============================================================ */
  gsap.fromTo(".menu-section .section-header",
    { opacity: 0, y: 50 },
    { opacity: 1, y: 0, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: ".menu-section", start: "top 80%" } }
  );

  gsap.fromTo(".menu-card",
    { opacity: 0, y: 70, scale: 0.96 },
    { opacity: 1, y: 0, scale: 1, duration: 0.85, ease: "power3.out", stagger: 0.1,
      scrollTrigger: { trigger: ".menu-grid", start: "top 80%" } }
  );

  gsap.fromTo(".menu-view-all",
    { opacity: 0, y: 30 },
    { opacity: 1, y: 0, duration: 0.8, ease: "power3.out",
      scrollTrigger: { trigger: ".menu-view-all", start: "top 90%" } }
  );

  /* ============================================================
     11. ABOUT SECTION
  ============================================================ */
  gsap.fromTo(".about-visual",
    { opacity: 0, x: -60 },
    { opacity: 1, x: 0, duration: 1.1, ease: "power3.out",
      scrollTrigger: { trigger: ".about-section", start: "top 75%" } }
  );
  gsap.fromTo(".about-text",
    { opacity: 0, x: 60 },
    { opacity: 1, x: 0, duration: 1.1, ease: "power3.out",
      scrollTrigger: { trigger: ".about-section", start: "top 75%" } }
  );
  gsap.fromTo(".about-stat-card",
    { opacity: 0, y: 30 },
    { opacity: 1, y: 0, duration: 0.8, delay: 0.3, ease: "power3.out",
      scrollTrigger: { trigger: ".about-section", start: "top 65%" } }
  );
  gsap.fromTo(".about-stat-card2",
    { opacity: 0, y: 30 },
    { opacity: 1, y: 0, duration: 0.8, delay: 0.5, ease: "power3.out",
      scrollTrigger: { trigger: ".about-section", start: "top 65%" } }
  );

  /* ============================================================
     12. GALLERY — STAGGERED REVEAL
  ============================================================ */
  gsap.fromTo(".gallery-section .section-header",
    { opacity: 0, y: 50 },
    { opacity: 1, y: 0, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: ".gallery-section", start: "top 80%" } }
  );
  gsap.fromTo(".masonry-item",
    { opacity: 0, y: 50, scale: 0.95 },
    { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: "power3.out", stagger: 0.1,
      scrollTrigger: { trigger: ".masonry-grid", start: "top 80%" } }
  );

  /* FIX 5 · Gallery "View More" button */
  (function initGalleryViewMore() {
    var btn = document.getElementById("galleryViewMore");
    if (!btn) return;

    btn.addEventListener("click", function () {
      var hidden = document.querySelectorAll(".masonry-item:nth-child(n+5):not(.gallery-visible)");
      hidden.forEach(function (item) { item.classList.add("gallery-visible"); });

      gsap.fromTo(hidden,
        { opacity: 0, y: 40, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "power3.out", stagger: 0.1 }
      );

      gsap.to(btn.parentElement, {
        opacity: 0, duration: 0.4, onComplete: function () {
          btn.parentElement.style.display = "none";
        },
      });

      ScrollTrigger.refresh();
    });
  })();

  /* ============================================================
     13. CTA SECTION
  ============================================================ */
  gsap.fromTo(".cta-title",
    { opacity: 0, y: 60 },
    { opacity: 1, y: 0, duration: 1.1, ease: "power3.out",
      scrollTrigger: { trigger: ".cta-section", start: "top 75%" } }
  );
  gsap.fromTo(".btn-glow",
    { opacity: 0, y: 30, scale: 0.95 },
    { opacity: 1, y: 0, scale: 1, duration: 0.8, delay: 0.3, ease: "power3.out",
      scrollTrigger: { trigger: ".cta-section", start: "top 75%" } }
  );
  gsap.fromTo(".float-bubble",
    { opacity: 0, scale: 0 },
    { opacity: 1, scale: 1, duration: 1, ease: "elastic.out(1, 0.5)", stagger: 0.15,
      scrollTrigger: { trigger: ".cta-section", start: "top 80%" } }
  );

  if (!isTouch) {
    var ctaSection = document.querySelector(".cta-section");
    if (ctaSection) {
      ctaSection.addEventListener("mousemove", function (e) {
        var rect = ctaSection.getBoundingClientRect();
        var xPct = ((e.clientX - rect.left) / rect.width  * 100).toFixed(1);
        var yPct = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1);
        gsap.to(".cta-bg", {
          background: "radial-gradient(ellipse 60% 50% at " + xPct + "% " + yPct + "%, rgba(255,107,74,0.12) 0%, transparent 70%)",
          duration: 0.6, ease: "power2.out",
        });
      });
    }
  }

  /* ============================================================
     14. FOOTER REVEAL
  ============================================================ */
  gsap.fromTo(".footer-brand, .footer-links-group, .footer-social-group",
    { opacity: 0, y: 40 },
    { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.12,
      scrollTrigger: { trigger: ".footer", start: "top 85%" } }
  );

  /* ============================================================
     15. SECTION HEADER PARALLAX — desktop only (FIX 7 perf)
  ============================================================ */
  if (!isTouch) {
    document.querySelectorAll(".section-title").forEach(function (title) {
      gsap.fromTo(title, { y: 0 }, {
        y: -20, ease: "none",
        scrollTrigger: { trigger: title, start: "top bottom", end: "bottom top", scrub: 0.5 },
      });
    });
  }

  /* ============================================================
     16. STAT COUNTER ANIMATION
  ============================================================ */
  function animateCounter(el, target, suffix) {
    var obj = { val: 0 };
    gsap.to(obj, {
      val: target, duration: 2, ease: "power2.out",
      onUpdate: function () { el.textContent = Math.round(obj.val).toLocaleString() + suffix; },
      scrollTrigger: { trigger: el, start: "top 80%", once: true },
    });
  }

  var stat1 = document.querySelector(".about-stat-card .stat-num");
  var stat2 = document.querySelector(".about-stat-card2 .stat-num");
  if (stat1) animateCounter(stat1, 50, "+");
  if (stat2) animateCounter(stat2, 100, "K+");

  /* ============================================================
     17. NEWSLETTER
  ============================================================ */
  var newsletterBtn   = document.querySelector(".newsletter-form button");
  var newsletterInput = document.querySelector(".newsletter-form input");

  if (newsletterBtn && newsletterInput) {
    newsletterBtn.addEventListener("click", function () {
      if (!newsletterInput.value.trim()) return;
      gsap.timeline()
        .to(newsletterBtn, { scale: 0.9, duration: 0.1 })
        .to(newsletterBtn, { scale: 1.1, duration: 0.2 })
        .to(newsletterBtn, { scale: 1,   duration: 0.2 });
      newsletterInput.value = "";
      newsletterBtn.textContent = "✓";
      setTimeout(function () { newsletterBtn.textContent = "→"; }, 2000);
    });
  }

  /* ============================================================
     FIX 7 · PERFORMANCE — final ScrollTrigger refresh
  ============================================================ */
  window.addEventListener("load", function () {
    setTimeout(function () { ScrollTrigger.refresh(); }, 100);
  });

})();
