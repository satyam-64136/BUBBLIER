/* ============================================================
   BUBBLIER — menu.js
   Full Menu Page JavaScript
   Features: loader, smooth scroll, sticky cat nav highlighting,
   GSAP section reveals, card tilts, mobile accordion, button press
   ============================================================ */

(function () {
  "use strict";

  /* ── DETECT TOUCH ── */
  var isTouch = ("ontouchstart" in window) || navigator.maxTouchPoints > 0;

  /* ── DEBOUNCE ── */
  function debounce(fn, ms) {
    var t;
    return function () { clearTimeout(t); t = setTimeout(function () { fn.apply(this, arguments); }, ms); };
  }

  /* ============================================================
     1. LENIS SMOOTH SCROLL
  ============================================================ */
  var lenis = new Lenis({
    duration: 1.4,
    easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
    smooth: true,
    smoothTouch: false,
    touchMultiplier: 2,
  });

  gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
  gsap.ticker.lagSmoothing(0);
  lenis.on("scroll", ScrollTrigger.update);

  /* ============================================================
     2. PAGE LOADER + FADE-IN
  ============================================================ */
  var body = document.querySelector(".menu-page");
  var loader = document.getElementById("menuLoader");
  var loaderCircles = document.querySelectorAll(".loader-logo circle:not(:first-child)");

  var loaderTl = gsap.timeline({
    onComplete: function () {
      loader.style.display = "none";
      body.classList.add("page-ready");
      initHeroAnim();
    },
  });

  loaderTl
    .to(loaderCircles, { opacity: 1, stagger: 0.15, duration: 0.5, ease: "power2.out" })
    .to(".loader-text", { opacity: 1, duration: 0.4 }, "-=0.2")
    .to(loaderCircles, { opacity: 0, stagger: 0.08, duration: 0.3, ease: "power2.in" }, "+=0.5")
    .to(loader, { opacity: 0, duration: 0.7, ease: "power2.inOut" });

  /* ============================================================
     3. HERO ANIMATION
  ============================================================ */
  function initHeroAnim() {
    gsap.set(".mh-line", { opacity: 0, y: "100%" });
    gsap.set(".menu-hero-sub, .mh-tag", { opacity: 0, y: 20 });

    var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl
      .to(".mh-tag",      { opacity: 1, y: 0, duration: 0.7 })
      .to(".mh-line",     { opacity: 1, y: "0%", duration: 1, stagger: 0.15, ease: "power4.out" }, "-=0.4")
      .to(".menu-hero-sub",{ opacity: 1, y: 0, duration: 0.8 }, "-=0.3");
  }

  /* ============================================================
     4. NAVBAR
  ============================================================ */
  var navbar = document.getElementById("navbar");
  // Menu page navbar is always solid (no transparent phase)
  navbar.classList.add("scrolled");

  /* ============================================================
     5. HAMBURGER MENU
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
     6. SMOOTH SCROLL FOR CATEGORY NAV LINKS
  ============================================================ */
  document.querySelectorAll(".cat-link").forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      var targetId = this.getAttribute("data-target");
      var target = document.getElementById(targetId);
      if (target) {
        lenis.scrollTo(target, {
          offset: -130,
          duration: 1.4,
          easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        });
      }
    });
  });

  /* ============================================================
     7. STICKY CAT NAV — HIGHLIGHT ACTIVE ON SCROLL
  ============================================================ */
  var catLinks = document.querySelectorAll(".cat-link");
  var catSections = document.querySelectorAll(".menu-cat-section[id]");

  function updateActiveLink() {
    var scrollY = window.scrollY + 160;
    var active = null;

    catSections.forEach(function (section) {
      if (section.offsetTop <= scrollY) {
        active = section.id;
      }
    });

    catLinks.forEach(function (link) {
      var isActive = link.getAttribute("data-target") === active;
      link.classList.toggle("active", isActive);
    });
  }

  window.addEventListener("scroll", debounce(updateActiveLink, 50), { passive: true });
  updateActiveLink();

  /* ============================================================
     8. GSAP SECTION REVEALS
  ============================================================ */
  gsap.registerPlugin(ScrollTrigger);

  // Hero floating bubbles
  gsap.fromTo(".mh-bubble",
    { opacity: 0, scale: 0.3 },
    { opacity: 1, scale: 1, duration: 1.2, ease: "elastic.out(1, 0.5)", stagger: 0.2,
      scrollTrigger: { trigger: ".menu-hero", start: "top 80%" } }
  );

  // Category section headers
  document.querySelectorAll(".menu-cat-section").forEach(function (section) {
    var header = section.querySelector(".menu-cat-header");
    if (header) {
      gsap.fromTo(header,
        { opacity: 0, x: -40 },
        { opacity: 1, x: 0, duration: 0.9, ease: "power3.out",
          scrollTrigger: { trigger: section, start: "top 80%" } }
      );
    }

    // Cards stagger
    var cards = section.querySelectorAll(".menu-item-card, .topping-item, .options-card");
    if (cards.length) {
      gsap.fromTo(cards,
        { opacity: 0, y: 50, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "power3.out", stagger: 0.08,
          scrollTrigger: { trigger: section, start: "top 75%" } }
      );
    }
  });

  // CTA section
  gsap.fromTo(".menu-cta-section .cta-title",
    { opacity: 0, y: 60 },
    { opacity: 1, y: 0, duration: 1.1, ease: "power3.out",
      scrollTrigger: { trigger: ".menu-cta-section", start: "top 75%" } }
  );
  gsap.fromTo(".menu-cta-section .btn-glow",
    { opacity: 0, y: 30, scale: 0.95 },
    { opacity: 1, y: 0, scale: 1, duration: 0.8, delay: 0.3, ease: "power3.out",
      scrollTrigger: { trigger: ".menu-cta-section", start: "top 75%" } }
  );
  gsap.fromTo(".menu-cta-section .float-bubble",
    { opacity: 0, scale: 0 },
    { opacity: 1, scale: 1, duration: 1, ease: "elastic.out(1, 0.5)", stagger: 0.15,
      scrollTrigger: { trigger: ".menu-cta-section", start: "top 80%" } }
  );

  // Footer reveal
  gsap.fromTo(".footer-brand, .footer-links-group, .footer-social-group",
    { opacity: 0, y: 40 },
    { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.12,
      scrollTrigger: { trigger: ".footer", start: "top 85%" } }
  );

  /* ============================================================
     9. 3D TILT ON MENU ITEM CARDS (desktop only)
  ============================================================ */
  if (!isTouch) {
    document.querySelectorAll(".menu-item-card[data-tilt]").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var rect = card.getBoundingClientRect();
        var rotX = (((e.clientY - rect.top)  / rect.height) - 0.5) * -10;
        var rotY = (((e.clientX - rect.left) / rect.width)  - 0.5) * 10;
        gsap.to(card, { rotateX: rotX, rotateY: rotY, transformPerspective: 900, duration: 0.35, ease: "power2.out" });
      });
      card.addEventListener("mouseleave", function () {
        gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.5, ease: "power3.out" });
      });
    });

    // Custom cursor
    var cursor = document.getElementById("cursor");
    var follower = document.getElementById("cursor-follower");
    var mX = 0, mY = 0, fX = 0, fY = 0;

    document.addEventListener("mousemove", function (e) {
      mX = e.clientX; mY = e.clientY;
      gsap.to(cursor, { x: mX, y: mY, duration: 0.08, ease: "power2.out" });
    });
    (function trackFollower() {
      fX += (mX - fX) * 0.1; fY += (mY - fY) * 0.1;
      gsap.set(follower, { x: fX, y: fY });
      requestAnimationFrame(trackFollower);
    })();

    document.querySelectorAll("a, button, .menu-item-card, .topping-item").forEach(function (el) {
      el.addEventListener("mouseenter", function () { gsap.to(cursor, { scale: 2, duration: 0.3 }); });
      el.addEventListener("mouseleave", function () { gsap.to(cursor, { scale: 1, duration: 0.3 }); });
    });
  }

  /* ============================================================
     10. BUTTON PRESS MICRO-INTERACTION
  ============================================================ */
  document.querySelectorAll(".btn-glow, .cat-link").forEach(function (btn) {
    btn.addEventListener("mousedown", function () {
      gsap.to(btn, { scale: 0.95, duration: 0.1, ease: "power2.out" });
    });
    ["mouseup", "mouseleave"].forEach(function (ev) {
      btn.addEventListener(ev, function () {
        gsap.to(btn, { scale: 1, duration: 0.2, ease: "back.out(2)" });
      });
    });
  });

  /* ============================================================
     11. MOBILE ACCORDION
  ============================================================ */
  if (isTouch || window.innerWidth <= 768) {
    var sections = document.querySelectorAll(".menu-cat-section");

    sections.forEach(function (section) {
      var header = section.querySelector(".menu-cat-header");
      var body = section.querySelector(".menu-items-grid, .toppings-grid, .options-grid");
      if (!header || !body) return;

      // Build toggle button
      var toggle = document.createElement("button");
      toggle.className = "acc-toggle";
      toggle.setAttribute("aria-expanded", "false");

      var titleEl = section.querySelector(".menu-cat-title");
      var title = titleEl ? titleEl.textContent : "Section";

      toggle.innerHTML = title +
        '<svg class="acc-arrow" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

      // Wrap body
      var accBody = document.createElement("div");
      accBody.className = "acc-body collapsed";
      accBody.style.height = "0px";
      accBody.style.overflow = "hidden";

      body.parentNode.insertBefore(accBody, body);
      accBody.appendChild(body);
      section.insertBefore(toggle, header || accBody);

      toggle.addEventListener("click", function () {
        var isOpen = toggle.classList.toggle("open");
        toggle.setAttribute("aria-expanded", isOpen);

        if (isOpen) {
          accBody.classList.remove("collapsed");
          gsap.to(accBody, { height: "auto", duration: 0.5, ease: "power3.inOut" });
        } else {
          gsap.to(accBody, {
            height: 0, duration: 0.4, ease: "power3.inOut",
            onComplete: function () { accBody.classList.add("collapsed"); },
          });
        }
      });
    });
  }

  /* ============================================================
     12. SCROLLTRIGGER REFRESH
  ============================================================ */
  window.addEventListener("load", function () {
    setTimeout(function () { ScrollTrigger.refresh(); }, 100);
  });

})();
