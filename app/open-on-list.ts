/**
 * Runs in <head>, before anything is drawn. Phones reopen the app at the last
 * URL (or the URL saved to the home screen), which is often a bake. When a bake
 * is the first page of a fresh open, go to the list of bakes instead.
 *
 * Taps inside the app don't load a new document, so they never reach this check.
 * Still allowed to open directly on a bake:
 *  - a bake opened in a new tab from within the app (same-origin referrer)
 *  - a refresh, or the phone reloading the page after a short trip to the camera.
 *    Phones also report reopening an old tab as a reload, so the time since the
 *    page was last on screen tells the two apart.
 */
export const openOnListScript = `(function () {
  var KEY = "last-on-screen";
  var SHORT_BREAK_MS = 60000;
  function remember() {
    try { sessionStorage.setItem(KEY, String(Date.now())); } catch (e) {}
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") remember();
  });
  window.addEventListener("pagehide", remember);

  if (location.pathname.indexOf("/bakes/") !== 0) return;
  var entry = performance.getEntriesByType("navigation")[0];
  var stay;
  if (!entry || entry.type === "navigate") {
    stay = document.referrer.indexOf(location.origin + "/") === 0;
  } else {
    var last = 0;
    try { last = Number(sessionStorage.getItem(KEY)) || 0; } catch (e) {}
    stay = Date.now() - last < SHORT_BREAK_MS;
  }
  if (stay) return;
  document.documentElement.style.visibility = "hidden";
  location.replace("/");
})();`;
