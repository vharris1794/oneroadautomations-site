/* One Road Automations — mobile nav, footer year, sample-build demo, receptionist playback.
   Vanilla JS, no dependencies. Everything on the page is readable without it. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Mobile nav ---------- */
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("nav");

  function setMenu(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); toggle.focus(); }
    });
  }

  var year = document.getElementById("year");
  if (year) { year.textContent = new Date().getFullYear(); }

  /* ---------- Sample build: buttons explain what they do on a real site ---------- */
  var screen = document.getElementById("sampleScreen");
  var toast = document.getElementById("sampleToast");
  var toastTimer;
  var messages = {
    call: "On your site, this button calls your phone in one tap.",
    quote: "On your site, this jumps to your quote form.",
    send: "On your site, quote requests land in your email instantly."
  };

  function showToast(text) {
    if (!toast) { return; }
    toast.querySelector("span").textContent = text;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2800);
  }

  if (screen) {
    screen.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-demo]");
      if (!btn) { return; }
      var kind = btn.getAttribute("data-demo");
      if (kind === "quote") {
        var form = document.getElementById("sampleQuote");
        if (form) {
          var how = reduceMotion ? "auto" : "smooth";
          // Expanded on a phone the sample doesn't scroll itself, so bring the page to the form instead
          if (screen.scrollHeight > screen.clientHeight + 4) {
            screen.scrollTo({ top: form.offsetTop - 64, behavior: how });
          } else {
            form.scrollIntoView({ block: "center", behavior: how });
          }
        }
      }
      showToast(messages[kind] || "");
    });
  }

  /* Phones: the sample is shown in a window; this reveals all of it */
  var expandBtn = document.getElementById("sampleExpand");
  var phone = document.querySelector(".phone");
  if (expandBtn && phone) {
    expandBtn.addEventListener("click", function () {
      var open = phone.classList.toggle("expanded");
      expandBtn.setAttribute("aria-expanded", open ? "true" : "false");
      expandBtn.textContent = open ? "Collapse the sample site" : "Show the whole sample site";
      if (!open) { phone.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" }); }
    });
  }

  /* Phones: the sticky bar appears only once the hero's own buttons are scrolled away,
     and steps aside while the contact form is on screen */
  var bar = document.querySelector(".mobile-bar");
  var heroActions = document.querySelector(".hero .actions");
  var contactSection = document.getElementById("contact");
  if (bar && heroActions && contactSection) {
    document.documentElement.classList.add("bar-managed");
    var updateBar = function () {
      var vh = window.innerHeight;
      var pastHero = heroActions.getBoundingClientRect().bottom < 0;
      var c = contactSection.getBoundingClientRect();
      var atContact = c.top < vh * 0.85 && c.bottom > 0;
      bar.classList.toggle("show", pastHero && !atContact);
    };
    window.addEventListener("scroll", updateBar, { passive: true });
    window.addEventListener("resize", updateBar);
    updateBar();
  }

  /* ---------- AI receptionist: play the sample conversation once ---------- */
  var chat = document.getElementById("chatDemo");
  if (chat && !reduceMotion) {
    var steps = Array.prototype.slice.call(chat.querySelectorAll(".beat"));
    var typing = chat.querySelector(".typing");
    var startsBelowFold = chat.getBoundingClientRect().top > window.innerHeight;

    // Only hide-then-play when the visitor hasn't seen it yet; otherwise leave it as is.
    if (startsBelowFold && steps.length) {
      chat.classList.add("armed");

      var play = function () {
        var t = 250;
        steps.forEach(function (step) {
          var isReply = step.classList.contains("out");
          if (isReply && typing) {
            // Show the typing dots just before each receptionist reply
            setTimeout(function () {
              step.parentNode.insertBefore(typing, step);
              typing.classList.add("on");
            }, t);
            t += 900;
            setTimeout(function () { typing.classList.remove("on"); step.classList.add("on"); }, t);
          } else {
            setTimeout(function () { step.classList.add("on"); }, t);
          }
          t += isReply ? 700 : 850;
        });
      };

      // Plain scroll check (no observer dependency): start once the card is well into view.
      var started = false;
      var check = function () {
        if (started) { return; }
        var r = chat.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.7 && r.bottom > 0) {
          started = true;
          window.removeEventListener("scroll", check);
          window.removeEventListener("resize", check);
          play();
        }
      };
      window.addEventListener("scroll", check, { passive: true });
      window.addEventListener("resize", check);
      check();
    }
  }

  /* ---------- Contact form (delivered to email by Web3Forms) ---------- */
  var interest = document.getElementById("interest");

  // "Get started" / "Ask about it" buttons pre-select what the visitor clicked, and the field
  // briefly glows so the change is visible when the page lands on the form
  var pickTimer;
  document.querySelectorAll("[data-package]").forEach(function (link) {
    link.addEventListener("click", function () {
      if (!interest) { return; }
      interest.value = link.getAttribute("data-package");
      interest.classList.remove("just-picked");
      void interest.offsetWidth; // restart the glow
      interest.classList.add("just-picked");
      clearTimeout(pickTimer);
      pickTimer = setTimeout(function () { interest.classList.remove("just-picked"); }, 1700);
    });
  });

  // Every form.lead-form (contact, free website check) is sent the same way
  var EMAIL = "info@oneroadautomations.com";
  Array.prototype.forEach.call(document.querySelectorAll("form.lead-form"), function (form) {
    var statusEl = form.querySelector(".form-status");
    var doneEl = form.querySelector(".form-done");
    var bodyEl = form.querySelector(".form-body");
    var submitBtn = form.querySelector('button[type="submit"]');
    var submitLabel = submitBtn.textContent;
    var required = Array.prototype.slice.call(form.querySelectorAll("[required]"));

    // Name each field by its label text only, so the error message under it isn't read as part of the name
    Array.prototype.forEach.call(form.querySelectorAll("label.field"), function (label, i) {
      var span = label.querySelector("span");
      var input = label.querySelector("input, select, textarea");
      if (!span || !input) { return; }
      span.id = span.id || (form.id || "form") + "-label-" + i;
      input.setAttribute("aria-labelledby", span.id);
    });

    // Screen readers only announce a change, so a repeated message is cleared first and set on the next tick
    var statusTimer = null;
    var setStatus = function (text, kind) {
      clearTimeout(statusTimer); // a newer message always wins over a pending re-announce
      statusEl.className = "form-status" + (kind ? " " + kind : "");
      if (statusEl.textContent === text && text) {
        statusEl.textContent = "";
        statusTimer = setTimeout(function () { statusEl.textContent = text; }, 50);
      } else {
        statusEl.textContent = text;
      }
    };
    var val = function (name) {
      var el = form.elements[name];
      return el ? String(el.value || "").trim() : "";
    };

    // Each required field explains its own problem, right under it (its .field-error sibling)
    var markFields = function () {
      var bad = [];
      required.forEach(function (el) {
        var err = el.parentNode.querySelector(".field-error");
        if (!err) { return; }
        var invalid = !el.checkValidity();
        err.hidden = !invalid;
        el.setAttribute("aria-invalid", invalid ? "true" : "false");
        if (invalid) { el.setAttribute("aria-describedby", err.id); bad.push(el); }
        else { el.removeAttribute("aria-describedby"); }
      });
      return bad;
    };
    form.addEventListener("input", function () {
      if (form.classList.contains("was-validated")) {
        var left = markFields().length;
        if (!left && statusEl.classList.contains("error")) { setStatus("", ""); }
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        var bad = markFields();
        setStatus(bad.length === 1 ? "Please fix the highlighted field." : "Please fix the " + bad.length + " highlighted fields.", "error");
        if (bad[0]) { bad[0].focus(); }
        return;
      }
      if (form.elements.botcheck && form.elements.botcheck.checked) { return; } // spam bot

      // Until the Web3Forms key is added, hand the answers to the visitor's email app instead.
      if (!val("access_key")) {
        var lines = [];
        Array.prototype.forEach.call(form.elements, function (el) {
          if (!el.name || el.type === "hidden" || el.type === "checkbox" || !String(el.value).trim()) { return; }
          var label = el.closest("label");
          var span = label && label.querySelector("span");
          lines.push((span ? span.textContent.replace("*", "").trim() : el.name) + ": " + String(el.value).trim());
        });
        window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(val("subject") || "Website inquiry") +
                               "&body=" + encodeURIComponent(lines.join("\n"));
        setStatus("Your email app should open with your message ready to send.", "ok");
        return;
      }

      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";
      setStatus("Sending…", "");

      // Give up after 15 seconds so a stalled connection doesn't leave the button stuck on "Sending…"
      var controller = window.AbortController ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, 15000) : null;

      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
        signal: controller ? controller.signal : undefined
      })
        .then(function (r) { return r.json().then(function (j) { return r.ok && j.success; }); })
        .then(function (ok) {
          if (timer) { clearTimeout(timer); }
          if (!ok) { throw new Error("send failed"); }
          setStatus("", "");
          bodyEl.hidden = true;
          doneEl.hidden = false;
          doneEl.setAttribute("tabindex", "-1");
          doneEl.focus();
        })
        .catch(function () {
          if (timer) { clearTimeout(timer); }
          submitBtn.disabled = false;
          submitBtn.textContent = submitLabel;
          setStatus("Sorry, your message didn't send. Please try again, or email " + EMAIL + ".", "error");
          submitBtn.focus();
        });
    });
  });
  // Explainer video: a clear play button over the poster; native controls take over once it starts
  var video = document.querySelector("#video video");
  var playBtn = document.querySelector("#video .video-play");
  if (video && playBtn) {
    playBtn.hidden = false;
    video.removeAttribute("controls");
    var start = function () {
      playBtn.hidden = true;
      video.setAttribute("controls", "");
      video.play();
    };
    playBtn.addEventListener("click", start);
    video.addEventListener("play", function () { playBtn.hidden = true; video.setAttribute("controls", ""); });
  }
})();
