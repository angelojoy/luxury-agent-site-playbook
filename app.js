/* Luxury Agent Site Playbook — workspace app. Content lives in data.js (FIELDS, PHASES, BENCH, STACK). */
(() => {
  "use strict";

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const MOB = matchMedia("(max-width: 900px)");
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const MOD = isMac ? "⌘" : "Ctrl";

  const I = {
    search: '<svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14"/></svg>',
    chev: '<svg viewBox="0 0 16 16"><path d="M5 6l3-3 3 3M5 10l3 3 3-3"/></svg>',
    tick: '<svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"/></svg>',
    brief: '<svg class="ico" viewBox="0 0 16 16"><rect x="3" y="2" width="10" height="12" rx="1.5"/><path d="M5.5 5.5h5M5.5 8h5M5.5 10.5h3"/></svg>',
    bench: '<svg class="ico" viewBox="0 0 16 16"><path d="M2 13.5h12M3.5 13.5V7l4.5-3.5L12.5 7v6.5M6.5 13.5V10h3v3.5"/></svg>',
    stack: '<svg class="ico" viewBox="0 0 16 16"><path d="M8 2l6 3-6 3-6-3 6-3zM2 8l6 3 6-3M2 11l6 3 6-3"/></svg>',
    plus: '<svg viewBox="0 0 16 16"><path d="M8 3v10M3 8h10"/></svg>',
    sun: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"/></svg>',
    moon: '<svg viewBox="0 0 16 16"><path d="M13.5 9.5A5.5 5.5 0 016.5 2.5a5.5 5.5 0 107 7z"/></svg>',
    keys: '<svg viewBox="0 0 16 16"><rect x="1.5" y="4" width="13" height="8" rx="1.5"/><path d="M4 7h.01M6.5 7h.01M9 7h.01M11.5 7h.01M5 9.5h6"/></svg>',
    menu: '<svg viewBox="0 0 16 16"><path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11"/></svg>',
    back: '<svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5"/></svg>',
    up: '<svg viewBox="0 0 16 16"><path d="M4 10l4-4 4 4"/></svg>',
    down: '<svg viewBox="0 0 16 16"><path d="M4 6l4 4 4-4"/></svg>',
    left: '<svg viewBox="0 0 16 16"><path d="M13 8H3M7 4L3 8l4 4"/></svg>',
    right: '<svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
    copy: '<svg viewBox="0 0 16 16"><rect x="5" y="5" width="8.5" height="8.5" rx="1.5"/><path d="M10.5 5V3.5A1.5 1.5 0 009 2H3.5A1.5 1.5 0 002 3.5V9a1.5 1.5 0 001.5 1.5H5"/></svg>',
    spark: '<svg viewBox="0 0 16 16"><path d="M8 1.5l1.6 4.9 4.9 1.6-4.9 1.6L8 14.5l-1.6-4.9L1.5 8l4.9-1.6z"/></svg>',
    out: '<svg viewBox="0 0 12 12"><path d="M3.5 8.5l5-5M4.5 3.5h4v4"/></svg>',
    clock: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6"/><path d="M8 4.5V8l2.5 1.5"/></svg>',
    play: '<svg viewBox="0 0 16 16"><path d="M5 3.5l7 4.5-7 4.5z"/></svg>',
    user: '<svg viewBox="0 0 16 16"><circle cx="8" cy="5.5" r="2.5"/><path d="M3 13.5c.8-2.4 2.7-3.5 5-3.5s4.2 1.1 5 3.5"/></svg>',
    file: '<svg viewBox="0 0 16 16"><path d="M4 1.5h5L12.5 5v9.5h-8.5z"/><path d="M9 1.5V5h3.5"/></svg>'
  };

  const COVERS = [
    { id: "pool-house", src: "assets/img/pool-house-sm.jpg", alt: "Glass house above the city" },
    { id: "white-house", src: "assets/img/white-house.jpg", alt: "White modern house on a lawn" },
    { id: "balcony-pool", src: "assets/img/balcony-pool.jpg", alt: "Terrace over a pool" },
    { id: "canal-homes", src: "assets/img/canal-homes.jpg", alt: "Modern homes on a canal" }
  ];
  const cover = id => COVERS.find(c => c.id === id) || COVERS[0];

  /* ---------- content indexes ---------- */
  PHASES.forEach((p, i) => { p.code = p.group[0].toUpperCase() + "-" + String(i + 1).padStart(2, "0"); p.idx = i; });
  const GROUPS = [...new Set(PHASES.map(p => p.group))];
  const TOTAL = PHASES.reduce((n, p) => n + p.steps.reduce((m, s) => m + s.checks.length, 0), 0);
  const phase = id => PHASES.find(p => p.id === id);
  const key = (p, si, ci) => `${p.id}.${si}.${ci}`;
  const stepCode = (p, si) => `${p.code}.${si + 1}`;

  /* ---------- state ---------- */
  const KEY = "lasp.v2";
  const blank = (n = 0) => ({ id: "c" + Date.now().toString(36) + n, brief: {}, done: {}, cover: COVERS[n % COVERS.length].id, created: Date.now() });
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && Array.isArray(s.projects) && s.projects.length) return Object.assign({ theme: "dark", view: { mode: "phase", phase: PHASES[0].id, step: 0 } }, s);
    } catch {}
    const p = blank();
    return { current: p.id, projects: [p], theme: "dark", view: { mode: "phase", phase: PHASES[0].id, step: 0 } };
  }
  let S = load();
  if (!phase(S.view.phase)) S.view = { mode: "phase", phase: PHASES[0].id, step: 0 };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
  const P = () => S.projects.find(p => p.id === S.current) || S.projects[0];
  const name = (p = P()) => (p.brief.agent || "").trim() || "Untitled client";

  /* ---------- stats ---------- */
  function stepStat(ph, si, p = P()) {
    const all = ph.steps[si].checks.length;
    let got = 0; for (let ci = 0; ci < all; ci++) if (p.done[key(ph, si, ci)]) got++;
    return { got, all };
  }
  function phaseStat(ph, p = P()) {
    let got = 0, all = 0; ph.steps.forEach((_, si) => { const s = stepStat(ph, si, p); got += s.got; all += s.all; });
    return { got, all };
  }
  const overall = (p = P()) => Object.keys(p.done).length;
  function nextOpen(p = P()) {
    for (const ph of PHASES) for (let si = 0; si < ph.steps.length; si++) { const s = stepStat(ph, si, p); if (s.got < s.all) return { ph, si }; }
    return null;
  }

  /* ---------- prompt filling ---------- */
  const fieldLabel = k => (FIELDS.find(f => f.id === k) || { label: k }).label.toLowerCase();
  const fillText = s => s.replace(/\{\{(\w+)\}\}/g, (_, k) => (P().brief[k] || "").trim() || `<${fieldLabel(k)}>`);
  function fillHtml(s) {
    let out = "", last = 0;
    s.replace(/\{\{(\w+)\}\}/g, (m, k, i) => {
      out += esc(s.slice(last, i));
      const v = (P().brief[k] || "").trim();
      out += v ? `<mark>${esc(v)}</mark>` : `<mark class="empty">${esc("<" + fieldLabel(k) + ">")}</mark>`;
      last = i + m.length; return m;
    });
    return out + esc(s.slice(last));
  }

  /* ---------- icons by state ---------- */
  function statusIcon(got, all) {
    if (got === all) return `<svg class="st done" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7"/><path d="M5 8.3l2 2 4-4.5"/></svg>`;
    const k = got / all * 100;
    return `<svg class="st ${got ? "prog" : "todo"}" viewBox="0 0 16 16" aria-hidden="true"><circle class="o" cx="8" cy="8" r="6.5"/><circle class="pie" cx="8" cy="8" r="3" pathLength="100" stroke-dasharray="${k} 100"/></svg>`;
  }
  function ring(got, all) {
    const off = 100 - (got / all) * 100;
    return `<svg class="ring${got === all ? " full" : ""}" viewBox="0 0 16 16" aria-hidden="true"><circle class="bg" cx="8" cy="8" r="6"/><circle class="fg" cx="8" cy="8" r="6" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${off}"/><circle class="ok" cx="8" cy="8" r="7"/><path class="chk" d="M5.2 8.2l1.9 1.9 3.8-4.2"/></svg>`;
  }

  /* ================= SIDEBAR ================= */
  const side = $("#side"), list = $("#list"), detail = $("#detail"), page = $("#page"), app = $("#app");

  function renderSide() {
    const p = P(), c = cover(p.cover), v = S.view;
    let nav = `<button class="nav-item simple${v.mode === "brief" ? " active" : ""}" data-go="brief">${I.brief}<span class="t">Client brief</span><kbd>B</kbd></button>`;
    GROUPS.forEach(g => {
      nav += `<p class="nav-label">${esc(g)}</p>`;
      PHASES.filter(ph => ph.group === g).forEach(ph => {
        const s = phaseStat(ph);
        nav += `<button class="nav-item${v.mode === "phase" && v.phase === ph.id ? " active" : ""}" data-go="phase:${ph.id}" data-ring="${ph.id}" aria-label="${esc(ph.code + " " + ph.title)}, ${s.got} of ${s.all} done">
          ${ring(s.got, s.all)}<span class="code">${ph.code}</span><span class="t">${esc(ph.title)}</span><span class="cnt">${s.got}/${s.all}</span></button>`;
      });
    });
    nav += `<p class="nav-label">Reference</p>
      <button class="nav-item simple${v.mode === "bench" ? " active" : ""}" data-go="bench">${I.bench}<span class="t">Benchmarks</span></button>
      <button class="nav-item simple${v.mode === "stack" ? " active" : ""}" data-go="stack">${I.stack}<span class="t">Default stack</span></button>`;
    const pct = Math.round(overall() / TOTAL * 100);
    side.innerHTML = `
      <div class="side-top">
        <button class="client" id="client-btn" aria-haspopup="menu" aria-expanded="false" aria-controls="client-menu">
          <img src="${c.src}" alt="">
          <span><b>${esc(name())}</b><small>${esc((p.brief.market || "").trim() || "Add the market in the brief")}</small></span>${I.chev}
        </button>
        <div class="menu" id="client-menu" role="menu" hidden></div>
        <button class="search" data-act="cmdk">${I.search}<span>Search or jump to…</span><kbd>${MOD}K</kbd></button>
      </div>
      <nav class="side-nav" aria-label="Phases">${nav}</nav>
      <div class="side-foot">
        <div class="overall"><div class="ov-top"><span>All phases</span><b id="ov-pct">${pct}%</b></div><div class="ov-bar"><i id="ov-bar" style="width:${pct}%"></i></div></div>
        <div class="foot-btns">
          <button class="icon-btn" data-act="theme" aria-label="${S.theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}">${S.theme === "dark" ? I.sun : I.moon}</button>
          <button class="icon-btn" data-act="keys" aria-label="Keyboard shortcuts">${I.keys}</button>
          <button class="icon-btn" data-act="top" aria-label="Back to the top of the page">${I.up}</button>
        </div>
      </div>`;
  }

  function updateSideProgress(popId) {
    PHASES.forEach(ph => {
      const btn = $(`[data-ring="${ph.id}"]`, side); if (!btn) return;
      const s = phaseStat(ph);
      const r = $(".ring", btn);
      $(".fg", r).setAttribute("stroke-dashoffset", 100 - (s.got / s.all) * 100);
      r.classList.toggle("full", s.got === s.all);
      $(".cnt", btn).textContent = `${s.got}/${s.all}`;
      btn.setAttribute("aria-label", `${ph.code} ${ph.title}, ${s.got} of ${s.all} done`);
      if (popId === ph.id && !RM.matches) { r.classList.remove("pop"); void r.getBBox(); r.classList.add("pop"); }
    });
    const pct = Math.round(overall() / TOTAL * 100);
    const b = $("#ov-pct"); if (b) countTo(b, pct);
    const bar = $("#ov-bar"); if (bar) bar.style.width = pct + "%";
  }
  function countTo(el, to) {
    const from = parseInt(el.textContent, 10) || 0;
    if (RM.matches || from === to) { el.textContent = to + "%"; return; }
    const t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 600), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(from + (to - from) * e) + "%"; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  function openClientMenu() {
    const m = $("#client-menu"), btn = $("#client-btn");
    m.innerHTML = `<p class="menu-label">Clients</p>` + S.projects.map(p => `
      <button class="menu-item" role="menuitem" data-client="${p.id}"><img src="${cover(p.cover).src}" alt=""><span>${esc(name(p))}</span>${p.id === S.current ? I.tick.replace("<svg", '<svg class="tick"') : "<span></span>"}</button>`).join("") + `
      <hr><button class="menu-item" role="menuitem" data-act="new-client"><span class="mi-ico">${I.plus}</span><span>New client</span><kbd>N</kbd></button>
      <button class="menu-item" role="menuitem" data-go="brief"><span class="mi-ico">${I.user}</span><span>Edit brief</span><kbd>B</kbd></button>`;
    m.hidden = false; btn.setAttribute("aria-expanded", "true");
    (m.querySelector("[aria-checked],.menu-item") || m).focus();
  }
  function closeClientMenu() { const m = $("#client-menu"); if (m && !m.hidden) { m.hidden = true; $("#client-btn").setAttribute("aria-expanded", "false"); } }

  /* ================= PHASE VIEW ================= */
  function groupedSteps(ph) {
    const g = { prog: [], todo: [], done: [] };
    ph.steps.forEach((_, si) => { const s = stepStat(ph, si); (s.got === s.all ? g.done : s.got ? g.prog : g.todo).push(si); });
    return g;
  }

  function renderList(animate) {
    const ph = phase(S.view.phase), s = phaseStat(ph), g = groupedSteps(ph);
    const row = si => {
      const st = stepStat(ph, si), sel = S.view.step === si;
      return `<button class="row${st.got === st.all ? " is-done" : ""}" role="option" aria-selected="${sel}" data-step="${si}" data-flip="${si}">
        ${statusIcon(st.got, st.all)}<span class="rc">${stepCode(ph, si)}</span><span class="rt">${esc(ph.steps[si].t)}</span><span class="rn">${st.got}/${st.all}</span></button>`;
    };
    const grp = (label, icon, ids) => ids.length ? `<div class="group-label">${icon}<span>${label}</span><span class="n">${ids.length}</span></div>${ids.map(row).join("")}` : "";
    const nx = PHASES[ph.idx + 1];
    const doRender = () => {
      list.innerHTML = `
        <header class="list-head" id="list-head">
          <div class="crumbs"><button class="icon-btn only-m" data-act="drawer" aria-label="Open sidebar">${I.menu}</button><span class="code">${ph.code}</span><span>${esc(ph.group)}</span></div>
          <h1>${esc(ph.title)}</h1>
          <p class="why">${esc(fillText(ph.why))}</p>
          <div class="chips"><span class="chip">${I.clock}${esc(ph.when)}</span><span class="chip" id="phase-count">${s.got} of ${s.all} done</span>${s.got === s.all ? `<span class="chip complete">${I.tick}Complete</span>` : ""}</div>
        </header>
        <div class="rows" role="listbox" aria-label="Steps in ${esc(ph.title)}">
          ${grp("In progress", statusIcon(1, 2), g.prog)}${grp("To do", statusIcon(0, 1), g.todo)}${grp("Done", statusIcon(1, 1), g.done)}
          ${s.got === s.all && nx ? `<div class="next-up"><p>Every step in ${esc(ph.title)} is done.</p><button class="btn primary sm" data-go="phase:${nx.id}">Start ${nx.code} ${esc(nx.title)} ${I.right}</button></div>` : ""}
        </div>`;
    };
    if (animate && !RM.matches) flip(list, doRender); else doRender();
  }

  function flip(container, mutate) {
    const before = new Map($$("[data-flip]", container).map(e => [e.dataset.flip, e.getBoundingClientRect().top]));
    const scroll = $(".rows", container)?.scrollTop || 0;
    mutate();
    const rows = $(".rows", container); if (rows) rows.scrollTop = scroll;
    $$("[data-flip]", container).forEach(e => {
      const b = before.get(e.dataset.flip); if (b == null) return;
      const dy = b - e.getBoundingClientRect().top;
      if (Math.abs(dy) > 1) e.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: 460, easing: "cubic-bezier(.2,.8,.2,1)" });
    });
  }

  function renderDetail(enter) {
    const ph = phase(S.view.phase), si = S.view.step, step = ph.steps[si], st = stepStat(ph, si), p = P();
    const prev = prevStep(ph, si), next = nextStep(ph, si);
    const label = x => x ? `${stepCode(x.ph, x.si)} ${x.ph.steps[x.si].t}` : "";
    detail.innerHTML = `
      <div class="detail-in${enter ? " enter" : ""}">
        <div class="d-top">
          <button class="icon-btn only-m" data-act="back" aria-label="Back to steps">${I.back}</button>
          <span class="crumb"><b>${ph.code}</b> ${esc(ph.title)} · Step ${si + 1} of ${ph.steps.length}</span>
          <span class="d-nav">
            <button class="icon-btn" data-act="prev" aria-label="Previous step" ${prev ? "" : "disabled"}>${I.up}</button>
            <button class="icon-btn" data-act="next" aria-label="Next step" ${next ? "" : "disabled"}>${I.down}</button>
          </span>
        </div>
        <h2>${esc(step.t)}</h2>
        <dl class="props">
          <dt>Status</dt><dd id="d-status">${statusIcon(st.got, st.all)}<span>${st.got === st.all ? "Done" : st.got ? "In progress" : "To do"} · ${st.got} of ${st.all}</span></dd>
          <dt>Delivers</dt><dd><code>${esc(fillText(step.out))}</code></dd>
          <dt>Tools</dt><dd>${esc(fillText(step.tools))}</dd>
          <dt>Timing</dt><dd>${esc(ph.when)}</dd>
        </dl>
        <section class="block">
          <div class="block-head"><h3>Checklist</h3><button class="btn sm quiet" data-act="toggle-step">${st.got === st.all ? "Reopen step" : "Mark step done"} <kbd>X</kbd></button></div>
          <ul class="checklist">
            ${step.checks.map((c, ci) => { const k = key(ph, si, ci), id = "k-" + k.replace(/\./g, "-"); return `
              <li><label class="chk" for="${id}"><input type="checkbox" id="${id}" data-k="${k}"${p.done[k] ? " checked" : ""}><span class="box" aria-hidden="true">${I.tick}</span><span class="txt">${esc(fillText(c))}</span></label></li>`; }).join("")}
          </ul>
        </section>
        <section class="prompt" aria-label="Claude Code prompt">
          <div class="prompt-head"><span class="lbl">${I.spark}Claude Code prompt</span><button class="btn sm quiet" data-act="copy">${I.copy}<span>Copy</span><kbd>C</kbd></button></div>
          <pre id="prompt-text">${fillHtml(step.prompt)}</pre>
          <div class="prompt-foot"><span>Highlighted values come from the client brief.</span><button class="linkbtn" data-go="brief">Edit brief</button></div>
        </section>
        <div class="d-foot">
          ${prev ? `<button class="btn quiet" data-act="prev">${I.left}<span>${esc(label(prev))}</span></button>` : "<span></span>"}
          ${next ? `<button class="btn quiet" data-act="next"><span>${esc(label(next))}</span>${I.right}</button>` : ""}
        </div>
      </div>`;
  }

  function prevStep(ph, si) { if (si > 0) return { ph, si: si - 1 }; const pp = PHASES[ph.idx - 1]; return pp ? { ph: pp, si: pp.steps.length - 1 } : null; }
  function nextStep(ph, si) { if (si < ph.steps.length - 1) return { ph, si: si + 1 }; const np = PHASES[ph.idx + 1]; return np ? { ph: np, si: 0 } : null; }

  /* ================= PAGE VIEWS ================= */
  function renderBrief() {
    const p = P();
    page.innerHTML = `<div class="page-in enter">
      <div class="crumbs"><button class="icon-btn only-m" data-act="drawer" aria-label="Open sidebar">${I.menu}</button><span class="code">Brief</span><span>Client</span></div>
      <header class="page-head"><h1 id="brief-name">${esc(name())}</h1><p>Every highlighted value in the prompts comes from here. Fill it in once per client.</p></header>
      <section class="block" aria-labelledby="cover-h"><h3 id="cover-h">Cover</h3>
        <div class="covers" role="radiogroup" aria-label="Cover photo">${COVERS.map(c => `
          <label class="cover"><input type="radio" name="cover" value="${c.id}"${p.cover === c.id ? " checked" : ""} aria-label="${esc(c.alt)}"><img src="${c.src}" alt="" loading="lazy"><span class="on">${I.tick}</span></label>`).join("")}
        </div></section>
      <section class="block" aria-labelledby="det-h"><h3 id="det-h">Details</h3>
        <div class="fields">${FIELDS.map(f => `
          <div class="field"><label for="f-${f.id}">${esc(f.label)}</label><input id="f-${f.id}" data-field="${f.id}" value="${esc(p.brief[f.id] || "")}" placeholder="${esc(f.ph.replace(/^e\.g\. /, ""))}" autocomplete="off" spellcheck="false"></div>`).join("")}
        </div></section>
      <div class="page-actions" id="brief-actions">
        <button class="btn quiet" data-act="copy-brief">${I.file}Copy as brief.md</button>
        ${nextOpen() ? `<button class="btn primary" data-act="continue">Continue ${nextOpen().ph.code}.${nextOpen().si + 1} ${I.right}</button>` : ""}
        <span class="spacer"></span><span id="del-wrap"><button class="btn quiet danger" data-act="delete">Delete client</button></span>
      </div></div>`;
  }
  function renderBench() {
    page.innerHTML = `<div class="page-in enter">
      <div class="crumbs"><button class="icon-btn only-m" data-act="drawer" aria-label="Open sidebar">${I.menu}</button><span class="code">R-01</span><span>Reference</span></div>
      <header class="page-head"><h1>Benchmarks</h1><p>The starting set for every competitor teardown: what each site does well, and the gap a bespoke build can fill.</p></header>
      <div class="bench">${BENCH.map(b => `
        <a class="site" href="https://${esc(b.url)}" target="_blank" rel="noopener">
          <div class="site-top"><h3>${esc(b.name)}</h3><span class="url">${esc(b.url.split("/")[0])}${I.out}</span></div>
          <dl><div><dt>Borrow</dt><dd>${esc(b.good)}</dd></div><div><dt>Gap</dt><dd>${esc(b.gap)}</dd></div></dl></a>`).join("")}</div></div>`;
  }
  function renderStack() {
    page.innerHTML = `<div class="page-in enter">
      <div class="crumbs"><button class="icon-btn only-m" data-act="drawer" aria-label="Open sidebar">${I.menu}</button><span class="code">R-02</span><span>Reference</span></div>
      <header class="page-head"><h1>Default stack</h1><p>Change it for a client only with the reason written into their brief.</p></header>
      <div class="stack">${STACK.map(r => `<div class="srow"><span class="layer">${esc(r[0])}</span><span class="pick">${esc(r[1])}</span><span class="why2">${esc(r[2])}</span></div>`).join("")}</div></div>`;
  }

  /* ================= ROUTING ================= */
  function render(opts = {}) {
    const v = S.view;
    app.dataset.mode = v.mode === "phase" ? "phase" : "page";
    const isPhase = v.mode === "phase";
    list.hidden = detail.hidden = !isPhase; page.hidden = isPhase;
    renderSide();
    if (isPhase) { renderList(false); renderDetail(opts.enter !== false); }
    else ({ brief: renderBrief, bench: renderBench, stack: renderStack })[v.mode]();
  }

  function go(target, opts = {}) {
    closeClientMenu(); closeDrawer();
    if (target === "brief" || target === "bench" || target === "stack") S.view = { ...S.view, mode: target };
    else if (target.startsWith("phase:")) {
      const id = target.slice(6);
      const ph = phase(id);
      const g = groupedSteps(ph);
      const si = opts.step != null ? opts.step : (g.prog[0] ?? g.todo[0] ?? 0);
      S.view = { mode: "phase", phase: id, step: si };
      app.dataset.view = opts.detail ? "detail" : "list";
    }
    save(); render();
    if (S.view.mode !== "phase") { page.scrollTop = 0; app.dataset.view = "list"; }
    else detail.scrollTop = 0;
    toAppTop();
    if (opts.focus !== false) ensureInView();
  }
  function selectStep(si, toDetail = true) {
    S.view.step = si; save();
    $$(".row", list).forEach(r => r.setAttribute("aria-selected", String(+r.dataset.step === si)));
    renderDetail(true); detail.scrollTop = 0; toAppTop();
    if (toDetail && MOB.matches) app.dataset.view = "detail";
    const r = $(`.row[data-step="${si}"]`, list); r && r.scrollIntoView({ block: "nearest" });
  }
  function moveStep(dir) {
    const ph = phase(S.view.phase);
    const t = dir > 0 ? nextStep(ph, S.view.step) : prevStep(ph, S.view.step);
    if (!t) return;
    if (t.ph === ph) selectStep(t.si, app.dataset.view === "detail");
    else go("phase:" + t.ph.id, { step: t.si, detail: app.dataset.view === "detail" });
  }
  /* on desktop the page scrolls; if we're past the top of the app, bring its top back into view */
  function toAppTop() {
    if (MOB.matches) return;
    const top = app.getBoundingClientRect().top;
    if (top < 0) scrollBy({ top: top - 16, behavior: "auto" });
  }
  function ensureInView() {
    const r = $("#workspace").getBoundingClientRect();
    if (Math.abs(r.top) > 4) $("#workspace").scrollIntoView({ behavior: RM.matches ? "auto" : "smooth" });
  }

  /* ================= CHECKING ================= */
  function setChecks(ph, si, keys, value, opts = {}) {
    const p = P(), before = phaseStat(ph).got === phaseStat(ph).all;
    keys.forEach(k => { value ? (p.done[k] = true) : delete p.done[k]; });
    save();
    afterCheck(ph, si, before, opts);
  }
  function afterCheck(ph, si, wasComplete, opts) {
    const st = stepStat(ph, si), s = phaseStat(ph);
    // detail pane: sync boxes + status without rebuilding (keeps the tick animation)
    if (S.view.mode === "phase" && S.view.phase === ph.id && S.view.step === si) {
      $$(".chk input", detail).forEach(i => { i.checked = !!P().done[i.dataset.k]; });
      $("#d-status").innerHTML = `${statusIcon(st.got, st.all)}<span>${st.got === st.all ? "Done" : st.got ? "In progress" : "To do"} · ${st.got} of ${st.all}</span>`;
      const tb = $('[data-act="toggle-step"]', detail); if (tb) tb.innerHTML = `${st.got === st.all ? "Reopen step" : "Mark step done"} <kbd>X</kbd>`;
    }
    if (S.view.mode === "phase" && S.view.phase === ph.id) renderList(true);
    const nowComplete = s.got === s.all;
    updateSideProgress(nowComplete && !wasComplete ? ph.id : null);
    if (nowComplete && !wasComplete) celebrate(ph);
    else if (opts.toast) toast(opts.toast, opts.undo);
  }
  function celebrate(ph) {
    const head = $("#list-head");
    if (head && !RM.matches) { head.classList.remove("celebrate"); void head.offsetWidth; head.classList.add("celebrate"); }
    const nx = PHASES[ph.idx + 1];
    toast(`${ph.code} ${ph.title} is complete`, nx ? { label: `Start ${nx.code}`, fn: () => go("phase:" + nx.id) } : null, true);
  }
  function toggleWholeStep() {
    if (S.view.mode !== "phase") return;
    const ph = phase(S.view.phase), si = S.view.step, st = stepStat(ph, si);
    const keys = ph.steps[si].checks.map((_, ci) => key(ph, si, ci));
    const prevDone = keys.filter(k => P().done[k]);
    const value = st.got !== st.all;
    setChecks(ph, si, keys, value, {
      toast: value ? `${stepCode(ph, si)} marked done` : `${stepCode(ph, si)} reopened`,
      undo: { label: "Undo", fn: () => { keys.forEach(k => delete P().done[k]); prevDone.forEach(k => P().done[k] = true); save(); render({ enter: false }); updateSideProgress(); } }
    });
  }

  /* ================= TOASTS ================= */
  function toast(msg, action, good) {
    const box = $("#toasts");
    const t = document.createElement("div");
    t.className = "toast"; t.setAttribute("role", "status");
    t.innerHTML = `${good ? `<span class="tic">${I.tick}</span>` : ""}<span>${esc(msg)}</span>${action ? `<button class="btn sm quiet" type="button">${esc(action.label)}</button>` : ""}`;
    box.appendChild(t);
    const kill = () => { if (!t.isConnected) return; t.classList.add("out"); setTimeout(() => t.remove(), 220); };
    if (action) $("button", t).onclick = () => { action.fn(); kill(); };
    setTimeout(kill, action ? 5200 : 2600);
    while (box.children.length > 3) box.firstElementChild.remove();
  }

  /* ================= CLIPBOARD ================= */
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand("copy"); } catch {} ta.remove(); return ok;
    }
  }
  async function copyPrompt(ph = phase(S.view.phase), si = S.view.step) {
    const ok = await copyText(fillText(ph.steps[si].prompt));
    const b = S.view.phase === ph.id && S.view.step === si ? $('[data-act="copy"]', detail) : null;
    if (ok && b) { b.classList.add("copied"); $("span", b).textContent = "Copied"; setTimeout(() => { b.classList.remove("copied"); $("span", b).textContent = "Copy"; }, 1600); }
    toast(ok ? `Prompt for ${stepCode(ph, si)} copied` : "Copy failed. Select the prompt text and copy it by hand", null, ok);
  }

  /* ================= CLIENTS ================= */
  function newClient() {
    const p = blank(S.projects.length); S.projects.push(p); S.current = p.id; save();
    go("brief"); setTimeout(() => $("#f-agent")?.focus(), 60);
    toast("New client added. Start with the brief", null, true);
  }
  function switchClient(id) { S.current = id; save(); render(); toast(`Switched to ${name()}`); }
  function askDelete() {
    const w = $("#del-wrap");
    w.innerHTML = `<span class="confirm">Delete ${esc(name())} and its progress? <button class="btn sm danger quiet" data-act="delete-yes">Delete</button><button class="btn sm quiet" data-act="delete-no">Keep</button></span>`;
    $('[data-act="delete-no"]', w).focus();
  }
  function doDelete() {
    const gone = P(), idx = S.projects.indexOf(gone);
    S.projects.splice(idx, 1);
    if (!S.projects.length) S.projects.push(blank());
    S.current = S.projects[0].id; save(); render();
    toast(`${name(gone)} deleted`, { label: "Undo", fn: () => { S.projects.splice(idx, 0, gone); S.current = gone.id; save(); render(); } });
  }

  /* ================= COMMAND PALETTE ================= */
  const layer = $("#layer");
  let cmdItems = [], cmdSel = 0, lastFocus = null;
  function commands(q) {
    const items = [];
    const no = nextOpen();
    if (no) items.push({ group: "Suggested", icon: I.play, title: `Continue: ${no.ph.steps[no.si].t}`, sub: `${stepCode(no.ph, no.si)}`, run: () => go("phase:" + no.ph.id, { step: no.si, detail: true }) });
    items.push({ group: "Suggested", icon: I.copy, title: "Copy this step's prompt", sub: S.view.mode === "phase" ? stepCode(phase(S.view.phase), S.view.step) : "", hint: "C", run: () => { if (S.view.mode !== "phase") go("phase:" + S.view.phase, { focus: false }); copyPrompt(); } });
    items.push({ group: "Suggested", icon: I.user, title: "Edit client brief", hint: "B", run: () => go("brief") });
    PHASES.forEach(ph => { const s = phaseStat(ph); items.push({ group: "Phases", icon: ring(s.got, s.all), title: ph.title, sub: ph.code, meta: `${s.got}/${s.all}`, run: () => go("phase:" + ph.id) }); });
    PHASES.forEach(ph => ph.steps.forEach((st, si) => {
      const s = stepStat(ph, si);
      items.push({ group: "Steps", icon: statusIcon(s.got, s.all), title: st.t, sub: stepCode(ph, si), meta: ph.title, body: st.checks.join(" ") + " " + st.out + " " + st.tools, run: () => go("phase:" + ph.id, { step: si, detail: true }) });
      items.push({ group: "Copy a prompt", icon: I.copy, title: `Copy prompt: ${st.t}`, sub: stepCode(ph, si), body: st.prompt + " " + st.tools, run: () => copyPrompt(ph, si), searchOnly: true });
    }));
    S.projects.forEach(p => items.push({ group: "Clients", icon: `<img src="${cover(p.cover).src}" alt="" style="width:18px;height:18px;border-radius:4px;object-fit:cover">`, title: `Switch to ${name(p)}`, meta: p.id === S.current ? "Current" : "", run: () => switchClient(p.id), searchOnly: S.projects.length < 2 }));
    items.push({ group: "Actions", icon: I.plus, title: "New client", hint: "N", run: newClient });
    items.push({ group: "Actions", icon: I.bench, title: "Open benchmarks", run: () => go("bench") });
    items.push({ group: "Actions", icon: I.stack, title: "Open default stack", run: () => go("stack") });
    items.push({ group: "Actions", icon: S.theme === "dark" ? I.sun : I.moon, title: `Switch to ${S.theme === "dark" ? "light" : "dark"} theme`, hint: "T", run: toggleTheme });
    items.push({ group: "Actions", icon: I.keys, title: "Keyboard shortcuts", hint: "?", run: openKeys });

    q = q.trim().toLowerCase();
    if (!q) return items.filter(i => !i.searchOnly && i.group !== "Steps");
    const words = q.split(/\s+/);
    return items
      .map(i => { const hay = `${i.title} ${i.sub || ""} ${i.meta || ""} ${i.group} ${i.body || ""}`.toLowerCase(); if (!words.every(w => hay.includes(w))) return null; const sc = (i.title.toLowerCase().startsWith(q) ? 0 : 1) + (i.group === "Copy a prompt" && !q.includes("cop") ? 2 : 0); return { i, sc }; })
      .filter(Boolean).sort((a, b) => a.sc - b.sc).map(x => x.i).slice(0, 60);
  }
  function openCmd() {
    if ($("#cmdk")) return;
    lastFocus = document.activeElement;
    layer.innerHTML = `<div class="overlay" id="cmdk"><div class="overlay-bg" data-act="close-layer"></div>
      <div class="panel" role="dialog" aria-modal="true" aria-label="Command menu">
        <div class="cmd-input">${I.search}<input id="cmdk-q" type="text" placeholder="Search phases, steps, prompts or actions…" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="cmdk-list" aria-autocomplete="list"><kbd>esc</kbd></div>
        <div class="cmd-list" id="cmdk-list" role="listbox" aria-label="Results"></div>
        <div class="cmd-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span></div>
      </div></div>`;
    const inp = $("#cmdk-q");
    inp.addEventListener("input", () => { cmdSel = 0; drawCmd(inp.value); });
    inp.addEventListener("keydown", e => {
      if (e.key === "ArrowDown" || (e.ctrlKey && e.key === "n")) { e.preventDefault(); cmdSel = Math.min(cmdItems.length - 1, cmdSel + 1); markCmd(); }
      else if (e.key === "ArrowUp" || (e.ctrlKey && e.key === "p")) { e.preventDefault(); cmdSel = Math.max(0, cmdSel - 1); markCmd(); }
      else if (e.key === "Enter") { e.preventDefault(); runCmd(cmdSel); }
    });
    cmdSel = 0; drawCmd(""); inp.focus();
  }
  function drawCmd(q) {
    cmdItems = commands(q);
    const box = $("#cmdk-list");
    if (!cmdItems.length) { box.innerHTML = `<p class="cmd-empty">Nothing matches “${esc(q)}”.</p>`; return; }
    let html = "", g = "";
    cmdItems.forEach((it, n) => {
      if (it.group !== g) { g = it.group; html += `<p class="cmd-group">${esc(g)}</p>`; }
      html += `<button class="cmd" role="option" id="cmd-${n}" data-cmd="${n}" aria-selected="${n === cmdSel}">${it.icon}<span class="ct">${esc(it.title)}${it.sub ? `<small>${esc(it.sub)}</small>` : ""}</span>${it.hint ? `<kbd>${esc(it.hint)}</kbd>` : it.meta ? `<span class="cs">${esc(it.meta)}</span>` : "<span></span>"}</button>`;
    });
    box.innerHTML = html; markCmd();
  }
  function markCmd() {
    $$(".cmd", layer).forEach(b => b.setAttribute("aria-selected", String(+b.dataset.cmd === cmdSel)));
    const cur = $(`#cmd-${cmdSel}`); if (cur) { cur.scrollIntoView({ block: "nearest" }); $("#cmdk-q").setAttribute("aria-activedescendant", cur.id); }
  }
  function runCmd(n) { const it = cmdItems[n]; if (!it) return; closeLayer(false); it.run(); }
  function closeLayer(restore = true) { if (!layer.innerHTML) return; layer.innerHTML = ""; if (restore && lastFocus && lastFocus.isConnected) lastFocus.focus(); }

  function openKeys() {
    lastFocus = document.activeElement;
    const k = (label, ...keys) => `<div class="krow"><span>${label}</span><span>${keys.map(x => `<kbd>${x}</kbd>`).join("")}</span></div>`;
    layer.innerHTML = `<div class="overlay" id="keys"><div class="overlay-bg" data-act="close-layer"></div>
      <div class="panel" role="dialog" aria-modal="true" aria-labelledby="keys-h" style="width:min(460px,100%)">
        <div class="keys-list"><h2 id="keys-h">Keyboard shortcuts</h2>
          ${k("Command menu", MOD, "K")}${k("Next / previous step", "J", "K")}${k("Next / previous phase", "]", "[")}
          ${k("Mark step done or reopen", "X")}${k("Copy the step's prompt", "C")}${k("Client brief", "B")}${k("New client", "N")}${k("Light / dark theme", "T")}${k("This list", "?")}${k("Close", "esc")}
        </div>
        <div class="cmd-foot"><span>Shortcuts are off while you type in a field.</span></div>
      </div></div>`;
    $(".panel", layer).setAttribute("tabindex", "-1"); $(".panel", layer).focus();
  }

  /* ================= THEME / DRAWER ================= */
  function toggleTheme() {
    S.theme = S.theme === "dark" ? "light" : "dark"; save();
    document.documentElement.dataset.theme = S.theme;
    renderSide();
    toast(`${S.theme === "dark" ? "Dark" : "Light"} theme`);
  }
  function openDrawer() { app.dataset.drawer = "open"; setTimeout(() => $(".nav-item.active", side)?.focus(), 50); }
  function closeDrawer() { if (app.dataset.drawer === "open") app.dataset.drawer = ""; }

  /* ================= EVENTS ================= */
  document.addEventListener("click", e => {
    const t = e.target;
    const cmd = t.closest("[data-cmd]"); if (cmd) { runCmd(+cmd.dataset.cmd); return; }
    const goEl = t.closest("[data-go]"); if (goEl) { go(goEl.dataset.go); return; }
    const row = t.closest(".row"); if (row) { selectStep(+row.dataset.step); return; }
    const cl = t.closest("[data-client]"); if (cl) { closeClientMenu(); if (cl.dataset.client !== S.current) switchClient(cl.dataset.client); return; }
    if (t.closest("#client-btn")) { const m = $("#client-menu"); m.hidden ? openClientMenu() : closeClientMenu(); return; }
    if (!t.closest("#client-menu")) closeClientMenu();
    const a = t.closest("[data-act]"); if (!a) return;
    const act = a.dataset.act;
    if (act === "cmdk") openCmd();
    else if (act === "close-layer") closeLayer();
    else if (act === "keys") openKeys();
    else if (act === "top") scrollTo({ top: 0, behavior: RM.matches ? "auto" : "smooth" });
    else if (act === "theme") toggleTheme();
    else if (act === "copy") copyPrompt();
    else if (act === "toggle-step") toggleWholeStep();
    else if (act === "prev") moveStep(-1);
    else if (act === "next") moveStep(1);
    else if (act === "back") app.dataset.view = "list";
    else if (act === "drawer") openDrawer();
    else if (act === "close-drawer") closeDrawer();
    else if (act === "new-client") { closeClientMenu(); newClient(); }
    else if (act === "copy-brief") {
      const b = P().brief;
      const md = `# Brief: ${name()}\n\n` + FIELDS.map(f => `- **${f.label}:** ${(b[f.id] || "").trim() || "TBC"}`).join("\n") + "\n";
      copyText(md).then(ok => toast(ok ? "Brief copied as markdown" : "Copy failed", null, ok));
    }
    else if (act === "continue") { const n = nextOpen(); if (n) go("phase:" + n.ph.id, { step: n.si, detail: true }); }
    else if (act === "delete") askDelete();
    else if (act === "delete-no") $("#del-wrap").innerHTML = `<button class="btn quiet danger" data-act="delete">Delete client</button>`;
    else if (act === "delete-yes") doDelete();
  });

  document.addEventListener("change", e => {
    const t = e.target;
    if (t.matches(".chk input")) {
      const [pid, si] = t.dataset.k.split(".");
      const ph = phase(pid);
      const before = phaseStat(ph); const was = before.got === before.all;
      t.checked ? (P().done[t.dataset.k] = true) : delete P().done[t.dataset.k];
      save(); afterCheck(ph, +si, was, {});
    }
    if (t.name === "cover") { P().cover = t.value; save(); renderSide(); }
  });

  document.addEventListener("input", e => {
    const t = e.target;
    if (t.dataset.field) {
      P().brief[t.dataset.field] = t.value; save();
      if (t.dataset.field === "agent") $("#brief-name").textContent = name();
      if (t.dataset.field === "agent" || t.dataset.field === "market") {
        const c = $("#client-btn"); if (c) { $("b", c).textContent = name(); $("small", c).textContent = (P().brief.market || "").trim() || "Add the market in the brief"; }
      }
    }
  });

  document.addEventListener("keydown", e => {
    const el = e.target instanceof Element ? e.target : document.body;
    const typing = el.closest("input:not([type=checkbox]):not([type=radio]), textarea, [contenteditable]");
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("#cmdk") ? closeLayer() : openCmd(); return; }
    if (e.key === "Escape") {
      if (layer.innerHTML) { closeLayer(); return; }
      if (!$("#client-menu")?.hidden) { closeClientMenu(); $("#client-btn").focus(); return; }
      if (app.dataset.drawer === "open") { closeDrawer(); return; }
      if (app.dataset.view === "detail") { app.dataset.view = "list"; return; }
      return;
    }
    if (layer.innerHTML) {
      if (e.key === "Tab") { // keep focus inside the dialog
        const f = $$("input, button", layer).filter(x => x.offsetParent);
        if (!f.length) { e.preventDefault(); return; }
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
      return;
    }
    const m = $("#client-menu");
    if (m && !m.hidden && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault(); const items = $$(".menu-item", m); const i = items.indexOf(document.activeElement);
      items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus(); return;
    }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    const inPhase = S.view.mode === "phase";
    if (k === "j" && inPhase) { e.preventDefault(); moveStep(1); }
    else if (k === "k" && inPhase) { e.preventDefault(); moveStep(-1); }
    else if (k === "]") { const n = PHASES[(phase(S.view.phase).idx + 1)]; if (n) go("phase:" + n.id, { focus: false }); }
    else if (k === "[") { const n = PHASES[(phase(S.view.phase).idx - 1)]; if (n) go("phase:" + n.id, { focus: false }); }
    else if ((k === "x" || k === "X") && inPhase) { e.preventDefault(); toggleWholeStep(); }
    else if (k === "c" && inPhase) { e.preventDefault(); copyPrompt(); }
    else if (k === "b") { e.preventDefault(); go("brief", { focus: false }); }
    else if (k === "n") { e.preventDefault(); newClient(); }
    else if (k === "t") toggleTheme();
    else if (k === "?") openKeys();
    else if (k === "/") { e.preventDefault(); openCmd(); }
  });

  /* ================= INTRO: headline words + app tilt ================= */
  (function splitHeadline() {
    const h = $("#intro-title"); if (!h) return;
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute("aria-label", h.textContent.trim());
    h.innerHTML = words.map((w, i) => `<span class="w${i >= 4 ? "" : ""}" aria-hidden="true" style="animation-delay:${80 + i * 55}ms">${esc(w)}</span>`).join(" ");
  })();

  const stage = $("#workspace");
  let ticking = false;
  function tilt() {
    ticking = false;
    if (RM.matches || MOB.matches) { app.classList.add("flat"); return; }
    const top = stage.getBoundingClientRect().top;
    const p = Math.max(0, Math.min(1, 1 - top / (innerHeight * .7)));
    app.style.setProperty("--p", p.toFixed(3));
    app.classList.toggle("flat", p >= .999);
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(tilt); } }, { passive: true });
  addEventListener("resize", tilt);
  MOB.addEventListener?.("change", () => { closeDrawer(); app.dataset.view = "list"; tilt(); });

  /* ================= BOOT ================= */
  document.documentElement.dataset.theme = S.theme;
  render({ enter: false });
  tilt();
})();
