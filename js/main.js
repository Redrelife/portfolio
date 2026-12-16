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
})();
