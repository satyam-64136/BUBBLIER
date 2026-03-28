/* ============================================================
   BUBBLIER — Premium Cinematic JavaScript
   ============================================================ */

(function () {
  "use strict";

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

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Connect Lenis with GSAP ScrollTrigger
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  /* ============================================================
     2. CUSTOM CURSOR
  ============================================================ */
  const cursor = document.getElementById("cursor");
  const follower = document.getElementById("cursor-follower");
  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    gsap.to(cursor, {
      x: mouseX,
      y: mouseY,
      duration: 0.08,
      ease: "power2.out",
    });
  });

  function animateFollower() {
    followerX += (mouseX - followerX) * 0.1;
    followerY += (mouseY - followerY) * 0.1;
    gsap.set(follower, { x: followerX, y: followerY });
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // Cursor states
  document.querySelectorAll("a, button, .menu-card, .masonry-item, .feature-card").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      gsap.to(cursor, { scale: 2, duration: 0.3, ease: "power2.out" });
    });
    el.addEventListener("mouseleave", () => {
      gsap.to(cursor, { scale: 1, duration: 0.3, ease: "power2.out" });
    });
  });

  /* ============================================================
     3. LOADER ANIMATION
  ============================================================ */
  const loaderTl = gsap.timeline();
  const loaderCircles = document.querySelectorAll(".loader-logo circle:not(:first-child)");

  loaderTl
    .to(loaderCircles, {
      opacity: 1,
      stagger: 0.15,
      duration: 0.6,
      ease: "power2.out",
    })
    .to(".loader-text", { opacity: 1, duration: 0.5, y: 0 }, "-=0.2")
    .to(loaderCircles, { opacity: 0, stagger: 0.1, duration: 0.3, ease: "power2.in" }, "+=0.6")
    .to("#loader", {
      opacity: 0,
      duration: 0.8,
      ease: "power2.inOut",
      onComplete: () => {
        document.getElementById("loader").style.display = "none";
        initHeroAnimations();
      },
    });

  /* ============================================================
     4. HERO ANIMATIONS
  ============================================================ */
  function initHeroAnimations() {
    const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });

    heroTl
      .to(".hero-eyebrow", { opacity: 1, y: 0, duration: 0.8 })
      .to(".line", {
        opacity: 1,
        y: "0%",
        duration: 1,
        stagger: 0.15,
        ease: "power4.out",
      }, "-=0.4")
      .to(".hero-sub", { opacity: 1, y: 0, duration: 0.8 }, "-=0.4")
      .to(".btn-primary", { opacity: 1, y: 0, duration: 0.7 }, "-=0.4")
      .to(".scroll-indicator", { opacity: 1, duration: 0.6 }, "-=0.2")
      .to(".hero-badge", { opacity: 1, duration: 0.6 }, "-=0.3");
  }

  /* ============================================================
     5. NAVBAR SCROLL BEHAVIOR
  ============================================================ */
  const navbar = document.getElementById("navbar");

  lenis.on("scroll", ({ scroll }) => {
    if (scroll > 80) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });

  /* ============================================================
     6. HAMBURGER MENU
  ============================================================ */
  const hamburger = document.getElementById("hamburger");
  const mobileNav = document.getElementById("mobileNav");

  hamburger.addEventListener("click", () => {
    const isOpen = hamburger.classList.toggle("open");
    mobileNav.classList.toggle("open", isOpen);
    document.body.style.overflow = isOpen ? "hidden" : "";
  });

  document.querySelectorAll(".mobile-link").forEach((link) => {
    link.addEventListener("click", () => {
      hamburger.classList.remove("open");
      mobileNav.classList.remove("open");
      document.body.style.overflow = "";
    });
  });

  /* ============================================================
     7. SMOOTH SCROLL FOR ANCHOR LINKS
  ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute("href"));
      if (target) {
        lenis.scrollTo(target, {
          offset: -80,
          duration: 1.6,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
      }
    });
  });

  /* ============================================================
     8. HERO VIDEO PARALLAX
  ============================================================ */
  gsap.registerPlugin(ScrollTrigger);

  gsap.to("#heroVideo", {
    scale: 1.12,
    ease: "none",
    scrollTrigger: {
      trigger: "#hero",
      start: "top top",
      end: "bottom top",
      scrub: true,
    },
  });

  /* ============================================================
     9. FEATURES CARDS — SCROLL REVEAL + TILT
  ============================================================ */
  gsap.fromTo(
    ".features-section .section-header",
    { opacity: 0, y: 50 },
    {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".features-section",
        start: "top 80%",
      },
    }
  );

  gsap.fromTo(
    ".feature-card",
    { opacity: 0, y: 60 },
    {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: "power3.out",
      stagger: 0.12,
      scrollTrigger: {
        trigger: ".features-grid",
        start: "top 80%",
      },
    }
  );

  // 3D Tilt effect on cards
  document.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const rotateX = ((y - cy) / cy) * -8;
      const rotateY = ((x - cx) / cx) * 8;

      gsap.to(card, {
        rotateX,
        rotateY,
        transformPerspective: 800,
        duration: 0.4,
        ease: "power2.out",
      });
    });

    card.addEventListener("mouseleave", () => {
      gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.6,
        ease: "power3.out",
      });
    });
  });

  /* ============================================================
     10. MENU CARDS — SCROLL REVEAL
  ============================================================ */
  gsap.fromTo(
    ".menu-section .section-header",
    { opacity: 0, y: 50 },
    {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".menu-section",
        start: "top 80%",
      },
    }
  );

  gsap.fromTo(
    ".menu-card",
    { opacity: 0, y: 70, scale: 0.96 },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.85,
      ease: "power3.out",
      stagger: 0.1,
      scrollTrigger: {
        trigger: ".menu-grid",
        start: "top 80%",
      },
    }
  );

  /* ============================================================
     11. ABOUT SECTION — PARALLAX + REVEAL
  ============================================================ */
  gsap.fromTo(
    ".about-visual",
    { opacity: 0, x: -60 },
    {
      opacity: 1,
      x: 0,
      duration: 1.1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".about-section",
        start: "top 75%",
      },
    }
  );

  gsap.fromTo(
    ".about-text",
    { opacity: 0, x: 60 },
    {
      opacity: 1,
      x: 0,
      duration: 1.1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".about-section",
        start: "top 75%",
      },
    }
  );

  gsap.fromTo(
    ".about-stat-card",
    { opacity: 0, y: 30 },
    {
      opacity: 1,
      y: 0,
      duration: 0.8,
      delay: 0.3,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".about-section",
        start: "top 65%",
      },
    }
  );

  gsap.fromTo(
    ".about-stat-card2",
    { opacity: 0, y: 30 },
    {
      opacity: 1,
      y: 0,
      duration: 0.8,
      delay: 0.5,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".about-section",
        start: "top 65%",
      },
    }
  );

  /* ============================================================
     12. GALLERY — STAGGERED REVEAL
  ============================================================ */
  gsap.fromTo(
    ".gallery-section .section-header",
    { opacity: 0, y: 50 },
    {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".gallery-section",
        start: "top 80%",
      },
    }
  );

  gsap.fromTo(
    ".masonry-item",
    { opacity: 0, y: 50, scale: 0.95 },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.9,
      ease: "power3.out",
      stagger: 0.1,
      scrollTrigger: {
        trigger: ".masonry-grid",
        start: "top 80%",
      },
    }
  );

  /* ============================================================
     13. CTA SECTION — REVEAL
  ============================================================ */
  gsap.fromTo(
    ".cta-title",
    { opacity: 0, y: 60 },
    {
      opacity: 1,
      y: 0,
      duration: 1.1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".cta-section",
        start: "top 75%",
      },
    }
  );

  gsap.fromTo(
    ".btn-glow",
    { opacity: 0, y: 30, scale: 0.95 },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.8,
      delay: 0.3,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".cta-section",
        start: "top 75%",
      },
    }
  );

  gsap.fromTo(
    ".float-bubble",
    { opacity: 0, scale: 0 },
    {
      opacity: 1,
      scale: 1,
      duration: 1,
      ease: "elastic.out(1, 0.5)",
      stagger: 0.15,
      scrollTrigger: {
        trigger: ".cta-section",
        start: "top 80%",
      },
    }
  );

  /* ============================================================
     14. FOOTER REVEAL
  ============================================================ */
  gsap.fromTo(
    ".footer-brand, .footer-links-group, .footer-social-group",
    { opacity: 0, y: 40 },
    {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: "power3.out",
      stagger: 0.12,
      scrollTrigger: {
        trigger: ".footer",
        start: "top 85%",
      },
    }
  );

  /* ============================================================
     15. MARQUEE SPEED ON SCROLL (speed up on scroll)
  ============================================================ */
  const marqueeTrack = document.querySelector(".marquee-track");
  let marqueeSpeed = 30;

  lenis.on("scroll", ({ velocity }) => {
    const speed = Math.max(5, 30 - Math.abs(velocity) * 3);
    marqueeTrack.style.animationDuration = `${speed}s`;
  });

  /* ============================================================
     16. SECTION HEADER PARALLAX
  ============================================================ */
  document.querySelectorAll(".section-title").forEach((title) => {
    gsap.fromTo(
      title,
      { y: 0 },
      {
        y: -20,
        ease: "none",
        scrollTrigger: {
          trigger: title,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.5,
        },
      }
    );
  });

  /* ============================================================
     17. STAT COUNTER ANIMATION
  ============================================================ */
  function animateCounter(el, target, suffix) {
    const obj = { val: 0 };
    gsap.to(obj, {
      val: target,
      duration: 2,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = Math.round(obj.val).toLocaleString() + suffix;
      },
      scrollTrigger: {
        trigger: el,
        start: "top 80%",
        once: true,
      },
    });
  }

  const stat1 = document.querySelector(".about-stat-card .stat-num");
  const stat2 = document.querySelector(".about-stat-card2 .stat-num");
  if (stat1) animateCounter(stat1, 50, "+");
  if (stat2) animateCounter(stat2, 100, "K+");

  /* ============================================================
     18. NEWSLETTER BUTTON FEEDBACK
  ============================================================ */
  const newsletterBtn = document.querySelector(".newsletter-form button");
  const newsletterInput = document.querySelector(".newsletter-form input");

  if (newsletterBtn) {
    newsletterBtn.addEventListener("click", () => {
      if (newsletterInput.value.trim()) {
        gsap.timeline()
          .to(newsletterBtn, { scale: 0.9, duration: 0.1 })
          .to(newsletterBtn, { scale: 1.1, duration: 0.2 })
          .to(newsletterBtn, { scale: 1, duration: 0.2 });
        newsletterInput.value = "";
        newsletterBtn.textContent = "✓";
        setTimeout(() => { newsletterBtn.textContent = "→"; }, 2000);
      }
    });
  }

  /* ============================================================
     19. HOVER GLOW CURSOR EFFECT ON CTA SECTION
  ============================================================ */
  const ctaSection = document.querySelector(".cta-section");
  if (ctaSection) {
    ctaSection.addEventListener("mousemove", (e) => {
      const rect = ctaSection.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      gsap.to(".cta-bg", {
        background: `radial-gradient(ellipse 60% 50% at ${(x / rect.width) * 100}% ${(y / rect.height) * 100}%, rgba(255,107,74,0.12) 0%, transparent 70%)`,
        duration: 0.6,
        ease: "power2.out",
      });
    });
  }

  /* ============================================================
     20. REFRESH SCROLLTRIGGER ON LOAD
  ============================================================ */
  window.addEventListener("load", () => {
    ScrollTrigger.refresh();
  });

})();
