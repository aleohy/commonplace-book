// Commonplace book: a soft email gate, then Things / People tabs.
// The gate only hides content in the browser. Anyone determined can get past it, and that's fine.

(function () {
  var STORAGE_KEY = "commonplace-unlocked";

  function remember() {
    try { localStorage.setItem(STORAGE_KEY, "1"); } catch (e) { /* private mode: they'll see the form next time */ }
  }

  function alreadyUnlocked() {
    try { return localStorage.getItem(STORAGE_KEY) === "1"; } catch (e) { return false; }
  }

  function unlock() {
    document.querySelectorAll("[data-locked-only]").forEach(function (el) { el.hidden = true; });
    document.querySelectorAll("[data-unlocked-only]").forEach(function (el) { el.hidden = false; });
  }

  if (alreadyUnlocked()) unlock();

  // ---- Form ----
  var form = document.getElementById("gate-form");
  var error = form.querySelector(".form-error");
  var button = form.querySelector(".unlock-btn");

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var email = form.elements.email;
    var interest = form.elements.interest;
    var message = "";
    if (!email.value.trim() || !email.validity.valid) message = "Please add a valid email.";
    else if (!interest.value.trim()) message = "Tell me what piqued your interest.";

    if (message) {
      error.textContent = message;
      error.hidden = false;
      (message.indexOf("email") > -1 ? email : interest).focus();
      return;
    }
    error.hidden = true;

    var data = new URLSearchParams({
      email: email.value.trim(),
      interest: interest.value.trim(),
      about: form.elements.about.value.trim(),
      updates: form.elements.updates.checked ? "yes" : "no",
      page: location.href
    });

    var endpoint = window.COMMONPLACE_FORM_ENDPOINT;
    var send = endpoint
      // no-cors: Google Apps Script doesn't send CORS headers; the row is still saved.
      ? fetch(endpoint, { method: "POST", mode: "no-cors", body: data }).catch(function () {})
      : Promise.resolve();

    button.disabled = true;
    send.then(function () {
      remember();
      unlock();
      var firstTab = document.querySelector('.tab[aria-selected="true"]');
      if (firstTab) firstTab.focus();
    });
  });

  // ---- Tabs ----
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));

  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
    history.replaceState(null, "", "#" + tab.textContent.trim().toLowerCase());
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { select(tab, false); });
    tab.addEventListener("keydown", function (event) {
      var next = null;
      if (event.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (event.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (next) { event.preventDefault(); select(next, true); }
    });
  });

  // Open the tab named in the link, e.g. .../#people
  var fromHash = tabs.filter(function (t) { return "#" + t.textContent.trim().toLowerCase() === location.hash; })[0];
  if (fromHash) select(fromHash, false);
})();
