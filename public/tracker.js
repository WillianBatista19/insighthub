(function () {
  var scriptEl = document.currentScript;
  var origin = scriptEl ? new URL(scriptEl.src).origin : window.location.origin;
  var API = origin + '/api/collect';
  var key = window.__IH_KEY;
  if (!key) return;

  function getSessionId() {
    var id = sessionStorage.getItem('_ih_sid');
    if (!id) {
      id = 'sess_' + Math.random().toString(36).slice(2);
      sessionStorage.setItem('_ih_sid', id);
    }
    return id;
  }

  function track(type, name, url) {
    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apiKey: key,
        type: type,
        name: name,
        url: url || window.location.href,
        referrer: document.referrer || null,
        sessionId: getSessionId()
      }),
      keepalive: true
    }).catch(function () {});
  }

  // Auto pageview on load
  track('PAGEVIEW', 'pageview', window.location.href);

  // Public API for custom events
  window.insightHub = {
    track: function (name) {
      track('CUSTOM', name, window.location.href);
    }
  };
})();
