/**
 * Wedding Countdown Timer
 * Counts down to the Muhurtham start time (20 Jan 2027, 6:00 AM IST)
 * with flip transitions and scroll-triggered reveal animations.
 */
(function () {
  "use strict";

  var weddingDate = new Date("2027-01-20T06:00:00+05:30");

  var container = document.getElementById("wcbContainer");
  var daysEl = document.getElementById("wcb-num-days");
  var hoursEl = document.getElementById("wcb-num-hours");
  var minsEl = document.getElementById("wcb-num-mins");
  var secsEl = document.getElementById("wcb-num-secs");

  var previous = {
    days: null,
    hours: null,
    minutes: null,
    seconds: null,
  };
  var isRevealed = false;

  function flipValue(element, nextValue) {
    if (element.textContent === nextValue) return;

    element.classList.add("wcb-flip-out");
    setTimeout(function () {
      element.classList.remove("wcb-flip-out");
      element.classList.add("wcb-flip-in");
      element.textContent = nextValue;
      // Force reflow so the flip-in transition runs smoothly.
      void element.offsetHeight;
      element.classList.remove("wcb-flip-in");
    }, 520);
  }

  function updateCountdown() {
    var diff = weddingDate - new Date();

    if (diff < 0) {
      container.innerHTML = "See you there!";
      return;
    }

    var days = String(Math.floor(diff / 86400000));
    var hours = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, "0");
    var minutes = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
    var seconds = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");

    if (days !== previous.days) {
      flipValue(daysEl, days);
      previous.days = days;
    }
    if (hours !== previous.hours) {
      flipValue(hoursEl, hours);
      previous.hours = hours;
    }
    if (minutes !== previous.minutes) {
      flipValue(minutesEl, minutes);
      previous.minutes = minutes;
    }
    if (seconds !== previous.seconds) {
      flipValue(secondsEl, seconds);
      previous.seconds = seconds;
    }
  }

  function revealCountdown() {
    if (isRevealed) return;
    isRevealed = true;

    document.querySelectorAll(".wcb-number").forEach(function (el) {
      el.classList.add("wcb-revealed");
    });
    document.querySelectorAll(".wcb-label").forEach(function (el) {
      el.classList.add("wcb-revealed");
    });
    document.querySelectorAll(".wcb-separator").forEach(function (el) {
      el.classList.add("wcb-revealed");
    });
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  var observer = new IntersectionObserver(
    function (entries) {
      if (entries[0].isIntersecting) {
        revealCountdown();
        observer.disconnect();
      }
    },
    { threshold: 0.4 }
  );
  observer.observe(container);

  // Also reveal immediately if already visible on load.
  setTimeout(function () {
    var rect = container.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      revealCountdown();
    }
  }, 200);
})();
