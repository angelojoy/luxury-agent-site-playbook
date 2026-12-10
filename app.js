/* Luxury Agent Site Playbook — app logic. Content lives in data.js (FIELDS, PHASES, BENCH, STACK). */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- storage: several client projects, one active ---------- */
  const KEY = "lasp.v1";
  const blank = () => ({ id: "p" + Date.now().toString(36), brief: {}, done: {}, approved: {}, rev: 0, created: new Date().toISOString() });
  const load = () => {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.projects && s.projects.length) return s; } catch {}
    const p = blank();
    return { current: p.id, projects: [p], hideDone: false };
  };
  let state = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };
  const proj = () => state.projects.find(p => p.id === state.current) || state.projects[0];
  const projName = p => (p.brief.agent || "").trim() || "Untitled client";

  /* ---------- sheet codes: group letter + running number ---------- */
  PHASES.forEach((p, i) => { p.code = p.group[0].toUpperCase() + "-" + String(i + 1).padStart(2, "0"); });
  const total = PHASES.reduce((n, p) => n + p.steps.reduce((m, s) => m + s.checks.length, 0), 0);
  const key = (p, si, ci) => `${p.id}.${si}.${ci}`;

  /* ---------- prompt filling ---------- */
  const label = k => (FIELDS.find(f => f.id === k) || { label: k }).label.toLowerCase();
  const fillText = s => s.replace(/\{\{(\w+)\}\}/g, (_, k) => (proj().brief[k] || "").trim() || `<${label(k)}>`);
  const fillHtml = s => {
    let out = "", last = 0;
    s.replace(/\{\{(\w+)\}\}/g, (m, k, i) => {
      out += esc(s.slice(last, i));
      const v = (proj().brief[k] || "").trim();
      out += v ? `<mark>${esc(v)}</mark>` : `<mark class="empty">${esc("<" + label(k) + ">")}</mark>`;
      last = i + m.length;
    });
    return out + esc(s.slice(last));
  };

  /* ---------- icons ---------- */
  const ico = {
    tick: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>',
    chev: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>',
    copy: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="8.5" height="8.5" rx="1.5"/><path d="M10.5 5V3.5A1.5 1.5 0 009 2H3.5A1.5 1.5 0 002 3.5V9A1.5 1.5 0 003.5 10.5H5"/></svg>',
    out: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 8.5l5-5M4.5 3.5h4v4"/></svg>'
  };

  /* ---------- title block ---------- */
  function renderTitleBlock() {
    const p = proj();
    $("#tb-cells").innerHTML = FIELDS.map(f => `
      <div class="cell">
        <label for="f-${f.id}">${esc(f.label)}</label>
        <input id="f-${f.id}" data-k="${f.id}" value="${esc(p.brief[f.id] || "")}" placeholder="${esc(f.ph.replace(/^e\.g\. /, ""))}" spellcheck="false">
      </div>`).join("");
    $("#tb-date").textContent = new Date(p.created).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
    $("#tb-rev").textContent = p.rev || 0;
    let revBumped = false;
    $$("#tb-cells input").forEach(inp => {
      inp.addEventListener("input", () => {
        proj().brief[inp.dataset.k] = inp.value;
        if (!revBumped) { proj().rev = (proj().rev || 0) + 1; revBumped = true; $("#tb-rev").textContent = proj().rev; }
        save(); refreshPrompts();
        if (inp.dataset.k === "agent") renderProjects();
      });
    });
  }

  function renderProjects() {
    $("#project").innerHTML = state.projects.map(p =>
      `<option value="${p.id}"${p.id === state.current ? " selected" : ""}>${esc(projName(p))}</option>`).join("");
  }

  /* ---------- sheets ---------- */
  function renderSheets() {
    const p = proj();
    $("#sheet-list").innerHTML = PHASES.map(ph => `
      <section class="sheet" id="${ph.id}" aria-labelledby="h-${ph.id}">
        <div class="sheet-head">
          <span class="sheet-code">${ph.code}</span>
          <h2 id="h-${ph.id}">${esc(ph.title)}</h2>
          <div class="sheet-sub"><span>${esc(ph.group)}</span><span class="when">${esc(ph.when)}</span></div>
          <div class="stamp" aria-hidden="true">Approved<small class="stamp-date"></small></div>
        </div>
        <p class="sheet-why fill" data-tpl="${esc(ph.why)}"></p>
        ${ph.steps.map((s, si) => `
          <article class="step" data-p="${ph.id}" data-s="${si}">
            <div class="step-top"><h3>${esc(s.t)}</h3><span class="step-count">${ico.tick}<span class="n"></span></span></div>
            <ul class="checks">
              ${s.checks.map((c, ci) => { const k = key(ph, si, ci); const id = "c-" + k.replace(/\./g, "-"); return `
              <li><label class="check" for="${id}">
                <input type="checkbox" id="${id}" data-k="${k}"${p.done[k] ? " checked" : ""}>
                <span class="box" aria-hidden="true">${ico.tick}</span>
                <span class="txt-wrap"><span class="txt" data-tpl="${esc(c)}"></span></span>
              </label></li>`; }).join("")}
            </ul>
            <div class="facts">
              <span><b>Delivers</b><code class="fill" data-tpl="${esc(s.out)}"></code></span>
              <span><b>Tools</b><span class="fill" data-tpl="${esc(s.tools)}"></span></span>
            </div>
            <div class="prompt">
              <button type="button" class="prompt-toggle" aria-expanded="false" aria-controls="pr-${ph.id}-${si}">
                <span class="lbl">Claude Code prompt</span>${ico.chev}
              </button>
              <div class="prompt-body" id="pr-${ph.id}-${si}"><div class="prompt-inner"><div class="prompt-pad">
                <div class="prompt-tools"><span>Paste into Claude Code</span>
                  <button type="button" class="btn ghost copy" tabindex="-1">${ico.copy}<span>Copy</span></button></div>
                <pre class="pr" data-tpl="${esc(s.prompt)}"></pre>
              </div></div></div>
            </div>
          </article>`).join("")}
      </section>`).join("");

    refreshPrompts();
    PHASES.forEach(ph => updateSheet(ph, false));
    renderIndex();
    updateMeter(false);
  }

  function refreshPrompts() {
    $$(".pr").forEach(el => { el.innerHTML = fillHtml(el.dataset.tpl); });
    $$(".txt, .fill").forEach(el => { el.textContent = fillText(el.dataset.tpl); });
  }

  function stepStats(ph, si) {
    const s = ph.steps[si]; const d = proj().done;
    const got = s.checks.filter((_, ci) => d[key(ph, si, ci)]).length;
    return { got, all: s.checks.length };
  }
  function sheetStats(ph) {
    return ph.steps.reduce((a, _, si) => { const s = stepStats(ph, si); return { got: a.got + s.got, all: a.all + s.all }; }, { got: 0, all: 0 });
  }

  function updateSheet(ph, animate) {
    ph.steps.forEach((_, si) => {
      const el = $(`.step[data-p="${ph.id}"][data-s="${si}"]`);
      const { got, all } = stepStats(ph, si);
      el.classList.toggle("done", got === all);
      $(".n", el).textContent = got === all ? "Done" : `${got} / ${all}`;
    });
    const sheet = document.getElementById(ph.id);
    const { got, all } = sheetStats(ph);
    const p = proj();
    const was = sheet.classList.contains("approved");
    const now = got === all;
    if (now && !p.approved[ph.id]) { p.approved[ph.id] = new Date().toISOString(); save(); }
    if (!now && p.approved[ph.id]) { delete p.approved[ph.id]; save(); }
    sheet.classList.toggle("approved", now);
    if (now) {
      $(".stamp-date", sheet).textContent = new Date(p.approved[ph.id]).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
      if (animate && !was && !reduced) {
        sheet.classList.remove("just-approved"); void sheet.offsetWidth; sheet.classList.add("just-approved");
        toast(`Sheet ${ph.code} approved`);
      }
    }
  }

  /* ---------- index rail ---------- */
  const C = 2 * Math.PI * 7;
  function renderIndex() {
    $("#index").innerHTML = PHASES.map(ph => `
      <li><a href="#${ph.id}" data-id="${ph.id}">
        <span class="c">${ph.code}</span><span>${esc(ph.title)}</span>
        <svg class="ring" viewBox="0 0 18 18" aria-hidden="true"><circle class="bg" cx="9" cy="9" r="7"/><circle class="fg" cx="9" cy="9" r="7" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg>
      </a></li>`).join("") + `
      <li><a href="#benchmarks" data-id="benchmarks"><span class="c">R-01</span><span>Benchmarks</span><span></span></a></li>
      <li><a href="#stack" data-id="stack"><span class="c">R-02</span><span>Default stack</span><span></span></a></li>`;
    updateIndex();
    observeSheets();
  }
  function updateIndex() {
    PHASES.forEach(ph => {
      const a = $(`#index a[data-id="${ph.id}"]`); if (!a) return;
      const { got, all } = sheetStats(ph);
      const ring = $(".ring", a);
      $(".fg", ring).setAttribute("stroke-dashoffset", C * (1 - got / all));
      ring.classList.toggle("full", got === all);
      a.setAttribute("aria-label", `${ph.code} ${ph.title}, ${got} of ${all} done`);
    });
  }

  let io;
  function observeSheets() {
    if (io) io.disconnect();
    const ids = [...PHASES.map(p => p.id), "benchmarks", "stack"];
    const visible = new Map();
    io = new IntersectionObserver(entries => {
      entries.forEach(e => visible.set(e.target.id, e.isIntersecting ? e.boundingClientRect.top : null));
      const cur = ids.find(id => visible.get(id) != null);
      if (!cur) return;
      $$("#index a").forEach(a => a.classList.toggle("active", a.dataset.id === cur));
      const active = $(`#index a[data-id="${cur}"]`);
      const ol = $("#index ol");
      if (active && ol.scrollWidth > ol.clientWidth) {
        const left = active.offsetLeft - ol.clientWidth / 2 + active.offsetWidth / 2;
        ol.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
      }
    }, { rootMargin: "-90px 0px -55% 0px" });
    ids.forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* ---------- meter ---------- */
  let shown = 0;
  function updateMeter(animate) {
    const d = proj().done; const got = Object.keys(d).length;
    const pct = Math.round(got / total * 100);
    $("#meter-fill").style.width = pct + "%";
    const el = $("#pct");
    if (!animate || reduced) { shown = pct; el.textContent = pct; return; }
    const from = shown, t0 = performance.now();
    const tick = t => { const k = Math.min(1, (t - t0) / 500); const e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(from + (pct - from) * e); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick); shown = pct;
  }

  /* ---------- toast ---------- */
  let tt;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2200); }

  /* ---------- clipboard ---------- */
  async function copy(text, onOk, onFail) {
    try { await navigator.clipboard.writeText(text); onOk(); }
    catch {
      const ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch {}
      ta.remove(); ok ? onOk() : onFail();
    }
  }

  /* ---------- events (delegated, bound once) ---------- */
  document.addEventListener("change", e => {
    const cb = e.target.closest(".check input");
    if (cb) {
      const d = proj().done;
      cb.checked ? (d[cb.dataset.k] = true) : delete d[cb.dataset.k];
      save();
      const ph = PHASES.find(p => p.id === cb.dataset.k.split(".")[0]);
      updateSheet(ph, true); updateIndex(); updateMeter(true);
      return;
    }
    if (e.target.id === "hide-done") {
      state.hideDone = e.target.checked; save();
      document.body.classList.toggle("hide-done", state.hideDone);
    }
    if (e.target.id === "project") {
      state.current = e.target.value; save(); switchProject();
    }
  });

  document.addEventListener("click", e => {
    const tog = e.target.closest(".prompt-toggle");
    if (tog) {
      const box = tog.parentElement; const open = !box.classList.contains("open");
      box.classList.toggle("open", open); tog.setAttribute("aria-expanded", open);
      $(".copy", box).tabIndex = open ? 0 : -1;
      return;
    }
    const cp = e.target.closest(".copy");
    if (cp) {
      const pre = cp.closest(".prompt-pad").querySelector(".pr");
      copy(fillText(pre.dataset.tpl), () => {
        cp.classList.add("copied"); $("span", cp).textContent = "Copied";
        setTimeout(() => { cp.classList.remove("copied"); $("span", cp).textContent = "Copy"; }, 1600);
      }, () => {
        const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
        toast("Selected. Press ⌘C to copy");
      });
    }
  });

  $("#new-project").addEventListener("click", () => {
    const p = blank(); state.projects.push(p); state.current = p.id; save(); switchProject();
    $("#f-agent").focus({ preventScroll: true });
    $("#titleblock").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    toast("New client added. Start with the title block");
  });

  $("#copy-brief").addEventListener("click", () => {
    const b = proj().brief;
    const md = `# Brief: ${projName(proj())}\n\n` + FIELDS.map(f => `- **${f.label}:** ${(b[f.id] || "").trim() || "TBC"}`).join("\n") + "\n";
    copy(md, () => toast("Brief copied as markdown"), () => toast("Copy failed. Select the fields by hand"));
  });

  function bindDelete() {
    const wrap = $("#delete-wrap");
    wrap.innerHTML = `<button type="button" class="btn ghost small" id="delete-project">Delete client</button>`;
    $("#delete-project").onclick = () => {
      wrap.innerHTML = `<span>Delete ${esc(projName(proj()))} and its progress?</span>
        <button type="button" class="btn solid small" id="del-yes">Delete</button>
        <button type="button" class="btn ghost small" id="del-no">Keep</button>`;
      $("#del-no").focus();
      $("#del-no").onclick = bindDelete;
      $("#del-yes").onclick = () => {
        state.projects = state.projects.filter(p => p.id !== state.current);
        if (!state.projects.length) state.projects.push(blank());
        state.current = state.projects[0].id; save(); switchProject(); toast("Client deleted");
      };
    };
  }

  /* keyboard: J/K move between sheets, / jumps to the title block */
  document.addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest("input, select, textarea, [contenteditable]")) return;
    const ids = [...PHASES.map(p => p.id), "benchmarks", "stack"];
    if (e.key === "j" || e.key === "k") {
      const tops = ids.map(id => document.getElementById(id).getBoundingClientRect().top);
      let i = tops.findIndex(t => t > 100);
      if (i === -1) i = ids.length;
      const target = e.key === "j" ? i : Math.max(0, i - 2);
      if (target < ids.length) document.getElementById(ids[target]).scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      e.preventDefault();
    }
    if (e.key === "/") { e.preventDefault(); $("#f-agent").focus(); $("#titleblock").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" }); }
  });

  /* ---------- reference sections ---------- */
  function renderRefs() {
    $("#bench").innerHTML = BENCH.map(b => `
      <a class="site" href="https://${esc(b.url)}" target="_blank" rel="noopener">
        <div class="site-top"><h3>${esc(b.name)}</h3><span class="url">${esc(b.url.split("/")[0])}${ico.out}</span></div>
        <dl><div><dt>Borrow</dt><dd>${esc(b.good)}</dd></div><div><dt>Gap</dt><dd>${esc(b.gap)}</dd></div></dl>
      </a>`).join("");
    $("#stack-list").innerHTML = STACK.map(r => `
      <div class="row"><span class="layer">${esc(r[0])}</span><span class="pick">${esc(r[1])}</span><span class="why">${esc(r[2])}</span></div>`).join("");
  }

  function switchProject() { renderProjects(); renderTitleBlock(); renderSheets(); bindDelete(); }

  /* ---------- boot ---------- */
  renderRefs();
  $("#hide-done").checked = !!state.hideDone;
  document.body.classList.toggle("hide-done", !!state.hideDone);
  switchProject();
})();
