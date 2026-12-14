/*
 * Sorting Algorithms catalog: hash-routed single page over site/data.js.
 *   #/                catalog
 *   #/algo/<id>       one algorithm: variant, visualizer, code, benchmarks, counts
 *   #/coverage        algorithm x language matrix
 *   #/bench           benchmark heatmap
 *   #/viz             full-size visualizer
 * All text from data files is inserted with textContent / text nodes.
 */
(function () {
  "use strict";

  const DATA = window.SORTLAB_DATA;
  const C = window.SortLabCharts;
  const V = window.SortLabViz;
  const T = window.SortLabTrace;
  const S = window.SortLabSound;
  const app = document.getElementById("app");

  // ------------------------------------------------------------------ DOM helper

  function h(tag, props, ...children) {
    const el = document.createElement(tag);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v == null || v === false) continue;
        if (k === "class") el.className = v;
        else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
        else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? "" : v);
      }
    }
    for (const c of children.flat(Infinity)) {
      if (c == null || c === false) continue;
      el.append(c instanceof Node ? c : String(c));
    }
    return el;
  }

  // ------------------------------------------------------------------ theme

  const THEMES = ["auto", "light", "dark"];
  function applyTheme(theme) {
    if (theme === "auto") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
    const btn = document.getElementById("theme-toggle");
    if (btn) btn.textContent = `Theme: ${theme[0].toUpperCase()}${theme.slice(1)}`;
    window.dispatchEvent(new Event("sortlab:theme"));
  }
  let theme = "auto";
  try {
    theme = localStorage.getItem("sortlab-theme") || "auto";
  } catch (e) { /* storage may be unavailable on file:// */ }
  applyTheme(theme);
  document.getElementById("theme-toggle").addEventListener("click", () => {
    theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
    try {
      localStorage.setItem("sortlab-theme", theme);
    } catch (e) { /* ignore */ }
    applyTheme(theme);
  });

  if (!DATA) {
    app.append(h("div", { class: "card" },
      h("h1", null, "No data yet"),
      h("p", null, "site/data.js is missing. Generate it from the repository root:"),
      h("pre", { class: "code" }, "python tools/sortlab.py site")));
    return;
  }

  // ------------------------------------------------------------------ data

  const ALGOS = DATA.algorithms;
  const ALGO = Object.fromEntries(ALGOS.map((a) => [a.id, a]));
  const FAMILY = Object.fromEntries(DATA.families.map((f) => [f.id, f]));
  const LANGS = DATA.languages;
  const LANG = Object.fromEntries(LANGS.map((l) => [l.id, l]));
  const RESULTS = DATA.results;
  const DIST_NAMES = {
    random: "Random",
    sorted: "Sorted",
    reversed: "Reversed",
    "nearly-sorted": "Nearly sorted",
    "few-unique": "Few unique",
  };
  // Identity follows the language (its catalog color and marker), never its rank in a view.
  // There are 8 hues for more languages than that: entries sharing a hue differ in marker shape.
  const langColor = (id) => `var(--series-${LANG[id].color})`;
  // A second toolchain for another entry's files (C (Clang), Octave) shows that entry's source.
  const srcLang = (id) => (LANG[id] && LANG[id].sameSourceAs) || id;
  const hasSource = (lang, algo) => !!(DATA.sources[srcLang(lang)] && DATA.sources[srcLang(lang)][algo]);

  const key = (...parts) => parts.join("|");
  const timing = new Map();
  const skipped = new Map();
  const counts = new Map();
  const sizeSet = new Set();
  if (RESULTS) {
    for (const t of RESULTS.timings) {
      timing.set(key(t.lang, t.algo, t.dist, t.n), t);
      sizeSet.add(t.n);
    }
    for (const s of RESULTS.skipped) skipped.set(key(s.lang, s.algo, s.dist, s.n), s.reason);
    for (const c of RESULTS.counts) {
      counts.set(key(c.algo, c.dist, c.n), c.counts);
      sizeSet.add(c.n);
    }
  }
  const SIZES = [...sizeSet].sort((a, b) => a - b);
  const DISTS = DATA.distributions;
  const BELOW_RESOLUTION = "below timer resolution";
  const formatTime = (ns) => (ns > 0 ? C.formatDuration(ns) : "≈ 0");

  // ------------------------------------------------------------------ small pieces

  // The built-in baseline is a different algorithm per language: its properties vary.
  const VARIES = () => h("span", { class: "muted" }, "Varies");
  const animatable = (a) => !!T.ALGORITHMS[a.id];

  function complexity(expr) {
    if (expr === "varies") return VARIES();
    const span = h("span", { class: "cx" }, "O(");
    const re = /\^([0-9.]+|[a-z])/g;
    let last = 0;
    let m;
    while ((m = re.exec(expr))) {
      span.append(expr.slice(last, m.index), h("sup", null, m[1]));
      last = re.lastIndex;
    }
    span.append(expr.slice(last), ")");
    return span;
  }

  function yesNo(v) {
    if (v == null) return VARIES();
    return h("span", { class: v ? "yes" : "no" }, v ? "Yes" : "No");
  }

  function langDot(langId, present) {
    return h("i", { class: "dot", title: `${LANG[langId].name}${present ? "" : " (missing)"}` },
      C.markerIcon(LANG[langId].marker, langColor(langId), { hollow: !present }));
  }

  function segmented(options, value, onChange, label) {
    const group = h("div", { class: "segmented", role: "group", "aria-label": label });
    for (const opt of options) {
      group.append(h("button", {
        type: "button",
        "aria-pressed": String(opt.id === value),
        onclick: () => {
          for (const b of group.children) b.setAttribute("aria-pressed", "false");
          group.children[options.indexOf(opt)].setAttribute("aria-pressed", "true");
          onChange(opt.id);
        },
      }, opt.name));
    }
    return group;
  }

  function select(options, value, onChange, label) {
    return h("select", { "aria-label": label, onchange: (e) => onChange(e.target.value) },
      options.map((o) => h("option", { value: o.id, selected: String(o.id) === String(value) }, o.name)));
  }

  function noResults() {
    return h("p", { class: "notice" },
      "No benchmark results yet. Run ",
      h("code", null, "python tools/sortlab.py bench --quick"),
      " and then ",
      h("code", null, "python tools/sortlab.py site"),
      ".");
  }

  function dedent(code) {
    const lines = code.split("\n");
    const rest = lines.slice(1).filter((l) => l.trim());
    const indent = Math.min(...rest.map((l) => l.match(/^ */)[0].length));
    return [lines[0], ...lines.slice(1).map((l) => l.slice(Math.min(indent, l.length - l.trimStart().length)))].join("\n");
  }

  // ------------------------------------------------------------------ router

  let cleanup = [];
  function onCleanup(fn) {
    cleanup.push(fn);
  }
  function onResize(fn) {
    let timer = 0;
    const handler = () => {
      clearTimeout(timer);
      timer = setTimeout(fn, 120);
    };
    window.addEventListener("resize", handler);
    onCleanup(() => window.removeEventListener("resize", handler));
  }

  function route() {
    cleanup.forEach((fn) => fn());
    cleanup = [];
    C.tooltip.hide();
    const hash = location.hash.replace(/^#/, "") || "/";
    const [path, query] = hash.split("?");
    const params = new URLSearchParams(query || "");
    const parts = path.split("/").filter(Boolean);
    app.textContent = "";
    const section = parts[0] || "catalog";
    for (const a of document.querySelectorAll(".topbar nav a")) {
      a.classList.toggle("active", a.dataset.section === (section === "algo" ? "catalog" : section));
    }
    if (!parts.length) catalogView();
    else if (parts[0] === "algo" && ALGO[parts[1]]) algoView(ALGO[parts[1]], params);
    else if (parts[0] === "coverage") coverageView();
    else if (parts[0] === "bench") benchView(params);
    else if (parts[0] === "viz") vizView(params);
    else app.append(h("p", { class: "notice" }, "Page not found. ", h("a", { href: "#/" }, "Back to the catalog")));
    window.scrollTo(0, 0);
  }

  // ------------------------------------------------------------------ catalog

  function catalogView() {
    const implCount = Object.values(DATA.sources).reduce((sum, m) => sum + Object.keys(m).length, 0);
    app.append(
      h("h1", null, "Sorting algorithms"),
      h("p", { class: "lead" },
        `${ALGOS.length} algorithms in ${LANGS.length} languages, ${implCount} implementations. ` +
        "Every implementation follows the pinned variant in algorithms.json and passes the shared tests in tests/cases.json."));

    const state = { q: "", family: "all", kind: "all", stable: false, inPlace: false };
    const tbody = h("tbody");
    const count = h("span", { class: "muted small" });

    const filters = h("div", { class: "filters" },
      h("input", { type: "search", placeholder: "Search algorithms", "aria-label": "Search algorithms",
        oninput: (e) => { state.q = e.target.value.toLowerCase(); render(); } }),
      select([{ id: "all", name: "All families" }, ...DATA.families], "all",
        (v) => { state.family = v; render(); }, "Family"),
      select([{ id: "all", name: "Comparison and distribution" }, { id: "comparison", name: "Comparison sorts" },
        { id: "distribution", name: "Non-comparison sorts" }], "all", (v) => { state.kind = v; render(); }, "Kind"),
      h("label", null, h("input", { type: "checkbox", onchange: (e) => { state.stable = e.target.checked; render(); } }), "Stable"),
      h("label", null, h("input", { type: "checkbox", onchange: (e) => { state.inPlace = e.target.checked; render(); } }), "In place"),
      count);

    function render() {
      tbody.textContent = "";
      const rows = ALGOS.filter((a) =>
        (!state.q || a.name.toLowerCase().includes(state.q) || a.summary.toLowerCase().includes(state.q)) &&
        (state.family === "all" || a.family === state.family) &&
        (state.kind === "all" || (state.kind === "comparison") === a.comparison) &&
        (!state.stable || a.stable) && (!state.inPlace || a.inPlace));
      for (const a of rows) {
        const present = LANGS.filter((l) => hasSource(l.id, a.id)).length;
        tbody.append(h("tr", { class: "clickable", onclick: () => { location.hash = `#/algo/${a.id}`; } },
          h("td", null, h("a", { href: `#/algo/${a.id}` }, a.name), h("div", { class: "muted small" }, a.summary)),
          h("td", null, h("span", { class: "tag" }, FAMILY[a.family].name)),
          h("td", null, complexity(a.time.best)),
          h("td", null, complexity(a.time.average)),
          h("td", null, complexity(a.time.worst)),
          h("td", null, complexity(a.space)),
          h("td", null, yesNo(a.stable)),
          h("td", null, yesNo(a.inPlace)),
          h("td", { class: "langs", title: `${present} of ${LANGS.length} languages` },
            LANGS.map((l) => langDot(l.id, hasSource(l.id, a.id))))));
      }
      count.textContent = `${rows.length} of ${ALGOS.length}`;
    }

    app.append(h("div", { class: "card" }, filters,
      h("div", { class: "table-wrap" }, h("table", null,
        h("thead", null, h("tr", null,
          ["Algorithm", "Family", "Best", "Average", "Worst", "Space", "Stable", "In place", "Languages"]
            .map((t) => h("th", null, t)))),
        tbody))));
    render();
  }

  // ------------------------------------------------------------------ visualizer

  const VIZ_SIZES = [16, 32, 64, 128, 256, 512, 1024, 2048];
  const COUNT_FIELDS = [
    ["comparisons", "Comparisons"],
    ["swaps", "Swaps"],
    ["reads", "Array reads"],
    ["writes", "Array writes"],
    ["auxReads", "Buffer reads"],
    ["auxWrites", "Buffer writes"],
  ];

  function buildVisualizer({ algoId, chooser }) {
    const state = { algo: algoId || ALGOS[0].id, n: 128, dist: "random", seed: 1 };
    const canvas = h("canvas", { role: "img", "aria-label": "Sorting animation" });
    const errorEl = h("div", { class: "viz-error", hidden: true });
    const stage = h("div", { class: "viz-stage" }, canvas, errorEl);
    const bar = h("div");
    const status = h("span", { class: "muted small" });
    const values = {};
    const tiles = COUNT_FIELDS.map(([k, label]) => {
      values[k] = h("div", { class: "value tabular" }, "0");
      return h("div", { class: "stat" }, h("div", { class: "label" }, label), values[k]);
    });
    const playBtn = h("button", { type: "button", class: "primary", onclick: () => player.toggle() }, "Play");

    const player = new V.Player(canvas, (st) => {
      playBtn.textContent = st.playing ? "Pause" : st.done ? "Replay" : "Play";
      bar.style.width = `${st.total ? (100 * st.k) / st.total : 0}%`;
      for (const [k] of COUNT_FIELDS) values[k].textContent = C.formatInt(st.counts[k]);
      status.textContent = st.error ? "" : `${C.formatInt(st.k)} / ${C.formatInt(st.total)} recorded operations`;
      errorEl.hidden = !st.error;
      errorEl.textContent = st.error || "";
    });
    onCleanup(() => player.destroy());

    const load = () => player.load(state.algo, V.makeInput(state.dist, state.n, state.seed));
    const speedLabel = h("span", { class: "small" });
    const setSpeed = (s) => {
      player.opsPerSecond = Math.round(10 ** (1 + (s / 100) * 5));
      speedLabel.textContent = `${C.formatCompact(player.opsPerSecond)} ops/s`;
    };

    const controls = h("div", { class: "viz-controls" },
      chooser ? select(ALGOS.filter(animatable).map((a) => ({ id: a.id, name: a.name })), state.algo,
        (v) => { state.algo = v; load(); }, "Algorithm") : null,
      h("span", { class: "group" }, "n",
        select(VIZ_SIZES.map((n) => ({ id: n, name: String(n) })), state.n,
          (v) => { state.n = Number(v); load(); }, "Number of elements")),
      select(DISTS.map((d) => ({ id: d, name: DIST_NAMES[d] || d })), state.dist,
        (v) => { state.dist = v; load(); }, "Input distribution"),
      segmented(V.MODES, "bars", (m) => player.setMode(m), "View"));

    const speed = h("input", { type: "range", min: 0, max: 100, value: 32, "aria-label": "Speed",
      oninput: (e) => setSpeed(Number(e.target.value)) });

    // Sound: each touched element plays a tone pitched by its value. Off by default, remembered.
    // Optional: without sound.js (or Web Audio) the controls are left out.
    let soundControls = null;
    if (S && S.supported) {
      const soundBtn = h("button", { type: "button", class: "sound-toggle",
        onclick: () => { S.setEnabled(!S.enabled); syncSound(); } });
      const volume = h("input", { type: "range", min: 0, max: 100, value: Math.round(S.volume * 100),
        "aria-label": "Volume", class: "volume", oninput: (e) => S.setVolume(Number(e.target.value) / 100) });
      const syncSound = () => {
        soundBtn.textContent = S.enabled ? "Sound on" : "Sound off";
        soundBtn.setAttribute("aria-pressed", String(S.enabled));
        volume.disabled = !S.enabled;
      };
      syncSound();
      soundControls = h("span", { class: "group" }, soundBtn, volume);
    }

    const transport = h("div", { class: "viz-controls" },
      playBtn,
      h("button", { type: "button", onclick: () => player.step() }, "Step"),
      h("button", { type: "button", onclick: () => player.finish() }, "Finish"),
      h("button", { type: "button", onclick: () => player.reset() }, "Reset"),
      h("button", { type: "button", onclick: () => { state.seed++; load(); } }, "New input"),
      h("span", { class: "group" }, "Speed", speed, speedLabel),
      soundControls,
      status);
    setSpeed(32);

    const legend = h("div", { class: "viz-legend" },
      [["--viz-compare", "Compare"], ["--viz-write", "Write / swap"], ["--viz-read", "Read"], ["--viz-done", "Sorted check"]]
        .map(([v, label]) => h("span", null, h("i", { class: "swatch", style: { background: `var(${v})` } }), label)),
      h("span", null, "Color bars, spiral, circle, chords, ring and mesh color each element by its value, from red (smallest) to violet (largest). In them the element being touched turns black (white in dark mode); ring marks it with an arc outside the ring instead."),
      h("span", null, "With sound on, every element the animation touches plays a tone, higher for larger values."));

    const root = h("div", null, controls, transport, stage, h("div", { class: "progress" }, bar),
      h("div", { class: "stats" }, tiles), legend,
      h("p", { class: "muted small", style: { marginTop: "0.6rem" } },
        "Counts come from the instrumented reference in site/js/algorithms.js, which runs under the same shared tests as every language."));
    load();
    return root;
  }

  function vizView(params) {
    const asked = ALGO[params.get("algo")];
    const algo = asked && animatable(asked) ? asked.id : "quick-sort-hoare";
    app.append(h("h1", null, "Visualizer"),
      h("p", { class: "lead" }, "Watch any algorithm run on a generated input, one recorded operation at a time."),
      h("div", { class: "card" }, buildVisualizer({ algoId: algo, chooser: true })));
  }

  // ------------------------------------------------------------------ algorithm page

  function algoView(a, params) {
    const tags = a.baseline ? [FAMILY[a.family].name, "Baseline", "A different algorithm in each language"] : [
      FAMILY[a.family].name,
      a.comparison ? "Comparison sort" : "Non-comparison sort",
      a.stable ? "Stable" : "Not stable",
      a.inPlace ? "In place" : "Uses extra memory",
      a.adaptive ? "Adaptive" : null,
    ].filter(Boolean);

    app.append(...[
      h("p", { class: "small" }, h("a", { href: "#/" }, "← Catalog")),
      h("h1", null, a.name),
      h("p", null, tags.map((t) => [h("span", { class: "tag" }, t), " "])),
      h("p", { class: "lead" }, a.summary),
      h("div", { class: "stats", style: { marginBottom: "1.25rem" } },
        [["Best", a.time.best], ["Average", a.time.average], ["Worst", a.time.worst], ["Extra space", a.space]]
          .map(([label, v]) => h("div", { class: "stat" }, h("div", { class: "label" }, label),
            h("div", { class: "value" }, complexity(v))))),
      a.baseline ? h("div", { class: "card" },
        h("h2", null, "What each language calls"),
        h("p", { class: "variant" }, a.variant),
        h("p", { class: "muted small" },
          "Not one algorithm, so there is nothing to animate or count. Compare these timings with the other sorts of the same language, not across languages."))
        : h("div", { class: "card" },
          h("h2", null, "Pinned variant"),
          h("p", { class: "variant" }, a.variant),
          h("p", { class: "muted small" }, "Every language implements exactly this, so timings and counts compare like with like.")),
      animatable(a) ? h("div", { class: "card" }, h("h2", null, "Visualizer"), buildVisualizer({ algoId: a.id, chooser: false })) : null,
    ].filter(Boolean));

    // code
    const tabs = LANGS.filter((l) => !l.sameSourceAs && hasSource(l.id, a.id)).map((l) => ({
      id: l.id, name: l.name, path: DATA.sources[l.id][a.id].path, code: DATA.sources[l.id][a.id].code,
      alsoAs: LANGS.filter((v) => v.sameSourceAs === l.id).map((v) => v.name),
    }));
    if (T.ALGORITHMS[a.id]) {
      tabs.push({ id: "reference", name: "Instrumented reference", path: "site/js/algorithms.js",
        code: dedent(T.ALGORITHMS[a.id].toString()) });
    }
    const codeHead = h("div", { class: "code-head" });
    const pre = h("pre", { class: "code" });
    const tabBar = h("div", { class: "tabs", role: "tablist" });
    function showTab(id) {
      const tab = tabs.find((t) => t.id === id) || tabs[0];
      for (const b of tabBar.children) b.setAttribute("aria-selected", String(b.dataset.id === tab.id));
      codeHead.textContent = "";
      const copy = h("button", { type: "button", onclick: async () => {
        try {
          await navigator.clipboard.writeText(tab.code);
          copy.textContent = "Copied";
        } catch (e) {
          copy.textContent = "Copy failed";
        }
        setTimeout(() => { copy.textContent = "Copy"; }, 1500);
      } }, "Copy");
      codeHead.append(h("span", { class: "mono small muted" }, tab.path,
        tab.alsoAs && tab.alsoAs.length ? h("span", { class: "also-as" }, ` · also run as ${tab.alsoAs.join(", ")}`) : null), copy);
      pre.textContent = tab.code;
    }
    for (const t of tabs) {
      const b = h("button", { type: "button", role: "tab", onclick: () => showTab(t.id) },
        t.id !== "reference" ? langDot(t.id, true) : null, t.name);
      b.dataset.id = t.id;
      tabBar.append(b);
    }
    app.append(h("div", { class: "card" }, h("h2", null, "Implementations"), tabBar, codeHead, pre));
    if (tabs.length) showTab(params.get("lang") ? srcLang(params.get("lang")) : tabs[0].id);

    // benchmarks + counts share one distribution selector
    const benchCard = h("div", { class: "card" });
    app.append(benchCard);
    if (!RESULTS) {
      benchCard.append(h("h2", null, "Benchmarks"), noResults());
      return;
    }
    let dist = "random";
    const chartEl = h("div");
    const timingTable = h("div", { class: "table-wrap" });
    const countsEl = h("div", { class: "table-wrap" });

    function drawChart() {
      const series = LANGS.map((l) => ({
        name: l.name,
        color: langColor(l.id),
        marker: l.marker,
        missingText: "skipped",
        points: SIZES.map((n) => timing.get(key(l.id, a.id, dist, n)))
          .filter(Boolean).map((t) => ({ x: t.n, y: t.medianNs })),
      }));
      C.lineChart(chartEl, {
        series,
        xValues: SIZES,
        formatX: (n) => C.formatCompact(n),
        formatY: C.formatDuration,
        xTitle: "Input size n (log scale)",
        yTitle: "Median time (log scale)",
        tooltipTitle: (n) => `n = ${C.formatInt(n)} · ${DIST_NAMES[dist]}`,
        ariaLabel: `Median time of ${a.name} by input size, one line per language`,
        emptyText: "No timings for this distribution.",
      });
    }

    function drawTables() {
      timingTable.textContent = "";
      timingTable.append(h("table", null,
        h("thead", null, h("tr", null, h("th", null, "Language"), SIZES.map((n) => h("th", { class: "num" }, `n = ${C.formatInt(n)}`)))),
        h("tbody", null, LANGS.map((l) => h("tr", null, h("td", null, langDot(l.id, true), l.name),
          SIZES.map((n) => {
            const t = timing.get(key(l.id, a.id, dist, n));
            const why = skipped.get(key(l.id, a.id, dist, n));
            const title = why || (t && t.medianNs <= 0 ? BELOW_RESOLUTION : null);
            return h("td", { class: "num", title }, t ? formatTime(t.medianNs) : why ? "skipped" : "–");
          }))))));
      countsEl.textContent = "";
      const sizes = SIZES.filter((n) => counts.has(key(a.id, dist, n)));
      if (!sizes.length) {
        countsEl.append(h("p", { class: "notice" }, "No operation counts for this distribution."));
        return;
      }
      countsEl.append(h("table", null,
        h("thead", null, h("tr", null, h("th", { class: "num" }, "n"), COUNT_FIELDS.map(([, label]) => h("th", { class: "num" }, label)))),
        h("tbody", null, sizes.map((n) => {
          const c = counts.get(key(a.id, dist, n));
          return h("tr", null, h("td", { class: "num" }, C.formatInt(n)),
            COUNT_FIELDS.map(([k]) => h("td", { class: "num" }, C.formatInt(c[k]))));
        }))));
    }

    const distPicker = segmented(DISTS.map((d) => ({ id: d, name: DIST_NAMES[d] || d })), dist,
      (d) => { dist = d; drawChart(); drawTables(); }, "Input distribution");
    benchCard.append(
      h("h2", null, "Benchmarks"),
      h("div", { class: "filters" }, distPicker),
      h("p", { class: "muted small" },
        `Median of ${RESULTS.config.repeats} timed runs per point on the same generated input. `,
        h("a", { href: "#/bench" }, "Machine and toolchains")),
      chartEl,
      h("details", { class: "table-view" }, h("summary", null, "Table view"), timingTable));
    if (!a.baseline) {
      app.append(h("div", { class: "card" },
        h("h2", null, "Operation counts"),
        h("p", { class: "muted small" },
          "Deterministic and language-independent: measured once with the instrumented reference on the benchmark inputs. A swap counts as two reads and two writes."),
        countsEl));
    }
    app.append(growthCard(a));
    drawChart();
    drawTables();
    onResize(drawChart);
  }

  // ------------------------------------------------------------------ measured growth

  // k in v ~ n^k between two sizes, or null when either value is not positive.
  const exponent = (n1, v1, n2, v2) => (v1 > 0 && v2 > 0 ? Math.log(v2 / v1) / Math.log(n2 / n1) : null);
  const median = (xs) => {
    const s = [...xs].sort((x, y) => x - y);
    const m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  const MIN_GROWTH_N = 1000; // smaller sizes are dominated by fixed costs and timer resolution

  function growthValue(k, title) {
    if (k == null) return h("td", { class: "num muted", title }, "–");
    return h("td", { class: "num tabular", title }, "n", h("sup", null, k.toFixed(2)));
  }

  function countGrowth(a, dist, field) {
    const sizes = SIZES.filter((n) => n >= MIN_GROWTH_N && counts.has(key(a.id, dist, n)));
    if (sizes.length < 2) return growthValue(null, "not enough sizes");
    const [n1, n2] = sizes.slice(-2);
    const v1 = counts.get(key(a.id, dist, n1))[field];
    const v2 = counts.get(key(a.id, dist, n2))[field];
    return growthValue(exponent(n1, v1, n2, v2),
      `${C.formatInt(v1)} at n = ${C.formatInt(n1)}, ${C.formatInt(v2)} at n = ${C.formatInt(n2)}`);
  }

  function timeGrowth(a, dist) {
    const per = [];
    for (const l of LANGS) {
      const ts = SIZES.filter((n) => n >= MIN_GROWTH_N)
        .map((n) => timing.get(key(l.id, a.id, dist, n))).filter((t) => t && t.medianNs > 0);
      if (ts.length < 2) continue;
      const [t1, t2] = ts.slice(-2);
      per.push({ lang: l, k: exponent(t1.n, t1.medianNs, t2.n, t2.medianNs) });
    }
    if (!per.length) return growthValue(null, "no language was timed at two sizes of 1,000 or more");
    per.sort((x, y) => x.k - y.k);
    return growthValue(median(per.map((p) => p.k)),
      `Median of ${per.length} languages: ` + per.map((p) => `${p.lang.name} ${p.k.toFixed(2)}`).join(", "));
  }

  function growthCard(a) {
    const card = h("div", { class: "card" }, h("h2", null, "Measured growth"));
    if (!RESULTS) return card;
    const cols = a.baseline ? [] : [["comparisons", "Comparisons"], ["writes", "Array writes"]];
    card.append(
      h("p", { class: "muted small" },
        "How fast the work grows with n, measured between the two largest sizes from 1,000 up: an exponent k means n to the power k, so about 1 is linear, a little over 1 is n log n, and 2 is quadratic. " +
        (a.baseline ? "" : "Counts are exact; ") +
        "time is the median over the languages timed at both sizes (hover for each language)."),
      h("div", { class: "table-wrap" }, h("table", { class: "growth" },
        h("thead", null, h("tr", null, h("th", null, "Input"),
          cols.map(([, label]) => h("th", { class: "num" }, label)), h("th", { class: "num" }, "Time"))),
        h("tbody", null, DISTS.map((d) => h("tr", null,
          h("td", null, DIST_NAMES[d] || d),
          cols.map(([field]) => countGrowth(a, d, field)),
          timeGrowth(a, d)))))));
    return card;
  }

  // ------------------------------------------------------------------ coverage

  function coverageView() {
    const perLang = Object.fromEntries(LANGS.map((l) => [l.id, ALGOS.filter((a) => hasSource(l.id, a.id)).length]));
    app.append(
      h("h1", null, "Coverage"),
      h("p", { class: "lead" },
        "Which algorithm exists in which language. Adding a language is one folder under impl/ with a runner that follows the contract, plus one entry in languages.json."),
      h("div", { class: "card" }, h("div", { class: "table-wrap" }, h("table", { class: "coverage" },
        h("thead", null, h("tr", null, h("th", null, "Algorithm"),
          LANGS.map((l) => h("th", null, langDot(l.id, true), l.name)), h("th", null, "Total"))),
        h("tbody", null, ALGOS.map((a) => {
          const have = LANGS.filter((l) => hasSource(l.id, a.id)).length;
          return h("tr", null, h("td", null, h("a", { href: `#/algo/${a.id}` }, a.name)),
            LANGS.map((l) => hasSource(l.id, a.id)
              ? h("td", { class: "have" }, h("a", { href: `#/algo/${a.id}?lang=${l.id}`, title: DATA.sources[srcLang(l.id)][a.id].path }, "✓"))
              : h("td", { class: "muted" }, "–")),
            h("td", null, `${have} / ${LANGS.length}`));
        })),
        h("tfoot", null, h("tr", null, h("th", null, "Total"),
          LANGS.map((l) => h("th", null, `${perLang[l.id]} / ${ALGOS.length}`)), h("th", null, "")))))));
  }

  // ------------------------------------------------------------------ benchmarks

  function benchView(params) {
    app.append(h("h1", null, "Benchmarks"));
    if (!RESULTS) {
      app.append(noResults());
      return;
    }
    const cfg = RESULTS.config;
    let dist = DISTS.includes(params.get("dist")) ? params.get("dist") : "random";
    let n = SIZES.includes(Number(params.get("n"))) ? Number(params.get("n"))
      : SIZES.includes(10000) ? 10000 : SIZES[SIZES.length - 1];

    app.append(h("p", { class: "lead" },
      `Median of ${cfg.repeats} timed runs after ${cfg.warmups} warm-up run per cell; every language sorts the same generated input. ` +
      "Darker means slower. Timings depend on the machine, compiler and flags listed below."));

    const gridEl = h("div", { class: "table-wrap" });
    const rampEl = h("div", { class: "ramp" });
    const filters = h("div", { class: "filters" },
      segmented(DISTS.map((d) => ({ id: d, name: DIST_NAMES[d] || d })), dist, (d) => { dist = d; draw(); }, "Input distribution"),
      h("span", { class: "group muted" }, "n ",
        select(SIZES.map((s) => ({ id: s, name: C.formatInt(s) })), n, (v) => { n = Number(v); draw(); }, "Input size")));

    function draw() {
      const cells = [];
      for (const a of ALGOS) for (const l of LANGS) {
        const t = timing.get(key(l.id, a.id, dist, n));
        if (t && t.medianNs > 0) cells.push(Math.log10(t.medianNs));
      }
      const lo = Math.min(...cells);
      const hi = Math.max(...cells);
      const scale = (ns) => (hi > lo ? (Math.log10(ns) - lo) / (hi - lo) : 0.5);
      gridEl.textContent = "";
      gridEl.append(h("table", { class: "heatmap" },
        h("thead", null, h("tr", null, h("th", null, "Algorithm"),
          LANGS.map((l) => h("th", { class: "num" }, langDot(l.id, true), l.name)))),
        h("tbody", null, ALGOS.map((a) => h("tr", null,
          h("td", null, h("a", { href: `#/algo/${a.id}` }, a.name)),
          LANGS.map((l) => {
            const t = timing.get(key(l.id, a.id, dist, n));
            const why = skipped.get(key(l.id, a.id, dist, n));
            if (!t) {
              return h("td", { class: "cell empty", title: why || "not measured" }, why ? "skipped" : "–");
            }
            if (t.medianNs <= 0) return h("td", { class: "cell empty", title: BELOW_RESOLUTION }, "≈ 0");
            const color = C.rampColor(scale(t.medianNs));
            const td = h("td", { class: "cell", tabindex: 0, style: { background: color.fill, color: color.text } },
              C.formatDuration(t.medianNs));
            const show = (x, y) => C.tooltip.show(x, y, `${a.name} · ${LANG[l.id].name}`, [
              { value: C.formatDuration(t.medianNs), label: "median", color: langColor(l.id), marker: l.marker },
              { value: t.ns.map(C.formatDuration).join(", "), label: "runs" },
              { value: `${DIST_NAMES[dist]}, n = ${C.formatInt(n)}`, label: "" },
            ]);
            td.addEventListener("pointermove", (e) => show(e.clientX, e.clientY));
            td.addEventListener("pointerleave", () => C.tooltip.hide());
            td.addEventListener("focus", () => {
              const r = td.getBoundingClientRect();
              show(r.right, r.bottom);
            });
            td.addEventListener("blur", () => C.tooltip.hide());
            return td;
          }))))));
      rampEl.textContent = "";
      if (cells.length) {
        rampEl.append(C.formatDuration(10 ** lo),
          h("span", { class: "bar", style: { background: `linear-gradient(90deg, ${C.RAMP.join(", ")})` } }),
          C.formatDuration(10 ** hi), h("span", null, "(log scale)"));
      }
      history.replaceState(null, "", `#/bench?dist=${dist}&n=${n}`);
    }

    app.append(h("div", { class: "card" }, filters, gridEl, rampEl));
    draw();

    const m = RESULTS.machine || {};
    const tc = RESULTS.toolchains || {};
    app.append(h("div", { class: "grid-2" },
      h("div", { class: "card" }, h("h2", null, "Machine"),
        h("table", null, h("tbody", null,
          [["CPU", m.cpu], ["Cores (logical)", m.logicalCores], ["Benchmarks ran on", m.benchmarkCores],
            ["OS", m.os], ["Architecture", m.arch],
            ["Generated", RESULTS.generated], ["Input seed", cfg.seed], ["Sizes", cfg.sizes.map(C.formatInt).join(", ")],
            ["Time budget", `${cfg.budgetSeconds} s per run (larger sizes predicted to exceed it are skipped)`]]
            .map(([k, v]) => h("tr", null, h("th", null, k), h("td", null, v == null ? "–" : String(v))))))),
      h("div", { class: "card" }, h("h2", null, "Toolchains"),
        h("table", null, h("tbody", null,
          LANGS.map((l) => h("tr", null, h("th", null, langDot(l.id, true), l.name),
            h("td", null, tc[l.id] ? tc[l.id].version : "not measured",
              tc[l.id] && tc[l.id].flags ? h("div", { class: "mono small muted" }, tc[l.id].flags) : null))))))));
  }

  window.addEventListener("hashchange", route);
  route();
})();
