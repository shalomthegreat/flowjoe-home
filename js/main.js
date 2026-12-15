/* FlowJoe — hero interactions
   Kept intentionally light: scroll reveal, nav shadow, subtle parallax tilt,
   and gentle floating callouts. Respects prefers-reduced-motion. */

(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Nav shadow on scroll ---- */
  var nav = document.getElementById("nav");
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Mobile nav toggle ---- */
  var navMenu = document.getElementById("nav-menu");
  var navToggle = document.querySelector(".nav__toggle");
  if (navMenu && navToggle) {
    var setNavOpen = function (open) {
      navMenu.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    navToggle.addEventListener("click", function () {
      setNavOpen(!navMenu.classList.contains("is-open"));
    });
    navMenu.querySelectorAll("a, .nav__connect-btn").forEach(function (link) {
      link.addEventListener("click", function () { setNavOpen(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setNavOpen(false);
    });
  }

  /* ---- Scroll reveal via IntersectionObserver ---- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---- Pointer-driven parallax tilt on the workspace mockup ---- */
  var stage = document.querySelector(".hero__stage");
  var workspace = document.getElementById("workspace");
  if (stage && workspace && !reduceMotion && window.matchMedia("(pointer:fine)").matches) {
    var baseX = 6, baseY = -13, raf = null, tx = baseX, ty = baseY;
    stage.addEventListener("mousemove", function (ev) {
      var r = stage.getBoundingClientRect();
      var px = (ev.clientX - r.left) / r.width - 0.5;
      var py = (ev.clientY - r.top) / r.height - 0.5;
      ty = baseY + px * 8;
      tx = baseX - py * 6;
      schedule();
    });
    stage.addEventListener("mouseleave", function () { ty = baseY; tx = baseX; schedule(); });
    function schedule() {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        workspace.style.transform =
          "rotateX(" + tx.toFixed(2) + "deg) rotateY(" + ty.toFixed(2) + "deg) rotateZ(1.5deg)";
        raf = null;
      });
    }
  }

  /* ---- Gentle floating for callouts ---- */
  if (!reduceMotion) {
    document.querySelectorAll("[data-float]").forEach(function (el, i) {
      el.animate(
        [{ transform: "translateY(0)" }, { transform: "translateY(-7px)" }, { transform: "translateY(0)" }],
        { duration: 4200 + i * 600, iterations: Infinity, easing: "ease-in-out", delay: i * 400 }
      );
    });
  }

  /* ---- Hemisphere slider interaction ---- */
  var hemiSlider = document.getElementById("hemiSlider");
  var sliderLeft = document.getElementById("sliderLeft");
  var sliderHandle = document.getElementById("sliderHandle");
  if (hemiSlider && sliderLeft && sliderHandle) {
    var isDragging = false;
    var container = hemiSlider.querySelector(".slider-widget__container");
    var sliderRight = hemiSlider.querySelector(".slider-widget__side--right");
    var widgetCards = hemiSlider.querySelectorAll(".widget-card");

    /* Spread = evenly across a wide canvas; crowd = stacked pile against the right edge.
       crowdOffset is px from the container's right edge to each card's right side. */
    var cardLayouts = [
      { spreadX: 0.05, spreadY: 0.13, crowdOffset: 52, crowdY: 0.16, rotSpread: -5, rotCrowd: -7 },
      { spreadX: 0.37, spreadY: 0.42, crowdOffset: 26, crowdY: 0.26, rotSpread: 4, rotCrowd: 6 },
      { spreadX: 0.68, spreadY: 0.13, crowdOffset: 0, crowdY: 0.18, rotSpread: -2, rotCrowd: -3 }
    ];

    /* Higher = crowding stays gentle near the default, then accelerates hard toward the right. */
    var CROWD_EASE = 3;

    var lerp = function (a, b, t) {
      return a + (b - a) * t;
    };

    var applySliderLayout = function (pct, containerWidth, containerHeight) {
      var t = (pct - 10) / 80; /* 0 = slider left (canvas wide), 1 = slider right (canvas narrow) */
      var canvasStart = (pct / 100) * containerWidth;
      var canvasWidth = containerWidth - canvasStart;

      sliderHandle.setAttribute("aria-valuenow", Math.round(pct));

      /* Fit the right container to the visible canvas area so cards stay on their side */
      if (sliderRight) {
        sliderRight.style.left = canvasStart + "px";
        sliderRight.style.width = canvasWidth + "px";
      }

      var crowdT = Math.pow(t, CROWD_EASE); /* exponential ease-in for the squeeze */

      widgetCards.forEach(function (card, i) {
        var layout = cardLayouts[i];
        if (!layout) return;

        var size = lerp(128, 92, t);
        var spreadLeft = canvasWidth * layout.spreadX;
        var crowdLeft = canvasWidth - size - layout.crowdOffset;
        var left = lerp(spreadLeft, crowdLeft, crowdT);

        var spreadTop = containerHeight * layout.spreadY;
        var crowdTop = containerHeight * layout.crowdY;
        var top = lerp(spreadTop, crowdTop, crowdT);

        var rotate = lerp(layout.rotSpread, layout.rotCrowd, crowdT);

        card.style.setProperty("--card-left", left + "px");
        card.style.setProperty("--card-top", top + "px");
        card.style.setProperty("--card-rotate", rotate + "deg");
        card.style.setProperty("--card-size", size + "px");
      });
    };

    var updateSlider = function (clientX) {
      if (window.innerWidth <= 760) return; // Disable dragging on mobile layout
      var rect = container.getBoundingClientRect();
      var x = clientX - rect.left;
      var pct = Math.max(10, Math.min(90, (x / rect.width) * 100));
      sliderLeft.style.width = pct + "%";
      sliderHandle.style.left = pct + "%";
      applySliderLayout(pct, rect.width, rect.height);
    };

    var initSliderLayout = function () {
      if (window.innerWidth <= 760) {
        /* Clear any inline geometry left over from desktop so the stacked
           mobile layout (media query) can take over after a resize. */
        if (sliderRight) {
          sliderRight.style.left = "";
          sliderRight.style.width = "";
        }
        return;
      }
      var rect = container.getBoundingClientRect();
      var cssDefault = parseFloat(
        getComputedStyle(hemiSlider).getPropertyValue("--slider-default")
      );
      var pct =
        parseFloat(sliderHandle.style.left) ||
        parseFloat(sliderLeft.style.width) ||
        cssDefault ||
        38;
      applySliderLayout(pct, rect.width, rect.height);
    };

    initSliderLayout();
    window.addEventListener("resize", initSliderLayout);

    var onMove = function (e) {
      if (!isDragging) return;
      var clientX = e.touches ? e.touches[0].clientX : e.clientX;
      updateSlider(clientX);
    };

    var onStart = function (e) {
      if (window.innerWidth <= 760) return;
      isDragging = true;
      var clientX = e.touches ? e.touches[0].clientX : e.clientX;
      updateSlider(clientX);
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onEnd);
      document.addEventListener("touchmove", onMove);
      document.addEventListener("touchend", onEnd);
    };

    var onEnd = function () {
      isDragging = false;
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onEnd);
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("touchend", onEnd);
    };

    sliderHandle.addEventListener("mousedown", onStart);
    sliderHandle.addEventListener("touchstart", onStart);

    sliderHandle.addEventListener("keydown", function (e) {
      if (window.innerWidth <= 760) return;
      var rect = container.getBoundingClientRect();
      var current =
        parseFloat(sliderHandle.style.left) ||
        parseFloat(sliderLeft.style.width) ||
        parseFloat(getComputedStyle(hemiSlider).getPropertyValue("--slider-default")) ||
        38;
      var step = e.shiftKey ? 10 : 4;
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
        e.preventDefault();
        updateSlider(rect.left + ((Math.max(10, current - step) / 100) * rect.width));
      } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
        e.preventDefault();
        updateSlider(rect.left + ((Math.min(90, current + step) / 100) * rect.width));
      } else if (e.key === "Home") {
        e.preventDefault();
        updateSlider(rect.left + (0.1 * rect.width));
      } else if (e.key === "End") {
        e.preventDefault();
        updateSlider(rect.left + (0.9 * rect.width));
      }
    });

    // Click anywhere on container to move
    container.addEventListener("mousedown", function (e) {
      if (e.target !== sliderHandle && !sliderHandle.contains(e.target)) {
        updateSlider(e.clientX);
      }
    });
  }

  /* ---- Core Features horizontal carousel ---- */
  var scroller = document.getElementById("featuresScroller");
  if (scroller) {
    var arrows = document.querySelectorAll(".features__arrow");
    var stepFor = function () {
      var card = scroller.querySelector(".feat-card");
      if (!card) return scroller.clientWidth * 0.8;
      var gap = parseInt(getComputedStyle(scroller).columnGap || getComputedStyle(scroller).gap) || 20;
      return card.offsetWidth + gap;
    };
    var updateArrows = function () {
      var maxScroll = scroller.scrollWidth - scroller.clientWidth - 1;
      arrows.forEach(function (btn) {
        var isPrev = btn.getAttribute("data-scroll") === "prev";
        btn.disabled = isPrev ? scroller.scrollLeft <= 0 : scroller.scrollLeft >= maxScroll;
      });
    };
    arrows.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var dir = btn.getAttribute("data-scroll") === "prev" ? -1 : 1;
        scroller.scrollBy({ left: dir * stepFor(), behavior: reduceMotion ? "auto" : "smooth" });
      });
    });
    scroller.addEventListener("scroll", updateArrows, { passive: true });
    scroller.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        scroller.scrollBy({ left: -stepFor(), behavior: reduceMotion ? "auto" : "smooth" });
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        scroller.scrollBy({ left: stepFor(), behavior: reduceMotion ? "auto" : "smooth" });
      }
    });
    window.addEventListener("resize", updateArrows, { passive: true });
    updateArrows();
  }

  /* ---- Leaving for the account site: show progress on the header divider until the next page loads ---- */
  var siteNav = document.querySelector(".nav");
  if (siteNav) {
    document.addEventListener("click", function (e) {
      var link = e.target.closest && e.target.closest('a[href^="https://account.flowjoe.app"]');
      if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target === "_blank") return;
      siteNav.classList.add("is-leaving");
      link.setAttribute("aria-busy", "true");
    });
    // Coming back with the browser's Back button restores the page from cache: clear the progress line.
    window.addEventListener("pageshow", function () {
      siteNav.classList.remove("is-leaving");
      document.querySelectorAll('a[aria-busy="true"]').forEach(function (a) { a.removeAttribute("aria-busy"); });
    });
  }

  /* ---- Signed in? The header says "Account" instead of "Log in" ----
     Asks the account site only for a yes/no (it answers flowjoe.app and nobody else). Signed out, offline or
     no answer in time: the header simply stays "Log in". Nothing is stored here. */
  if (siteNav && window.fetch) {
    var loginLinks = Array.prototype.filter.call(siteNav.querySelectorAll('a[href^="https://account.flowjoe.app"]'), function (a) {
      return a.textContent.trim() === "Log in";
    });
    if (loginLinks.length) {
      var statusController = window.AbortController ? new AbortController() : null;
      var statusTimer = statusController ? setTimeout(function () { statusController.abort(); }, 4000) : null;
      fetch("https://account.flowjoe.app/api/account/site-status", { credentials: "include", cache: "no-store", signal: statusController ? statusController.signal : undefined })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (status) {
          if (!status || status.signedIn !== true) return;
          loginLinks.forEach(function (a) {
            a.innerHTML = '<svg class="nav__account-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c1.2-3.6 4-5.4 7-5.4s5.8 1.8 7 5.4"/></svg>Account';
            a.classList.add("is-signed-in");
          });
        })
        .catch(function () {})
        .then(function () { if (statusTimer) clearTimeout(statusTimer); });
    }
  }

  /* ---- Connect Modal ---- */
  var modal = document.getElementById("connect-modal");
  var modalBackdrop = document.getElementById("modal-backdrop");
  var modalClose = document.getElementById("modal-close");
  var modalContentTarget = document.getElementById("modal-content-target");
  var modalTriggers = document.querySelectorAll("#connect-modal-trigger, #hero-connect-trigger, #mobile-connect-trigger");
  var teamConnectContent = document.getElementById("team-connect-content");

  // No on-page trigger is required: other pages open this window through /#connect.
  if (modal && modalBackdrop && modalClose && modalContentTarget && teamConnectContent) {
    var openModal = function () {
      // Clone the team connect content into the modal
      modalContentTarget.innerHTML = "";
      var clonedContent = teamConnectContent.cloneNode(true);
      clonedContent.removeAttribute("id");
      clonedContent.removeAttribute("data-reveal");
      clonedContent.removeAttribute("data-reveal-delay");
      clonedContent.classList.add("is-in");
      modalContentTarget.appendChild(clonedContent);
      
      modal.classList.add("is-open");
      document.body.style.overflow = "hidden";
      modalClose.focus();
    };

    var closeModal = function () {
      modal.classList.remove("is-open");
      document.body.style.overflow = "";
      modalContentTarget.innerHTML = "";
    };

    modalTriggers.forEach(function (trigger) {
      trigger.addEventListener("click", openModal);
    });

    // Connect buttons on other pages (e.g. /download) link to /#connect, which opens the same window here.
    if (location.hash === "#connect") {
      history.replaceState(null, "", location.pathname + location.search);
      openModal();
    }

    modalClose.addEventListener("click", closeModal);
    modalBackdrop.addEventListener("click", closeModal);

    document.addEventListener("keydown", function (e) {
      // A window open on top of this one (the contact form) takes Escape first.
      if (e.key === "Escape" && modal.classList.contains("is-open") && !document.querySelector("dialog[open]")) {
        closeModal();
      }
    });
  }

})();
