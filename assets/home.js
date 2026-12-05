/* Hero dot field — decorative only.
   Pauses when the tab is hidden, draws a single static frame when the
   visitor prefers reduced motion. */

(function () {
  var canvas = document.getElementById("dots");
  if (!canvas) return;

  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var COLORS = ["#4be3ff", "#ff5f6d", "#5df08c", "#ffd166", "#b07cff", "#ff8a5c"];
  var LINK_DIST = 112;
  var LINK_SQ = LINK_DIST * LINK_DIST;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  var dots = [];
  var width = 0;
  var height = 0;
  var raf = 0;
  var running = false;

  function seed() {
    var count = Math.max(28, Math.min(78, Math.round(width / 15)));
    dots = [];
    for (var i = 0; i < count; i++) {
      dots.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.19,
        vy: (Math.random() - 0.5) * 0.19,
        r: 1.1 + Math.random() * 1.9,
        color: COLORS[i % COLORS.length]
      });
    }
  }

  function resize(keepDots) {
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var prevWidth = width;
    var prevHeight = height;
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Keep the field stable through window/URL-bar resizes instead of reseeding.
    if (keepDots && dots.length && prevWidth && prevHeight) {
      var scaleX = width / prevWidth;
      var scaleY = height / prevHeight;
      for (var i = 0; i < dots.length; i++) {
        dots[i].x *= scaleX;
        dots[i].y *= scaleY;
      }
    } else {
      seed();
    }
  }

  function draw(step) {
    ctx.clearRect(0, 0, width, height);

    for (var i = 0; i < dots.length; i++) {
      for (var j = i + 1; j < dots.length; j++) {
        var a = dots[i];
        var b = dots[j];
        var dx = a.x - b.x;
        var dy = a.y - b.y;
        var dist = dx * dx + dy * dy;
        if (dist < LINK_SQ) {
          var alpha = (1 - dist / LINK_SQ) * 0.15;
          ctx.strokeStyle = "rgba(150, 186, 255, " + alpha.toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    for (var k = 0; k < dots.length; k++) {
      var dot = dots[k];
      if (step) {
        dot.x += dot.vx;
        dot.y += dot.vy;
        if (dot.x < -12) dot.x = width + 12;
        if (dot.x > width + 12) dot.x = -12;
        if (dot.y < -12) dot.y = height + 12;
        if (dot.y > height + 12) dot.y = -12;
      }
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = dot.color;
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function loop() {
    draw(true);
    raf = requestAnimationFrame(loop);
  }

  function start() {
    if (running || reduce.matches) return;
    running = true;
    raf = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  window.addEventListener("resize", function () {
    resize(true);
    if (!running) draw(false);
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else start();
  });

  if (typeof reduce.addEventListener === "function") {
    reduce.addEventListener("change", function () {
      if (reduce.matches) {
        stop();
        draw(false);
      } else {
        start();
      }
    });
  }

  resize(false);
  if (reduce.matches) draw(false);
  else start();
})();
