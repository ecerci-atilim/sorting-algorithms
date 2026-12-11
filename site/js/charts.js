/*
 * Small dependency-free chart helpers: a log-log line chart with a crosshair
 * tooltip, a shared tooltip, number formatting and the sequential ramp.
 * Every label is inserted with textContent (names come from data files).
 */
(function (root) {
  "use strict";

  const SVGNS = "http://www.w3.org/2000/svg";

  function svgEl(tag, attrs = {}, style = {}) {
    const el = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    Object.assign(el.style, style);
    return el;
  }

  // ------------------------------------------------------------------ markers

  // A series is identified by hue x shape: there are 8 hues, and entries that
  // share one (a second toolchain for the same source, or a close relative)
  // differ in marker shape. Each shape fits an 11px box centred on (x, y).
  const MARKERS = {
    circle: (x, y) => `M${x - 4.5},${y}a4.5,4.5 0 1,0 9,0a4.5,4.5 0 1,0 -9,0Z`,
    diamond: (x, y) => `M${x},${y - 5.5}L${x + 5.5},${y}L${x},${y + 5.5}L${x - 5.5},${y}Z`,
    triangle: (x, y) => `M${x},${y - 5}L${x + 5.5},${y + 4.5}L${x - 5.5},${y + 4.5}Z`,
  };

  function markerPath(shape, x, y) {
    return (MARKERS[shape] || MARKERS.circle)(x, y);
  }

  /** The marker drawn at 12 x 12 for keys in legends, tooltips and tables. hollow: outline only. */
  function markerIcon(shape, color, opts = {}) {
    const svg = svgEl("svg", { width: 12, height: 12, viewBox: "0 0 12 12", "aria-hidden": "true",
      class: opts.className || "marker" });
    svg.appendChild(svgEl("path", { d: markerPath(shape, 6, 6) }, opts.hollow
      ? { fill: "none", stroke: "var(--axis)", strokeWidth: "1.5" }
      : { fill: color }));
    return svg;
  }

  /** A legend key: a short line through the marker. */
  function legendKey(shape, color) {
    const svg = svgEl("svg", { width: 24, height: 12, viewBox: "0 0 24 12", "aria-hidden": "true", class: "key" });
    svg.appendChild(svgEl("line", { x1: 0, x2: 24, y1: 6, y2: 6, "stroke-width": 2 }, { stroke: color }));
    svg.appendChild(svgEl("path", { d: markerPath(shape, 12, 6) }, { fill: color }));
    return svg;
  }

  // ------------------------------------------------------------------ formatting

  function trim(v) {
    const s = v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2);
    return s.includes(".") ? s.replace(/\.?0+$/, "") : s;
  }

  function formatDuration(ns) {
    if (ns == null || !isFinite(ns)) return "–";
    if (ns >= 1e9) return `${trim(ns / 1e9)} s`;
    if (ns >= 1e6) return `${trim(ns / 1e6)} ms`;
    if (ns >= 1e3) return `${trim(ns / 1e3)} µs`;
    return `${trim(ns)} ns`;
  }

  function formatInt(n) {
    return n == null ? "–" : Math.round(n).toLocaleString("en-US");
  }

  function formatCompact(n) {
    if (n >= 1e6) return `${trim(n / 1e6)}M`;
    if (n >= 1e3) return `${trim(n / 1e3)}K`;
    return String(n);
  }

  // ------------------------------------------------------------------ sequential ramp

  // Blue ramp, step 100 -> 700 (light to dark). Text on steps >= 450 is white.
  const RAMP = ["#cce3fd", "#b6d5f8", "#9dc8f7", "#84b9f3", "#6aabf1", "#519ced", "#338ced",
    "#257de0", "#2370cd", "#1b64be", "#1757ac", "#0f4a96", "#0e3d7e"];
  const RAMP_WHITE_TEXT_FROM = 7;

  function rampColor(t) {
    const i = Math.max(0, Math.min(RAMP.length - 1, Math.round(t * (RAMP.length - 1))));
    return { fill: RAMP[i], text: i >= RAMP_WHITE_TEXT_FROM ? "#ffffff" : "#191919" };
  }

  // ------------------------------------------------------------------ tooltip

  const tooltip = {
    el: null,
    ensure() {
      if (!this.el) {
        this.el = document.createElement("div");
        this.el.className = "tooltip";
        this.el.hidden = true;
        document.body.appendChild(this.el);
      }
      return this.el;
    },
    /** rows: [{ value, label, color?, marker? }] - the value leads, the label follows. */
    show(clientX, clientY, title, rows) {
      const el = this.ensure();
      el.textContent = "";
      if (title) {
        const t = document.createElement("div");
        t.className = "title";
        t.textContent = title;
        el.appendChild(t);
      }
      for (const r of rows) {
        const row = document.createElement("div");
        row.className = "row";
        if (r.color && r.marker) {
          row.appendChild(markerIcon(r.marker, r.color));
        } else if (r.color) {
          const key = document.createElement("i");
          key.className = "key";
          key.style.background = r.color;
          row.appendChild(key);
        }
        const strong = document.createElement("strong");
        strong.textContent = r.value;
        const span = document.createElement("span");
        span.textContent = r.label;
        row.append(strong, span);
        el.appendChild(row);
      }
      el.hidden = false;
      const pad = 14;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      let x = clientX + pad;
      let y = clientY + pad;
      if (x + w > window.innerWidth - 8) x = clientX - w - pad;
      if (y + h > window.innerHeight - 8) y = clientY - h - pad;
      el.style.left = `${Math.max(8, x)}px`;
      el.style.top = `${Math.max(8, y)}px`;
    },
    hide() {
      if (this.el) this.el.hidden = true;
    },
  };

  // ------------------------------------------------------------------ line chart

  /**
   * Log-log line chart.
   * opts.series: [{ name, color, marker?, points: [{ x, y }] }]  (y > 0; marker: see MARKERS)
   * opts.xValues: the x positions (sorted), opts.formatX / opts.formatY,
   * opts.xTitle / opts.yTitle, opts.height.
   */
  function lineChart(container, opts) {
    container.textContent = "";
    container.classList.add("chart");
    // A log axis cannot show 0 (a run shorter than the timer's resolution); those points stay in the table view.
    const series = opts.series
      .map((s) => ({ ...s, points: s.points.filter((p) => p.y > 0) }))
      .filter((s) => s.points.length > 0);
    const ys = series.flatMap((s) => s.points.map((p) => p.y)).filter((y) => y > 0);
    if (!ys.length) {
      const empty = document.createElement("p");
      empty.className = "notice";
      empty.textContent = opts.emptyText || "No data for this selection.";
      container.appendChild(empty);
      return;
    }

    if (series.length >= 2) {
      const legend = document.createElement("div");
      legend.className = "legend";
      for (const s of series) {
        const item = document.createElement("span");
        item.append(legendKey(s.marker, s.color), document.createTextNode(s.name));
        legend.appendChild(item);
      }
      container.appendChild(legend);
    }

    const width = Math.max(320, container.clientWidth || 640);
    const height = opts.height || 300;
    const m = { top: 12, right: 96, bottom: 44, left: 72 };
    const iw = width - m.left - m.right;
    const ih = height - m.top - m.bottom;
    const xValues = opts.xValues;
    const lx0 = Math.log10(xValues[0]);
    let lx1 = Math.log10(xValues[xValues.length - 1]);
    if (lx1 === lx0) lx1 = lx0 + 1;
    const ly0 = Math.floor(Math.log10(Math.min(...ys)));
    let ly1 = Math.ceil(Math.log10(Math.max(...ys)));
    if (ly1 === ly0) ly1 = ly0 + 1;
    const X = (v) => m.left + ((Math.log10(v) - lx0) / (lx1 - lx0)) * iw;
    const Y = (v) => m.top + ih - ((Math.log10(v) - ly0) / (ly1 - ly0)) * ih;

    const svg = svgEl("svg", { viewBox: `0 0 ${width} ${height}`, role: "img" });
    if (opts.ariaLabel) svg.setAttribute("aria-label", opts.ariaLabel);

    // grid + y ticks (decades)
    for (let d = ly0; d <= ly1; d++) {
      const y = Y(10 ** d);
      svg.appendChild(svgEl("line", { x1: m.left, x2: m.left + iw, y1: y, y2: y, "stroke-width": 1 },
        { stroke: "var(--grid)" }));
      const t = svgEl("text", { x: m.left - 8, y: y + 4, "text-anchor": "end", class: "tick-label" });
      t.textContent = opts.formatY(10 ** d);
      svg.appendChild(t);
    }
    // baseline + x ticks
    svg.appendChild(svgEl("line", { x1: m.left, x2: m.left + iw, y1: m.top + ih, y2: m.top + ih,
      "stroke-width": 1 }, { stroke: "var(--axis)" }));
    for (const xv of xValues) {
      const t = svgEl("text", { x: X(xv), y: m.top + ih + 18, "text-anchor": "middle", class: "tick-label" });
      t.textContent = opts.formatX(xv);
      svg.appendChild(t);
    }
    if (opts.xTitle) {
      const t = svgEl("text", { x: m.left + iw / 2, y: height - 4, "text-anchor": "middle" });
      t.textContent = opts.xTitle;
      svg.appendChild(t);
    }
    if (opts.yTitle) {
      const t = svgEl("text", { x: 12, y: m.top + ih / 2, "text-anchor": "middle",
        transform: `rotate(-90 12 ${m.top + ih / 2})` });
      t.textContent = opts.yTitle;
      svg.appendChild(t);
    }

    // lines, then a marker on every point (the shape tells apart series that share a hue)
    const ends = [];
    const sorted = series.map((s) => ({ s, pts: s.points.slice().sort((a, b) => a.x - b.x) }));
    for (const { s, pts } of sorted) {
      const d = pts.map((p, i) => `${i ? "L" : "M"}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join("");
      svg.appendChild(svgEl("path", { d, fill: "none", "stroke-width": 2, "stroke-linejoin": "round",
        "stroke-linecap": "round" }, { stroke: s.color }));
    }
    for (const { s, pts } of sorted) {
      for (const p of pts) {
        svg.appendChild(svgEl("path", { d: markerPath(s.marker, X(p.x), Y(p.y)), "stroke-width": 2,
          "paint-order": "stroke" }, { fill: s.color, stroke: "var(--surface-1)" }));
      }
      const last = pts[pts.length - 1];
      ends.push({ name: s.name, x: X(last.x), y: Y(last.y) });
    }
    // end labels only where they sit well apart (otherwise the legend carries identity)
    ends.sort((a, b) => a.y - b.y);
    ends.forEach((e, i) => {
      const prev = ends[i - 1];
      const next = ends[i + 1];
      const clear = (!prev || Math.abs(e.y - prev.y) >= 14 || Math.abs(e.x - prev.x) >= 60) &&
        (!next || Math.abs(e.y - next.y) >= 14 || Math.abs(e.x - next.x) >= 60);
      if (!clear) return;
      const t = svgEl("text", { x: e.x + 8, y: e.y + 4, class: "end-label" });
      t.textContent = e.name;
      svg.appendChild(t);
    });

    // crosshair + tooltip: snaps to the nearest x, lists every series there
    const cross = svgEl("line", { y1: m.top, y2: m.top + ih, "stroke-width": 1, visibility: "hidden" },
      { stroke: "var(--axis)" });
    svg.appendChild(cross);
    const hit = svgEl("rect", { x: m.left - 12, y: m.top, width: iw + 24, height: ih, fill: "transparent" });
    svg.appendChild(hit);
    hit.addEventListener("pointermove", (ev) => {
      const box = svg.getBoundingClientRect();
      const px = ((ev.clientX - box.left) / box.width) * width;
      let best = xValues[0];
      for (const xv of xValues) if (Math.abs(X(xv) - px) < Math.abs(X(best) - px)) best = xv;
      cross.setAttribute("x1", X(best));
      cross.setAttribute("x2", X(best));
      cross.setAttribute("visibility", "visible");
      const rows = series.map((s) => {
        const p = s.points.find((q) => q.x === best);
        return { value: p ? opts.formatY(p.y) : (s.missingText || "–"), label: s.name, color: s.color,
          marker: s.marker, y: p ? p.y : Infinity };
      }).sort((a, b) => a.y - b.y);
      tooltip.show(ev.clientX, ev.clientY, (opts.tooltipTitle || ((x) => `x = ${x}`))(best), rows);
    });
    hit.addEventListener("pointerleave", () => {
      cross.setAttribute("visibility", "hidden");
      tooltip.hide();
    });

    container.appendChild(svg);
  }

  root.SortLabCharts = { lineChart, tooltip, markerIcon, formatDuration, formatInt, formatCompact, rampColor, RAMP };
})(typeof self !== "undefined" ? self : this);
