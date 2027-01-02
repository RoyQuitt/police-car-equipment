// Anonymous visit counter (GoatCounter: no cookies, no personal data).
// It counts page opens only, never anything typed into the form.
//
// To switch it on, put your GoatCounter code here. It is the part before ".goatcounter.com"
// in your GoatCounter address, e.g. 'glilot' for https://glilot.goatcounter.com.
// While it is empty nothing is loaded and nothing is sent.
var GOATCOUNTER_CODE = 'glilot-nayedet';

(function () {
  if (!GOATCOUNTER_CODE) return;
  // Count "/" and "/index.html" (the installed app) as the same page.
  window.goatcounter = {
    path: function (p) {
      return p.replace(/index\.html$/, '');
    },
  };
  var s = document.createElement('script');
  s.async = true;
  s.dataset.goatcounter = 'https://' + GOATCOUNTER_CODE + '.goatcounter.com/count';
  s.src = 'https://gc.zgo.at/count.js';
  // Offline or blocked by an ad/tracker blocker: ignore, the app does not depend on it.
  s.onerror = function () {};
  document.head.appendChild(s);
})();
