(function () {
  var nav = document.getElementById("pinkNav");
  var btn = document.getElementById("pinkBurger");

  function setMenu(open) {
    if (!nav || !btn) return;
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  if (nav && btn) {
    btn.addEventListener("click", function () {
      setMenu(!nav.classList.contains("open"));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });
    document.addEventListener("click", function (e) {
      if (!nav.classList.contains("open")) return;
      if (nav.contains(e.target)) return;
      setMenu(false);
    });
  }

  // Services dropdown: hover opens it on a computer; the arrow button opens it
  // for touch and keyboard. On phones the CSS shows the list inside the menu.
  var drop = document.querySelector(".navdrop");
  var tog = drop && drop.querySelector(".navdrop-toggle");
  function setDrop(open) {
    if (!drop || !tog) return;
    drop.classList.toggle("is-open", open);
    tog.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (drop && tog) {
    tog.addEventListener("click", function () {
      setDrop(!drop.classList.contains("is-open"));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setDrop(false);
    });
    document.addEventListener("click", function (e) {
      if (!drop.contains(e.target)) setDrop(false);
    });
  }

  var copy = {
    hvac: "Air con and refrigeration. Quoted hours versus hours on the job.",
    electrical: "Electrical. Hours on the tools versus the quote.",
    construction: "Construction companies, builders and head contractors."
  };
  var labels = { hvac: "HVAC", electrical: "Electrical", construction: "Construction services" };
  var trades = document.querySelectorAll(".trade");
  var live = document.getElementById("liveLine");
  var shots = document.querySelectorAll("#stage img");
  var cap = document.getElementById("stageCap");

  function setTrade(key) {
    trades.forEach(function (t) {
      var on = t.getAttribute("data-trade") === key;
      t.classList.toggle("is-on", on);
      t.setAttribute("aria-pressed", on ? "true" : "false");
    });
    shots.forEach(function (img) {
      var on = img.getAttribute("data-trade") === key;
      img.classList.toggle("is-on", on);
      if (on) {
        img.removeAttribute("aria-hidden");
        img.removeAttribute("inert");
      } else {
        img.setAttribute("aria-hidden", "true");
        img.setAttribute("inert", "");
      }
    });
    if (live && copy[key]) live.textContent = copy[key];
    if (cap && labels[key]) cap.textContent = labels[key];
  }

  if (trades.length) {
    setTrade("hvac");
    trades.forEach(function (t) {
      t.addEventListener("click", function () {
        setTrade(t.getAttribute("data-trade"));
      });
    });
  }

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) {
    var nodes = document.querySelectorAll(".pcol, .feat, .tier, .stepc, .funnel .card, .meet");
    nodes.forEach(function (el) { el.classList.add("reveal"); });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      }, { threshold: 0.16 });
      document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
    } else {
      document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-in"); });
    }
  }

  var bar = document.getElementById("bookBar");
  if (bar && "IntersectionObserver" in window) {
    var BAND = 120;
    function watchNodes() {
      var nodes = [];
      document.querySelectorAll("#pricing, footer.foot, a[href='/book.html'], a[href^='/book.html?'], .fcta, .fprice, .tprice, .price, h1, h2, h3, .fnote").forEach(function (el) {
        if (bar.contains(el)) return;
        if (el.closest && el.closest("header, #pinkNav")) return;
        nodes.push(el);
      });
      return nodes;
    }
    var blockers = watchNodes();
    var watcher = null;
    function armWatcher() {
      if (watcher) watcher.disconnect();
      var clip = Math.max(0, window.innerHeight - BAND);
      watcher = new IntersectionObserver(function () { syncBookBar(); }, {
        root: null,
        rootMargin: "-" + clip + "px 0px 0px 0px",
        threshold: 0
      });
      blockers.forEach(function (el) { watcher.observe(el); });
    }
    function inBarBand(el) {
      if (!el || bar.contains(el)) return false;
      if (el.closest && el.closest("header, #pinkNav")) return false;
      var r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return false;
      var b = bar.getBoundingClientRect();
      if (b.height < 1) return false;
      var top = b.top - 8;
      return !(r.bottom <= top || r.top >= b.bottom || r.right <= b.left || r.left >= b.right);
    }
    function syncBookBar() {
      if (window.innerWidth <= 940) {
        bar.classList.remove("show");
        return;
      }
      var blocked = false;
      for (var i = 0; i < blockers.length; i++) {
        if (inBarBand(blockers[i])) blocked = true;
      }
      var y = window.scrollY || 0;
      bar.classList.toggle("show", !blocked && y > 520);
    }
    armWatcher();
    window.addEventListener("scroll", syncBookBar, { passive: true });
    window.addEventListener("resize", function () {
      armWatcher();
      syncBookBar();
    });
    syncBookBar();
  }

  function revealMobilePlan() {
    if (!window.matchMedia("(max-width: 640px)").matches) return;
    var id = (location.hash || "").replace(/^#/, "");
    if (id.indexOf("level-") !== 0) return;
    var target = id === "level-job"
      ? document.getElementById("job-profit")
      : document.querySelector('[data-level="' + id + '"]');
    if (target) target.scrollIntoView({ block: "start" });
  }
  window.addEventListener("hashchange", revealMobilePlan);
  window.addEventListener("load", revealMobilePlan);
  revealMobilePlan();

  document.querySelectorAll("[data-event]").forEach(function (el) {
    el.addEventListener("click", function () {
      try {
        var row = {
          t: Date.now(),
          e: el.getAttribute("data-event"),
          href: el.getAttribute("href") || ""
        };
        var prev = JSON.parse(sessionStorage.getItem("spEvents") || "[]");
        prev.push(row);
        sessionStorage.setItem("spEvents", JSON.stringify(prev.slice(-50)));
        if (typeof gtag === "function") {
          gtag("event", "select_content", { content_id: row.e });
        }
      } catch (err) {}
    });
  });

  // Same events as pinktax.com.au, same GA4 property, so Google Ads counts a
  // trade owner who books or rings off an ad. Bookings finish on Microsoft,
  // so the click onto the calendar is the last event we can see.
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || typeof gtag !== "function") return;
    var href = a.getAttribute("href") || "";
    try {
      if (href.indexOf("leadconnectorhq.com/widget/bookings/") !== -1) {
        gtag("event", "book_click", { lead_source: "outlook_booking", link_url: href });
      } else if (href.indexOf("tel:") === 0) {
        gtag("event", "phone_click", { lead_source: "site_phone_link" });
      }
    } catch (err) {}
  });

  var hoursForm = document.getElementById("hoursCheck");
  var hoursOut = document.getElementById("hoursResult");
  var hoursLine = document.getElementById("hoursResultLine");
  if (hoursForm && hoursOut && hoursLine) {
    hoursForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var quoted = parseFloat(hoursForm.quoted.value);
      var tools = parseFloat(hoursForm.tools.value);
      var rate = parseFloat(hoursForm.rate.value);
      if (!(quoted > 0) || !(tools > 0) || !(rate > 0)) return;
      var extra = Math.max(0, Math.round((tools - quoted) * 10) / 10);
      var dollars = Math.round(extra * rate);
      if (extra <= 0) {
        hoursLine.textContent =
          "That job landed on quote. The leak is often the next job, or the bank. Book 15 minutes if the quotes and the tax still do not match.";
      } else {
        hoursLine.textContent =
          "That job ran " + extra + " hours over. At $" + rate +
          " an hour, about $" + dollars +
          " never made the next quote.";
      }
      hoursOut.hidden = false;
      hoursOut.scrollIntoView({ behavior: "smooth", block: "nearest" });
      try {
        if (typeof gtag === "function") gtag("event", "hours_check", { method: "hours-check" });
      } catch (err) {}
    });
  }

  var crewForm = document.getElementById("crewCheck");
  var crewOut = document.getElementById("crewResult");
  var crewLine = document.getElementById("crewResultLine");
  if (crewForm && crewOut && crewLine) {
    crewForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var techs = parseFloat(crewForm.techs.value);
      var leak = parseFloat(crewForm.leak.value);
      var rate = parseFloat(crewForm.rate.value);
      if (!(techs > 0) || !(leak >= 0) || !(rate > 0)) return;
      var week = Math.round(techs * leak * rate);
      var year = week * 52;
      var money = function (n) {
        return "$" + n.toLocaleString("en-AU");
      };
      if (leak === 0) {
        crewLine.textContent =
          "No unbilled hours in that week. The leak is often the next job, or the bank after GST, PAYG, super and wages. Book 15 minutes if those still do not match.";
      } else {
        crewLine.textContent =
          techs +
          " people, " +
          leak +
          " unbilled hours each, at $" +
          rate +
          " an hour. That is " +
          money(week) +
          " a week, about " +
          money(year) +
          " a year, that never made a quote. Job Profit is $19,800 + GST a year.";
      }
      crewOut.hidden = false;
      crewOut.scrollIntoView({ behavior: "smooth", block: "nearest" });
      try {
        if (typeof gtag === "function") gtag("event", "hours_check", { method: "hours-check-crew" });
      } catch (err) {}
    });
  }

  var form = document.getElementById("enquiryForm");
  var ok = document.getElementById("enquiryOk");
  var formShownAt = Date.now();
  if (form) {
    var params = new URLSearchParams(window.location.search);
    if (params.get("sent") === "1" && ok) {
      form.hidden = true;
      ok.hidden = false;
      ok.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.querySelector("[name=_gotcha]").value) return;
      if (Date.now() - formShownAt < 4000) return;
      var btn = form.querySelector("button[type=submit]");
      var btnLabel = btn ? btn.textContent : "";
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Sending…";
      }
      var data = {};
      new FormData(form).forEach(function (value, key) {
        data[key] = value;
      });
      delete data._gotcha;
      fetch(form.getAttribute("data-ajax") || form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data)
      })
        .then(function (res) {
          if (!res.ok) throw new Error("send-failed");
          return res.json();
        })
        .then(function (json) {
          // The relay answers 200 with success:"false" when it rejects a post.
          // Only a real delivery may thank the visitor or count as a lead.
          if (!json || String(json.success) === "false") throw new Error("not-sent");
          form.hidden = true;
          if (ok) ok.hidden = false;
          if (ok) ok.scrollIntoView({ behavior: "smooth", block: "center" });
          if (typeof window.spLead === "function") window.spLead("form");
        })
        .catch(function () {
          var labels = {
            name: "Name", business: "Business", email: "Email", phone: "Phone",
            trade: "Work", revenue: "Revenue", staff: "Staff", hurt: "Hurting",
            position: "Current position", vision: "12-month vision",
            message: "Message"
          };
          var body = Object.keys(data)
            .filter(function (k) { return k.charAt(0) !== "_" && data[k]; })
            .map(function (k) { return (labels[k] || k) + ": " + data[k]; })
            .join("\n");
          var action = form.getAttribute("action") || "";
          var inbox = action.split("/").filter(Boolean).pop() || "";
          window.location.href =
            "mailto:" + inbox + "?subject=" +
            encodeURIComponent(data._subject || "Service Profit enquiry") +
            "&body=" +
            encodeURIComponent(body);
        })
        .finally(function () {
          if (btn) {
            btn.disabled = false;
            btn.textContent = btnLabel;
          }
        });
    });
  }
})();
