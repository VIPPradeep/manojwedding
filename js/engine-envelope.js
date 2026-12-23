/**
 * Envelope Opening Intro & Background Music Controller
 * Handles the initial "Tap to open" envelope overlay, plays the opening
 * video and background audio, dispatches `webgencyIntroDone` for the hero
 * video, and manages the floating play/pause button.
 */
(function () {
  "use strict";

  var overlay = document.getElementById("weiOverlay");
  var videoWrap = document.getElementById("weiVideoWrap");
  var envelopeVideo = document.getElementById("weiVideo");
  var bgAudio = document.getElementById("weiAudio");
  var audioBtn = document.getElementById("weiAudioBtn");
  var iconPause = document.getElementById("weiIconPause");
  var iconPlay = document.getElementById("weiIconPlay");

  var hasOpened = false;
  var heroLookupAttempts = 0;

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
    setTimeout(function () {
      findHeroVideo(function (heroVideo) {
        heroVideo.currentTime = 0;
        var playPromise = heroVideo.play();
        if (playPromise && playPromise.catch) {
          playPromise.catch(function (err) {
            console.log("Hero video play failed:", err);
          });
        }
      });
    }, 2000);
  }

  function playEnvelopeVideo() {
    videoWrap.classList.add("wei-video-in");
    requestAnimationFrame(function () {
      var playPromise = envelopeVideo.play();
      if (playPromise && playPromise.catch) {
        playPromise.catch(function (err) {
          console.log("Envelope video play failed:", err);
        });
      }
    });
  }

  function openEnvelope() {
    if (hasOpened) return;
    hasOpened = true;

    overlay.style.opacity = "0";
    overlay.style.pointerEvents = "none";
    setTimeout(function () {
      overlay.style.display = "none";
    }, 1400);

    bgAudio.volume = 1;
    var audioPromise = bgAudio.play();
    if (audioPromise && audioPromise.catch) {
      audioPromise.catch(function (err) {
        console.log("Audio play failed:", err);
      });
    }

    audioBtn.style.visibility = "visible";
    audioBtn.style.opacity = "1";

    startHeroVideo();

    if (envelopeVideo.readyState >= 2) {
      playEnvelopeVideo();
    } else {
      envelopeVideo.addEventListener("loadeddata", playEnvelopeVideo, {
        once: true,
      });
      envelopeVideo.load();
    }
  }

  overlay.addEventListener("click", openEnvelope);
  overlay.addEventListener("touchstart", openEnvelope, { passive: true });

  // Fade out the envelope video slightly before it ends and notify the hero section.
  envelopeVideo.addEventListener("timeupdate", function () {
    if (
      envelopeVideo.duration &&
      envelopeVideo.currentTime >= envelopeVideo.duration - 0.8 &&
      !envelopeVideo.dataset.fading
    ) {
      envelopeVideo.dataset.fading = "1";
      window.dispatchEvent(new Event("webgencyIntroDone"));
      videoWrap.classList.remove("wei-video-in");
      videoWrap.classList.add("wei-video-out");
      setTimeout(function () {
        videoWrap.style.display = "none";
      }, 1400);
    }
  });

  // Floating audio play/pause button.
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

  envelopeVideo.preload = "auto";
  envelopeVideo.load();
})();
