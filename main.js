// Shivani Gelera Couture — vanilla JS: navigation, overlays, craft spotlight, gallery, forms
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const header = $("[data-header]");
  const toast = $("[data-toast]");
  const loopVideos = $$("[data-loop-video]");
  loopVideos.forEach((video) => {
    if (reduceMotion) {
      video.removeAttribute("autoplay");
      video.pause();
      video.currentTime = 0;
    } else if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) video.play().catch(() => { /* poster stays visible */ });
          else video.pause();
        });
      }, { threshold: 0.15 }).observe(video);
    }
  });
  let toastTimer;
  let lastOpener = null;

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-shown"), 2800);
  };

  const readStore = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  };
  const writeStore = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
  };

  // --- header state + hero parallax (rAF-throttled) -------------------------
  let ticking = false;
  const onScrollFrame = () => {
    header.toggleAttribute("data-scrolled", window.scrollY > 80);
    const media = $("[data-parallax]:not([hidden])");
    if (media && !reduceMotion && window.innerWidth > 768) {
      media.style.setProperty("--shift", `${Math.min(window.scrollY * 0.12, 140)}px`);
    }
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScrollFrame); }
  }, { passive: true });
  onScrollFrame();

  // --- scroll reveals -------------------------------------------------------
  $$("[data-reveal]").forEach((el, i) => el.style.setProperty("--delay", `${(i % 4) * 90}ms`));
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); revealObserver.unobserve(entry.target); }
    });
  }, { threshold: 0.16, rootMargin: "0px 0px -6% 0px" });
  $$("[data-reveal]").forEach((el) => revealObserver.observe(el));

  // --- smooth in-page navigation -------------------------------------------
  const scrollToTarget = (hash) => {
    const target = hash && hash.startsWith("#") ? document.querySelector(hash) : null;
    if (!target) return;
    const offset = window.innerWidth <= 768 ? 72 : 88;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
    history.replaceState(null, "", hash);
  };
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.classList.contains("skip-link")) return;
    const hash = link.getAttribute("href");
    if (hash === "#top") { event.preventDefault(); window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); return; }
    if (!document.querySelector(hash)) return;
    event.preventDefault();
    if (link.closest("dialog")) link.closest("dialog").close();
    scrollToTarget(hash);
  });

  // --- dialog plumbing ------------------------------------------------------
  const dialogs = $$("dialog.overlay");
  const anyOpen = () => dialogs.some((d) => d.open);
  const openDialog = (id, opener, data = {}) => {
    const dialog = document.getElementById(id);
    if (!dialog) return;
    if (anyOpen()) dialogs.forEach((d) => { if (d.open) d.close(); });
    lastOpener = opener || document.activeElement;
    if (data.mode) {
      const select = $("[data-appointment-mode]", dialog);
      if (select && [...select.options].some((o) => o.value === data.mode)) select.value = data.mode;
    }
    if (data.topic) {
      const message = $('textarea[name="message"]', dialog);
      if (message) message.value = `Enquiry: ${data.topic}. `;
    }
    dialog.showModal();
    document.body.classList.add("dialog-open");
    requestAnimationFrame(() => {
      const field = $("input, textarea, [data-close]", dialog);
      if (field) field.focus({ preventScroll: true });
    });
  };
  dialogs.forEach((dialog) => {
    dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => {
      if (!anyOpen()) document.body.classList.remove("dialog-open");
      if (lastOpener && document.contains(lastOpener)) lastOpener.focus({ preventScroll: true });
    });
  });
  document.addEventListener("click", (event) => {
    const opener = event.target.closest("[data-open]");
    if (opener) {
      event.preventDefault();
      openDialog(opener.dataset.open, opener, { mode: opener.dataset.mode, topic: opener.dataset.topic });
      return;
    }
    const closer = event.target.closest("[data-close]");
    if (closer) closer.closest("dialog")?.close();
  });

  // --- currency preference --------------------------------------------------
  const currency = $("[data-currency]");
  const currencyLabel = $("[data-currency-label]");
  const setCurrency = (value, notify = true) => {
    currencyLabel.textContent = value;
    writeStore("sg-currency", value);
    $$("[data-currency-option]").forEach((b) => b.setAttribute("aria-current", String(b.dataset.currencyOption === value)));
    currency.open = false;
    if (notify) showToast(`Currency preference set to ${value}`);
  };
  $$("[data-currency-option]").forEach((button) => button.addEventListener("click", () => setCurrency(button.dataset.currencyOption)));
  const savedCurrency = readStore("sg-currency", "INR");
  if (["INR", "USD", "GBP", "AED"].includes(savedCurrency)) setCurrency(savedCurrency, false);
  else currencyLabel.textContent = "INR";

  // --- craft hotspot spotlight ---------------------------------------------
  const craftData = [
    { name: "Dabka Zardozi", hours: "42", fabric: "Rich red silk", note: "Antique gold wire and sequins worked over rich red silk; the motif is drawn by hand before a single stitch is laid." },
    { name: "Handwoven Raw Silk", hours: "26", fabric: "Raw silk, pit-loom woven", note: "Handwoven raw silk finished with a scalloped zari edge that moves with the wearer." },
    { name: "3D Crystal Appliqué", hours: "58", fabric: "Sheer organza", note: "Cut crystals and pearls layered by hand onto sheer organza, weighted so the drape falls cleanly." },
  ];
  const craftPanel = $("[data-craft-panel]");
  const setDetail = (index) => {
    const item = craftData[index];
    if (!item) return;
    $$(".hotspot").forEach((pin, i) => {
      pin.classList.toggle("is-active", i === index);
      pin.setAttribute("aria-pressed", String(i === index));
    });
    const commit = () => {
      $("[data-craft-index]").textContent = `0${index + 1} / 03`;
      $("[data-craft-name]").textContent = item.name;
      $("[data-craft-hours]").textContent = item.hours;
      $("[data-craft-fabric]").textContent = item.fabric;
      $("[data-craft-note]").textContent = item.note;
      craftPanel.classList.remove("is-swapping");
    };
    if (reduceMotion) { commit(); return; }
    craftPanel.classList.add("is-swapping");
    setTimeout(commit, 200);
  };
  $$(".hotspot").forEach((pin) => pin.addEventListener("click", () => setDetail(Number(pin.dataset.detail))));

  // --- brides rail ----------------------------------------------------------
  const rail = $("[data-rail]");
  const cardStep = () => {
    const card = $(".bride-card", rail);
    return card ? card.getBoundingClientRect().width + 24 : 320;
  };
  $("[data-rail='prev']")?.addEventListener("click", () => rail.scrollBy({ left: -cardStep(), behavior: reduceMotion ? "auto" : "smooth" }));
  $("[data-rail='next']")?.addEventListener("click", () => rail.scrollBy({ left: cardStep(), behavior: reduceMotion ? "auto" : "smooth" }));
  rail.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      rail.scrollBy({ left: event.key === "ArrowRight" ? cardStep() : -cardStep(), behavior: reduceMotion ? "auto" : "smooth" });
    }
  });
  let dragStart = null;
  rail.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragStart = { x: event.clientX, scroll: rail.scrollLeft };
    rail.setPointerCapture(event.pointerId);
  });
  rail.addEventListener("pointermove", (event) => {
    if (!dragStart) return;
    const delta = event.clientX - dragStart.x;
    if (Math.abs(delta) > 4) rail.scrollLeft = dragStart.scroll - delta;
  });
  const endDrag = () => { dragStart = null; };
  rail.addEventListener("pointerup", endDrag);
  rail.addEventListener("pointercancel", endDrag);

  // --- ensembles + wishlist -------------------------------------------------
  const ensembles = {
    ananya: { name: "ANANYA", note: "Rose gold crystals over ivory silk, worn with heirloom polki and a sheer veil.", image: "assets/images/bride-01.jpg" },
    meera: { name: "MEERA", note: "Velvet lehenga with a hand-drawn zari border, styled with uncut diamonds.", image: "assets/images/bride-02.jpg" },
    isha: { name: "ISHA", note: "Pearl-scattered organza, a modern blouse line, and a dupatta pinned at one shoulder.", image: "assets/images/bride-03.jpg" },
    rhea: { name: "RHEA", note: "Handwoven maroon silk, old-world jewellery, and a laugh that outlasted the photographs.", image: "assets/images/bride-04.jpg" },
  };
  const wishlist = readStore("sg-wishlist", []);
  const wishlistCounts = $$("[data-wishlist-count]");
  const renderWishlist = () => {
    const list = $("[data-wishlist-list]");
    list.innerHTML = "";
    wishlistCounts.forEach((count) => {
      count.hidden = wishlist.length === 0;
      count.textContent = String(wishlist.length);
    });
    if (!wishlist.length) {
      const empty = document.createElement("p");
      empty.className = "empty-note";
      empty.textContent = "Nothing saved yet. Open an ensemble to keep it here.";
      list.append(empty);
      return;
    }
    wishlist.forEach((key) => {
      const entry = ensembles[key];
      if (!entry) return;
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.innerHTML = `<span>${entry.name}</span><em>REMOVE</em>`;
      button.addEventListener("click", () => {
        wishlist.splice(wishlist.indexOf(key), 1);
        writeStore("sg-wishlist", wishlist);
        renderWishlist();
        syncSaveButton();
        showToast(`${entry.name} removed from wishlist`);
      });
      li.append(button);
      list.append(li);
    });
  };
  let activeEnsemble = null;
  const syncSaveButton = () => {
    const button = $("[data-ensemble-save]");
    if (!button || !activeEnsemble) return;
    button.textContent = wishlist.includes(activeEnsemble) ? "SAVED TO WISHLIST" : "SAVE TO WISHLIST";
  };
  $$("[data-ensemble]").forEach((button) => button.addEventListener("click", () => {
    const entry = ensembles[button.dataset.ensemble];
    if (!entry) return;
    activeEnsemble = button.dataset.ensemble;
    const image = $("[data-ensemble-image]");
    image.src = entry.image;
    image.alt = `A bride in ${entry.note.toLowerCase()}`;
    $("[data-ensemble-name]").textContent = entry.name;
    $("[data-ensemble-note]").textContent = entry.note;
    syncSaveButton();
    openDialog("ensemble-modal", button);
  }));
  $("[data-ensemble-save]")?.addEventListener("click", () => {
    if (!activeEnsemble) return;
    const index = wishlist.indexOf(activeEnsemble);
    if (index >= 0) { wishlist.splice(index, 1); showToast("Removed from wishlist"); }
    else { wishlist.push(activeEnsemble); showToast("Saved to wishlist"); }
    writeStore("sg-wishlist", wishlist);
    renderWishlist();
    syncSaveButton();
  });
  renderWishlist();

  // --- search ---------------------------------------------------------------
  const searchIndex = [
    ...$$(".edit-card").map((card) => ({ label: $("h3", card).textContent.trim(), kind: "EDIT", target: "#mood" })),
    ...craftData.map((item, i) => ({ label: item.name, kind: "DETAIL", target: "#craft", detail: i })),
    ...Object.values(ensembles).map((entry) => ({ label: `${entry.name} — ${entry.note.split(",")[0]}`, kind: "BRIDE", target: "#brides" })),
    { label: "Private Couture Concierge", kind: "APPOINTMENT", target: "#concierge" },
  ];
  const searchInput = $("#search-input");
  const searchResults = $("[data-search-results]");
  const renderResults = (query) => {
    const term = query.trim().toLowerCase();
    const matches = (term ? searchIndex.filter((item) => item.label.toLowerCase().includes(term)) : searchIndex).slice(0, 8);
    searchResults.innerHTML = "";
    if (!matches.length) {
      const li = document.createElement("li");
      li.className = "empty-note";
      li.textContent = "No match in the house. Try an edit, a craft, or a bride.";
      searchResults.append(li);
      return;
    }
    matches.forEach((item) => {
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.innerHTML = `<span>${item.label}</span><em>${item.kind}</em>`;
      button.addEventListener("click", () => {
        $("#search-panel").close();
        if (item.detail !== undefined) setDetail(item.detail);
        setTimeout(() => scrollToTarget(item.target), reduceMotion ? 0 : 260);
      });
      li.append(button);
      searchResults.append(li);
    });
  };
  searchInput?.addEventListener("input", () => renderResults(searchInput.value));
  $("#search-panel")?.addEventListener("close", () => { searchInput.value = ""; });

  // --- forms ----------------------------------------------------------------
  $("[data-appointment]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const status = $("[data-appointment-status]", form);
    const required = ["name", "email", "phone"];
    for (const field of required) {
      const input = form.elements[field];
      if (!input.value.trim() || (input.type === "email" && !input.checkValidity())) {
        status.textContent = `Please complete ${field.toUpperCase()} correctly.`;
        input.focus();
        return;
      }
    }
    const name = form.elements.name.value.trim();
    status.textContent = `Thank you, ${name}. Your request is ready — connect this form to your concierge inbox to send it.`;
    form.reset();
  });
  $("[data-newsletter]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const status = $("[data-newsletter-status]", form);
    const email = form.elements.email;
    if (!email.checkValidity() || !email.value.trim()) {
      status.textContent = "Please enter a valid email address.";
      email.focus();
      return;
    }
    status.textContent = "Details noted — connect this form to your mailing list to collect sign-ups.";
    form.reset();
  });

  // --- missing-asset state ---------------------------------------------------
  const markMissing = (img) => {
    const frame = img.parentElement;
    if (frame && !frame.dataset.missing) {
      frame.dataset.missing = (img.getAttribute("src") || "").split("/").pop();
      frame.classList.add("is-missing");
    }
    img.style.display = "none";
  };
  $$("img").forEach((img) => {
    img.addEventListener("error", () => markMissing(img), { once: true });
    if (img.complete && img.naturalWidth === 0) markMissing(img);
  });

  // --- custom cursor ---------------------------------------------------------
  if (finePointer && !reduceMotion) {
    const ring = $("[data-cursor-ring]");
    const label = $("[data-cursor-label]");
    let targetX = -100, targetY = -100, x = -100, y = -100, frame = null;
    const render = () => {
      x += (targetX - x) * 0.22;
      y += (targetY - y) * 0.22;
      ring.style.setProperty("--cx", `${x}px`);
      ring.style.setProperty("--cy", `${y}px`);
      if (Math.abs(targetX - x) > 0.5 || Math.abs(targetY - y) > 0.5) frame = requestAnimationFrame(render);
      else frame = null;
    };
    window.addEventListener("pointermove", (event) => {
      targetX = event.clientX; targetY = event.clientY;
      ring.classList.add("is-visible");
      const holder = event.target.closest?.("[data-cursor]");
      const text = holder?.dataset.cursor || "";
      label.textContent = text;
      ring.classList.toggle("has-label", Boolean(text));
      if (!frame) frame = requestAnimationFrame(render);
    }, { passive: true });
    document.addEventListener("pointerleave", () => ring.classList.remove("is-visible"));
  }
})();

// --- homepage intro reveal (once per visit, skipped for reduced motion) -----
(() => {
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || sessionStorage.getItem("sgc-intro-played")) {
    root.classList.add("intro-done"); // finished hero, no animation
    return;
  }
  root.classList.add("intro-play");
  const img = document.querySelector(".hero-media img");
  let started = false;
  const reveal = () => {
    if (started) return;
    started = true;
    requestAnimationFrame(() => root.classList.add("intro-shown"));
    setTimeout(() => {
      root.classList.remove("intro-play");
      root.classList.add("intro-done");
    }, 2400);
    sessionStorage.setItem("sgc-intro-played", "1");
  };
  // start once the hero image is ready (cap the wait so the intro stays brief)
  if (img && !img.complete) {
    img.addEventListener("load", reveal, { once: true });
    setTimeout(reveal, 1400);
  } else {
    setTimeout(reveal, 350);
  }
})();
