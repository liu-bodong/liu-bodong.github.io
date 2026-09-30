// PLACEHOLDER animation for the ASCII canvas: a rotating torus (after a1k0n's
// donut.c). Swap renderFrame() for the real piece later; the sizing/loop code
// around it can stay.
(function () {
  var pre = document.getElementById('ascii-canvas');
  if (!pre) return;

  var COLS = 56, ROWS = 26;
  var SHADES = '.,-~:;=!*#$@';
  var A = 1, B = 1;

  function renderFrame() {
    var out = new Array(COLS * ROWS).fill(' ');
    var zbuf = new Array(COLS * ROWS).fill(0);
    var cA = Math.cos(A), sA = Math.sin(A), cB = Math.cos(B), sB = Math.sin(B);

    for (var j = 0; j < 6.28; j += 0.07) {        // around the tube
      var ct = Math.cos(j), st = Math.sin(j);
      for (var i = 0; i < 6.28; i += 0.02) {      // around the ring
        var sp = Math.sin(i), cp = Math.cos(i);
        var h = ct + 2;
        var D = 1 / (sp * h * sA + st * cA + 6);
        var t = sp * h * cA - st * sA;
        var x = Math.floor(COLS / 2 + (COLS * 0.72) * D * (cp * h * cB - t * sB));
        var y = Math.floor(ROWS / 2 + (ROWS * 0.75) * D * (cp * h * sB + t * cB));
        var o = x + COLS * y;
        var L = Math.floor(8 * ((st * sA - sp * ct * cA) * cB - sp * ct * sA - st * cA - cp * ct * sB));
        if (y >= 0 && y < ROWS && x >= 0 && x < COLS && D > zbuf[o]) {
          zbuf[o] = D;
          out[o] = SHADES.charAt(Math.max(0, L));
        }
      }
    }

    var lines = [];
    for (var r = 0; r < ROWS; r++) lines.push(out.slice(r * COLS, (r + 1) * COLS).join(''));
    pre.textContent = lines.join('\n');
  }

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; }).observe(pre);
  }

  var last = 0;
  (function loop(ts) {
    if (!reduced) requestAnimationFrame(loop);
    if (ts && ts - last < 33) return;            // ~30 fps is plenty
    last = ts || 0;
    if (!visible && ts) return;
    renderFrame();
    A += 0.04; B += 0.02;
  })();
})();
