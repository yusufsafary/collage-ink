(function () {
  var btn = document.getElementById('menuBtn');
  var nav = document.getElementById('mobileNav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  var now = new Date();
  var day = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  var num = Math.max(1, Math.floor((day - Date.UTC(2026, 11, 29)) / 86400000) + 1);
  document.querySelectorAll('[data-canvas-no]').forEach(function (el) {
    el.textContent = '#' + String(num).padStart(3, '0');
  });
  var box = document.getElementById('consent');
  if (!box) return;
  var saved = null;
  try { saved = localStorage.getItem('collage-consent'); } catch (e) { saved = 'unavailable'; }
  if (!saved) box.classList.add('show');
  function choose(value) {
    try { localStorage.setItem('collage-consent', value); } catch (e) {}
    box.classList.remove('show');
  }
  var accept = document.getElementById('consentAccept');
  var decline = document.getElementById('consentDecline');
  if (accept) accept.addEventListener('click', function () { choose('accepted'); });
  if (decline) decline.addEventListener('click', function () { choose('declined'); });
})();
