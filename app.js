(function () {
  "use strict";

  var SELAR_URL = "https://selar.com/525zm7235j";
  var CAMPAIGN = "systems-consciousness-101";
  var STORAGE_KEY = "sc101-utm";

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
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(collected));
    } catch (_) {
      /* storage unavailable — continue without persistence */
    }
    return collected;
  }

  function decorateCtas() {
    var stored = null;
    try {
      stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
    } catch (_) {
      stored = null;
    }
    var utm = stored || readUtm();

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

  function setupConfirmForm() {
    var form = document.getElementById("email-confirm");
    if (!form) return;

    var status = document.getElementById("form-status");

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      status.textContent = "";
      status.className = "form-status";

      var email = form.elements.email.value.trim();
      var name = form.elements.name.value.trim();

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        status.textContent = "Please enter a valid email address.";
        status.className = "form-status err";
        return;
      }

      var button = form.querySelector("button[type=submit]");
      button.disabled = true;
      status.textContent = "Confirming…";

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

        status.textContent = "Confirmed. Your delivery email is recorded — see you on January 15, 2027.";
        status.className = "form-status ok";
        form.reset();
      } catch (error) {
        status.textContent = error && error.message ? error.message : "Something went wrong. Please email sys@gabochie.com.";
        status.className = "form-status err";
      } finally {
        button.disabled = false;
      }
    });
  }

  readUtm();
  decorateCtas();
  setupConfirmForm();
})();
