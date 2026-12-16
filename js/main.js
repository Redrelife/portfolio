(function () {
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector("#site-nav");
  var dialog = document.querySelector("#lightbox");
  var lbImg = document.querySelector("#lb-img");
  var lbTitle = document.querySelector("#lb-title");
  var lbMeta = document.querySelector("#lb-meta");
  var lbPost = document.querySelector("#lb-post");
  var lbCount = document.querySelector("#lb-count");
  var lbLive = document.querySelector("#lb-live");
  var shots = Array.prototype.slice.call(document.querySelectorAll(".shot-btn"));
  var current = 0;
  var desktopNav = window.matchMedia("(min-width: 760px)");

  var main = document.querySelector("main");
  var footer = document.querySelector(".site-footer");

  function setNav(open) {
    header.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (main) main.toggleAttribute("inert", open);
    if (footer) footer.toggleAttribute("inert", open);
  }

  toggle.addEventListener("click", function () {
    var open = !header.classList.contains("is-open");
    setNav(open);
    if (open) {
      var first = nav.querySelector("a");
      if (first) first.focus();
    }
  });

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      setNav(false);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && header.classList.contains("is-open") && !dialog.open) {
      setNav(false);
      toggle.focus();
    }
  });

  document.addEventListener("click", function (event) {
    if (!header.classList.contains("is-open")) return;
    if (header.contains(event.target)) return;
    setNav(false);
  });

  function onDesktopChange(event) {
    if (event.matches) setNav(false);
  }

  if (typeof desktopNav.addEventListener === "function") {
    desktopNav.addEventListener("change", onDesktopChange);
  } else if (typeof desktopNav.addListener === "function") {
    desktopNav.addListener(onDesktopChange);
  }

  function onScroll() {
    header.classList.toggle("is-stuck", window.scrollY > 8);
  }

  onScroll();
  document.addEventListener("scroll", onScroll, { passive: true });

  var navLinks = Array.prototype.slice.call(nav.querySelectorAll("a"));
  var sections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    var active = {};
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) active[entry.target.id] = true;
          else delete active[entry.target.id];
        });
        var currentId = "";
        sections.forEach(function (section) {
          if (active[section.id]) currentId = section.id;
        });
        navLinks.forEach(function (link) {
          var on = currentId && link.getAttribute("href") === "#" + currentId;
          link.classList.toggle("is-current", on);
          if (on) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      },
      { rootMargin: "-45% 0px -48% 0px", threshold: 0.01 }
    );
    sections.forEach(function (section) {
      spy.observe(section);
    });
  }

  header.addEventListener("keydown", function (event) {
    if (!header.classList.contains("is-open") || event.key !== "Tab") return;
    var focusable = [toggle].concat(Array.prototype.slice.call(nav.querySelectorAll("a")));
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  function warm(index) {
    [-1, 1].forEach(function (step) {
      var shot = shots[(index + step + shots.length) % shots.length];
      var preload = new Image();
      preload.src = shot.getAttribute("data-full");
    });
  }

  function render(index, announce) {
    var total = shots.length;
    current = (index + total) % total;
    var shot = shots[current];
    var source = shot.querySelector("img");
    lbImg.alt = source ? source.alt : "";
    lbImg.src = shot.getAttribute("data-full");
    lbTitle.textContent = shot.getAttribute("data-title") || "";
    lbMeta.textContent = shot.getAttribute("data-meta") || "";
    var post = shot.getAttribute("data-post");
    if (post) {
      lbPost.href = post;
      lbPost.hidden = false;
    } else {
      lbPost.hidden = true;
    }
    lbCount.textContent = current + 1 + " з " + total;
    if (announce) {
      lbLive.textContent = lbTitle.textContent + ". " + lbMeta.textContent + ". " + lbCount.textContent;
    }
    warm(current);
  }

  shots.forEach(function (shot, index) {
    shot.addEventListener("click", function () {
      lbLive.textContent = "";
      render(index, false);
      if (!dialog.open) dialog.showModal();
    });
  });

  document.querySelector(".lb-close").addEventListener("click", function () {
    dialog.close();
  });

  document.querySelector(".lb-prev").addEventListener("click", function () {
    render(current - 1, true);
  });

  document.querySelector(".lb-next").addEventListener("click", function () {
    render(current + 1, true);
  });

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      render(current + 1, true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      render(current - 1, true);
    }
  });

  var touchX = null;
  dialog.addEventListener(
    "touchstart",
    function (event) {
      touchX = event.changedTouches[0].clientX;
    },
    { passive: true }
  );

  dialog.addEventListener(
    "touchend",
    function (event) {
      if (touchX == null) return;
      var dx = event.changedTouches[0].clientX - touchX;
      touchX = null;
      if (Math.abs(dx) < 48) return;
      render(dx < 0 ? current + 1 : current - 1, true);
    },
    { passive: true }
  );

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  var wideScreen = window.matchMedia("(min-width: 900px)");

  if (!reduceMotion.matches && "IntersectionObserver" in window) {
    var revealNodes = document.querySelectorAll(
      ".section .kicker, .section h2, .section h3, .about-id, .bio-list li, .skills li, .card, .gallery-intro, .feature, .shot, .contact-list > li"
    );
    var counts = new Map();
    revealNodes.forEach(function (node) {
      var count = counts.get(node.parentElement) || 0;
      counts.set(node.parentElement, count + 1);
      node.classList.add("reveal");
      node.style.transitionDelay = Math.min(count, 8) * 70 + "ms";
      var rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        node.classList.add("is-in");
      }
    });
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.16 }
    );
    revealNodes.forEach(function (node) {
      if (!node.classList.contains("is-in")) revealObserver.observe(node);
    });
  }

  if (!reduceMotion.matches && finePointer.matches) {
    var glow = document.createElement("div");
    glow.className = "cursor-glow";
    glow.setAttribute("aria-hidden", "true");
    document.body.appendChild(glow);
    var targetX = 0;
    var targetY = 0;
    var currentX = 0;
    var currentY = 0;
    var glowOn = false;
    var glowFrame = 0;

    function drawGlow() {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;
      glow.style.transform = "translate3d(" + currentX.toFixed(1) + "px," + currentY.toFixed(1) + "px,0)";
      if (Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5) {
        glowFrame = requestAnimationFrame(drawGlow);
      } else {
        glowFrame = 0;
      }
    }

    document.addEventListener(
      "pointermove",
      function (event) {
        if (event.pointerType && event.pointerType !== "mouse") return;
        targetX = event.clientX;
        targetY = event.clientY;
        if (!glowOn) {
          glowOn = true;
          glow.classList.add("is-on");
        }
        if (!glowFrame) glowFrame = requestAnimationFrame(drawGlow);
      },
      { passive: true }
    );

    document.addEventListener("pointerleave", function () {
      glowOn = false;
      glow.classList.remove("is-on");
    });
  }

  if (!reduceMotion.matches && wideScreen.matches) {
    var heroMain = document.querySelector(".hero-main");
    var heroSide = document.querySelector(".hero-side");
    var parallaxFrame = 0;

    function paintParallax() {
      var distance = Math.min(window.scrollY, 640);
      if (heroMain) heroMain.style.transform = "translate3d(0," + (distance * 0.04).toFixed(2) + "px,0)";
      if (heroSide) heroSide.style.transform = "translate3d(0," + (distance * -0.03).toFixed(2) + "px,0)";
      parallaxFrame = 0;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!parallaxFrame) parallaxFrame = requestAnimationFrame(paintParallax);
      },
      { passive: true }
    );
  }
})();
