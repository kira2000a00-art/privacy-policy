/* Shared language preference for Plague-Strike Zombie web pages.
   Stores only the selected interface language in this browser. */
(function () {
  "use strict";
  var STORAGE_KEY = "psz-language";
  var SUPPORTED = ["en", "ru", "uk", "de", "zh", "ar"];

  function normalize(code) {
    if (!code) return "";
    code = String(code).toLowerCase();
    if (code === "zh-cn" || code === "zh-tw" || code === "zh-hans" || code === "zh-hant") return "zh";
    return code.split("-")[0];
  }

  function choose(available) {
    var allowed = available || SUPPORTED;
    try {
      var saved = normalize(localStorage.getItem(STORAGE_KEY));
      if (allowed.indexOf(saved) !== -1) return saved;
    } catch (_) {}
    var browser = normalize(navigator.language || "en");
    return allowed.indexOf(browser) !== -1 ? browser : "en";
  }

  function save(code) {
    try { localStorage.setItem(STORAGE_KEY, code); } catch (_) {}
  }

  function bindSelect(selectId, available, onChange) {
    var select = document.getElementById(selectId);
    if (!select) return;
    var allowed = available || SUPPORTED;
    var initial = choose(allowed);
    select.value = initial;
    if (typeof onChange === "function") onChange(initial);
    select.addEventListener("change", function () {
      var code = allowed.indexOf(select.value) !== -1 ? select.value : "en";
      save(code);
      if (typeof onChange === "function") onChange(code);
    });
  }

  function bindRadios(groupName, available, onChange) {
    var allowed = available || SUPPORTED;
    var radios = Array.prototype.slice.call(document.querySelectorAll('input[type="radio"][name="' + groupName + '"]'));
    if (!radios.length) return;
    var initial = choose(allowed);
    radios.forEach(function (radio) {
      radio.checked = radio.value === initial || radio.id === "lang-" + initial;
      radio.addEventListener("change", function () {
        if (!radio.checked) return;
        var code = radio.id.indexOf("lang-") === 0 ? radio.id.replace(/^lang-/, "") : radio.value;
        if (allowed.indexOf(code) === -1) return;
        save(code);
        if (typeof onChange === "function") onChange(code);
      });
    });
    if (typeof onChange === "function") onChange(initial);
  }

  window.PSZLanguage = {
    supported: SUPPORTED.slice(),
    choose: choose,
    save: save,
    bindSelect: bindSelect,
    bindRadios: bindRadios
  };
})();