/* ==========================================================
   PORTFOLIO SCRIPT — Editorial Revamp
   Handles:
   1. Project cards with real repository architecture diagrams
   2. Full-screen high-DPI Diagram Lightbox (click / Esc)
   3. Live search + Selected / Date / Topic filtering
   4. Open Source PR tracker (✓ / ✗ / - + live GitHub sync)
   5. Scroll progress, reveal animations, typing effect, photo deck
   ========================================================== */

const $ = (s) => document.querySelector(s);

/* ---- 1. DIAGRAM & GALLERY LIGHTBOX MODAL ---- */
const lightbox = (() => {
  const el = document.createElement("div");
  el.className = "lightbox";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", "Image Lightbox");
  el.hidden = true;
  el.innerHTML = `
    <div class="lb-panel">
      <div class="lb-bar">
        <div class="lb-meta">
          <span class="lb-kicker">SYSTEM ARCHITECTURE</span>
          <strong class="lb-title"></strong>
        </div>
        <div class="lb-actions">
          <div class="gal-lb-nav" hidden>
            <button type="button" class="lb-step" data-lb-prev aria-label="Previous photograph">‹</button>
            <button type="button" class="lb-step" data-lb-next aria-label="Next photograph">›</button>
          </div>
          <a class="lb-btn lb-raw" target="_blank" rel="noopener">Open Raw ↗</a>
          <button type="button" class="lb-close" aria-label="Close viewer">✕</button>
        </div>
      </div>
      <div class="lb-stage">
        <img class="lb-img" alt="" />
      </div>
      <div class="lb-caption" hidden>
        <span class="lb-cap-text"></span>
        <span class="lb-counter"></span>
      </div>
    </div>
  `;
  document.body.appendChild(el);

  const kickerEl = el.querySelector(".lb-kicker");
  const titleEl = el.querySelector(".lb-title");
  const rawEl = el.querySelector(".lb-raw");
  const imgEl = el.querySelector(".lb-img");
  const stageEl = el.querySelector(".lb-stage");
  const navEl = el.querySelector(".gal-lb-nav");
  const capWrap = el.querySelector(".lb-caption");
  const capText = el.querySelector(".lb-cap-text");
  const counterEl = el.querySelector(".lb-counter");

  let galleryList = null;
  let galleryIdx = 0;

  function showGalleryIndex(idx) {
    if (!galleryList || !galleryList.length) return;
    galleryIdx = (idx + galleryList.length) % galleryList.length;
    const item = galleryList[galleryIdx];
    kickerEl.textContent = `GALLERY · FRAME ${item.index}`;
    titleEl.textContent = item.title;
    rawEl.href = item.src;
    imgEl.src = item.src;
    imgEl.alt = item.title;
    stageEl.dataset.theme = "dark";
    navEl.hidden = false;
    capText.textContent = item.caption || "";
    counterEl.textContent = `${String(galleryIdx + 1).padStart(2, "0")} / ${String(galleryList.length).padStart(2, "0")}`;
    capWrap.hidden = false;
  }

  function open(src, title, theme) {
    galleryList = null;
    kickerEl.textContent = "SYSTEM ARCHITECTURE";
    titleEl.textContent = title;
    rawEl.href = src;
    imgEl.src = src;
    imgEl.alt = `${title} System Architecture Diagram`;
    stageEl.dataset.theme = theme || "light";
    navEl.hidden = true;
    capWrap.hidden = true;
    el.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function openGallery(items, startIdx) {
    galleryList = items;
    showGalleryIndex(startIdx);
    el.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function close() {
    el.hidden = true;
    document.body.style.overflow = "";
    galleryList = null;
  }

  el.addEventListener("click", (e) => {
    if (e.target.closest("[data-lb-prev]")) {
      showGalleryIndex(galleryIdx - 1);
      return;
    }
    if (e.target.closest("[data-lb-next]")) {
      showGalleryIndex(galleryIdx + 1);
      return;
    }
    if (e.target === el || e.target.closest(".lb-close")) close();
  });
  document.addEventListener("keydown", (e) => {
    if (el.hidden) return;
    if (e.key === "Escape") close();
    else if (galleryList && e.key === "ArrowLeft")
      showGalleryIndex(galleryIdx - 1);
    else if (galleryList && e.key === "ArrowRight")
      showGalleryIndex(galleryIdx + 1);
  });

  return { open, openGallery, close };
})();

/* ---- 2. PROJECT CARD RENDERER ---- */
let activeView = "sel";
let projectSearch = "";

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const card = (p) => {
  const isSvg = p.img && p.img.endsWith(".svg");
  const formatBadge = isSvg ? "SVG Vector" : "300 DPI PNG";
  const themeClass = p.imgTheme === "dark" ? "arch-dark" : "arch-light";
  const metricsHtml = (p.metrics || [])
    .map((m) => `<span class="m-chip">${escapeHtml(m)}</span>`)
    .join("");
  const tagsHtml = (p.tags || [])
    .map((t) => `<span class="t-pill">${escapeHtml(t)}</span>`)
    .join("");
  const linksHtml = (p.l || [])
    .map(
      (a) =>
        `<a href="${a[1]}" target="_blank" rel="noopener">${escapeHtml(a[0])} ↗</a>`,
    )
    .join("");

  return `
  <article class="pub" id="${p.id}">
    <div class="pub-info">
      <div class="pub-kicker">
        <span class="pub-badge">${escapeHtml(p.b)}</span>
        <span class="pub-topic">${escapeHtml(p.topic)}</span>
        <span class="pub-year">${p.y}</span>
      </div>

      <h3>${escapeHtml(p.t)}</h3>
      <p class="pub-desc">${escapeHtml(p.d)}</p>

      ${metricsHtml ? `<div class="metric-chips">${metricsHtml}</div>` : ""}
      ${tagsHtml ? `<div class="tech-pills">${tagsHtml}</div>` : ""}

      <div class="pub-links">
        ${linksHtml}
        ${p.stars ? `<span class="star-pill" title="GitHub Stars">★ <span data-stars="${p.stars}">–</span></span>` : ""}
      </div>
    </div>

    <figure class="arch-frame ${themeClass}">
      <div class="arch-bar">
        <span class="arch-label"><i></i> ${escapeHtml(p.repoLabel || p.id)}</span>
        <div class="arch-tools">
          <span class="arch-fmt">${formatBadge}</span>
          <button type="button" class="arch-zoom" data-zoom-src="${p.img}" data-zoom-title="${escapeHtml(p.t)}" data-zoom-theme="${p.imgTheme || "light"}">Expand ⤢</button>
          <a class="arch-raw" href="${p.img}" target="_blank" rel="noopener">Raw ↗</a>
        </div>
      </div>
      <button type="button" class="arch-canvas" data-zoom-src="${p.img}" data-zoom-title="${escapeHtml(p.t)}" data-zoom-theme="${p.imgTheme || "light"}" aria-label="Expand ${escapeHtml(p.t)} system architecture diagram">
        <img src="${p.img}" alt="${escapeHtml(p.t)} system architecture diagram" loading="lazy" />
        <span class="arch-hint">Click to expand full resolution ⤢</span>
      </button>
    </figure>
  </article>`;
};

const grp = (items, k) => {
  const m = {};
  items.forEach((p) => (m[p[k]] = m[p[k]] || []).push(p));
  return Object.entries(m);
};

function getFilteredProjects(v) {
  const q = projectSearch.trim().toLowerCase();
  let items = v === "sel" && !q ? P.filter((p) => p.sel) : P.slice();
  if (q) {
    items = items.filter((p) => {
      const hay = `${p.t} ${p.d} ${p.b} ${p.topic} ${(p.tags || []).join(" ")} ${(p.metrics || []).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }
  return items;
}

function show(v) {
  const listEl = $("#list");
  if (!listEl || typeof P === "undefined") return;
  activeView = v;
  const items = getFilteredProjects(v);

  let h = "";
  if (!items.length) {
    h = `<div class="empty-state"><p>No projects match “${escapeHtml(projectSearch)}”.</p><button type="button" class="more" id="reset-proj">Reset search</button></div>`;
  } else if (v === "sel" && !projectSearch.trim()) {
    h = items.map(card).join("");
  } else if (v === "date") {
    h = grp(items, "y")
      .sort((a, b) => Number(b[0]) - Number(a[0]))
      .map(([k, a]) => `<div class="grp">${k}</div>` + a.map(card).join(""))
      .join("");
  } else if (v === "topic") {
    h = grp(items, "topic")
      .map(
        ([k, a]) =>
          `<div class="grp">${k.toUpperCase()}</div>` + a.map(card).join(""),
      )
      .join("");
  } else {
    h = items.map(card).join("");
  }

  listEl.innerHTML = h;
  const countEl = $("#proj-count");
  if (countEl) {
    countEl.textContent = `${items.length} of ${P.length} systems`;
  }

  const resetBtn = $("#reset-proj");
  if (resetBtn) {
    resetBtn.onclick = () => {
      projectSearch = "";
      const inp = $("#proj-search");
      if (inp) inp.value = "";
      show(activeView);
    };
  }

  stars();
  document
    .querySelectorAll(".tabs button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === v));
}

document.querySelectorAll(".tabs button").forEach((b) => {
  b.onclick = () => show(b.dataset.v);
});

const projSearchInput = $("#proj-search");
if (projSearchInput) {
  projSearchInput.addEventListener("input", (e) => {
    projectSearch = e.target.value;
    show(activeView);
  });
}

if ($("#list") && typeof P !== "undefined") {
  show($("#list").dataset.default || "sel");
}

// Delegated diagram zoom clicks
document.addEventListener("click", (e) => {
  const trigger = e.target.closest("[data-zoom-src]");
  if (!trigger) return;
  lightbox.open(
    trigger.dataset.zoomSrc,
    trigger.dataset.zoomTitle,
    trigger.dataset.zoomTheme,
  );
});

// GitHub stars via shields.io
function stars() {
  document.querySelectorAll("[data-stars]").forEach((el) => {
    if (el.dataset.loaded) return;
    el.dataset.loaded = "1";
    fetch("https://img.shields.io/github/stars/" + el.dataset.stars + ".json")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        if (d.value != null) el.textContent = d.value;
      })
      .catch(() => {});
  });
}

/* ---- 3. OPEN SOURCE PR TRACKER (opensource.html) ---- */
(function initOpenSource() {
  const prRoot = $("#pr-list");
  if (!prRoot || typeof OPEN_SOURCE_PRS === "undefined") return;

  const STATUS_META = {
    accepted: { sym: "✓", label: "Accepted" },
    rejected: { sym: "✗", label: "Rejected" },
    pending: { sym: "-", label: "Not Reviewed" },
  };

  let prs = OPEN_SOURCE_PRS.map((x) => ({ ...x }));
  let statusFilter = "all";
  let prQuery = "";

  function renderPrs() {
    const counts = { accepted: 0, rejected: 0, pending: 0 };
    prs.forEach((p) => (counts[p.status] = (counts[p.status] || 0) + 1));

    const setTxt = (id, val) => {
      const el = $(id);
      if (el) el.textContent = val;
    };
    setTxt("#st-total", prs.length);
    setTxt("#st-accepted", counts.accepted);
    setTxt("#st-pending", counts.pending);
    setTxt("#st-rejected", counts.rejected);

    const q = prQuery.trim().toLowerCase();
    const visible = prs.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (!q) return true;
      return `${p.repo} #${p.number} ${p.title} ${p.summary} ${(p.tags || []).join(" ")}`
        .toLowerCase()
        .includes(q);
    });

    if (!visible.length) {
      prRoot.innerHTML = `<div class="empty-state"><p>No pull requests match the current filter.</p></div>`;
    } else {
      prRoot.innerHTML = visible
        .map((p) => {
          const m = STATUS_META[p.status] || STATUS_META.pending;
          return `
          <article class="pr-card">
            <div class="pr-mark st-${p.status}" title="${m.label}">
              <span class="pr-sym">${m.sym}</span>
              <span class="pr-st-lbl">${m.label}</span>
            </div>
            <div class="pr-body">
              <div class="pr-meta">
                <a class="pr-repo" href="https://github.com/${p.repo}" target="_blank" rel="noopener">${escapeHtml(p.repo)}</a>
                <span class="pr-num">#${p.number}</span>
                <span class="pr-dom">${escapeHtml(p.domain)}</span>
                <span class="pr-date">${escapeHtml(p.date)}</span>
              </div>
              <a class="pr-title-link" href="${p.url}" target="_blank" rel="noopener">
                <h3>${escapeHtml(p.title)}</h3>
              </a>
              <p>${escapeHtml(p.summary)}</p>
              <div class="pr-foot">
                <div class="tech-pills">${(p.tags || []).map((t) => `<span class="t-pill">${escapeHtml(t)}</span>`).join("")}</div>
                <a class="pr-go" href="${p.url}" target="_blank" rel="noopener">Open PR #${p.number} ↗</a>
              </div>
            </div>
          </article>`;
        })
        .join("");
    }

    const subRoot = $("#upstream-list");
    if (subRoot && typeof UPSTREAM_SUBMISSIONS !== "undefined") {
      subRoot.innerHTML = UPSTREAM_SUBMISSIONS.map(
        (s) => `
        <article class="sub-card">
          <div class="sub-top">
            <span class="sub-org">${escapeHtml(s.org)}</span>
            <span class="sub-ref">${escapeHtml(s.ref)}</span>
          </div>
          <h3>${escapeHtml(s.title)}</h3>
          <p>${escapeHtml(s.summary)}</p>
          <a class="cta" href="${s.url}" target="_blank" rel="noopener">Inspect submission <span class="arrow">→</span></a>
        </article>`,
      ).join("");
    }

    document.querySelectorAll("[data-pr-filter]").forEach((b) => {
      b.setAttribute("aria-pressed", b.dataset.prFilter === statusFilter);
    });
  }

  document.querySelectorAll("[data-pr-filter]").forEach((b) => {
    b.onclick = () => {
      statusFilter = b.dataset.prFilter;
      renderPrs();
    };
  });

  const searchInp = $("#pr-search");
  if (searchInp) {
    searchInp.addEventListener("input", (e) => {
      prQuery = e.target.value;
      renderPrs();
    });
  }

  const syncBtn = $("#pr-sync");
  if (syncBtn) {
    syncBtn.onclick = async () => {
      syncBtn.disabled = true;
      const oldLabel = syncBtn.textContent;
      syncBtn.textContent = "Syncing GitHub...";
      try {
        const res = await fetch(
          `https://api.github.com/search/issues?q=type:pr+author:${GITHUB_USER}+-user:${GITHUB_USER}&per_page=50&sort=updated&order=desc`,
        );
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.items)) {
            const byUrl = new Map(prs.map((x) => [x.url, x]));
            data.items.forEach((item) => {
              const repo = item.repository_url.replace("https://api.github.com/repos/", "");
              if (repo.startsWith("2CentsCapitalHR/")) return;
              const st = item.pull_request?.merged_at
                ? "accepted"
                : item.state === "closed"
                  ? "rejected"
                  : "pending";
              const existing = byUrl.get(item.html_url);
              if (existing) {
                existing.status = st;
                existing.title = item.title || existing.title;
              } else {
                byUrl.set(item.html_url, {
                  id: `${repo}-${item.number}`,
                  repo,
                  number: item.number,
                  title: item.title,
                  url: item.html_url,
                  status: st,
                  date: (item.created_at || "").slice(0, 10),
                  domain: "Open Source",
                  summary: `External pull request #${item.number} submitted to ${repo}.`,
                  tags: [repo.split("/")[0], "Pull Request"],
                });
              }
            });
            prs = Array.from(byUrl.values()).sort((a, b) =>
              b.date.localeCompare(a.date),
            );
            renderPrs();
            syncBtn.textContent = "Synced ✓";
            setTimeout(() => {
              syncBtn.textContent = oldLabel;
              syncBtn.disabled = false;
            }, 1800);
            return;
          }
        }
        syncBtn.textContent = "Rate-limited (using snapshot)";
      } catch {
        syncBtn.textContent = "Offline (using snapshot)";
      }
      setTimeout(() => {
        syncBtn.textContent = oldLabel;
        syncBtn.disabled = false;
      }, 2200);
    };
  }

  renderPrs();
})();

/* ---- 4. TYPING ANIMATION ---- */
(function () {
  const t = document.querySelector("[data-typing]"),
    ph = [
      "Building LLM serving tools and AI systems in Python, Go & C++.",
      "Working on backend services, gateways, and cloud infrastructure.",
      "Researching inference tokenomics, model bias, and eval harnesses.",
      "Exploring MCP tooling, retrieval pipelines, and AI safety checks.",
    ];
  if (!t) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    t.textContent = ph[0];
    return;
  }
  let i = 0,
    c = 0,
    d = false;
  function n() {
    const p = ph[i];
    if (!d) {
      c++;
      t.textContent = p.slice(0, c);
      if (c === p.length) {
        d = true;
        return setTimeout(n, 1650);
      }
      return setTimeout(n, 38 + Math.random() * 28);
    }
    c--;
    t.textContent = p.slice(0, c);
    if (!c) {
      d = false;
      i = (i + 1) % ph.length;
      return setTimeout(n, 320);
    }
    setTimeout(n, 18 + Math.random() * 14);
  }
  setTimeout(n, 420);
})();

/* ---- 5. RESEARCH CARD JUMP-TO-PROJECT ---- */
document.addEventListener("click", (e) => {
  const a = e.target.closest(".rc li a");
  if (!a || !a.getAttribute("href").startsWith("#")) return;
  e.preventDefault();
  const id = a.getAttribute("href").slice(1);
  let target = document.getElementById(id);
  if (!target) {
    show("date");
    target = document.getElementById(id);
  }
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.classList.remove("flash");
    void target.offsetWidth;
    target.classList.add("flash");
  }
});

/* ---- 6. CLOSING STATEMENT AUTO-FIT ---- */
function fit() {
  document.querySelectorAll(".fit").forEach((e) => {
    const w = e.firstElementChild;
    if (!w) return;
    e.style.fontSize = "100px";
    const a = e.parentElement.clientWidth - (innerWidth < 760 ? 24 : 44);
    const width = w.getBoundingClientRect().width;
    if (width > 0) {
      e.style.fontSize = Math.min(96, (100 * a) / width) + "px";
    }
  });
}
addEventListener("resize", fit);
(document.fonts ? document.fonts.ready : Promise.resolve()).then(fit);
fit();

/* ---- 7. HERO PHOTO STACK ---- */
(function () {
  const d = document.getElementById("deck");
  if (!d) return;
  const cs = [...d.querySelectorAll(".pc")],
    ag = document.getElementById("again");
  let t = 0;
  function lay() {
    cs.forEach((c, i) => {
      const p = i - t;
      c.style.zIndex = cs.length - i;
      if (p < 0) c.classList.add("gone");
      else {
        c.classList.remove("gone");
        c.style.setProperty("--p", Math.min(p, 3));
      }
    });
    if (ag) ag.hidden = t < cs.length;
  }
  d.addEventListener("click", (e) => {
    if (e.target.closest("#again")) t = 0;
    else if (t < cs.length) t++;
    lay();
  });
  d.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (t < cs.length) t++;
      else t = 0;
      lay();
    }
  });
  lay();
})();

/* ---- 8. WORK / EDUCATION TABS ---- */
(function () {
  const w = document.getElementById("tw"),
    e = document.getElementById("te"),
    pw = document.getElementById("pw"),
    pe = document.getElementById("pe");
  if (!w) return;
  function set(x) {
    w.setAttribute("aria-selected", x === "w");
    e.setAttribute("aria-selected", x === "e");
    pw.hidden = x !== "w";
    pe.hidden = x !== "e";
  }
  w.onclick = () => set("w");
  e.onclick = () => set("e");
})();

/* ---- 9. SCROLL SPY & PROGRESS BAR ---- */
const S = [...document.querySelectorAll("main section[id]")],
  N = [...document.querySelectorAll("#nl a")];
const progBar = document.createElement("div");
progBar.className = "scroll-progress";
document.body.prepend(progBar);

function onScroll() {
  const max = Math.max(
    1,
    document.documentElement.scrollHeight - window.innerHeight,
  );
  progBar.style.transform = `scaleX(${Math.min(1, window.scrollY / max)})`;

  if (!S.length) return;
  let c = "";
  S.forEach((s) => {
    if (s.getBoundingClientRect().top < 140) c = s.id;
  });
  N.forEach((a) => {
    if (a.getAttribute("href")?.startsWith("#")) {
      a.classList.toggle("on", a.getAttribute("href") === "#" + c);
    }
  });
}
/* ---- 10. RESUME DROPDOWN POPOVER (1-Page vs Full Resume) ---- */
(function initResumeMenus() {
  const links =
    typeof RESUME_LINKS !== "undefined"
      ? RESUME_LINKS
      : {
          onePage:
            "https://drive.google.com/file/d/13kCDxm2i7ctLwo5R2SSP2MTYxSRCH10n/view?usp=sharing",
          full: "https://drive.google.com/file/d/13kCDxm2i7ctLwo5R2SSP2MTYxSRCH10n/view?usp=sharing",
        };

  document.querySelectorAll("[data-resume-menu]").forEach((wrap) => {
    const btn = wrap.querySelector("[data-resume-trigger]");
    if (!btn) return;

    const pop = document.createElement("div");
    pop.className = "resume-pop";
    pop.setAttribute("role", "menu");
    pop.hidden = true;
    pop.innerHTML = `
      <a role="menuitem" href="${links.onePage}" target="_blank" rel="noopener">
        <div class="rp-copy">
          <strong>1-Page Resume</strong>
          <span>Concise summary · PDF</span>
        </div>
        <span class="rp-arr" aria-hidden="true">↗</span>
      </a>
      <a role="menuitem" href="${links.full}" target="_blank" rel="noopener">
        <div class="rp-copy">
          <strong>Full Resume (2-Page CV)</strong>
          <span>All projects &amp; details · PDF</span>
        </div>
        <span class="rp-arr" aria-hidden="true">↗</span>
      </a>
    `;
    wrap.appendChild(pop);

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = pop.hidden;
      document.querySelectorAll(".resume-pop").forEach((p) => (p.hidden = true));
      document
        .querySelectorAll("[data-resume-trigger]")
        .forEach((b) => b.setAttribute("aria-expanded", "false"));
      pop.hidden = !willOpen;
      btn.setAttribute("aria-expanded", String(willOpen));
    });
  });

  function closeAll() {
    document.querySelectorAll(".resume-pop").forEach((p) => (p.hidden = true));
    document
      .querySelectorAll("[data-resume-trigger]")
      .forEach((b) => b.setAttribute("aria-expanded", "false"));
  }

  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-resume-menu]")) closeAll();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAll();
  });
})();

/* ---- 11. MOBILE NAVIGATION DRAWER ---- */
(function initMobileNav() {
  const toggle = $("#nav-toggle");
  const links = $("#nl");
  if (!toggle || !links) return;

  function setOpen(open) {
    links.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "✕" : "☰";
  }

  toggle.addEventListener("click", (e) => {
    e.stopPropagation();
    setOpen(!links.classList.contains("open"));
  });

  links.addEventListener("click", (e) => {
    if (e.target.closest("a")) setOpen(false);
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest("nav")) setOpen(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });

  addEventListener("resize", () => {
    if (innerWidth > 920) setOpen(false);
  });
})();

/* ---- 12. GALLERY PAGE FILTER & LIGHTBOX (gallery.html) ---- */
(function initGallery() {
  const cards = [...document.querySelectorAll("[data-gal-item]")];
  if (!cards.length) return;

  const filterBtns = [...document.querySelectorAll("[data-gal-filter]")];
  const groups = [...document.querySelectorAll("[data-gal-group]")];

  function getVisibleItems() {
    return cards
      .filter((c) => !c.closest("[data-gal-group]")?.hidden)
      .map((c) => ({
        el: c,
        src: c.dataset.src,
        title: c.dataset.title || "",
        caption: c.dataset.caption || "",
        index: c.dataset.index || "",
      }));
  }

  function openCard(cardEl) {
    const visible = getVisibleItems();
    const idx = visible.findIndex((x) => x.el === cardEl);
    if (idx >= 0) lightbox.openGallery(visible, idx);
  }

  cards.forEach((c) => {
    c.addEventListener("click", () => openCard(c));
    c.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openCard(c);
      }
    });
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.galFilter;
      filterBtns.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn)),
      );
      groups.forEach((g) => {
        g.hidden = val !== "all" && g.dataset.galGroup !== val;
      });
    });
  });
})();

addEventListener("scroll", onScroll, { passive: true });
onScroll();
