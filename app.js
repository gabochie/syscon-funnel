(function () {
  "use strict";

  var SELAR_URL = "https://selar.com/525zm7235j";
  var CAMPAIGN = "systems-consciousness-101";
  var UTM_KEY = "sc101-utm";
  var CURRENCY_KEY = "sc101-currency";
  var PRICE_DEADLINE = Date.parse("2026-12-07T23:59:59Z");
  var FALLBACK_GHS_RATE = 15;
  var ghsRate = FALLBACK_GHS_RATE;
  var currency = "USD";

  /* ---------- Attribution ---------- */

  function readUtm() {
    var params = new URLSearchParams(window.location.search);
    var collected = {
      utm_source: params.get("utm_source") || "selar",
      utm_medium: params.get("utm_medium") || "presale",
      utm_campaign: params.get("utm_campaign") || CAMPAIGN
    };
    ["utm_content", "utm_term"].forEach(function (key) {
      var value = params.get(key);
      if (value) collected[key] = value;
    });
    try {
      sessionStorage.setItem(UTM_KEY, JSON.stringify(collected));
    } catch (_) {
      /* storage unavailable — continue without persistence */
    }
    return collected;
  }

  function getUtm() {
    try {
      var stored = JSON.parse(sessionStorage.getItem(UTM_KEY) || "null");
      return stored || readUtm();
    } catch (_) {
      return readUtm();
    }
  }

  function decorateCtas() {
    var utm = getUtm();
    document.querySelectorAll("a.selar-cta").forEach(function (link) {
      var url = new URL(SELAR_URL, window.location.origin);
      Object.keys(utm).forEach(function (key) {
        url.searchParams.set(key, utm[key]);
      });
      var placement = link.getAttribute("data-placement");
      if (placement) url.searchParams.set("utm_content", placement);
      link.href = url.toString();
    });
  }

  /* ---------- Currency toggle (open, no paid library) ---------- */

  function formatPrice(usd) {
    if (currency === "GHS") {
      var amount = Math.round(usd * ghsRate);
      return "GH₵" + amount.toLocaleString("en-GH");
    }
    return "$" + usd;
  }

  function renderPrices() {
    document.querySelectorAll(".js-price").forEach(function (el) {
      var usd = Number(el.getAttribute("data-usd"));
      if (Number.isFinite(usd)) el.textContent = formatPrice(usd);
    });

    var note = document.getElementById("currency-note");
    if (note) {
      note.textContent = currency === "GHS"
        ? "Approx " + formatPrice(47) + " — Selar charges $47 USD"
        : "Charged in USD by Selar";
    }

    var leadNote = document.getElementById("lead-currency-note");
    if (leadNote) {
      leadNote.textContent = currency === "GHS" ? "Shown in approximate GHS" : "Shown in USD";
    }

    document.querySelectorAll(".currency-btn").forEach(function (button) {
      var active = button.getAttribute("data-currency") === currency;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function setCurrency(next) {
    currency = next === "GHS" ? "GHS" : "USD";
    try {
      localStorage.setItem(CURRENCY_KEY, currency);
    } catch (_) {
      /* storage unavailable — continue */
    }
    renderPrices();
  }

  function loadCurrency() {
    try {
      var saved = localStorage.getItem(CURRENCY_KEY);
      if (saved === "GHS" || saved === "USD") currency = saved;
    } catch (_) {
      /* storage unavailable — continue */
    }
  }

  function loadRate() {
    // Free public endpoint, no API key. Falls back to a documented static rate.
    fetch("https://open.er-api.com/v6/latest/USD", { signal: AbortSignal.timeout(4000) })
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(function (data) {
        var rate = data && data.rates && Number(data.rates.GHS);
        if (rate && Number.isFinite(rate) && rate > 0) {
          ghsRate = rate;
          renderPrices();
        }
      })
      .catch(function () { /* offline or blocked — keep fallback rate */ });
  }

  function setupCurrencyToggle() {
    document.querySelectorAll(".currency-btn").forEach(function (button) {
      button.addEventListener("click", function () {
        setCurrency(button.getAttribute("data-currency"));
      });
    });
    loadRate();
  }

  /* ---------- Deadline urgency ---------- */

  function setupCountdown() {
    var el = document.getElementById("countdown");
    if (!el) return;

    function tick() {
      var remaining = PRICE_DEADLINE - Date.now();
      if (remaining <= 0) {
        el.textContent = "Early-bird pricing has ended";
        el.classList.add("is-ended");
        return;
      }
      var days = Math.floor(remaining / 86400000);
      var hours = Math.floor((remaining % 86400000) / 3600000);
      var minutes = Math.floor((remaining % 3600000) / 60000);
      el.textContent = "Early-bird price ends in " + days + "d " + hours + "h " + minutes + "m";
    }

    tick();
    window.setInterval(tick, 60000);
  }

  /* ---------- Read aloud ---------- */

  function setupReadAloud() {
    var buttons = Array.prototype.slice.call(document.querySelectorAll(".listen-btn"));
    if (!buttons.length) return;

    function paint(speaking) {
      buttons.forEach(function (button) {
        var label = button.querySelector(".listen-label");
        if (label) label.textContent = speaking ? "Stop" : "Listen";
        else button.textContent = speaking ? "■ Stop" : "▶ Listen";
        button.setAttribute("aria-pressed", speaking ? "true" : "false");
        button.classList.toggle("is-playing", speaking);
      });
    }

    if (!("speechSynthesis" in window)) {
      buttons.forEach(function (button) { button.hidden = true; });
      return;
    }

    var speaking = false;

    function stop() {
      window.speechSynthesis.cancel();
      speaking = false;
      paint(false);
    }

    function speak() {
      var main = document.getElementById("main");
      if (!main) return;

      var blocks = main.querySelectorAll("h1, h2, h3, p, li, summary");
      var queue = [];
      blocks.forEach(function (node) {
        // Skip text inside collapsed FAQ answers until opened.
        var details = node.closest("details");
        if (details && !details.open) return;
        var text = (node.innerText || node.textContent || "").trim();
        if (text && text.length > 1) queue.push(text);
      });

      if (!queue.length) return;

      speaking = true;
      paint(true);

      queue.forEach(function (text, index) {
        var utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "en-US";
        utterance.rate = 1;
        utterance.pitch = 1;
        utterance.onend = function () {
          if (index === queue.length - 1) stop();
        };
        window.speechSynthesis.speak(utterance);
      });
    }

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        if (speaking) stop();
        else speak();
      });
    });

    window.addEventListener("pagehide", stop);
  }

  /* ---------- Forms ---------- */

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function setStatus(node, message, kind) {
    if (!node) return;
    node.textContent = message;
    node.className = "form-status" + (kind ? " " + kind : "");
  }

  function setupLeadForm() {
    var form = document.getElementById("lead-form");
    if (!form) return;

    var status = document.getElementById("lead-status");

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      setStatus(status, "");

      var email = form.elements.email.value.trim();
      if (!isValidEmail(email)) {
        setStatus(status, "Please enter a valid email address.", "err");
        return;
      }

      var button = form.querySelector("button[type=submit]");
      button.disabled = true;
      setStatus(status, "Sending your free audit…");

      try {
        var response = await fetch("/api/lead", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email,
            source: "interactive-audit-basic",
            currency: currency,
            utm: getUtm()
          })
        });
        var body = await response.json().catch(function () { return {}; });
        if (!response.ok) {
          throw new Error(body.error || "Could not sign you up. Please try again.");
        }
        setStatus(status, "Done. Check your inbox — your 2-Minute Systems Audit link is on its way.", "ok");
        form.reset();
      } catch (error) {
        setStatus(status, error && error.message ? error.message : "Something went wrong. Please try again.", "err");
      } finally {
        button.disabled = false;
      }
    });
  }

  function setupConfirmForm() {
    var form = document.getElementById("email-confirm");
    if (!form) return;

    var status = document.getElementById("form-status");

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      setStatus(status, "");

      var email = form.elements.email.value.trim();
      var name = form.elements.name.value.trim();

      if (!isValidEmail(email)) {
        setStatus(status, "Please enter a valid email address.", "err");
        return;
      }

      var button = form.querySelector("button[type=submit]");
      button.disabled = true;
      setStatus(status, "Confirming…");

      try {
        var response = await fetch("/api/selar-webhook", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "manual-confirm",
            email: email,
            name: name,
            amount: 47,
            currency: "USD",
            product_id: "525zm7235j"
          })
        });
        var body = await response.json().catch(function () { return {}; });
        if (!response.ok) {
          throw new Error(body.error || "Confirmation failed. Please email sys@gabochie.com.");
        }
        setStatus(status, "Confirmed. Your delivery email is recorded — see you on January 15, 2027.", "ok");
        form.reset();
      } catch (error) {
        setStatus(status, error && error.message ? error.message : "Something went wrong. Please email sys@gabochie.com.", "err");
      } finally {
        button.disabled = false;
      }
    });
  }

  /* ---------- PWA ---------- */

  var SVG_HOME = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/><path d="M9.5 21v-6h5v6"/></svg>';
  var SVG_AUDIT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6M9 18h4"/></svg>';
  var SVG_LISTEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
  var SVG_BUY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';

  function setupBottomBar() {
    if (document.querySelector(".bottom-bar")) return;

    var nav = document.createElement("nav");
    nav.className = "bottom-bar";
    nav.setAttribute("aria-label", "App menu");
    nav.innerHTML =
      "<ul>" +
        '<li><a class="bottom-item" href="/">' + SVG_HOME + "<span>Book</span></a></li>" +
        '<li><a class="bottom-item" href="/free-audit">' + SVG_AUDIT + "<span>Free Audit</span></a></li>" +
        '<li><button type="button" class="bottom-item listen-btn" aria-pressed="false">' + SVG_LISTEN + '<span class="listen-label">Listen</span></button></li>' +
        '<li><a class="bottom-item bottom-buy selar-cta" data-placement="bottom-bar" href="' + SELAR_URL + '">' + SVG_BUY + '<span class="bottom-price js-price" data-usd="47">$47</span></a></li>' +
      "</ul>";

    document.body.appendChild(nav);

    var path = window.location.pathname.replace(/\.html$/, "");
    var active = path === "/free-audit"
      ? nav.querySelector('a[href="/free-audit"]')
      : path === "/" || path === "/index"
        ? nav.querySelector('a[href="/"]')
        : null;

    if (active) {
      active.classList.add("is-active");
      active.setAttribute("aria-current", "page");
    }
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js").catch(function () {
        /* not fatal — site still works online */
      });
    });
  }

  setupBottomBar();
  loadCurrency();
  renderPrices();
  setupCurrencyToggle();
  setupCountdown();
  setupReadAloud();
  decorateCtas();
  setupLeadForm();
  setupConfirmForm();
  registerServiceWorker();
})();
