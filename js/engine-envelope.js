/**
 * Envelope Opening Intro & Background Music Controller
 * Handles the initial "Tap to open" envelope overlay, keeps the entire
 * viewport cleanly covered until the opening video finishes, plays the
 * background audio, dispatches `webgencyIntroDone` for the hero video,
 * and manages the floating play/pause button.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var overlay = document.getElementById("weiOverlay");
  var videoWrap = document.getElementById("weiVideoWrap");
  var envelopeVideo = document.getElementById("weiVideo");
  var bgAudio = document.getElementById("weiAudio");
  var audioBtn = document.getElementById("weiAudioBtn");
  var iconPause = document.getElementById("weiIconPause");
  var iconPlay = document.getElementById("weiIconPlay");

  var hasOpened = false;
  var hasFinished = false;
  var heroLookupAttempts = 0;
  var fallbackTimer = null;

  // Lock page scrolling and hide underlying sections until intro finishes.
  root.classList.add("wei-intro-active");
  if (document.body) {
    document.body.classList.add("wei-intro-active");
  }

  // Poll briefly for the hero video element in case it renders asynchronously.
  function findHeroVideo(callback) {
    var heroVideo =
      document.getElementById("fadeVideo") ||
      document.getElementById("wlivVideo");

    if (heroVideo) {
      callback(heroVideo);
    } else if (heroLookupAttempts++ < 40) {
      setTimeout(function () {
        findHeroVideo(callback);
      }, 100);
    }
  }

  function startHeroVideo() {
    findHeroVideo(function (heroVideo) {
      heroVideo.currentTime = 0;
      var playPromise = heroVideo.play();
      if (playPromise && playPromise.catch) {
        playPromise.catch(function (err) {
          console.log("Hero video play failed:", err);
        });
      }
    });
  }

  function showAudioButton() {
    if (!audioBtn) return;
    audioBtn.style.visibility = "visible";
    audioBtn.style.opacity = "1";
  }

  function finishIntro() {
    if (hasFinished) return;
    hasFinished = true;

    if (fallbackTimer) {
      clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }

    // Reveal the wedding invitation page cleanly before fading out the envelope.
    root.classList.remove("wei-intro-active");
    if (document.body) {
      document.body.classList.remove("wei-intro-active");
    }

    window.dispatchEvent(new Event("webgencyIntroDone"));
    startHeroVideo();
    showAudioButton();

    if (overlay) {
      overlay.style.opacity = "0";
      overlay.style.pointerEvents = "none";
      overlay.style.display = "none";
    }

    if (videoWrap) {
      videoWrap.classList.remove("wei-video-in");
      videoWrap.classList.add("wei-video-out");
      setTimeout(function () {
        videoWrap.style.display = "none";
      }, 1450);
    }
  }

  function hideOverlayAfterVideoShows() {
    setTimeout(function () {
      if (overlay && hasOpened && !hasFinished) {
        overlay.style.opacity = "0";
        overlay.style.pointerEvents = "none";
        overlay.style.visibility = "hidden";
      }
    }, 350);
  }

  function playEnvelopeVideo() {
    if (hasFinished) return;
    videoWrap.classList.add("wei-video-in");

    requestAnimationFrame(function () {
      var playPromise = envelopeVideo.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(function () {
            hideOverlayAfterVideoShows();
          })
          .catch(function (err) {
            console.log("Envelope video play failed:", err);
            finishIntro();
          });
      } else {
        hideOverlayAfterVideoShows();
      }
    });

    // Safety fallback in case timeupdate/ended never fires on a mobile browser.
    var durationMs =
      envelopeVideo.duration && isFinite(envelopeVideo.duration)
        ? Math.ceil(envelopeVideo.duration * 1000) + 1500
        : 11000;
    fallbackTimer = setTimeout(finishIntro, durationMs);
  }

  function openEnvelope() {
    if (hasOpened) return;
    hasOpened = true;

    // Start background music immediately inside the user gesture.
    if (bgAudio) {
      bgAudio.volume = 1;
      var audioPromise = bgAudio.play();
      if (audioPromise && audioPromise.catch) {
        audioPromise.catch(function (err) {
          console.log("Audio play failed:", err);
        });
      }
    }

    if (envelopeVideo.readyState >= 2) {
      playEnvelopeVideo();
    } else {
      envelopeVideo.addEventListener("loadeddata", playEnvelopeVideo, {
        once: true,
      });
      envelopeVideo.addEventListener("canplay", playEnvelopeVideo, {
        once: true,
      });
      envelopeVideo.addEventListener("error", finishIntro, { once: true });
      envelopeVideo.load();
    }
  }

  if (overlay) {
    overlay.addEventListener("click", openEnvelope);
    overlay.addEventListener("touchstart", openEnvelope, { passive: true });
  }

  if (envelopeVideo) {
    // Keep the envelope fully covered until the video finishes (smooth fade on the last 0.35s).
    envelopeVideo.addEventListener("timeupdate", function () {
      if (
        !hasFinished &&
        envelopeVideo.duration &&
        envelopeVideo.currentTime >= envelopeVideo.duration - 0.35
      ) {
        finishIntro();
      }
    });
    envelopeVideo.addEventListener("ended", finishIntro);
    envelopeVideo.addEventListener("error", function () {
      if (hasOpened) finishIntro();
    });
  }

  // Floating audio play/pause button.
  if (audioBtn && bgAudio) {
    audioBtn.addEventListener("click", function () {
      if (bgAudio.paused) {
        var playPromise = bgAudio.play();
        if (playPromise && playPromise.catch) {
          playPromise.catch(function () {});
        }
        iconPlay.style.display = "none";
        iconPause.style.display = "block";
      } else {
        bgAudio.pause();
        iconPlay.style.display = "block";
        iconPause.style.display = "none";
      }
    });
  }

  if (envelopeVideo) {
    envelopeVideo.preload = "auto";
    envelopeVideo.load();
  }
})();
