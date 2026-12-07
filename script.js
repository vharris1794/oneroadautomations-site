/* One Road Automations — mobile nav, footer year, sample-build demo, scroll scenes,
   receptionist playback, forms and the explainer video.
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

  /* ---------- Scroll scenes ---------- */
  // One quiet pass as the page scrolls: the stage settles (laptop lid upright, phone flat), the film
  // widens, the founder story fills in word by word, the plan prices roll up once, and one thread
  // draws through the six steps. Reduced motion: everything is shown settled and nothing moves.
  // The <head> adds class "js" for the starting poses; if this script never gets here, a timer
  // there removes it again so the page settles flat (window.__scenes marks that we arrived).
  var clamp01 = function (n) { return n < 0 ? 0 : n > 1 ? 1 : n; };
  var stage = document.getElementById("stage");
  var film = document.querySelector("#video .video-frame");
  var story = document.querySelector(".founder-story");
  var route = document.getElementById("route");
  var stepEls = route ? Array.prototype.slice.call(route.querySelectorAll(".step")) : [];
  var prices = document.querySelector(".pricing-grid");
  var amounts = prices ? Array.prototype.slice.call(prices.querySelectorAll(".price-amt strong")) : [];
  var motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var words = [];
  var settled = false;

  // Show everything in its final state and stop listening (reduced motion, now or switched on later)
  var settle = function () {
    settled = true;
    if (story) { story.classList.remove("filling"); }
    words.forEach(function (w) { w.classList.add("on"); });
    stepEls.forEach(function (st) { st.classList.add("on"); st.style.setProperty("--f", "1"); });
    if (stage) { stage.style.setProperty("--p", "1"); }
    if (film) { film.style.setProperty("--v", "1"); }
  };

  if (reduceMotion) {
    settle();
  } else {
    // Founder story: each word in its own span so it can fill in; the text itself is unchanged
    if (story) {
      Array.prototype.forEach.call(story.querySelectorAll(".read-in"), function (p) {
        if (p.children.length) { return; } // plain text only
        var parts = p.textContent.split(/(\s+)/);
        p.textContent = "";
        parts.forEach(function (part) {
          if (!part) { return; }
          if (/^\s+$/.test(part)) { p.appendChild(document.createTextNode(part)); return; }
          var w = document.createElement("span");
          w.className = "w";
          w.textContent = part;
          p.appendChild(w);
          words.push(w);
        });
      });
      if (words.length) { story.classList.add("filling"); }
    }
    var filled = 0;

    // Prices roll up from zero once, the first time the plans scroll into view. Not when the visitor
    // lands on or returns to the page part-way down (a #link, back/forward), or if they start in view.
    var navEntry = window.performance && performance.getEntriesByType ? performance.getEntriesByType("navigation")[0] : null;
    var rolled = !amounts.length || !!location.hash || (navEntry && navEntry.type === "back_forward") ||
      prices.getBoundingClientRect().top < window.innerHeight;
    var roll = function () {
      rolled = true;
      var targets = amounts.map(function (el) {
        var text = el.textContent;
        // Screen readers get the real price while the visible digits count
        var real = document.createElement("span");
        real.className = "sr-only";
        real.textContent = text;
        el.parentNode.insertBefore(real, el);
        el.setAttribute("aria-hidden", "true");
        el.style.minWidth = el.getBoundingClientRect().width + "px";
        return { el: el, real: real, n: parseInt(text.replace(/[^0-9]/g, ""), 10), prefix: text.replace(/[0-9].*$/, ""), text: text };
      }).filter(function (t) { return t.n > 0; });
      var start = null;
      var dur = 900;
      var tick = function (now) {
        if (start === null) { start = now; }
        var k = settled ? 1 : clamp01((now - start) / dur);
        var e = 1 - Math.pow(1 - k, 3);
        targets.forEach(function (t) {
          if (k < 1) { t.el.textContent = t.prefix + Math.round(t.n * e); return; }
          t.el.textContent = t.text;
          t.el.style.minWidth = "";
          t.el.removeAttribute("aria-hidden");
          if (t.real.parentNode) { t.real.parentNode.removeChild(t.real); }
        });
        if (k < 1) { window.requestAnimationFrame(tick); }
      };
      window.requestAnimationFrame(tick);
    };

    // Each frame: read every position first, then write only the values that changed
    var last = {};
    var put = function (el, key, prop, value) {
      if (last[key] !== value) { last[key] = value; el.style.setProperty(prop, value); }
    };
    var ticking = false;
    var scene = function () {
      ticking = false;
      var vh = window.innerHeight;
      if (settled || !vh) { return; }
      var sr = stage && stage.getBoundingClientRect();
      var fr = film && film.getBoundingClientRect();
      var tr = words.length && story.getBoundingClientRect();
      var pr = !rolled && prices && prices.getBoundingClientRect();
      var rr = stepEls.length && route.getBoundingClientRect();

      if (sr) { put(stage, "p", "--p", clamp01(1 - (sr.top - vh * 0.12) / (vh * 0.5)).toFixed(3)); }
      if (fr) { put(film, "v", "--v", clamp01((vh - fr.top) / (vh * 0.75)).toFixed(3)); }

      if (tr) {
        // Every word is filled by the time the story's last line is a little above the middle of the screen
        var n = Math.round(clamp01((vh * 0.85 - tr.top) / (tr.height + vh * 0.3)) * words.length);
        if (n !== filled) {
          var lo = Math.min(n, filled), hi = Math.max(n, filled);
          for (var i = lo; i < hi; i++) { words[i].classList.toggle("on", i < n); }
          filled = n;
        }
      }

      if (pr && pr.top < vh * 0.8) { roll(); }

      if (rr) {
        var x = clamp01((vh * 0.8 - rr.top) / (rr.height * 0.85 + vh * 0.15)) * (stepEls.length - 1);
        stepEls.forEach(function (st, idx) {
          var on = x > idx - 0.02 && (idx > 0 || x > 0.001);
          if (last["on" + idx] !== on) { last["on" + idx] = on; st.classList.toggle("on", on); }
          put(st, "f" + idx, "--f", clamp01(x - idx).toFixed(3));
        });
      }
    };
    var onScroll = function () { if (!ticking) { ticking = true; window.requestAnimationFrame(scene); } };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("load", onScroll);
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(onScroll); }
    if (motionQuery) {
      var onMotion = function (e) { if (e.matches) { settle(); } };
      if (motionQuery.addEventListener) { motionQuery.addEventListener("change", onMotion); }
      else if (motionQuery.addListener) { motionQuery.addListener(onMotion); }
    }
    scene();
  }
  window.__scenes = true;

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
