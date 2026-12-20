// Commonplace book: a soft email gate, then one page of dated photos.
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
      var book = document.querySelector(".book");
      book.focus({ preventScroll: true });
      book.scrollIntoView({ block: "start" });
    });
  });

  // ---- Photo titles: shown on hover; on phones, tap a photo to show or hide its title ----
  document.querySelectorAll(".has-title").forEach(function (fig) {
    fig.addEventListener("click", function () { fig.classList.toggle("is-open"); });
    fig.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); fig.classList.toggle("is-open"); }
    });
  });
})();
