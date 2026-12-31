"use strict";
(() => {
  // Exact 12 reference DFAs from examples/reference/*.json
  const RAW_MACHINES = [
    {"accepting": ["even"], "alphabet": ["0", "1"], "name": "parity", "start": "even", "transitions": {"even": {"0": "even", "1": "odd"}, "odd": {"0": "odd", "1": "even"}}},
    {"accepting": ["renamed_1"], "alphabet": ["0", "1"], "name": "parity_relabelled", "start": "renamed_1", "transitions": {"renamed_0": {"0": "renamed_0", "1": "renamed_1"}, "renamed_1": {"0": "renamed_1", "1": "renamed_0"}}},
    {"accepting": ["even__copy0", "even__copy1"], "alphabet": ["0", "1"], "name": "parity_redundant", "start": "even__copy0", "transitions": {"even__copy0": {"0": "even__copy1", "1": "odd__copy1"}, "even__copy1": {"0": "even__copy0", "1": "odd__copy0"}, "odd__copy0": {"0": "odd__copy1", "1": "even__copy1"}, "odd__copy1": {"0": "odd__copy0", "1": "even__copy0"}}},
    {"accepting": [], "alphabet": ["0", "1"], "name": "parity_negative", "start": "even", "transitions": {"even": {"0": "even", "1": "odd"}, "odd": {"0": "odd", "1": "even"}}},
    {"accepting": ["r0"], "alphabet": ["0", "1"], "name": "mod3", "start": "r0", "transitions": {"r0": {"0": "r0", "1": "r1"}, "r1": {"0": "r1", "1": "r2"}, "r2": {"0": "r2", "1": "r0"}}},
    {"accepting": ["renamed_2"], "alphabet": ["0", "1"], "name": "mod3_relabelled", "start": "renamed_2", "transitions": {"renamed_0": {"0": "renamed_0", "1": "renamed_2"}, "renamed_1": {"0": "renamed_1", "1": "renamed_0"}, "renamed_2": {"0": "renamed_2", "1": "renamed_1"}}},
    {"accepting": ["r0__copy0", "r0__copy1"], "alphabet": ["0", "1"], "name": "mod3_redundant", "start": "r0__copy0", "transitions": {"r0__copy0": {"0": "r0__copy1", "1": "r1__copy1"}, "r0__copy1": {"0": "r0__copy0", "1": "r1__copy0"}, "r1__copy0": {"0": "r1__copy1", "1": "r2__copy1"}, "r1__copy1": {"0": "r1__copy0", "1": "r2__copy0"}, "r2__copy0": {"0": "r2__copy1", "1": "r0__copy1"}, "r2__copy1": {"0": "r2__copy0", "1": "r0__copy0"}}},
    {"accepting": [], "alphabet": ["0", "1"], "name": "mod3_negative", "start": "r0", "transitions": {"r0": {"0": "r0", "1": "r1"}, "r1": {"0": "r1", "1": "r2"}, "r2": {"0": "r2", "1": "r0"}}},
    {"accepting": ["found"], "alphabet": ["0", "1"], "name": "contains_01", "start": "start", "transitions": {"found": {"0": "found", "1": "found"}, "start": {"0": "zero", "1": "start"}, "zero": {"0": "zero", "1": "found"}}},
    {"accepting": ["renamed_2"], "alphabet": ["0", "1"], "name": "contains_01_relabelled", "start": "renamed_1", "transitions": {"renamed_0": {"0": "renamed_0", "1": "renamed_2"}, "renamed_1": {"0": "renamed_0", "1": "renamed_1"}, "renamed_2": {"0": "renamed_2", "1": "renamed_2"}}},
    {"accepting": ["found__copy0", "found__copy1"], "alphabet": ["0", "1"], "name": "contains_01_redundant", "start": "start__copy0", "transitions": {"found__copy0": {"0": "found__copy1", "1": "found__copy1"}, "found__copy1": {"0": "found__copy0", "1": "found__copy0"}, "start__copy0": {"0": "zero__copy1", "1": "start__copy1"}, "start__copy1": {"0": "zero__copy0", "1": "start__copy0"}, "zero__copy0": {"0": "zero__copy1", "1": "found__copy1"}, "zero__copy1": {"0": "zero__copy0", "1": "found__copy0"}}},
    {"accepting": ["found", "start"], "alphabet": ["0", "1"], "name": "contains_01_negative", "start": "start", "transitions": {"found": {"0": "found", "1": "found"}, "start": {"0": "zero", "1": "start"}, "zero": {"0": "zero", "1": "found"}}}
  ];

  const SHORT_NAMES = {
    parity: "parity",
    parity_relabelled: "parity_rel",
    parity_redundant: "parity_red",
    parity_negative: "parity_neg",
    mod3: "mod3",
    mod3_relabelled: "mod3_rel",
    mod3_redundant: "mod3_red",
    mod3_negative: "mod3_neg",
    contains_01: "c01",
    contains_01_relabelled: "c01_rel",
    contains_01_redundant: "c01_red",
    contains_01_negative: "c01_neg"
  };

  const PALETTE = ["#3b7a57", "#2b6cb0", "#b7791f", "#9b2c2c", "#6b46c1"];

  const CLASS_LABELS = {
    1: "Even parity",
    2: "All-rejecting (∅)",
    3: "Ones mod 3 = 0",
    4: "Contains '01'",
    5: "Contains '01' ∪ {ε}"
  };

  function reachableStates(m) {
    const order = [m.start];
    const seen = new Set([m.start]);
    const symbols = [...m.alphabet].sort();
    for (let i = 0; i < order.length; i++) {
      const s = order[i];
      for (const a of symbols) {
        const t = m.transitions[s][a];
        if (!seen.has(t)) {
          seen.add(t);
          order.push(t);
        }
      }
    }
    return order;
  }

  function canonicalize(m) {
    const order = reachableStates(m);
    const symbols = [...m.alphabet].sort();
    const acc = new Set(m.accepting);
    const names = {};
    order.forEach((s, i) => { names[s] = "q" + i; });
    const transitions = {};
    for (const s of order) {
      transitions[names[s]] = {};
      for (const a of symbols) {
        transitions[names[s]][a] = names[m.transitions[s][a]];
      }
    }
    return {
      name: m.name,
      alphabet: symbols,
      start: "q0",
      accepting: order.filter(s => acc.has(s)).map(s => names[s]).sort(),
      transitions,
      stateMap: names
    };
  }

  function minimizeWithMap(m) {
    const reachable = reachableStates(m);
    const acc = new Set(m.accepting);
    const symbols = [...m.alphabet].sort();
    const accBlock = reachable.filter(s => acc.has(s));
    const rejBlock = reachable.filter(s => !acc.has(s));
    let blocks = [accBlock, rejBlock].filter(b => b.length > 0);

    while (true) {
      const owner = {};
      blocks.forEach((block, i) => block.forEach(s => { owner[s] = i; }));
      const refined = [];
      for (const block of blocks) {
        const buckets = new Map();
        for (const s of [...block].sort()) {
          const sig = symbols.map(a => owner[m.transitions[s][a]]).join(",");
          if (!buckets.has(sig)) buckets.set(sig, []);
          buckets.get(sig).push(s);
        }
        for (const list of buckets.values()) refined.push(list);
      }
      if (refined.length === blocks.length) break;
      blocks = refined;
    }

    const rawOwner = {};
    blocks.forEach((block, i) => block.forEach(s => { rawOwner[s] = "b" + i; }));
    const qTransitions = {};
    for (const block of blocks) {
      const rep = [...block].sort()[0];
      qTransitions[rawOwner[rep]] = {};
      for (const a of symbols) {
        qTransitions[rawOwner[rep]][a] = rawOwner[m.transitions[rep][a]];
      }
    }
    const quotient = {
      name: m.name,
      alphabet: symbols,
      start: rawOwner[m.start],
      accepting: [...new Set(reachable.filter(s => acc.has(s)).map(s => rawOwner[s]))].sort(),
      transitions: qTransitions
    };
    const minimal = canonicalize(quotient);
    const rawToMinimal = {};
    for (const s of reachable) rawToMinimal[s] = minimal.stateMap[rawOwner[s]];
    return { minimal, rawToMinimal };
  }

  function canonicalSignature(minimal) {
    const obj = {
      accepting: [...minimal.accepting].sort(),
      alphabet: [...minimal.alphabet].sort(),
      start: minimal.start,
      transitions: Object.fromEntries(
        Object.keys(minimal.transitions).sort().map(s => [
          s,
          Object.fromEntries(Object.keys(minimal.transitions[s]).sort().map(a => [a, minimal.transitions[s][a]]))
        ])
      )
    };
    return JSON.stringify(obj);
  }

  function shortestCounterexample(left, right) {
    const lAcc = new Set(left.accepting);
    const rAcc = new Set(right.accepting);
    const symbols = [...left.alphabet].sort();
    const startKey = left.start + "\0" + right.start;
    const parents = new Map([[startKey, null]]);
    const queue = [[left.start, right.start, startKey]];
    let head = 0;
    while (head < queue.length) {
      const [ls, rs, key] = queue[head++];
      if (lAcc.has(ls) !== rAcc.has(rs)) {
        const word = [];
        let cur = key;
        while (parents.get(cur) !== null) {
          const [prev, sym] = parents.get(cur);
          word.push(sym);
          cur = prev;
        }
        return word.reverse();
      }
      for (const a of symbols) {
        const nl = left.transitions[ls][a];
        const nr = right.transitions[rs][a];
        const nKey = nl + "\0" + nr;
        if (!parents.has(nKey)) {
          parents.set(nKey, [key, a]);
          queue.push([nl, nr, nKey]);
        }
      }
    }
    return null;
  }

  function acceptsWord(m, word) {
    let s = m.start;
    for (const ch of word) s = m.transitions[s][ch];
    return m.accepting.includes(s);
  }

  function traceWord(m, word) {
    const acc = new Set(m.accepting);
    const steps = [{ state: m.start, accepting: acc.has(m.start), symbol: null, prefix: "" }];
    let s = m.start;
    let prefix = "";
    for (const ch of word) {
      s = m.transitions[s][ch];
      prefix += ch;
      steps.push({ state: s, accepting: acc.has(s), symbol: ch, prefix });
    }
    return steps;
  }

  function areRawIsomorphic(a, b) {
    return canonicalSignature(canonicalize(a)) === canonicalSignature(canonicalize(b));
  }

  const PROBE_WORDS = [];
  for (let len = 0; len <= 6; len++) {
    const total = 1 << len;
    for (let mask = 0; mask < total; mask++) {
      let w = "";
      for (let bit = len - 1; bit >= 0; bit--) w += (mask & (1 << bit)) ? "1" : "0";
      PROBE_WORDS.push(w);
    }
  }

  const MACHINES = new Map();
  const SIGNATURE_CLASSES = new Map();
  for (const raw of RAW_MACHINES) {
    const { minimal, rawToMinimal } = minimizeWithMap(raw);
    const sig = canonicalSignature(minimal);
    const outputs = PROBE_WORDS.map(w => acceptsWord(raw, w));
    if (!SIGNATURE_CLASSES.has(sig)) {
      SIGNATURE_CLASSES.set(sig, {
        id: SIGNATURE_CLASSES.size + 1,
        sig,
        minimalStates: Object.keys(minimal.transitions).length,
        members: []
      });
    }
    const cls = SIGNATURE_CLASSES.get(sig);
    cls.members.push(raw.name);
    MACHINES.set(raw.name, {
      raw,
      minimal,
      rawToMinimal,
      sig,
      classId: cls.id,
      rawStateCount: reachableStates(raw).length,
      minStateCount: Object.keys(minimal.transitions).length,
      outputs
    });
  }

  const CLASSES = [...SIGNATURE_CLASSES.values()].map(c => ({
    ...c,
    label: CLASS_LABELS[c.id] || ("Class " + c.id),
    color: PALETTE[(c.id - 1) % PALETTE.length]
  }));

  const PAIR_DATA = new Map();
  for (const a of RAW_MACHINES) {
    for (const b of RAW_MACHINES) {
      const ma = MACHINES.get(a.name);
      const mb = MACHINES.get(b.name);
      const witness = shortestCounterexample(a, b);
      let agreeCount = 0;
      for (let i = 0; i < PROBE_WORDS.length; i++) {
        if (ma.outputs[i] === mb.outputs[i]) agreeCount++;
      }
      const equivalent = witness === null;
      const rawIso = areRawIsomorphic(a, b);
      let relation = "DIFF";
      if (a.name === b.name) relation = "SELF";
      else if (equivalent && rawIso) relation = "ISO";
      else if (equivalent) relation = "QUOT";

      PAIR_DATA.set(a.name + "|" + b.name, {
        equivalent,
        witness,
        witnessText: witness === null ? "≡" : (witness.length === 0 ? "ε" : witness.join("")),
        agreeCount,
        agreePct: (agreeCount / PROBE_WORDS.length) * 100,
        rawIso,
        relation
      });
    }
  }

  const state = {
    lens: "equivalence",
    order: "task",
    classFilter: null,
    left: "parity",
    right: "parity_redundant",
    input: "10110",
    step: 5,
    graphMode: "raw"
  };

  function getOrderedNames() {
    return state.order === "task" ? RAW_MACHINES.map(m => m.name) : CLASSES.flatMap(c => c.members);
  }

  function renderClassStrip() {
    const strip = document.getElementById("class-strip");
    const clearBtn = document.getElementById("clear-class-filter");
    clearBtn.hidden = state.classFilter === null;

    strip.innerHTML = CLASSES.map(c => {
      const active = state.classFilter === c.id;
      return `
        <button type="button" data-class-id="${c.id}" class="class-card${active ? " active" : ""}">
          <div class="class-card-top">
            <span class="class-card-title"><span class="swatch" style="background:${c.color}"></span>C${c.id}: ${c.label}</span>
            <span class="class-q">${c.minimalStates}q</span>
          </div>
          <div class="class-members">
            ${c.members.map(m => `<span class="member-tag">${SHORT_NAMES[m]}</span>`).join("")}
          </div>
        </button>`;
    }).join("");

    strip.querySelectorAll(".class-card").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.classId);
        state.classFilter = state.classFilter === id ? null : id;
        renderClassStrip();
        renderMatrix();
      });
    });
  }

  function cellPresentation(aName, bName) {
    const pair = PAIR_DATA.get(aName + "|" + bName);
    if (state.lens === "equivalence") {
      if (pair.equivalent) {
        return {
          text: "≡",
          title: `${aName} ≡ ${bName} (exact behavioral equivalence)`,
          style: "background:#e2f0be;border-color:#93b650;color:#1b3818;font-weight:700"
        };
      }
      const isEmpty = pair.witness.length === 0;
      return {
        text: pair.witnessText,
        title: `${aName} ≠ ${bName} · shortest counterexample: ${isEmpty ? "empty input ε" : pair.witnessText}`,
        style: isEmpty
          ? "background:#f6e9e6;border-color:#dec5bf;color:#6c5c59"
          : "background:#f8edd2;border-color:#d4b26a;color:#4a350f;font-weight:700"
      };
    }
    if (state.lens === "structure") {
      if (pair.relation === "SELF") {
        return { text: "ID", title: `${aName} (same machine)`, style: "background:#e2e8e4;border-color:#a5b5ae;color:#172d31;font-weight:700" };
      }
      if (pair.relation === "ISO") {
        return { text: "ISO", title: `${aName} and ${bName} have isomorphic raw state graphs`, style: "background:#e2f0be;border-color:#93b650;color:#1b3818;font-weight:700" };
      }
      if (pair.relation === "QUOT") {
        return { text: "QUOT", title: `${aName} and ${bName} are equivalent only after quotient state collapse`, style: "background:#dbe9f6;border-color:#6ea0ce;color:#183a58;font-weight:700" };
      }
      return { text: "·", title: `${aName} ≠ ${bName} (distinct behavior)`, style: "background:#f5f3ed;border-color:#dde1d9;color:#87948f" };
    }
    const pct = Math.round(pair.agreePct);
    let style = "background:#f6e5e2;border-color:#dfc0ba;color:#5a261e";
    if (pair.equivalent) style = "background:#dff0b8;border-color:#8eb24a;color:#1b3818;font-weight:700";
    else if (pct >= 50) style = "background:#e5eef5;border-color:#a6c0d8;color:#1c3b57";
    return {
      text: pct + "%",
      title: `${aName} vs ${bName}: agree on ${pair.agreeCount}/${PROBE_WORDS.length} binary strings of length 0–6 (${pair.agreePct.toFixed(1)}%)`,
      style
    };
  }

  function renderMatrix() {
    const names = getOrderedNames();
    const desc = document.getElementById("lens-description");
    const legend = document.getElementById("matrix-legend");

    if (state.lens === "equivalence") {
      desc.textContent = "≡ marks exact minimal-DFA equivalence; other cells show the shortest counterexample separating the pair.";
      legend.innerHTML = `
        <span class="legend-item"><span class="legend-box" style="background:#e2f0be;border-color:#93b650"></span>≡ Equivalent</span>
        <span class="legend-item"><span class="legend-box" style="background:#f8edd2;border-color:#d4b26a"></span>Non-empty witness</span>
        <span class="legend-item"><span class="legend-box" style="background:#f6e9e6;border-color:#dec5bf"></span>ε witness</span>`;
    } else if (state.lens === "structure") {
      desc.textContent = "Separates raw graph isomorphism (ISO) from quotient collapse (QUOT, different internal state counts with identical behavior).";
      legend.innerHTML = `
        <span class="legend-item"><span class="legend-box" style="background:#e2f0be;border-color:#93b650"></span>ISO (renamed)</span>
        <span class="legend-item"><span class="legend-box" style="background:#dbe9f6;border-color:#6ea0ce"></span>QUOT (collapsed)</span>
        <span class="legend-item"><span class="legend-box" style="background:#f5f3ed"></span>Distinct</span>`;
    } else {
      desc.textContent = "Exact agreement percentage over all 127 binary inputs of length 0–6 (finite behavioral overlap, not global equivalence).";
      legend.innerHTML = `
        <span class="legend-item"><span class="legend-box" style="background:#dff0b8;border-color:#8eb24a"></span>100%</span>
        <span class="legend-item"><span class="legend-box" style="background:#e5eef5;border-color:#a6c0d8"></span>≥50%</span>
        <span class="legend-item"><span class="legend-box" style="background:#f6e5e2;border-color:#dfc0ba"></span>&lt;50%</span>`;
    }

    let html = `<table class="matrix-table"><thead><tr><th></th>`;
    for (const col of names) {
      const m = MACHINES.get(col);
      const colColor = CLASSES[m.classId - 1].color;
      html += `<th class="${col === state.right ? "th-active" : ""}" title="${col} (${m.rawStateCount}→${m.minStateCount} states)">
        <div class="col-head"><span class="swatch" style="background:${colColor}"></span><span class="col-label">${SHORT_NAMES[col]}</span></div>
      </th>`;
    }
    html += `</tr></thead><tbody>`;

    for (const row of names) {
      const rm = MACHINES.get(row);
      const rowColor = CLASSES[rm.classId - 1].color;
      html += `<tr><th class="row-head${row === state.left ? " th-active" : ""}" title="${row} (${rm.rawStateCount}→${rm.minStateCount} states)">
        <span class="row-head-inner"><span>${SHORT_NAMES[row]}</span><span class="swatch" style="background:${rowColor}"></span></span>
      </th>`;
      for (const col of names) {
        const cm = MACHINES.get(col);
        const cell = cellPresentation(row, col);
        const selected = row === state.left && col === state.right;
        const dimmed = state.classFilter !== null && rm.classId !== state.classFilter && cm.classId !== state.classFilter;
        html += `<td><button type="button" data-left="${row}" data-right="${col}" title="${cell.title}" class="matrix-cell${selected ? " selected" : ""}${dimmed ? " dimmed" : ""}" style="${cell.style}">${cell.text}</button></td>`;
      }
      html += `</tr>`;
    }
    html += `</tbody></table>`;

    const container = document.getElementById("matrix-container");
    container.innerHTML = html;
    container.querySelectorAll(".matrix-cell").forEach(btn => {
      btn.addEventListener("click", () => {
        state.left = btn.dataset.left;
        state.right = btn.dataset.right;
        renderAll();
      });
    });
  }

  function computeLayout(states) {
    const n = states.length;
    const pos = {};
    if (n === 1) {
      pos[states[0]] = { x: 190, y: 118 };
    } else if (n === 2) {
      pos[states[0]] = { x: 110, y: 118 };
      pos[states[1]] = { x: 270, y: 118 };
    } else if (n === 3) {
      pos[states[0]] = { x: 85, y: 152 };
      pos[states[1]] = { x: 190, y: 60 };
      pos[states[2]] = { x: 295, y: 152 };
    } else if (n === 4) {
      const copy0 = states.filter(s => s.endsWith("__copy0"));
      const copy1 = states.filter(s => s.endsWith("__copy1"));
      if (copy0.length === 2 && copy1.length === 2) {
        pos[copy0[0]] = { x: 115, y: 68 };
        pos[copy0[1]] = { x: 265, y: 68 };
        pos[copy1[0]] = { x: 115, y: 168 };
        pos[copy1[1]] = { x: 265, y: 168 };
      } else {
        [[115, 68], [265, 68], [265, 168], [115, 168]].forEach((c, i) => { pos[states[i]] = { x: c[0], y: c[1] }; });
      }
    } else if (n === 6) {
      const copy0 = states.filter(s => s.endsWith("__copy0"));
      const copy1 = states.filter(s => s.endsWith("__copy1"));
      if (copy0.length === 3 && copy1.length === 3) {
        const xs = [72, 190, 308];
        copy0.forEach((s, i) => { pos[s] = { x: xs[i], y: 64 }; });
        copy1.forEach((s, i) => { pos[s] = { x: xs[i], y: 174 }; });
      } else {
        states.forEach((s, i) => {
          const angle = (2 * Math.PI * i) / n - Math.PI / 2;
          pos[s] = { x: 190 + 115 * Math.cos(angle), y: 118 + 75 * Math.sin(angle) };
        });
      }
    } else {
      states.forEach((s, i) => {
        const angle = (2 * Math.PI * i) / n - Math.PI / 2;
        pos[s] = { x: 190 + 115 * Math.cos(angle), y: 118 + 75 * Math.sin(angle) };
      });
    }
    return pos;
  }

  function shortNodeLabel(name) {
    return name.replace("__copy0", "·0").replace("__copy1", "·1").replace("renamed_", "r_");
  }

  function renderAutomatonSVG(containerId, machineObj, activeState, activeEdge, svgPrefix) {
    const m = state.graphMode === "minimal" ? machineObj.minimal : machineObj.raw;
    const rawToMinimal = state.graphMode === "minimal"
      ? Object.fromEntries(Object.keys(m.transitions).map(s => [s, s]))
      : machineObj.rawToMinimal;

    const states = reachableStates(m);
    const pos = computeLayout(states);
    const acc = new Set(m.accepting);
    const R = states.length >= 6 ? 21 : 24;

    let cx = 0, cy = 0;
    states.forEach(s => { cx += pos[s].x; cy += pos[s].y; });
    cx /= states.length;
    cy /= states.length;

    const edgeGroups = new Map();
    for (const s of states) {
      for (const a of [...m.alphabet].sort()) {
        const t = m.transitions[s][a];
        const key = s + "->" + t;
        if (!edgeGroups.has(key)) edgeGroups.set(key, { src: s, dst: t, symbols: [] });
        edgeGroups.get(key).symbols.push(a);
      }
    }

    const edgesSvg = [];
    for (const { src, dst, symbols } of edgeGroups.values()) {
      const label = symbols.join(",");
      const isHi = activeEdge && activeEdge.src === src && activeEdge.dst === dst && symbols.includes(activeEdge.symbol);
      const stroke = isHi ? "#172d31" : "#6b7d7c";
      const strokeWidth = isHi ? 2.6 : 1.5;
      const marker = isHi ? `url(#${svgPrefix}-arrow-active)` : `url(#${svgPrefix}-arrow)`;
      const opacity = isHi ? 1 : 0.78;

      if (src === dst) {
        const p = pos[src];
        let dx = p.x - cx, dy = p.y - cy;
        if (Math.hypot(dx, dy) < 1) { dx = 0; dy = -1; }
        const len = Math.hypot(dx, dy);
        const ux = dx / len, uy = dy / len, px = -uy, py = ux;
        const sx = p.x + (ux * 0.7 + px * 0.55) * R;
        const sy = p.y + (uy * 0.7 + py * 0.55) * R;
        const ex = p.x + (ux * 0.7 - px * 0.55) * (R + 3);
        const ey = p.y + (uy * 0.7 - py * 0.55) * (R + 3);
        const c1x = p.x + (ux * 2.3 + px * 1.4) * R;
        const c1y = p.y + (uy * 2.3 + py * 1.4) * R;
        const c2x = p.x + (ux * 2.3 - px * 1.4) * R;
        const c2y = p.y + (uy * 2.3 - py * 1.4) * R;
        const lx = p.x + ux * (R * 2.25);
        const ly = p.y + uy * (R * 2.25);
        edgesSvg.push(`
          <path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}"
            fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" opacity="${opacity}" marker-end="${marker}" />
          <rect x="${(lx - 13).toFixed(1)}" y="${(ly - 9).toFixed(1)}" width="26" height="17" rx="4" fill="#f5f3ed" opacity="0.94" />
          <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" class="svg-edge-label" fill="#172d31">${label}</text>
        `);
      } else {
        const p1 = pos[src], p2 = pos[dst];
        const dx = p2.x - p1.x, dy = p2.y - p1.y;
        const dist = Math.hypot(dx, dy);
        const ux = dx / dist, uy = dy / dist, nx = -uy, ny = ux;
        const curve = edgeGroups.has(dst + "->" + src) ? 24 : 8;
        const mx = (p1.x + p2.x) / 2 + nx * curve;
        const my = (p1.y + p2.y) / 2 + ny * curve;

        const sdx = mx - p1.x, sdy = my - p1.y, sdist = Math.hypot(sdx, sdy);
        const sx = p1.x + (sdx / sdist) * (R + 2);
        const sy = p1.y + (sdy / sdist) * (R + 2);

        const edx = p2.x - mx, edy = p2.y - my, edist = Math.hypot(edx, edy);
        const ex = p2.x - (edx / edist) * (R + 7);
        const ey = p2.y - (edy / edist) * (R + 7);

        const lx = 0.25 * sx + 0.5 * mx + 0.25 * ex;
        const ly = 0.25 * sy + 0.5 * my + 0.25 * ey;
        edgesSvg.push(`
          <path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}"
            fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" opacity="${opacity}" marker-end="${marker}" />
          <rect x="${(lx - 13).toFixed(1)}" y="${(ly - 9).toFixed(1)}" width="26" height="17" rx="4" fill="#f5f3ed" opacity="0.94" />
          <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" class="svg-edge-label" fill="#172d31">${label}</text>
        `);
      }
    }

    const sp = pos[m.start];
    const startArrow = `<line x1="${(sp.x - R - 26).toFixed(1)}" y1="${sp.y.toFixed(1)}" x2="${(sp.x - R - 6).toFixed(1)}" y2="${sp.y.toFixed(1)}" stroke="#172d31" stroke-width="1.8" marker-end="url(#${svgPrefix}-arrow-active)" />`;

    const nodesSvg = states.map(s => {
      const p = pos[s];
      const qName = rawToMinimal[s];
      const qColor = PALETTE[(Number(qName.slice(1)) || 0) % PALETTE.length];
      const isAcc = acc.has(s);
      const isActive = s === activeState;
      return `
        <g>
          ${isActive ? `<circle cx="${p.x}" cy="${p.y}" r="${R + 9}" fill="none" stroke="#172d31" stroke-width="2.4" stroke-dasharray="4 3" />` : ""}
          ${isAcc ? `<circle cx="${p.x}" cy="${p.y}" r="${R + 4.5}" fill="none" stroke="${qColor}" stroke-width="1.8" />` : ""}
          <circle cx="${p.x}" cy="${p.y}" r="${R}" fill="${isActive ? "#c3e667" : "#fffef9"}" stroke="${isActive ? "#172d31" : qColor}" stroke-width="${isActive ? 2.5 : 2}" />
          <text x="${p.x}" y="${p.y + (state.graphMode === "raw" ? 1 : 4)}" text-anchor="middle" class="svg-node-label" fill="#172d31">${shortNodeLabel(s)}</text>
          ${state.graphMode === "raw" ? `<text x="${p.x}" y="${p.y + 14}" text-anchor="middle" font-size="11" font-family="ui-monospace, monospace" fill="${qColor}" font-weight="700">${qName}</text>` : ""}
        </g>`;
    }).join("");

    document.getElementById(containerId).innerHTML = `
      <svg viewBox="0 0 380 236" role="img" aria-label="State transition diagram for ${m.name}">
        <defs>
          <marker id="${svgPrefix}-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#6b7d7c" />
          </marker>
          <marker id="${svgPrefix}-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#172d31" />
          </marker>
        </defs>
        ${edgesSvg.join("")}
        ${startArrow}
        ${nodesSvg}
      </svg>`;
  }

  function formatQuotientMap(machineObj) {
    const groups = {};
    for (const [rawState, qState] of Object.entries(machineObj.rawToMinimal)) {
      if (!groups[qState]) groups[qState] = [];
      groups[qState].push(rawState);
    }
    return "Quotient map: " + Object.keys(groups).sort().map(q => `${q} ← {${groups[q].join(", ")}}`).join(" · ");
  }

  function renderInspector() {
    const ma = MACHINES.get(state.left);
    const mb = MACHINES.get(state.right);
    const pair = PAIR_DATA.get(state.left + "|" + state.right);

    document.getElementById("pair-title").textContent = `${state.left} × ${state.right}`;
    const badge = document.getElementById("pair-badge");
    badge.textContent = pair.equivalent ? "≡ Equivalent" : "≠ Distinct";
    badge.className = "verdict-badge " + (pair.equivalent ? "verdict-eq" : "verdict-diff");

    document.getElementById("metric-witness").textContent = pair.witness === null
      ? "null (none)"
      : (pair.witness.length === 0 ? "[] (empty ε)" : JSON.stringify(pair.witness));
    document.getElementById("metric-agreement").textContent = `${pair.agreePct.toFixed(1)}% (${pair.agreeCount}/127)`;
    document.getElementById("metric-states").textContent = `A: ${ma.rawStateCount}→${ma.minStateCount} · B: ${mb.rawStateCount}→${mb.minStateCount}`;

    const relLabels = { SELF: "Same machine", ISO: "Isomorphic (renamed)", QUOT: "Quotient collapse", DIFF: "Distinct languages" };
    document.getElementById("metric-relation").textContent = relLabels[pair.relation];

    const expl = document.getElementById("pair-explanation");
    if (pair.relation === "SELF") {
      expl.textContent = `Comparing ${state.left} against itself (${ma.rawStateCount} reachable states, ${ma.minStateCount} minimal states in Equivalence Class C${ma.classId}). Click another cell to cross two different machines.`;
    } else if (pair.relation === "ISO") {
      expl.textContent = `Both machines have isomorphic state graphs (${ma.rawStateCount} states) and identical minimal DFAs (${ma.minStateCount} states). They differ only by state renaming—a pure relabeling control.`;
    } else if (pair.relation === "QUOT") {
      expl.textContent = `Behaviorally equivalent (both minimize to the exact same ${ma.minStateCount}-state canonical DFA in Class C${ma.classId}), yet their raw state realizations differ (${ma.rawStateCount} vs ${mb.rawStateCount} states). Identical input/output behavior does not establish identical internal structure.`;
    } else {
      const wDesc = pair.witness.length === 0 ? "the empty input ε" : `"${pair.witness.join("")}"`;
      const aOut = acceptsWord(ma.raw, pair.witness) ? "accepts" : "rejects";
      const bOut = acceptsWord(mb.raw, pair.witness) ? "accepts" : "rejects";
      expl.textContent = `Behaviorally distinct (Class C${ma.classId} vs Class C${mb.classId}). Shortest distinguishing witness is ${wDesc}: ${state.left} ${aOut} it while ${state.right} ${bOut} it. Over length 0–6 inputs they agree on ${pair.agreeCount}/127 strings (${pair.agreePct.toFixed(1)}%).`;
    }

    document.getElementById("btn-witness").disabled = pair.witness === null;
    renderTraceAndGraphs();
  }

  function renderTraceAndGraphs() {
    const ma = MACHINES.get(state.left);
    const mb = MACHINES.get(state.right);
    const inputEl = document.getElementById("trace-input");
    const errEl = document.getElementById("input-error");
    const valid = /^[01]{0,16}$/.test(state.input);

    errEl.hidden = valid;
    if (!valid) {
      errEl.textContent = "Enter up to 16 binary digits (0 or 1).";
      inputEl.setAttribute("aria-invalid", "true");
      return;
    }
    inputEl.removeAttribute("aria-invalid");

    if (state.step > state.input.length) state.step = state.input.length;
    if (state.step < 0) state.step = 0;

    const mA = state.graphMode === "minimal" ? ma.minimal : ma.raw;
    const mB = state.graphMode === "minimal" ? mb.minimal : mb.raw;
    const traceA = traceWord(mA, state.input);
    const traceB = traceWord(mB, state.input);

    const tape = document.getElementById("token-tape");
    const tokens = ["ε", ...state.input.split("")];
    tape.innerHTML = tokens.map((tok, idx) => {
      const cls = ["tape-btn"];
      if (traceA[idx].accepting !== traceB[idx].accepting) cls.push("diverge");
      if (idx === state.step) cls.push("current");
      return `<button type="button" data-step="${idx}" class="${cls.join(" ")}">${tok}</button>`;
    }).join("");
    tape.querySelectorAll(".tape-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.step = Number(btn.dataset.step);
        renderTraceAndGraphs();
      });
    });

    const curA = traceA[state.step];
    const curB = traceB[state.step];
    const curAgree = curA.accepting === curB.accepting;
    const prefixLabel = curA.prefix === "" ? "ε (empty)" : `"${curA.prefix}"`;
    const verdict = document.getElementById("trace-verdict");
    verdict.className = "trace-verdict " + (curAgree ? "match" : "diverge");
    verdict.textContent = `Step ${state.step}/${state.input.length} on ${prefixLabel} · A=${curA.state} (${curA.accepting ? "accept" : "reject"}) · B=${curB.state} (${curB.accepting ? "accept" : "reject"}) · ${curAgree ? "Outputs match" : "Outputs DIVERGE"}`;

    const edgeA = state.step > 0 ? { src: traceA[state.step - 1].state, dst: curA.state, symbol: curA.symbol } : null;
    const edgeB = state.step > 0 ? { src: traceB[state.step - 1].state, dst: curB.state, symbol: curB.symbol } : null;

    document.getElementById("graph-a-name").textContent = state.left;
    document.getElementById("graph-a-meta").textContent = state.graphMode === "minimal"
      ? `minimal (${ma.minStateCount} states)`
      : `raw (${ma.rawStateCount} states → min ${ma.minStateCount})`;
    document.getElementById("graph-a-mapping").textContent = formatQuotientMap(ma);

    document.getElementById("graph-b-name").textContent = state.right;
    document.getElementById("graph-b-meta").textContent = state.graphMode === "minimal"
      ? `minimal (${mb.minStateCount} states)`
      : `raw (${mb.rawStateCount} states → min ${mb.minStateCount})`;
    document.getElementById("graph-b-mapping").textContent = formatQuotientMap(mb);

    renderAutomatonSVG("graph-a", ma, curA.state, edgeA, "ga");
    renderAutomatonSVG("graph-b", mb, curB.state, edgeB, "gb");

    const rawTraceA = traceWord(ma.raw, state.input);
    const rawTraceB = traceWord(mb.raw, state.input);
    const tbody = document.getElementById("trace-table-body");
    tbody.innerHTML = rawTraceA.map((rowA, idx) => {
      const rowB = rawTraceB[idx];
      const agree = rowA.accepting === rowB.accepting;
      return `
        <tr data-step="${idx}" class="${idx === state.step ? "active-row" : ""}">
          <td>${idx}</td>
          <td>${rowA.prefix === "" ? "ε" : rowA.prefix}</td>
          <td>${rowA.state} <span class="muted-txt">(${ma.rawToMinimal[rowA.state]})</span></td>
          <td>${rowB.state} <span class="muted-txt">(${mb.rawToMinimal[rowB.state]})</span></td>
          <td>${rowA.accepting ? "ACC" : "REJ"} / ${rowB.accepting ? "ACC" : "REJ"}</td>
          <td class="${agree ? "ok-txt" : "err-txt"}">${agree ? "Match" : "Diverge"}</td>
        </tr>`;
    }).join("");
    tbody.querySelectorAll("tr").forEach(tr => {
      tr.addEventListener("click", () => {
        state.step = Number(tr.dataset.step);
        renderTraceAndGraphs();
      });
    });

    if (inputEl.value !== state.input) inputEl.value = state.input;
  }

  function renderAll() {
    renderClassStrip();
    renderMatrix();
    renderInspector();
  }

  document.querySelectorAll(".lens-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      state.lens = btn.dataset.lens;
      document.querySelectorAll(".lens-btn").forEach(b => b.classList.toggle("active", b === btn));
      renderMatrix();
    });
  });

  document.querySelectorAll(".order-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      state.order = btn.dataset.order;
      document.querySelectorAll(".order-btn").forEach(b => b.classList.toggle("active", b === btn));
      renderMatrix();
    });
  });

  document.querySelectorAll(".preset-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const [l, r] = btn.dataset.pair.split("|");
      state.left = l;
      state.right = r;
      const pair = PAIR_DATA.get(l + "|" + r);
      if (pair.witness !== null) {
        state.input = pair.witness.join("");
        state.step = state.input.length;
      }
      renderAll();
    });
  });

  document.getElementById("clear-class-filter").addEventListener("click", () => {
    state.classFilter = null;
    renderClassStrip();
    renderMatrix();
  });

  document.getElementById("trace-input").addEventListener("input", e => {
    state.input = e.target.value;
    state.step = state.input.length;
    renderTraceAndGraphs();
  });

  document.getElementById("btn-witness").addEventListener("click", () => {
    const pair = PAIR_DATA.get(state.left + "|" + state.right);
    if (pair.witness !== null) {
      state.input = pair.witness.join("");
      state.step = state.input.length;
      renderTraceAndGraphs();
    }
  });

  document.getElementById("btn-random").addEventListener("click", () => {
    const len = 3 + Math.floor(Math.random() * 6);
    let bits = "";
    for (let i = 0; i < len; i++) bits += Math.random() < 0.5 ? "0" : "1";
    state.input = bits;
    state.step = bits.length;
    renderTraceAndGraphs();
  });

  document.getElementById("step-prev").addEventListener("click", () => {
    state.step = Math.max(0, state.step - 1);
    renderTraceAndGraphs();
  });

  document.getElementById("step-next").addEventListener("click", () => {
    state.step = Math.min(state.input.length, state.step + 1);
    renderTraceAndGraphs();
  });

  document.getElementById("step-end").addEventListener("click", () => {
    state.step = state.input.length;
    renderTraceAndGraphs();
  });

  document.querySelectorAll(".graph-mode-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      state.graphMode = btn.id === "view-minimal" ? "minimal" : "raw";
      document.querySelectorAll(".graph-mode-btn").forEach(b => b.classList.toggle("active", b === btn));
      renderTraceAndGraphs();
    });
  });

  renderAll();
})();
