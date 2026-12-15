/* ==========================================================================
   KINBOUND STUDIOS — main.js
   Plain JavaScript, no libraries. Every feature is optional: if this file
   fails to load, the site still reads and works (just with less motion).

   CONTENTS
   1. Setup + reduced-motion check
   2. Mobile nav toggle
   3. Scroll reveal
   4. Parallax (mouse + scroll)
   5. Card tilt
   6. Devlog tag filter
   7. Footer year
   ========================================================================== */
(function () {
  "use strict";

  /* 1. SETUP ---------------------------------------------------------------
     The tiny inline script in each page's <head> already added the "js"
     class. We also respect the user's "reduce motion" OS setting. */
  document.documentElement.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


  /* 2. MOBILE NAV ----------------------------------------------------------
     The button toggles the menu and keeps aria-expanded in sync so screen
     readers announce open/closed. Escape closes it. */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("nav-menu");
  if (toggle && menu) {
    var setMenu = function (open) {
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { setMenu(false); toggle.focus(); }
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
  }


  /* 3. SCROLL REVEAL -------------------------------------------------------
     Anything with class "reveal" fades up once when it enters the screen.
     Optional data-delay="1|2" staggers siblings (see CSS). */
  var reveals = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target); // animate only once
        }
      });
    }, { threshold: 0.15 });
    reveals.forEach(function (el) { io.observe(el); });
  }


  /* 4. PARALLAX ------------------------------------------------------------
     Writes CSS variables onto <html>; elements with class "float" read them
     (see "11. MOTION" in style.css). --px/--py are mouse position from -1 to 1,
     --sy is scroll distance. Throttled with requestAnimationFrame. */
  if (!reduceMotion) {
    var root = document.documentElement;
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        root.style.setProperty("--sy", Math.min(window.scrollY, 1200));
        ticking = false;
      });
    }, { passive: true });

    window.addEventListener("mousemove", function (e) {
      root.style.setProperty("--px", (e.clientX / window.innerWidth - 0.5) * 2);
      root.style.setProperty("--py", (e.clientY / window.innerHeight - 0.5) * 2);
    }, { passive: true });
  }


  /* 5. CARD TILT -----------------------------------------------------------
     Elements with data-tilt lean toward the cursor a few degrees. */
  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll("[data-tilt]").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--ry", (x * 8).toFixed(2) + "deg");
        el.style.setProperty("--rx", (-y * 8).toFixed(2) + "deg");
      });
      el.addEventListener("mouseleave", function () {
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
      });
    });
  }


  /* 6. DEVLOG FILTER -------------------------------------------------------
     Buttons carry data-filter="all|<tag>"; entries carry data-tags="a b".
     Uses the native `hidden` attribute so hidden posts leave the a11y tree. */
  var filterBar = document.querySelector(".filters");
  if (filterBar) {
    var entries = document.querySelectorAll("[data-tags]");
    var status = document.getElementById("filter-status");
    filterBar.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      var f = btn.dataset.filter;
      filterBar.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      var shown = 0;
      entries.forEach(function (entry) {
        var match = f === "all" || entry.dataset.tags.split(" ").indexOf(f) !== -1;
        entry.hidden = !match;
        if (match) shown++;
      });
      if (status) status.textContent = shown + (shown === 1 ? " post shown" : " posts shown");
    });
  }


  /* 7. FOOTER YEAR ---------------------------------------------------------
     Keeps the copyright year fresh. (2026 is the fallback in the HTML.) */
  var yr = document.getElementById("year");
  if (yr) yr.textContent = new Date().getFullYear();
})();
