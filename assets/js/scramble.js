// Cycles an element's text through the `data-names` list ("A|B|...") with a
// decode/scramble transition: each character position flips through random
// glyphs for a random window of frames, then settles on the target character.
(function () {
  var el = document.getElementById('name-scramble');
  if (!el) return;

  var names = (el.getAttribute('data-names') || el.textContent).split('|');
  if (names.length < 2) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var LATIN_GLYPHS = '!<>-_\\/[]{}=+*^?#%&@$~░▒▓';
  var CJK_GLYPHS = '口日月木水火土金人大山川田中王心言門雨石竹糸';
  var HOLD_MS = 3500;       // how long each name stays readable
  var MAX_START = 24;       // frames: latest a position may begin scrambling
  var MAX_SPAN = 28;        // frames: longest a position keeps scrambling

  var isCJK = function (ch) { return /[㐀-鿿]/.test(ch); };
  var pick = function (s) { return s.charAt(Math.floor(Math.random() * s.length)); };
  var esc = function (ch) {
    return ch.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  };

  function transition(from, to, done) {
    var a = Array.from(from), b = Array.from(to);
    var n = Math.max(a.length, b.length);
    var queue = [];
    for (var i = 0; i < n; i++) {
      var start = Math.floor(Math.random() * MAX_START);
      var end = start + 4 + Math.floor(Math.random() * MAX_SPAN);
      queue.push({ from: a[i] || '', to: b[i] || '', start: start, end: end, glyph: '' });
    }
    // Scramble with glyphs from the script we're heading toward
    var pool = b.some(isCJK) ? CJK_GLYPHS : LATIN_GLYPHS;
    var frame = 0;

    (function tick() {
      var out = '', settled = 0;
      for (var i = 0; i < queue.length; i++) {
        var q = queue[i];
        if (frame >= q.end) {
          settled++;
          out += esc(q.to);
        } else if (frame >= q.start) {
          if (!q.glyph || Math.random() < 0.3) q.glyph = pick(pool);
          out += '<span class="glyph">' + esc(q.glyph) + '</span>';
        } else {
          out += esc(q.from);
        }
      }
      el.innerHTML = out;
      if (settled === queue.length) return done();
      frame++;
      requestAnimationFrame(tick);
    })();
  }

  var idx = 0;
  function loop() {
    var next = (idx + 1) % names.length;
    transition(names[idx], names[next], function () {
      idx = next;
      setTimeout(loop, HOLD_MS);
    });
  }
  setTimeout(loop, HOLD_MS);
})();
