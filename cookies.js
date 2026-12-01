/* =========================================================
   Cookie-Einwilligung (Vanilla JavaScript, kein Framework)

   - Beim ersten Besuch erscheint das Pop-up.
   - Die Entscheidung wird im Browser gespeichert (localStorage).
     Das Speichern der Einwilligung selbst ist technisch notwendig.
   - Über einen Button mit dem Attribut  data-cookie-einstellungen
     (z. B. in der Datenschutzerklärung) lässt sich das Pop-up
     jederzeit wieder öffnen.
   ========================================================= */

(function () {
  "use strict";

  var SPEICHER_SCHLUESSEL = "skyline-cookie-einwilligung";
  // Erhöhen, wenn sich die Cookies ändern -> alle werden neu gefragt
  var VERSION = 1;

  // Auf diesen Seiten öffnet sich das Pop-up nicht von selbst,
  // damit man sie vor der Entscheidung ungestört lesen kann.
  var SEITEN_OHNE_AUTO_POPUP = ["impressum.html", "datenschutz.html"];

  /* ---------- Texte des Pop-ups (hier anpassen) ---------- */
  var HTML = '' +
    '<form method="dialog" class="cookie-form">' +
    '  <h2 class="cookie__title" id="cookie-titel">Cookie-Einstellungen</h2>' +
    '  <p class="cookie__text" id="cookie-text">' +
    '    Wir verwenden technisch notwendige Cookies, damit die Website funktioniert. ' +
    '    Analyse-Cookies setzen wir nur mit deiner Einwilligung. ' +
    '    Du kannst deine Auswahl jederzeit in der ' +
    '    <a href="datenschutz.html">Datenschutzerklärung</a> ändern.' +
    '  </p>' +

    '  <div class="cookie-option">' +
    '    <input type="checkbox" id="cookie-notwendig" checked disabled>' +
    '    <label for="cookie-notwendig">' +
    '      <span class="cookie-option__name">Technisch notwendige Cookies <span class="cookie-option__badge">immer aktiv</span></span>' +
    '      <span class="cookie-option__desc">Erforderlich für Grundfunktionen, z. B. um deine Cookie-Auswahl zu speichern.</span>' +
    '    </label>' +
    '  </div>' +

    '  <div class="cookie-option">' +
    '    <input type="checkbox" id="cookie-analyse">' +
    '    <label for="cookie-analyse">' +
    '      <span class="cookie-option__name">Analyse-Cookies <span class="cookie-option__badge">optional</span></span>' +
    '      <span class="cookie-option__desc">Helfen uns zu verstehen, wie die Website genutzt wird, damit wir sie verbessern können.</span>' +
    '    </label>' +
    '  </div>' +

    '  <div class="cookie-actions">' +
    '    <button class="cookie-button" type="button" data-aktion="ablehnen">Alle ablehnen</button>' +
    '    <button class="cookie-button" type="button" data-aktion="auswahl">Auswahl akzeptieren</button>' +
    '    <button class="cookie-button" type="button" data-aktion="alle">Alle akzeptieren</button>' +
    '  </div>' +
    '</form>';

  /* ---------- Speichern / Laden ---------- */
  function ladeEinwilligung() {
    try {
      var wert = JSON.parse(localStorage.getItem(SPEICHER_SCHLUESSEL));
      if (wert && wert.version === VERSION) return wert;
    } catch (e) { /* kein Speicher verfügbar oder ungültiger Wert */ }
    return null;
  }

  function speichereEinwilligung(analyse) {
    var einwilligung = {
      version: VERSION,
      notwendig: true,
      analyse: analyse,
      zeitpunkt: new Date().toISOString()
    };
    try {
      localStorage.setItem(SPEICHER_SCHLUESSEL, JSON.stringify(einwilligung));
    } catch (e) { /* z. B. privater Modus – Auswahl gilt dann nur für diese Seite */ }
    wendeAn(einwilligung);
  }

  /* ---------- Einwilligung umsetzen ---------- */
  function wendeAn(einwilligung) {
    if (einwilligung && einwilligung.analyse) {
      // Hier ein Analyse-Tool laden (nur mit Einwilligung!).
      // Aktuell ist keins eingebunden – es werden keine Analyse-Cookies gesetzt.
    } else {
      // Hier ggf. vorhandene Analyse-Cookies löschen.
    }
  }

  /* ---------- Pop-up ---------- */
  var dialog;

  function erstelleDialog() {
    dialog = document.createElement("dialog");
    dialog.className = "cookie-dialog";
    dialog.setAttribute("aria-labelledby", "cookie-titel");
    dialog.setAttribute("aria-describedby", "cookie-text");
    dialog.innerHTML = HTML;
    document.body.appendChild(dialog);

    // Esc schließt das Pop-up nicht – es muss eine Auswahl getroffen werden
    dialog.addEventListener("cancel", function (e) {
      e.preventDefault();
    });

    dialog.addEventListener("click", function (e) {
      var button = e.target.closest("[data-aktion]");
      if (!button) return;

      var aktion = button.getAttribute("data-aktion");
      var analyse = dialog.querySelector("#cookie-analyse");

      if (aktion === "ablehnen") analyse.checked = false;
      if (aktion === "alle") analyse.checked = true;

      speichereEinwilligung(analyse.checked);
      dialog.close();
    });
  }

  function oeffneDialog() {
    if (!dialog) erstelleDialog();
    // Bisherige Auswahl vorausfüllen (ohne Auswahl: Analyse aus)
    var gespeichert = ladeEinwilligung();
    dialog.querySelector("#cookie-analyse").checked = !!(gespeichert && gespeichert.analyse);
    if (!dialog.open) dialog.showModal();
  }

  /* ---------- Start ---------- */
  var einwilligung = ladeEinwilligung();
  wendeAn(einwilligung);

  var dateiname = location.pathname.split("/").pop();
  if (!einwilligung && SEITEN_OHNE_AUTO_POPUP.indexOf(dateiname) === -1) {
    oeffneDialog();
  }

  // Buttons zum erneuten Öffnen (z. B. in der Datenschutzerklärung)
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-cookie-einstellungen]")) oeffneDialog();
  });
})();
