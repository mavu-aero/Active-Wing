(() => {
  const STORAGE_KEY = "arw_simple_tracker_v2";
  let baseData = null;
  let state = null;
  let activeFilter = "all";

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  function parseDate(str) {
    if (!str) return null;
    const [y, m, d] = str.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function todayDate() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function isoDate(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function daysBetween(a, b) {
    return Math.round((b - a) / 86400000);
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function countWorkingDays(start, end, skiStart, skiEnd) {
    if (end < start) return 0;
    let n = 0;
    const c = new Date(start);
    while (c <= end) {
      if (!(c >= skiStart && c <= skiEnd)) n++;
      c.setDate(c.getDate() + 1);
    }
    return n;
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    render();
  }

  function compute() {
    const meta = state.meta;
    const today = todayDate();
    const start = parseDate(meta.startDate);
    const freeze = parseDate(meta.v1FreezeDate);
    const skiStart = parseDate(meta.skiWeekStart);
    const skiEnd = parseDate(meta.skiWeekEnd);

    const v1Tasks = state.tasks.filter((t) => t.sprint !== "P2");
    const totalPts = v1Tasks.reduce((s, t) => s + (Number(t.weight) || 1), 0);
    const donePts = v1Tasks.filter((t) => t.status === "done").reduce((s, t) => s + (Number(t.weight) || 1), 0);

    const totalWorkDays = Math.max(1, countWorkingDays(start, freeze, skiStart, skiEnd));
    const clamped = today < start ? start : (today > freeze ? freeze : today);
    const elapsedWorkDays = countWorkingDays(start, clamped, skiStart, skiEnd);
    const plannedPts = totalPts * (elapsedWorkDays / totalWorkDays);
    const spi = plannedPts > 0.01 ? donePts / plannedPts : 1;

    const wip = state.tasks.filter((t) => t.status === "active").length;
    const wipLimit = Number(meta.wipLimit) || 2;

    const v1Bom = (state.bom || []).filter((b) => b.phase === "V1");
    const plannedSpend = v1Bom.reduce((s, b) => s + (Number(b.estTotalSgd) || 0), 0);
    const actualSpend = v1Bom.reduce((s, b) => s + (b.actualTotalSgd ? Number(b.actualTotalSgd) : 0), 0);

    const currentSprint = (state.sprints || []).find((sp) => {
      if (sp.id === "P0") return false;
      return today >= parseDate(sp.start) && today <= parseDate(sp.end);
    }) || (state.sprints || [])[1];

    const gates = [
      { date: meta.p2sArrivalDate, label: "Dec 18", sub: "Bambu Lab P2S arrival" },
      { date: "2026-12-20", label: "Dec 20", sub: "SG hardware run" },
      { date: "2027-01-03", label: "Jan 3", sub: "Stage 1 Iron Bird HIL" },
      { date: "2027-01-11", label: "Jan 11", sub: "Full wing CAD freeze" },
      { date: meta.v1FreezeDate, label: "Feb 12", sub: "V1 freeze & flat-pack" }
    ];
    const nextGate = gates.find((g) => parseDate(g.date) >= today) || gates[gates.length - 1];

    return {
      today, start, freeze, skiStart, skiEnd,
      daysToFreeze: daysBetween(today, freeze),
      totalPts, donePts, plannedPts, spi,
      wip, wipLimit,
      plannedSpend, actualSpend,
      currentSprint, nextGate
    };
  }

  function renderBurnup(m) {
    const W = 692, H = 128;
    const pad = { top: 14, right: 16, bottom: 22, left: 28 };
    const cw = W - pad.left - pad.right;
    const ch = H - pad.top - pad.bottom;

    const totalDays = Math.max(1, daysBetween(m.start, m.freeze));
    const maxPts = Math.max(10, m.totalPts);
    const xOf = (d) => pad.left + (Math.max(0, Math.min(totalDays, daysBetween(m.start, d))) / totalDays) * cw;
    const yOf = (p) => pad.top + ch - (p / maxPts) * ch;

    const totalWork = Math.max(1, countWorkingDays(m.start, m.freeze, m.skiStart, m.skiEnd));
    const pvPts = [];
    for (let i = 0; i <= totalDays; i++) {
      const d = new Date(m.start);
      d.setDate(d.getDate() + i);
      const pts = (countWorkingDays(m.start, d, m.skiStart, m.skiEnd) / totalWork) * m.totalPts;
      pvPts.push(`${xOf(d).toFixed(1)},${yOf(pts).toFixed(1)}`);
    }

    const doneV1 = state.tasks
      .filter((t) => t.sprint !== "P2" && t.status === "done")
      .map((t) => ({ date: parseDate(t.completedDate || isoDate(m.today)), w: Number(t.weight) || 1 }))
      .sort((a, b) => a.date - b.date);

    let cum = 0;
    const ev = [[xOf(m.start), yOf(0)]];
    doneV1.forEach((item) => {
      const x = xOf(item.date);
      ev.push([x, yOf(cum)]);
      cum += item.w;
      ev.push([x, yOf(cum)]);
    });
    const tx = xOf(m.today);
    if (tx >= ev[ev.length - 1][0]) ev.push([tx, yOf(cum)]);
    const evPath = ev.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

    const ski1 = xOf(m.skiStart), ski2 = xOf(m.skiEnd);
    const ticks = [
      { l: "Dec 13", d: m.start },
      { l: "Jan 1", d: parseDate("2027-01-01") },
      { l: "Ski off", d: parseDate("2027-01-15") },
      { l: "Feb 1", d: parseDate("2027-02-01") },
      { l: "Feb 12", d: m.freeze }
    ];

    $("#burnup").innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Burn-up chart">
        <rect x="${ski1.toFixed(1)}" y="${pad.top}" width="${(ski2 - ski1).toFixed(1)}" height="${ch}" fill="#f4f4f5" />
        <line x1="${pad.left}" y1="${pad.top}" x2="${W - pad.right}" y2="${pad.top}" stroke="#e4e4e7" stroke-dasharray="3 3" />
        <line x1="${pad.left}" y1="${pad.top + ch}" x2="${W - pad.right}" y2="${pad.top + ch}" stroke="#e4e4e7" />
        <text x="${pad.left - 6}" y="${pad.top + 3}" text-anchor="end" font-size="10" fill="#a1a1aa">${m.totalPts}</text>
        <text x="${pad.left - 6}" y="${pad.top + ch + 3}" text-anchor="end" font-size="10" fill="#a1a1aa">0</text>
        <polyline fill="none" stroke="#d4d4d8" stroke-width="1.5" points="${pvPts.join(" ")}" />
        <path d="${evPath}" fill="none" stroke="#111111" stroke-width="2" />
        <circle cx="${tx.toFixed(1)}" cy="${yOf(cum).toFixed(1)}" r="3.5" fill="#111111" />
        ${ticks.map((t) => `<text x="${xOf(t.d).toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="10" fill="#a1a1aa">${t.l}</text>`).join("")}
      </svg>
    `;
  }

  function renderTaskRow(t, mode) {
    const isDone = mode === "done";
    const isActive = mode === "active";
    const actionBtn = isActive
      ? `<button type="button" class="row-action" data-move="${esc(t.id)}" data-to="queued">Pause</button>`
      : isDone
        ? `<span class="small muted">${esc(t.completedDate || "")}</span>`
        : `<button type="button" class="row-action" data-move="${esc(t.id)}" data-to="active">Start</button>`;

    const metaBits = [t.swimlane, t.offline ? "Flight" : null, t.notes || null].filter(Boolean).join(" · ");

    return `
      <li class="task-row ${isActive ? "is-active-row" : ""}">
        <div class="task-left">
          <button type="button" class="check-btn ${isDone ? "is-done" : ""}"
            data-toggle-done="${esc(t.id)}"
            title="${isDone ? "Mark not done" : "Mark done"}"
            aria-label="${isDone ? "Mark not done" : "Mark done"}"></button>
          <div class="task-body">
            <div class="task-title">${t.critical && !isDone ? '<span class="crit-dot" title="Critical path"></span>' : ""}${esc(t.title)}</div>
            ${metaBits ? `<div class="task-sub">${esc(metaBits)}</div>` : ""}
          </div>
        </div>
        <div class="task-right">
          ${actionBtn}
        </div>
      </li>
    `;
  }

  function render() {
    const m = compute();

    // Header
    const spLabel = m.currentSprint ? m.currentSprint.id.replace("S", "Sprint ") : "V1";
    $("#header-meta").textContent = `${spLabel} · ${m.daysToFreeze} days to V1 freeze (Feb 12)`;
    const paceEl = $("#pace-status");
    if (m.spi >= 0.95) {
      paceEl.textContent = "On track";
      paceEl.classList.remove("is-warn");
    } else {
      paceEl.textContent = `Behind pace (${m.spi.toFixed(2)}×)`;
      paceEl.classList.add("is-warn");
    }

    // 4 Metrics
    const pct = m.totalPts > 0 ? Math.round((m.donePts / m.totalPts) * 100) : 0;
    $("#m-progress").textContent = `${pct}%`;
    $("#m-progress-sub").textContent = `${m.donePts} / ${m.totalPts} pts · ${m.spi.toFixed(2)}× pace`;

    const wipEl = $("#m-wip");
    wipEl.textContent = `${m.wip} / ${m.wipLimit}`;
    wipEl.classList.toggle("is-warn", m.wip > m.wipLimit);
    $("#m-wip-sub").textContent = m.wip > m.wipLimit ? "over WIP limit" : "in progress (WIP limit)";

    $("#m-spend").textContent = `S$${m.actualSpend.toFixed(0)}`;
    $("#m-spend-sub").textContent = `of S$${m.plannedSpend.toFixed(0)} V1 budget`;

    $("#m-gate").textContent = m.nextGate.label;
    $("#m-gate-sub").textContent = m.nextGate.sub;

    // Burn-up
    renderBurnup(m);

    // Doing now
    const activeTasks = state.tasks.filter((t) => t.status === "active");
    $("#count-active").textContent = activeTasks.length;
    $("#wip-note").textContent = m.wip > m.wipLimit
      ? `Over WIP limit (${m.wip}/${m.wipLimit}) — finish one before starting more`
      : "";
    $("#list-active").innerHTML = activeTasks.length
      ? activeTasks.map((t) => renderTaskRow(t, "active")).join("")
      : `<li class="empty-note">Nothing active — click "Start" on a task below.</li>`;

    // Left to do (grouped by sprint)
    const curSpId = m.currentSprint ? m.currentSprint.id : "S1";
    const todoTasks = state.tasks.filter((t) => {
      if (t.status !== "queued") return false;
      if (activeFilter === "current") return t.sprint === curSpId;
      if (activeFilter === "critical") return t.critical;
      if (activeFilter === "flight") return t.offline;
      return true;
    });
    $("#count-todo").textContent = todoTasks.length;

    const sprintOrder = (state.sprints || []).map((s) => s.id);
    const sprintNames = Object.fromEntries((state.sprints || []).map((s) => [s.id, s]));
    const grouped = {};
    todoTasks.forEach((t) => {
      if (!grouped[t.sprint]) grouped[t.sprint] = [];
      grouped[t.sprint].push(t);
    });

    const orderedKeys = Object.keys(grouped).sort((a, b) => sprintOrder.indexOf(a) - sprintOrder.indexOf(b));
    $("#list-todo").innerHTML = orderedKeys.length
      ? orderedKeys.map((spId) => {
          const sp = sprintNames[spId];
          const label = sp ? sp.name : spId;
          const dates = sp ? `${sp.start.slice(5)} – ${sp.end.slice(5)}` : "";
          return `
            <div class="sprint-group">
              <div class="sprint-heading">
                <span>${esc(label)}</span>
                <span>${esc(dates)}</span>
              </div>
              <ul class="task-list">
                ${grouped[spId].map((t) => renderTaskRow(t, "queued")).join("")}
              </ul>
            </div>
          `;
        }).join("")
      : `<div class="empty-note">Nothing left in this filter.</div>`;

    // Done
    const doneTasks = state.tasks
      .filter((t) => t.status === "done")
      .sort((a, b) => String(b.completedDate || "").localeCompare(String(a.completedDate || "")));
    $("#count-done").textContent = doneTasks.length;
    $("#list-done").innerHTML = doneTasks.length
      ? doneTasks.map((t) => renderTaskRow(t, "done")).join("")
      : `<li class="empty-note">Nothing completed yet.</li>`;

    $("#foot-sync").textContent = `Local · synced ${(state.meta.generatedAt || "").slice(0, 10)}`;

    // Bind row buttons
    $$("[data-toggle-done]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = state.tasks.find((x) => x.id === btn.dataset.toggleDone);
        if (!t) return;
        if (t.status === "done") {
          t.status = "queued";
          t.completedDate = null;
        } else {
          t.status = "done";
          t.completedDate = isoDate(todayDate());
        }
        save();
      });
    });

    $$("[data-move]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = state.tasks.find((x) => x.id === btn.dataset.move);
        if (!t) return;
        t.status = btn.dataset.to;
        if (t.status !== "done") t.completedDate = null;
        save();
      });
    });
  }

  function bindStatic() {
    $$("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.filter;
        $$("[data-filter]").forEach((b) => b.classList.toggle("is-active", b === btn));
        render();
      });
    });

    $("#quick-add-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const title = $("#quick-add-input").value.trim();
      if (!title) return;
      state.tasks.push({
        id: `T-${String(state.tasks.length + 1).padStart(3, "0")}`,
        title,
        swimlane: "Systems",
        sprint: $("#quick-add-sprint").value,
        status: "queued",
        weight: 3,
        critical: false,
        offline: false,
        completedDate: null,
        notes: ""
      });
      $("#quick-add-input").value = "";
      save();
    });

    $("#btn-copy").addEventListener("click", async () => {
      const m = compute();
      const doing = state.tasks.filter((t) => t.status === "active").map((t) => t.title).join("; ") || "None";
      const text = `Active Rear Wing (${isoDate(todayDate())})\nProgress: ${Math.round((m.donePts / m.totalPts) * 100)}% (${m.donePts}/${m.totalPts} pts, ${m.spi.toFixed(2)}x pace)\nDoing now (${m.wip}/${m.wipLimit}): ${doing}\nDays to V1 freeze: ${m.daysToFreeze}`;
      try {
        await navigator.clipboard.writeText(text);
        $("#btn-copy").textContent = "Copied";
        setTimeout(() => { $("#btn-copy").textContent = "Copy summary"; }, 1400);
      } catch {}
    });

    $("#btn-export").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "active-wing-progress.json";
      a.click();
      URL.revokeObjectURL(url);
    });

    $("#btn-reset").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      state = structuredClone(baseData);
      render();
    });
  }

  function init() {
    baseData = window.ARW_DATA;
    if (!baseData) return;

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        state = JSON.parse(saved);
      } catch {
        state = structuredClone(baseData);
      }
    } else {
      state = structuredClone(baseData);
    }

    bindStatic();
    render();
  }

  init();
})();
