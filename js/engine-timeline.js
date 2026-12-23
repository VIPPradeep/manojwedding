/**
 * Wedding Timeline Scroll Choreography
 * Progressively draws the central golden line as the user scrolls and
 * reveals each event row elegantly with alternating slide-in motion,
 * blooming diamond nodes, and soft emblem settles.
 */
(function () {
  "use strict";

  function initTimeline() {
    var section = document.getElementById("rec2684632703");
    if (!section) return;

    var head = section.querySelector(".my-tl-head");
    var list = section.querySelector(".my-tl-list");
    var rows = Array.prototype.slice.call(
      section.querySelectorAll(".my-tl-row")
    );
    if (!list || !rows.length) return;

    var prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      if (head) head.classList.add("is-visible");
      rows.forEach(function (row) {
        row.classList.add("is-visible");
      });
      return;
    }

    // Add progressive enhancement class only after JS initializes.
    section.classList.add("my-tl-anim-ready");

    // Inject the animated golden progress bar along the center axis.
    var progressBar = list.querySelector(".my-tl-progress");
    if (!progressBar) {
      progressBar = document.createElement("div");
      progressBar.className = "my-tl-progress";
      progressBar.setAttribute("aria-hidden", "true");
      list.insertBefore(progressBar, list.firstChild);
    }

    // Keep track of scroll-linked golden line drawing.
    var rafPending = false;
    var maxReached = 0;

    function updateLineProgress() {
      rafPending = false;
      var rect = list.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var triggerPoint = vh * 0.72;
      var progress = (triggerPoint - rect.top) / Math.max(1, rect.height);
      var clamped = Math.max(0, Math.min(1, progress));

      // Keep the drawn line smoothly advancing so it never shrinks jarringly.
      if (clamped > maxReached) {
        maxReached = clamped;
      }
      progressBar.style.transform = "translateX(-50%) scaleY(" + maxReached.toFixed(4) + ")";
    }

    function requestProgressUpdate() {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(updateLineProgress);
    }

    // Observe header and rows so they unveil elegantly on scroll.
    var targets = head ? [head].concat(rows) : rows.slice();

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.16,
          rootMargin: "0px 0px -6% 0px",
        }
      );

      targets.forEach(function (el) {
        observer.observe(el);
      });
    } else {
      // Fallback for older browsers without IntersectionObserver.
      targets.forEach(function (el) {
        el.classList.add("is-visible");
      });
      maxReached = 1;
      progressBar.style.transform = "translateX(-50%) scaleY(1)";
    }

    window.addEventListener("scroll", requestProgressUpdate, { passive: true });
    window.addEventListener("resize", requestProgressUpdate, { passive: true });
    window.addEventListener("webgencyIntroDone", function () {
      setTimeout(requestProgressUpdate, 250);
    });

    // Initial pass in case the user reloads mid-page on the timeline.
    requestProgressUpdate();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTimeline);
  } else {
    initTimeline();
  }
})();
