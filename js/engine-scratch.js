/**
 * Scratch-to-Reveal Wedding Date Cards
 * Renders gold foil canvas overlays over the Day / Month / Year tiles.
 * When all three tiles are scratched past 40%, triggers a golden flash
 * and confetti celebration.
 */
(function () {
  "use strict";

  var WEDDING_DATE = {
    day: "20",
    month: "January",
    year: "2027",
  };

  var tiles = [
    {
      tileId: "tdr-tile-day",
      scratchId: "tdr-cvs-day",
      numId: "tdr-numcvs-day",
      value: WEDDING_DATE.day,
      isMonth: false,
    },
    {
      tileId: "tdr-tile-month",
      scratchId: "tdr-cvs-month",
      numId: "tdr-numcvs-month",
      value: WEDDING_DATE.month,
      isMonth: true,
    },
    {
      tileId: "tdr-tile-year",
      scratchId: "tdr-cvs-year",
      numId: "tdr-numcvs-year",
      value: WEDDING_DATE.year,
      isMonth: false,
    },
  ];

  var revealedCount = 0;
  var celebrationPlayed = false;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function drawGoldFoil(ctx, width, height) {
    var baseGradient = ctx.createLinearGradient(0, 0, width, height);
    baseGradient.addColorStop(0, "#FFFDF7");
    baseGradient.addColorStop(0.24, "#F9EEDC");
    baseGradient.addColorStop(0.52, "#EED8B8");
    baseGradient.addColorStop(0.78, "#D7B67F");
    baseGradient.addColorStop(1, "#B98238");
    ctx.fillStyle = baseGradient;
    ctx.fillRect(0, 0, width, height);

    var sheenGradient = ctx.createRadialGradient(
      width * 0.42,
      height * 0.25,
      0,
      width * 0.42,
      height * 0.25,
      height * 0.82
    );
    sheenGradient.addColorStop(0, "rgba(255,255,252,0.98)");
    sheenGradient.addColorStop(0.3, "rgba(255,247,229,0.58)");
    sheenGradient.addColorStop(0.67, "rgba(245,222,185,0.12)");
    sheenGradient.addColorStop(1, "rgba(245,222,185,0)");
    ctx.fillStyle = sheenGradient;
    ctx.fillRect(0, 0, width, height);

    // Subtle diagonal metallic streaks.
    ctx.globalAlpha = 0.085;
    for (var x = -height; x < width + height; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height * 0.72, height);
      ctx.strokeStyle = "#FFF9EC";
      ctx.lineWidth = 8;
      ctx.stroke();
    }

    ctx.globalAlpha = 0.045;
    for (var x2 = 11 - height; x2 < width + height; x2 += 22) {
      ctx.beginPath();
      ctx.moveTo(x2, 0);
      ctx.lineTo(x2 + height * 0.72, height);
      ctx.strokeStyle = "#A66C20";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Soft sparkle highlights across the foil.
    var sparkles = [
      [0.14, 0.18],
      [0.5, 0.1],
      [0.84, 0.22],
      [0.22, 0.78],
      [0.72, 0.82],
      [0.88, 0.58],
      [0.08, 0.52],
      [0.62, 0.42],
      [0.38, 0.62],
    ];
    sparkles.forEach(function (pos, index) {
      var sx = pos[0] * width;
      var sy = pos[1] * height;
      var radius = index % 3 === 0 ? 7 : 5;
      var sparkle = ctx.createRadialGradient(sx, sy, 0, sx, sy, radius);
      sparkle.addColorStop(0, "rgba(255,255,250,1)");
      sparkle.addColorStop(0.4, "rgba(255,239,206,0.42)");
      sparkle.addColorStop(1, "rgba(255,230,183,0)");
      ctx.fillStyle = sparkle;
      ctx.globalAlpha = 0.34;
      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx.fill();
    });

    // Double inner border frame.
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(255,253,246,0.88)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0.75, 0.75, width - 1.5, height - 1.5);
    ctx.strokeStyle = "rgba(171,108,29,0.22)";
    ctx.lineWidth = 1;
    ctx.strokeRect(2.25, 2.25, width - 4.5, height - 4.5);
  }

  function drawDateValue(canvas, text, isMonth) {
    var ctx = canvas.getContext("2d");
    var dpr = window.devicePixelRatio || 1;
    var width = canvas.clientWidth;
    var height = canvas.clientHeight;
    if (width === 0 || height === 0) return;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    var viewportWidth = window.innerWidth;
    var fontSize = isMonth
      ? clamp(viewportWidth * 0.047, 20, 34)
      : clamp(viewportWidth * 0.065, 28, 38);

    ctx.font = "400 " + fontSize + "px 'Rufina', serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    var centerX = width / 2;
    var centerY = height / 2;

    ctx.fillStyle = "rgba(255,244,218,0.40)";
    ctx.fillText(text, centerX, centerY + 1);

    var textGradient = ctx.createLinearGradient(
      0,
      centerY - fontSize / 2,
      0,
      centerY + fontSize / 2
    );
    textGradient.addColorStop(0, "#D6A64E");
    textGradient.addColorStop(0.48, "#B8781F");
    textGradient.addColorStop(1, "#8C5715");
    ctx.fillStyle = textGradient;
    ctx.fillText(text, centerX, centerY);
  }

  function triggerCelebration() {
    var flash = document.getElementById("tdr-flash");
    if (flash) flash.classList.add("tdr-go");

    var canvas = document.getElementById("tdr-confetti");
    if (!canvas) return;

    var ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    var colors = [
      "#B97820",
      "#D5A54D",
      "#E5C98F",
      "#F4E8D3",
      "#FFF9EF",
      "#C38A35",
      "rgba(183,120,32,0.58)",
      "rgba(255,243,221,0.78)",
      "#93601B",
      "#EAD8B8",
    ];

    var particles = Array.from({ length: 80 }, function () {
      return {
        x: Math.random() * canvas.width,
        y: -15 - Math.random() * 160,
        vy: Math.random() * 1.1 + 0.5,
        vx: (Math.random() - 0.5) * 0.9,
        w: Math.random() * 10 + 2.5,
        h: Math.random() * 3.5 + 1.2,
        rot: Math.random() * Math.PI * 2,
        rv: (Math.random() - 0.5) * 0.055,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.6 + 0.38,
        drift: Math.random() * Math.PI * 2,
        ds: Math.random() * 0.016 + 0.007,
        shape: Math.random() > 0.45 ? 0 : 1,
      };
    });

    var frame = 0;
    var maxFrames = 320;

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var fade = Math.max(0, 1 - frame / maxFrames);

      particles.forEach(function (p) {
        ctx.save();
        ctx.globalAlpha = p.alpha * fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 0) {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.h, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        p.y += p.vy;
        p.x += p.vx + Math.sin(p.drift) * 0.4;
        p.rot += p.rv;
        p.drift += p.ds;
        if (p.y > canvas.height + 20) {
          p.y = -15;
          p.x = Math.random() * canvas.width;
        }
      });

      if (++frame < maxFrames) {
        requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    animate();
  }

  tiles.forEach(function (tile) {
    var tileEl = document.getElementById(tile.tileId);
    var scratchCanvas = document.getElementById(tile.scratchId);
    var numberCanvas = document.getElementById(tile.numId);
    var ctx = scratchCanvas.getContext("2d");

    var isScratching = false;
    var isCleared = false;

    function resizeTile() {
      var rect = tileEl.getBoundingClientRect();
      scratchCanvas.width = Math.round(rect.width);
      scratchCanvas.height = Math.round(rect.height);
      if (!isCleared) {
        drawGoldFoil(ctx, scratchCanvas.width, scratchCanvas.height);
      }
      drawDateValue(numberCanvas, tile.value, tile.isMonth);
    }

    function getPointerPos(clientX, clientY) {
      var rect = scratchCanvas.getBoundingClientRect();
      return {
        x: (clientX - rect.left) * (scratchCanvas.width / rect.width),
        y: (clientY - rect.top) * (scratchCanvas.height / rect.height),
      };
    }

    function clearRemainingFoil() {
      if (isCleared) return;
      isCleared = true;

      var opacity = 1;
      var timer = setInterval(function () {
        opacity -= 0.055;
        if (opacity <= 0) {
          clearInterval(timer);
          scratchCanvas.style.display = "none";
        } else {
          ctx.clearRect(0, 0, scratchCanvas.width, scratchCanvas.height);
          ctx.globalAlpha = Math.max(0, opacity);
          drawGoldFoil(ctx, scratchCanvas.width, scratchCanvas.height);
          ctx.globalAlpha = 1;
        }
      }, 22);

      if (++revealedCount === tiles.length && !celebrationPlayed) {
        celebrationPlayed = true;
        setTimeout(triggerCelebration, 550);
      }
    }

    function scratchAt(x, y) {
      if (isCleared) return;

      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x, y, 36, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,1)";
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";

      // Sample cleared pixels occasionally for smooth performance.
      if (Math.random() > 0.12) return;

      var pixels = ctx.getImageData(
        0,
        0,
        scratchCanvas.width,
        scratchCanvas.height
      ).data;
      var total = 0;
      var opaque = 0;
      for (var i = 3; i < pixels.length; i += 12) {
        total++;
        if (pixels[i] > 10) opaque++;
      }

      if ((total - opaque) / total > 0.4) {
        clearRemainingFoil();
      }
    }

    resizeTile();
    window.addEventListener("resize", resizeTile);
    setTimeout(resizeTile, 200);
    setTimeout(resizeTile, 600);

    // Mouse events.
    scratchCanvas.addEventListener("mousedown", function (e) {
      isScratching = true;
      var pos = getPointerPos(e.clientX, e.clientY);
      scratchAt(pos.x, pos.y);
    });
    scratchCanvas.addEventListener("mousemove", function (e) {
      if (!isScratching) return;
      var pos = getPointerPos(e.clientX, e.clientY);
      scratchAt(pos.x, pos.y);
    });
    scratchCanvas.addEventListener("mouseup", function () {
      isScratching = false;
    });
    scratchCanvas.addEventListener("mouseleave", function () {
      isScratching = false;
    });

    // Touch events.
    scratchCanvas.addEventListener(
      "touchstart",
      function (e) {
        e.preventDefault();
        e.stopPropagation();
        isScratching = true;
        var touch = e.touches[0];
        var pos = getPointerPos(touch.clientX, touch.clientY);
        scratchAt(pos.x, pos.y);
      },
      { passive: false }
    );
    scratchCanvas.addEventListener(
      "touchmove",
      function (e) {
        if (!isScratching) return;
        e.preventDefault();
        e.stopPropagation();
        var touch = e.touches[0];
        var pos = getPointerPos(touch.clientX, touch.clientY);
        scratchAt(pos.x, pos.y);
      },
      { passive: false }
    );
    scratchCanvas.addEventListener(
      "touchend",
      function (e) {
        e.preventDefault();
        isScratching = false;
      },
      { passive: false }
    );
  });

  window.addEventListener("resize", function () {
    var confettiCanvas = document.getElementById("tdr-confetti");
    if (confettiCanvas) {
      confettiCanvas.width = window.innerWidth;
      confettiCanvas.height = window.innerHeight;
    }
  });
})();
