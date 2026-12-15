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

  var NAVIGATION_LABELS = {
    en: {
      "0": "Support",
      "1": "Privacy Policy",
      "2": "Terms of Service",
      "3": "Account Deletion",
      "4": "Plague-Strike Zombie · Pre-release Terms of Service Draft"
    },
    ru: {
      "0": "Поддержка",
      "1": "Политика конфиденциальности",
      "2": "Пользовательское соглашение",
      "3": "Удаление аккаунта",
      "4": "Plague-Strike Zombie · Предрелизный проект пользовательского соглашения"
    },
    uk: {
      "0": "Підтримка",
      "1": "Політика конфіденційності",
      "2": "Умови користування",
      "3": "Видалення акаунта",
      "4": "Plague-Strike Zombie · Передрелізний проєкт умов користування"
    },
    de: {
      "0": "Support",
      "1": "Datenschutzerklärung",
      "2": "Nutzungsbedingungen",
      "3": "Kontolöschung",
      "4": "Plague-Strike Zombie · Entwurf der Nutzungsbedingungen vor Veröffentlichung"
    },
    zh: {
      "0": "支持",
      "1": "隐私政策",
      "2": "服务条款",
      "3": "删除账户",
      "4": "Plague-Strike Zombie · 发布前服务条款草案"
    },
    ar: {
      "0": "الدعم",
      "1": "سياسة الخصوصية",
      "2": "شروط الخدمة",
      "3": "حذف الحساب",
      "4": "Plague-Strike Zombie · مسودة شروط الخدمة قبل الإطلاق"
    }
  };

  var NAVIGATION_ARIA_LABELS = {
    en: "Site navigation",
    ru: "Навигация по сайту",
    uk: "Навігація сайтом",
    de: "Seitennavigation",
    zh: "网站导航",
    ar: "التنقل في الموقع"
  };

  function applySiteNavigation(code) {
    var lang = NAVIGATION_LABELS[code] ? code : "en";
    var labels = NAVIGATION_LABELS[lang];
    document.querySelectorAll("[data-psz-label]").forEach(function (element) {
      var key = element.getAttribute("data-psz-label");
      if (Object.prototype.hasOwnProperty.call(labels, key)) {
        element.textContent = labels[key];
      }
    });
    document.querySelectorAll(".psz-site-footer[aria-label]").forEach(function (element) {
      element.setAttribute("aria-label", NAVIGATION_ARIA_LABELS[lang]);
    });
  }

  function bindSelect(selectId, available, onChange) {
    var select = document.getElementById(selectId);
    if (!select) return;
    var allowed = available || SUPPORTED;
    var initial = choose(allowed);
    select.value = initial;
    applySiteNavigation(initial);
    if (typeof onChange === "function") onChange(initial);
    select.addEventListener("change", function () {
      var code = allowed.indexOf(select.value) !== -1 ? select.value : "en";
      save(code);
      applySiteNavigation(code);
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
    bindRadios: bindRadios,
    applySiteNavigation: applySiteNavigation
  };
})();