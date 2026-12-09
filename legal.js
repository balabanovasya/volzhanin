/* ==========================================================================
   ВОЛЖАНИН — ЮРИДИЧЕСКИЙ КОНТУР (legal.js)
   1. Age-Gate 18+ (171-ФЗ РФ): блокировка контента до подтверждения возраста,
      сохранение выбора в localStorage + cookie на 30 дней.
   2. Баннер технических cookie (152-ФЗ РФ): показывается только после
      прохождения Age-Gate и не мешает при повторных визитах.
   ========================================================================== */

(function () {
  "use strict";

  const AGE_KEY = "volga_age_18_ok";
  const COOKIE_KEY = "volga_cookie_ok";
  const TTL_DAYS = 30;
  const TTL_MS = TTL_DAYS * 24 * 60 * 60 * 1000;

  function setCookie(name, value, days) {
    try {
      const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();
      document.cookie =
        encodeURIComponent(name) +
        "=" +
        encodeURIComponent(value) +
        "; expires=" +
        expires +
        "; path=/; SameSite=Lax";
    } catch (_) {}
  }

  function getCookie(name) {
    try {
      const prefix = encodeURIComponent(name) + "=";
      const parts = document.cookie ? document.cookie.split("; ") : [];
      for (let i = 0; i < parts.length; i++) {
        if (parts[i].indexOf(prefix) === 0) {
          return decodeURIComponent(parts[i].slice(prefix.length));
        }
      }
    } catch (_) {}
    return "";
  }

  function readFlag(key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.ok && parsed.exp > Date.now()) {
          return true;
        }
      }
    } catch (_) {}
    return getCookie(key) === "1";
  }

  function writeFlag(key) {
    try {
      localStorage.setItem(key, JSON.stringify({ ok: true, exp: Date.now() + TTL_MS }));
    } catch (_) {}
    setCookie(key, "1", TTL_DAYS);
  }

  function initLegal() {
    const gate = document.getElementById("age-gate");
    const confirmBtn = document.getElementById("age-confirm-btn");
    const denyBtn = document.getElementById("age-deny-btn");
    const denyMsg = document.getElementById("age-deny-msg");
    const cookieBanner = document.getElementById("cookie-banner");
    const cookieAcceptBtn = document.getElementById("cookie-accept-btn");

    function showCookieIfNeeded() {
      if (!cookieBanner) return;
      if (!readFlag(COOKIE_KEY)) {
        cookieBanner.hidden = false;
      }
    }

    function unlockSite() {
      if (gate) {
        gate.classList.add("is-hidden");
        gate.setAttribute("aria-hidden", "true");
      }
      document.body.classList.remove("is-locked");
      showCookieIfNeeded();
    }

    // Age-Gate logic
    if (gate) {
      if (readFlag(AGE_KEY)) {
        unlockSite();
      } else {
        document.body.classList.add("is-locked");
        if (confirmBtn) {
          confirmBtn.addEventListener("click", function () {
            writeFlag(AGE_KEY);
            unlockSite();
          });
        }
        if (denyBtn) {
          denyBtn.addEventListener("click", function () {
            if (denyMsg) denyMsg.hidden = false;
          });
        }
      }
    } else {
      // Secondary legal pages (privacy.html, cookies.html, consent.html)
      document.body.classList.remove("is-locked");
      showCookieIfNeeded();
    }

    // Cookie consent button
    if (cookieAcceptBtn && cookieBanner) {
      cookieAcceptBtn.addEventListener("click", function () {
        writeFlag(COOKIE_KEY);
        cookieBanner.hidden = true;
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLegal);
  } else {
    initLegal();
  }
})();
