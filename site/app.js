"use strict";

const NS = "http://www.w3.org/2000/svg";
const $ = (id) => document.getElementById(id);
const LABELS = {
  runs_so_far: "Runs scored", target: "Target", target_vs_venue_par: "Target vs venue par",
  target_vs_recent_par: "Target vs recent league par", wickets_lost: "Wickets lost", balls_left: "Balls left",
  current_run_rate: "Current run rate", required_run_rate: "Required run rate", run_rate_diff: "Run-rate gap",
  runs_needed_frac: "Share of target needed", resources: "Balls left x wickets",
  dls_resources: "DLS resource %", par_score_diff: "Runs vs DLS par",
  runs_needed_per_wicket: "Runs needed per wicket", is_powerplay: "In powerplay",
  is_death: "In death overs", powerplay_balls_left: "Powerplay balls left",
  runs_last_3: "Runs, last 18 balls", wkts_last_3: "Wickets, last 18 balls",
  boundaries_last_3: "Boundaries, last 18 balls", acceleration: "Recent acceleration",
  balls_since_last_wicket: "Balls since last wicket", bat_sr_mean: "Batters' strike rate",
  bat_bpd_mean: "Batters' balls per dismissal", bat_balls_sum: "Balls faced by batters",
  bat_balls_max: "Most balls faced by a batter", bat_runs_sum: "Partnership runs at crease",
  settled_sr_interaction: "Settled batter x strike rate", rem_bat_n: "Batters left in dugout",
  rem_bat_quality: "Dugout top-3 avg sum", rem_bat_sr: "Dugout top-3 strike rate",
  bowl_rem_econ: "Remaining bowling economy", bowl_rem_wkt_rate: "Remaining bowling wicket rate",
  best_bowler_overs_left: "Top-2 bowlers overs left", chasing_impact_used: "Chasing side used impact player",
  bowling_impact_used: "Bowling side used impact player", target_vs_season_avg: "Target vs season average",
  venue_chase_rate: "Venue chase record", chasing_team_home: "Chasing side at home", bowling_team_home: "Bowling side at home",
  home_edge: "Home record edge", chaser_form: "Chasing side form", bowler_form: "Bowling side form",
};
const label = (f) => LABELS[f] || f.replace(/_/g, " ");

/* Official IPL team palettes for Day Match (light) and Night Match (dark) + clash-avoidance secondary kit colors */
const TEAM_COLORS = {
  "Chennai Super Kings":         { light: ["#d49000", "#1b559c"], dark: ["#f5bd1f", "#4c8ff5"], family: "yellow" },
  "Mumbai Indians":              { light: ["#005da0", "#c98a00"], dark: ["#3b98f5", "#f0b429"], family: "blue" },
  "Royal Challengers Bengaluru": { light: ["#c81d25", "#2b3442"], dark: ["#f24952", "#e0b53b"], family: "red" },
  "Kolkata Knight Riders":       { light: ["#592c82", "#c48f00"], dark: ["#a770ef", "#f2c144"], family: "purple" },
  "Delhi Capitals":              { light: ["#17479e", "#c9252d"], dark: ["#4d88f7", "#f2555c"], family: "blue" },
  "Rajasthan Royals":            { light: ["#d11d73", "#1e3f85"], dark: ["#f55ca8", "#5989f2"], family: "pink" },
  "Sunrisers Hyderabad":         { light: ["#df5316", "#333942"], dark: ["#ff7d3b", "#a3adb8"], family: "orange" },
  "Punjab Kings":                { light: ["#b51b2e", "#b8860b"], dark: ["#f04e63", "#e6b842"], family: "red" },
  "Gujarat Titans":              { light: ["#1b396a", "#b88a14"], dark: ["#4997d6", "#e5b949"], family: "navy" },
  "Lucknow Super Giants":        { light: ["#007694", "#d95b16"], dark: ["#28bbe0", "#ff8442"], family: "cyan" },
};

const DELIVERY_SPECS = {
  "0":    { label: "•",    runsTotal: 0, batRuns: 0, legal: true,  faced: true,  isWicket: false, isBoundary: false, extraType: null },
  "1":    { label: "1",    runsTotal: 1, batRuns: 1, legal: true,  faced: true,  isWicket: false, isBoundary: false, extraType: null },
  "2":    { label: "2",    runsTotal: 2, batRuns: 2, legal: true,  faced: true,  isWicket: false, isBoundary: false, extraType: null },
  "3":    { label: "3",    runsTotal: 3, batRuns: 3, legal: true,  faced: true,  isWicket: false, isBoundary: false, extraType: null },
  "4":    { label: "4",    runsTotal: 4, batRuns: 4, legal: true,  faced: true,  isWicket: false, isBoundary: true,  extraType: null },
  "6":    { label: "6",    runsTotal: 6, batRuns: 6, legal: true,  faced: true,  isWicket: false, isBoundary: true,  extraType: null },
  "W":    { label: "W",    runsTotal: 0, batRuns: 0, legal: true,  faced: true,  isWicket: true,  isBoundary: false, extraType: null },
  "W+1":  { label: "W+1",  runsTotal: 1, batRuns: 1, legal: true,  faced: true,  isWicket: true,  isBoundary: false, extraType: null },
  "Wd":   { label: "Wd",   runsTotal: 1, batRuns: 0, legal: false, faced: false, isWicket: false, isBoundary: false, extraType: "wide" },
  "Wd+4": { label: "5w",   runsTotal: 5, batRuns: 0, legal: false, faced: false, isWicket: false, isBoundary: false, extraType: "wide" },
  "Nb":   { label: "Nb",   runsTotal: 1, batRuns: 0, legal: false, faced: true,  isWicket: false, isBoundary: false, extraType: "noball" },
  "Nb+4": { label: "Nb4",  runsTotal: 5, batRuns: 4, legal: false, faced: true,  isWicket: false, isBoundary: true,  extraType: "noball" },
  "Nb+6": { label: "Nb6",  runsTotal: 7, batRuns: 6, legal: false, faced: true,  isWicket: false, isBoundary: true,  extraType: "noball" },
  "Lb":   { label: "Lb",   runsTotal: 1, batRuns: 0, legal: true,  faced: true,  isWicket: false, isBoundary: false, extraType: "bye" },
};

function isDark() {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "dark") return true;
  if (attr === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function getMatchColors(chaser, bowler) {
  const mode = isDark() ? "dark" : "light";
  const cDef = TEAM_COLORS[chaser] || { light: [css("--outfield"), css("--outfield")], dark: [css("--outfield"), css("--outfield")], family: "c" };
  const bDef = TEAM_COLORS[bowler] || { light: [css("--dusk"), css("--dusk")], dark: [css("--dusk"), css("--dusk")], family: "b" };
  const cCol = cDef[mode][0];
  const bCol = cDef.family === bDef.family ? bDef[mode][1] : bDef[mode][0];
  return [cCol, bCol];
}

function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem("ipl_predictor_theme"); } catch (_) {}
  const initial = saved === "dark" || saved === "light" ? saved : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  applyTheme(initial, false);
  $("theme-toggle").addEventListener("click", () => {
    const next = isDark() ? "light" : "dark";
    applyTheme(next, true);
  });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    let curSaved = null;
    try { curSaved = localStorage.getItem("ipl_predictor_theme"); } catch (_) {}
    if (!curSaved) applyTheme(e.matches ? "dark" : "light", false);
  });
}

function applyTheme(mode, persist) {
  document.documentElement.setAttribute("data-theme", mode);
  if (persist) {
    try { localStorage.setItem("ipl_predictor_theme", mode); } catch (_) {}
  }
  const dark = mode === "dark";
  const btn = $("theme-toggle");
  if (btn) {
    const labelText = dark ? "Switch to Day match (light) theme" : "Switch to Night match (dark) theme";
    btn.title = labelText;
    btn.setAttribute("aria-label", labelText);
  }
  if (DATA) {
    refreshLiveUI();
    drawWhatIf();
  }
}

function el(tag, attrs, parent, text) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const pct = (p) => (p < 0.005 ? "<1" : p > 0.995 ? ">99" : String(Math.round(p * 100)));
const f2 = (x, d = 2) => Number(x).toFixed(d);
const fmtOvers = (legalBalls) => Math.floor(legalBalls / 6) + "." + (legalBalls % 6);

let DATA;

initTheme();

fetch("site/data/site_data.json")
  .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
  .then(init)
  .catch((e) => {
    const box = $("app-error");
    box.hidden = false;
    box.textContent = "Model data could not be loaded (" + e.message + "). Open this page through a web server (python -m http.server) and check that site/data/site_data.json exists.";
  });

function init(d) {
  DATA = d;
  initLive();
  initWhatIf();
}

function makeTeamBadge(teamName, color) {
  const span = document.createElement("span");
  span.className = "team-name";
  span.style.color = color;
  span.textContent = teamName;
  return span;
}

const G = { W: 760, H: 360, l: 50, r: 16, t: 16, b: 44 };
const xs = (o) => G.l + (o / 20) * (G.W - G.l - G.r);
const ys = (p) => G.t + (1 - p) * (G.H - G.t - G.b);

function renderWormSVG(svg, chaser, bowler, chaserColor, bowlerColor, points, showRule, clipPrefix) {
  svg.replaceChildren();
  const grid = css("--grid"), ball = css("--ball"), soft = css("--ink-soft");
  const n = points.length;
  const defs = el("defs", {}, svg);
  const up = el("clipPath", { id: clipPrefix + "-up" }, defs); el("rect", { x: 0, y: 0, width: G.W, height: ys(0.5) }, up);
  const dn = el("clipPath", { id: clipPrefix + "-dn" }, defs); el("rect", { x: 0, y: ys(0.5), width: G.W, height: G.H }, dn);
  [0, 0.25, 0.5, 0.75, 1].forEach((p) => {
    el("line", { x1: G.l, x2: G.W - G.r, y1: ys(p), y2: ys(p), stroke: p === 0.5 ? soft : grid, "stroke-width": p === 0.5 ? 1.2 : 1, "stroke-dasharray": p === 0.5 ? "5 4" : "" }, svg);
    el("text", { x: G.l - 8, y: ys(p) + 4, "text-anchor": "end" }, svg, Math.round(p * 100) + "%");
  });
  [0, 5, 10, 15, 20].forEach((o) => el("text", { x: xs(o), y: G.H - G.b + 20, "text-anchor": "middle" }, svg, o));
  el("text", { x: (G.l + G.W - G.r) / 2, y: G.H - 4, "text-anchor": "middle" }, svg, "overs completed");
  el("text", { x: G.l + 8, y: G.t + 16, fill: chaserColor, style: "fill:" + chaserColor + ";font-weight:700" }, svg, chaser + " ahead");
  el("text", { x: G.l + 8, y: G.H - G.b - 8, fill: bowlerColor, style: "fill:" + bowlerColor + ";font-weight:700" }, svg, bowler + " ahead");

  if (!n) {
    el("text", { x: (G.l + G.W - G.r) / 2, y: ys(0.5) - 10, "text-anchor": "middle" }, svg, "Tap a delivery button above to start plotting ball-by-ball win probability.");
    return;
  }

  const pts = (arr, k) => arr.map((o) => [xs(o[0]), ys(o[k])]);
  const line = (P) => P.map((q, i) => (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" ");
  const step = (P) => P.map((q, i) => (i ? "H" + q[0].toFixed(1) + " V" + q[1].toFixed(1) : "M" + q[0].toFixed(1) + " " + q[1].toFixed(1))).join(" ");

  if (showRule) {
    const rp = pts(points, 4);
    el("path", { d: step(rp), fill: "none", stroke: soft, "stroke-width": 1.4, "stroke-dasharray": "3 3", opacity: 0.85 }, svg);
  }

  const P = pts(points, 3), y50 = ys(0.5);
  const area = line(P) + " L" + P[P.length - 1][0].toFixed(1) + " " + y50 + " L" + P[0][0].toFixed(1) + " " + y50 + " Z";
  el("path", { d: area, fill: chaserColor, opacity: 0.34, "clip-path": "url(#" + clipPrefix + "-up)" }, svg);
  el("path", { d: area, fill: bowlerColor, opacity: 0.34, "clip-path": "url(#" + clipPrefix + "-dn)" }, svg);
  el("path", { d: line(P), fill: "none", stroke: chaserColor, "stroke-width": 2.4, "stroke-linejoin": "round" }, svg);

  // Mark end-of-over dots subtly + wicket ticks at exact ball positions
  let prevW = 0;
  points.forEach((o, idx) => {
    const isOverEnd = Math.abs(o[0] - Math.round(o[0])) < 1e-6 && o[0] > 0;
    if (isOverEnd) {
      el("circle", { cx: P[idx][0], cy: P[idx][1], r: 2.8, fill: o[3] >= 0.5 ? chaserColor : bowlerColor }, svg);
    }
    if (o[2] > prevW) {
      for (let k = 0; k < o[2] - prevW; k++) {
        el("line", { x1: xs(o[0]) + k * 4, x2: xs(o[0]) + k * 4, y1: G.H - G.b - 10, y2: G.H - G.b + 1, stroke: ball, "stroke-width": 2.4, "stroke-linecap": "round" }, svg);
      }
      prevW = o[2];
    }
  });

  const c = P[P.length - 1];
  const lastP = points[points.length - 1][3];
  const activeCol = lastP >= 0.5 ? chaserColor : bowlerColor;
  el("line", { x1: c[0], x2: c[0], y1: G.t, y2: G.H - G.b, stroke: activeCol, "stroke-width": 1.3, opacity: 0.65 }, svg);
  el("circle", { cx: c[0], cy: c[1], r: 6.2, fill: activeCol, stroke: css("--paper"), "stroke-width": 2 }, svg);
  svg.setAttribute("aria-label", "Ball-by-ball win probability for " + chaser + ".");
}

function renderAttributionBars(parent, contributions, chaserColor, bowlerColor, titleText, maxItems = 5) {
  if (!contributions || !contributions.length) return;
  const top = contributions
    .filter((c) => Math.abs(c.delta) >= 0.015)
    .slice()
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
    .slice(0, maxItems);
  if (!top.length) return;

  const box = document.createElement("div");
  box.className = "attrib-box";
  const head = document.createElement("div");
  head.className = "attrib-head";
  const t = document.createElement("span");
  t.className = "attrib-title";
  t.textContent = titleText || "Top log-odds drivers";
  const sub = document.createElement("span");
  sub.className = "attrib-sub";
  sub.textContent = "− bowling  |  chasing +";
  head.append(t, sub);
  box.appendChild(head);

  const maxAbs = Math.max(...top.map((c) => Math.abs(c.delta)), 0.25);
  top.forEach((c) => {
    const row = document.createElement("div");
    row.className = "attrib-row";

    const lbl = document.createElement("span");
    lbl.className = "attrib-lbl";
    lbl.textContent = label(c.feature);
    lbl.title = label(c.feature) + ": value " + f2(c.value) + " (z = " + (c.z >= 0 ? "+" : "") + f2(c.z) + ")";

    const track = document.createElement("div");
    track.className = "attrib-track";
    const zero = document.createElement("span");
    zero.className = "attrib-zero";
    track.appendChild(zero);

    const bar = document.createElement("span");
    const pctW = Math.min(50, (Math.abs(c.delta) / maxAbs) * 48);
    if (c.delta >= 0) {
      bar.className = "attrib-bar attrib-pos";
      bar.style.left = "50%";
      bar.style.width = pctW.toFixed(1) + "%";
      bar.style.background = chaserColor;
    } else {
      bar.className = "attrib-bar attrib-neg";
      bar.style.left = (50 - pctW).toFixed(1) + "%";
      bar.style.width = pctW.toFixed(1) + "%";
      bar.style.background = bowlerColor;
    }
    track.appendChild(bar);

    const val = document.createElement("span");
    val.className = "attrib-val";
    val.style.color = c.delta >= 0 ? chaserColor : bowlerColor;
    val.textContent = (c.delta >= 0 ? "+" : "−") + Math.abs(c.delta).toFixed(2);

    row.append(lbl, track, val);
    box.appendChild(row);
  });

  parent.appendChild(box);
}

/* ---------- live ball-by-ball match predictor (full 39-feature model) ---------- */
const LIVE_STORAGE_KEY = "ipl2027_live_balls_v1";
let LIVE = null;

function evalFullModelDetailed(featMap, useLive39 = false) {
  const M = (useLive39 && DATA.whatif.live_model) ? DATA.whatif.live_model : DATA.whatif;
  if (window.IPLInference) {
    return window.IPLInference.evalLinearModel(featMap, M);
  }
  let logit = M.intercept;
  const contributions = M.features.map((f, i) => {
    const x = f in featMap && !Number.isNaN(featMap[f]) ? featMap[f] : M.mean[i];
    const z = (x - M.mean[i]) / M.scale[i];
    const delta = M.coef[i] * z;
    logit += delta;
    return { feature: f, value: x, z, coef: M.coef[i], delta };
  });
  return { p: 1 / (1 + Math.exp(-logit)), logit, contributions };
}

function computeDLSResources(ballsLeft, wicketsLost) {
  const dls = (DATA && DATA.whatif && DATA.whatif.dls_params) || null;
  if (window.IPLInference) {
    return window.IPLInference.computeDLSResources(ballsLeft, wicketsLost, dls);
  }
  if (!dls || ballsLeft <= 0 || wicketsLost >= 10) return 0;
  const w = clamp(Math.round(wicketsLost), 0, 9);
  const z0 = (dls.Z0 && dls.Z0[w]) || 160;
  const b = (dls.b && dls.b[w]) || 0.015;
  const norm = dls.norm_120 || 168;
  const raw = z0 * (1 - Math.exp(-b * ballsLeft));
  return clamp((100 * raw) / norm, 0, 100);
}

function getContextStats(liveState) {
  const venues = (DATA.whatif && DATA.whatif.venues) || {};
  const venuesPar = (DATA.whatif && DATA.whatif.venues_par) || {};
  const recentWins = (DATA.whatif && DATA.whatif.team_recent_wins) || {};
  const teamBowlEcon = (DATA.whatif && DATA.whatif.team_bowl_econ) || {};
  const teamBowlWkt = (DATA.whatif && DATA.whatif.team_bowl_wkt) || {};
  const seasonAvg = (DATA.whatif && DATA.whatif.default_season_avg_target) || 197.4;
  const recentPar = (DATA.whatif && DATA.whatif.default_recent_par) || seasonAvg;
  const venue_rate = venues[liveState.venue] != null ? venues[liveState.venue] : 0.542;
  const venue_par = venuesPar[liveState.venue] != null ? venuesPar[liveState.venue] : recentPar;
  const home_status = detectHomeStatus(liveState.venue, liveState.chaser, liveState.bowler);
  const home_edge = computeHomeEdge(home_status, liveState.chaser, liveState.bowler);
  const chaser_wins = recentWins[liveState.chaser] != null ? recentWins[liveState.chaser] : 3;
  const bowler_wins = recentWins[liveState.bowler] != null ? recentWins[liveState.bowler] : 2;
  const chaser_form = (chaser_wins + 2 * 0.5) / (5 + 2);
  const bowler_form = (bowler_wins + 2 * 0.5) / (5 + 2);
  const target_vs_season_avg = liveState.target - seasonAvg;
  const target_vs_venue_par = liveState.target - venue_par;
  const target_vs_recent_par = liveState.target - recentPar;
  const bowl_rem_econ = teamBowlEcon[liveState.bowler] != null ? teamBowlEcon[liveState.bowler] : 8.32;
  const bowl_rem_wkt_rate = teamBowlWkt[liveState.bowler] != null ? teamBowlWkt[liveState.bowler] : 0.04732;
  return {
    venue_rate, venue_par, recent_par: recentPar, home_status, home_edge, season_avg: seasonAvg,
    target_vs_season_avg, target_vs_venue_par, target_vs_recent_par,
    bowl_rem_econ, bowl_rem_wkt_rate,
    chaser_wins, bowler_wins, chaser_form, bowler_form,
    chasing_team_home: home_status === "chaser" ? 1 : 0,
    bowling_team_home: home_status === "bowler" ? 1 : 0,
  };
}

/**
 * Evaluate the 39-feature ball-by-ball model on an exact innings snapshot.
 * Strictly mirrors src/ipl_winprob/parse.py + features.py ball-by-ball definitions.
 */
function evaluateBallState(snap, liveState) {
  const target = liveState.target;
  const xi = liveState.xi;
  const bowlXi = liveState.bowl_xi || [];
  const ctx = getContextStats(liveState);

  const legalBalls = snap.legalBalls;
  const runs = snap.runs;
  const wkts = snap.wkts;
  const need = Math.max(0, target - runs);
  const ballsLeft = Math.max(0, 120 - legalBalls);
  const hand = Math.max(1, 10 - wkts);
  const overFloat = legalBalls / 6.0;
  const [pLose, pWin] = DATA.whatif.rule_probs || [0.3651, 0.8496];

  const crr = legalBalls > 0 ? (runs * 6.0) / legalBalls : 0;
  const rawRrr = ballsLeft > 0 ? (need * 6.0) / ballsLeft : 0;
  const rrr = ballsLeft > 0 ? Math.min(36, Math.max(0, rawRrr)) : 0;
  const rrd = rrr - crr;
  const runs_needed_frac = need / target;
  const resources = ballsLeft * (10 - wkts);
  const dls_resources = computeDLSResources(ballsLeft, wkts);
  const par_score_diff = runs - target * (1 - dls_resources / 100);
  const runs_needed_per_wicket = need / hand;

  const is_powerplay = overFloat <= 6.0 ? 1 : 0;
  const is_death = overFloat >= 15.0 ? 1 : 0;
  const powerplay_balls_left = Math.max(0, 36 - legalBalls);

  const runs_last_3 = snap.runsLast18;
  const wkts_last_3 = snap.wktsLast18;
  const bounds_last_3 = snap.boundsLast18;
  const accel = legalBalls > 0 ? (runs_last_3 / clamp(overFloat, 1 / 6, 3.0)) - crr : 0;

  const battersBpd = (DATA.whatif && DATA.whatif.batters_bpd) || {};
  const battersAvg = (DATA.whatif && DATA.whatif.batters_avg) || {};
  const sIdx = snap.striker;
  const nsIdx = snap.nonStriker;
  const name1 = (xi[sIdx] && xi[sIdx].name) || "";
  const name2 = (xi[nsIdx] && xi[nsIdx].name) || "";
  const sr1 = (xi[sIdx] && Number(xi[sIdx].sr)) || 125.0;
  const sr2 = (xi[nsIdx] && Number(xi[nsIdx].sr)) || 125.0;
  const bpd1 = name1 in battersBpd ? Number(battersBpd[name1]) : 18.0;
  const bpd2 = name2 in battersBpd ? Number(battersBpd[name2]) : 18.0;
  const bat_sr_mean = (sr1 + sr2) / 2;
  const bat_bpd_mean = (bpd1 + bpd2) / 2;
  const b1 = snap.ballsByBatter[sIdx] || 0;
  const b2 = snap.ballsByBatter[nsIdx] || 0;
  const bat_balls_sum = b1 + b2;
  const bat_balls_max = Math.max(b1, b2);
  const r1 = snap.runsByBatter[sIdx] || 0;
  const r2 = snap.runsByBatter[nsIdx] || 0;
  const bat_runs_sum = r1 + r2;
  const settled_sr_interaction = (bat_balls_max * bat_sr_mean) / 100;

  const unbatted = [];
  const maxSquadIdx = snap.impChase ? 12 : 11;
  for (let idx = 0; idx < maxSquadIdx; idx++) {
    if (!snap.seenBatters.has(idx) && xi[idx]) {
      const nm = xi[idx].name || "";
      const avg = nm in battersAvg ? Number(battersAvg[nm]) : 20.0;
      const sr = Number(xi[idx].sr) || 125.0;
      unbatted.push({ avg, sr });
    }
  }
  unbatted.sort((a, b) => b.avg - a.avg);
  const rem_bat_n = Math.max(0, 9 - wkts);
  const top3 = unbatted.slice(0, Math.min(3, rem_bat_n));
  const rem_bat_quality = top3.reduce((s, x) => s + x.avg, 0);
  const rem_bat_sr = top3.length ? top3.reduce((s, x) => s + x.sr, 0) / top3.length : 110.0;

  const remOvers = ballsLeft / 6.0;
  const ballsByBowler = snap.ballsByBowler;
  const maxBowlIdx = (snap.impBowl || (ballsByBowler[11] || 0) > 0) ? 12 : 11;
  const activeBowlers = [];
  for (let idx = 0; idx < maxBowlIdx; idx++) {
    if (bowlXi[idx]) {
      const bSlot = bowlXi[idx];
      const bBowled = ballsByBowler[idx] || 0;
      const quotaLeft = Math.max(0, 24 - bBowled) / 6.0;
      activeBowlers.push({
        idx,
        name: bSlot.name,
        econ: Number(bSlot.econ) || 8.32,
        wkt_rate: Number(bSlot.wkt_rate) || 0.04732,
        balls: Number(bSlot.balls) || 0,
        bowled: bBowled / 6.0,
        quotaLeft,
      });
    }
  }
  const fallbackEcon = (DATA.whatif && DATA.whatif.league_prior_econ) || ctx.bowl_rem_econ;
  const fallbackWkt = (DATA.whatif && DATA.whatif.league_prior_wkt) || ctx.bowl_rem_wkt_rate;
  const bowlCalc = window.IPLInference
    ? window.IPLInference.computeRemainingBowling(activeBowlers, remOvers, fallbackEcon, fallbackWkt)
    : { bowl_rem_econ: fallbackEcon, bowl_rem_wkt_rate: fallbackWkt, best_bowler_overs_left: Math.min(8, Math.round(remOvers * 0.42 * 10) / 10) };
  const { bowl_rem_econ, bowl_rem_wkt_rate, best_bowler_overs_left } = bowlCalc;

  const feats = {
    runs_so_far: runs,
    target: target,
    target_vs_venue_par: ctx.target_vs_venue_par,
    target_vs_recent_par: ctx.target_vs_recent_par,
    wickets_lost: wkts,
    balls_left: ballsLeft,
    current_run_rate: crr,
    required_run_rate: rrr,
    run_rate_diff: rrd,
    runs_needed_frac: runs_needed_frac,
    resources: resources,
    dls_resources: dls_resources,
    par_score_diff: par_score_diff,
    runs_needed_per_wicket: runs_needed_per_wicket,
    is_powerplay: is_powerplay,
    is_death: is_death,
    powerplay_balls_left: powerplay_balls_left,
    runs_last_3: runs_last_3,
    wkts_last_3: wkts_last_3,
    boundaries_last_3: bounds_last_3,
    acceleration: accel,
    balls_since_last_wicket: snap.bslw,
    bat_sr_mean: bat_sr_mean,
    bat_bpd_mean: bat_bpd_mean,
    bat_balls_sum: bat_balls_sum,
    bat_balls_max: bat_balls_max,
    bat_runs_sum: bat_runs_sum,
    settled_sr_interaction: settled_sr_interaction,
    rem_bat_n: rem_bat_n,
    rem_bat_quality: rem_bat_quality,
    rem_bat_sr: rem_bat_sr,
    bowl_rem_econ: bowl_rem_econ,
    bowl_rem_wkt_rate: bowl_rem_wkt_rate,
    best_bowler_overs_left: best_bowler_overs_left,
    chasing_impact_used: snap.impChase ? 1 : 0,
    bowling_impact_used: snap.impBowl ? 1 : 0,
    target_vs_season_avg: ctx.target_vs_season_avg,
    venue_chase_rate: ctx.venue_rate,
    chasing_team_home: ctx.chasing_team_home,
    bowling_team_home: ctx.bowling_team_home,
    home_edge: ctx.home_edge,
    chaser_form: ctx.chaser_form,
    bowler_form: ctx.bowler_form,
  };

  if (target - runs <= 0) {
    return { p: 1.0, pB: 1.0, rrr: 0, crr, rrd: -crr, need: 0, ballsLeft, legalBalls, overFloat, resources, dls_resources, par_score_diff, runs_needed_frac: 0, runs_needed_per_wicket: 0, is_powerplay, is_death, powerplay_balls_left, runs_last_3, wkts_last_3, bounds_last_3, accel, bat_sr_mean, bat_bpd_mean, bat_balls_sum, bat_balls_max, bat_runs_sum, settled_sr_interaction, rem_bat_n, rem_bat_quality, rem_bat_sr, bowl_rem_econ, bowl_rem_wkt_rate, best_bowler_overs_left, ctx, decided: "won" };
  }
  if (wkts >= 10 || ballsLeft <= 0) {
    return { p: 0.0, pB: 0.0, rrr: rawRrr, crr, rrd, need, ballsLeft, legalBalls, overFloat, resources: 0, dls_resources: 0, par_score_diff: runs - target, runs_needed_frac, runs_needed_per_wicket, is_powerplay, is_death, powerplay_balls_left: 0, runs_last_3, wkts_last_3, bounds_last_3, accel, bat_sr_mean, bat_bpd_mean, bat_balls_sum, bat_balls_max, bat_runs_sum, settled_sr_interaction, rem_bat_n: 0, rem_bat_quality: 0, rem_bat_sr, bowl_rem_econ, bowl_rem_wkt_rate, best_bowler_overs_left: 0, ctx, decided: "lost" };
  }

  const detailed = evalFullModelDetailed(feats, true);
  const p = detailed.p;
  const pB = rrd <= 0 ? pWin : pLose;
  return { p, pB, contributions: detailed.contributions, rrr: rawRrr, crr, rrd, need, ballsLeft, legalBalls, overFloat, resources, dls_resources, par_score_diff, runs_needed_frac, runs_needed_per_wicket, is_powerplay, is_death, powerplay_balls_left, runs_last_3, wkts_last_3, bounds_last_3, accel, bat_sr_mean, bat_bpd_mean, bat_balls_sum, bat_balls_max, bat_runs_sum, settled_sr_interaction, rem_bat_n, rem_bat_quality, rem_bat_sr, bowl_rem_econ, bowl_rem_wkt_rate, best_bowler_overs_left, ctx, decided: null };
}

/**
 * Replay a sequence of raw deliveries to compute exact ball-by-ball snapshots,
 * rolling 18-ball momentum window, per-batter runs/balls, and per-bowler quotas.
 */
function replayBalls(ballList, liveState) {
  let runs = 0, wkts = 0, legalBalls = 0, lastWktBall = 0;
  let pendingRuns = 0, pendingWkts = 0, pendingBounds = 0;
  const window18 = [];
  const ballsByBatter = new Array(12).fill(0);
  const runsByBatter = new Array(12).fill(0);
  const ballsByBowler = new Array(12).fill(0);
  const seenBatters = new Set([0, 1]);
  const outBatters = new Set();

  let curStriker = liveState.curStriker != null ? liveState.curStriker : 0;
  let curNonStriker = liveState.curNonStriker != null ? liveState.curNonStriker : 1;
  let curBowler = liveState.curBowler != null ? liveState.curBowler : 0;
  let impChase = liveState.impChase ? 1 : 0;
  let impBowl = liveState.impBowl ? 1 : 0;

  const computed = [];
  ballList.forEach((b) => {
    const spec = DELIVERY_SPECS[b.code] || DELIVERY_SPECS["0"];
    const s = b.striker;
    const ns = b.nonStriker;
    const bw = b.bowler;
    seenBatters.add(s);
    seenBatters.add(ns);

    runs += spec.runsTotal;
    if (spec.isWicket) {
      wkts = Math.min(10, wkts + 1);
      outBatters.add(s);
    }
    if (spec.faced) ballsByBatter[s] = (ballsByBatter[s] || 0) + 1;
    runsByBatter[s] = (runsByBatter[s] || 0) + spec.batRuns;
    if (spec.legal) {
      legalBalls += 1;
      ballsByBowler[bw] = (ballsByBowler[bw] || 0) + 1;
      window18.push([
        spec.runsTotal + pendingRuns,
        (spec.isWicket ? 1 : 0) + pendingWkts,
        (spec.isBoundary ? 1 : 0) + pendingBounds,
      ]);
      if (window18.length > 18) window18.shift();
      pendingRuns = pendingWkts = pendingBounds = 0;
    } else {
      pendingRuns += spec.runsTotal;
      pendingWkts += spec.isWicket ? 1 : 0;
      pendingBounds += spec.isBoundary ? 1 : 0;
    }
    if (spec.isWicket) lastWktBall = legalBalls;

    const ic = (b.impChase || s === 11 || ns === 11) ? 1 : 0;
    const ib = (b.impBowl || bw === 11) ? 1 : 0;

    // Determine batters at crease right after this delivery
    let nextS = b.nextStriker != null ? b.nextStriker : s;
    let nextNS = b.nextNonStriker != null ? b.nextNonStriker : ns;
    seenBatters.add(nextS);
    seenBatters.add(nextNS);

    const runsLast18 = window18.reduce((acc, x) => acc + x[0], 0) + pendingRuns;
    const wktsLast18 = window18.reduce((acc, x) => acc + x[1], 0) + pendingWkts;
    const boundsLast18 = window18.reduce((acc, x) => acc + x[2], 0) + pendingBounds;

    const snap = {
      legalBalls,
      runs,
      wkts,
      bslw: legalBalls - lastWktBall,
      striker: nextS,
      nonStriker: nextNS,
      bowler: bw,
      runsLast18,
      wktsLast18,
      boundsLast18,
      ballsByBatter: ballsByBatter.slice(),
      runsByBatter: runsByBatter.slice(),
      ballsByBowler: ballsByBowler.slice(),
      seenBatters: new Set(seenBatters),
      impChase: ic,
      impBowl: ib,
    };
    const pred = evaluateBallState(snap, liveState);
    computed.push({
      ...b,
      label: spec.label,
      runsTotal: spec.runsTotal,
      legal: spec.legal,
      isWicket: spec.isWicket,
      isBoundary: spec.isBoundary,
      extraType: spec.extraType,
      overNum: Math.floor((legalBalls - (spec.legal ? 1 : 0)) / 6) + 1,
      ballInOver: spec.legal ? ((legalBalls - 1) % 6) + 1 : (legalBalls % 6) + 1,
      ...snap,
      ...pred,
    });
    curStriker = nextS;
    curNonStriker = nextNS;
    curBowler = bw;
    impChase = ic;
    impBowl = ib;
  });

  // Pre-ball-1 state if no balls logged yet
  const emptySnap = {
    legalBalls: 0,
    runs: 0,
    wkts: 0,
    bslw: 0,
    striker: curStriker,
    nonStriker: curNonStriker,
    bowler: curBowler,
    runsLast18: 0,
    wktsLast18: 0,
    boundsLast18: 0,
    ballsByBatter,
    runsByBatter,
    ballsByBowler,
    seenBatters,
    impChase,
    impBowl,
  };
  const preState = computed.length ? computed[computed.length - 1] : { ...emptySnap, ...evaluateBallState(emptySnap, liveState) };

  return {
    computed,
    latest: preState,
    ballsByBatter,
    runsByBatter,
    ballsByBowler,
    seenBatters,
    outBatters,
  };
}

function defaultTeamXI(teamName) {
  const rosters = (DATA.whatif && DATA.whatif.rosters) || {};
  const batters = (DATA.whatif && DATA.whatif.batters) || {};
  const battersBpd = (DATA.whatif && DATA.whatif.batters_bpd) || {};
  const battersAvg = (DATA.whatif && DATA.whatif.batters_avg) || {};
  const list = rosters[teamName] || [];
  const xi = [];
  for (let i = 0; i < 12; i++) {
    const name = list[i] || ("Batter " + (i + 1));
    const sr = name in batters ? batters[name] : 125.0;
    const bpd = name in battersBpd ? battersBpd[name] : 18.0;
    const avg = name in battersAvg ? battersAvg[name] : 20.0;
    xi.push({ name, sr, bpd, avg });
  }
  return xi;
}

function defaultBowlingXI(teamName) {
  const bowlRosters = (DATA.whatif && DATA.whatif.bowl_rosters) || {};
  const rosters = (DATA.whatif && DATA.whatif.rosters) || {};
  const bowlersEcon = (DATA.whatif && DATA.whatif.bowlers_econ) || {};
  const bowlersWkt = (DATA.whatif && DATA.whatif.bowlers_wkt) || {};
  const bowlersBalls = (DATA.whatif && DATA.whatif.bowlers_balls) || {};
  const list = bowlRosters[teamName] || rosters[teamName] || [];
  const bxi = [];
  for (let i = 0; i < 12; i++) {
    const name = list[i] || ("Bowler " + (i + 1));
    const econ = name in bowlersEcon ? bowlersEcon[name] : 8.32;
    const wkt_rate = name in bowlersWkt ? bowlersWkt[name] : 0.04732;
    const balls = name in bowlersBalls ? bowlersBalls[name] : 0;
    bxi.push({ name, econ, wkt_rate, balls });
  }
  return bxi;
}

function detectHomeStatus(venue, chaser, bowler) {
  const hv = (DATA.whatif && DATA.whatif.team_home_venues) || {};
  if ((hv[chaser] || []).includes(venue)) return "chaser";
  if ((hv[bowler] || []).includes(venue)) return "bowler";
  return "neutral";
}

function computeHomeEdge(status, chaser, bowler) {
  const edges = (DATA.whatif && DATA.whatif.team_home_edge) || {};
  if (status === "chaser") return Number(edges[chaser] || 0);
  if (status === "bowler") return -Number(edges[bowler] || 0);
  return 0;
}

function saveLiveState() {
  try {
    const payload = {
      chaser: LIVE.chaser,
      bowler: LIVE.bowler,
      venue: LIVE.venue,
      target: LIVE.target,
      xi: LIVE.xi,
      bowl_xi: LIVE.bowl_xi,
      balls: LIVE.balls,
      curStriker: LIVE.curStriker,
      curNonStriker: LIVE.curNonStriker,
      curBowler: LIVE.curBowler,
      impChase: LIVE.impChase,
      impBowl: LIVE.impBowl,
    };
    localStorage.setItem(LIVE_STORAGE_KEY, JSON.stringify(payload));
  } catch (_) {}
}

let REPLAY = null;

function recomputeAllLiveBalls() {
  REPLAY = replayBalls(LIVE.balls, LIVE);
  syncCreaseDropdowns();
  saveLiveState();
}

function syncContextControls() {
  $("live-chaser").value = LIVE.chaser;
  $("live-bowler").value = LIVE.bowler;
  $("live-venue").value = LIVE.venue;
  $("live-target").value = LIVE.target;
  $("lb-imp-chase").checked = !!LIVE.impChase;
  $("lb-imp-bowl").checked = !!LIVE.impBowl;
}

function initLive() {
  const rosters = (DATA.whatif && DATA.whatif.rosters) || {};
  const venues = (DATA.whatif && DATA.whatif.venues) || {};
  const homeVenues = (DATA.whatif && DATA.whatif.team_home_venues) || {};
  const teams = Object.keys(rosters).sort();
  const venueNames = Object.keys(venues).sort();

  const selC = $("live-chaser"), selB = $("live-bowler"), selV = $("live-venue");
  selC.replaceChildren(); selB.replaceChildren(); selV.replaceChildren();
  teams.forEach((t) => {
    const o1 = document.createElement("option"); o1.value = t; o1.textContent = t; selC.appendChild(o1);
    const o2 = document.createElement("option"); o2.value = t; o2.textContent = t; selB.appendChild(o2);
  });
  venueNames.forEach((v) => {
    const o = document.createElement("option");
    o.value = v;
    o.textContent = v;
    selV.appendChild(o);
  });

  let loaded = null;
  try { loaded = JSON.parse(localStorage.getItem(LIVE_STORAGE_KEY) || "null"); } catch (_) {}
  if (loaded && loaded.xi && Array.isArray(loaded.xi) && loaded.xi.length === 12 && loaded.bowl_xi && Array.isArray(loaded.bowl_xi) && loaded.bowl_xi.length === 12 && Array.isArray(loaded.balls) && loaded.venue) {
    LIVE = loaded;
  } else {
    const defC = teams.includes("Royal Challengers Bengaluru") ? "Royal Challengers Bengaluru" : (teams[0] || "Chasing Team");
    const defB = teams.includes("Chennai Super Kings") ? "Chennai Super Kings" : (teams[1] || "Bowling Team");
    const defV = (homeVenues[defC] && homeVenues[defC][0]) || venueNames[0] || "M Chinnaswamy Stadium, Bengaluru";
    LIVE = {
      chaser: defC,
      bowler: defB,
      venue: defV,
      target: 185,
      xi: defaultTeamXI(defC),
      bowl_xi: defaultBowlingXI(defB),
      balls: [],
      curStriker: 0,
      curNonStriker: 1,
      curBowler: 0,
      impChase: 0,
      impBowl: 0,
    };
  }

  syncContextControls();
  renderXIGrid();
  recomputeAllLiveBalls();
  refreshLiveUI();

  selC.addEventListener("change", () => {
    LIVE.chaser = selC.value;
    LIVE.xi = defaultTeamXI(LIVE.chaser);
    renderXIGrid();
    recomputeAllLiveBalls();
    refreshLiveUI();
  });
  selB.addEventListener("change", () => {
    LIVE.bowler = selB.value;
    LIVE.bowl_xi = defaultBowlingXI(LIVE.bowler);
    renderXIGrid();
    recomputeAllLiveBalls();
    refreshLiveUI();
  });
  selV.addEventListener("change", () => {
    LIVE.venue = selV.value;
    recomputeAllLiveBalls();
    refreshLiveUI();
  });
  $("live-target").addEventListener("input", () => {
    LIVE.target = clamp(+$("live-target").value || 185, 1, 400);
    recomputeAllLiveBalls();
    refreshLiveUI();
  });
  $("btn-load-xi").addEventListener("click", () => {
    LIVE.xi = defaultTeamXI(LIVE.chaser);
    LIVE.bowl_xi = defaultBowlingXI(LIVE.bowler);
    renderXIGrid();
    recomputeAllLiveBalls();
    refreshLiveUI();
  });
  $("btn-reset-live").addEventListener("click", () => {
    LIVE.balls = [];
    LIVE.curStriker = 0;
    LIVE.curNonStriker = 1;
    LIVE.curBowler = 0;
    LIVE.impChase = 0;
    LIVE.impBowl = 0;
    syncContextControls();
    recomputeAllLiveBalls();
    refreshLiveUI();
  });
  $("btn-undo-ball").addEventListener("click", () => {
    if (!LIVE.balls.length) return;
    const removed = LIVE.balls.pop();
    LIVE.curStriker = removed.striker;
    LIVE.curNonStriker = removed.nonStriker;
    LIVE.curBowler = removed.bowler;
    recomputeAllLiveBalls();
    refreshLiveUI();
  });
  $("btn-swap-strike").addEventListener("click", () => {
    const tmp = LIVE.curStriker;
    LIVE.curStriker = LIVE.curNonStriker;
    LIVE.curNonStriker = tmp;
    recomputeAllLiveBalls();
    refreshLiveUI();
  });
  $("lb-striker").addEventListener("change", (e) => {
    LIVE.curStriker = clamp(+e.target.value || 0, 0, 11);
    if (LIVE.curStriker === 11) { LIVE.impChase = 1; $("lb-imp-chase").checked = true; }
    recomputeAllLiveBalls();
    refreshLiveUI();
  });
  $("lb-nonstriker").addEventListener("change", (e) => {
    LIVE.curNonStriker = clamp(+e.target.value || 0, 0, 11);
    if (LIVE.curNonStriker === 11) { LIVE.impChase = 1; $("lb-imp-chase").checked = true; }
    recomputeAllLiveBalls();
    refreshLiveUI();
  });
  $("lb-bowler").addEventListener("change", (e) => {
    LIVE.curBowler = clamp(+e.target.value || 0, 0, 11);
    if (LIVE.curBowler === 11) { LIVE.impBowl = 1; $("lb-imp-bowl").checked = true; }
    recomputeAllLiveBalls();
    refreshLiveUI();
  });
  $("lb-imp-chase").addEventListener("change", (e) => {
    LIVE.impChase = e.target.checked ? 1 : 0;
    recomputeAllLiveBalls();
    refreshLiveUI();
  });
  $("lb-imp-bowl").addEventListener("change", (e) => {
    LIVE.impBowl = e.target.checked ? 1 : 0;
    recomputeAllLiveBalls();
    refreshLiveUI();
  });

  document.querySelectorAll("#ball-pad [data-ball]").forEach((btn) => {
    btn.addEventListener("click", () => recordBall(btn.getAttribute("data-ball")));
  });
}

function nextAvailableBatter(seenSet, outSet, curA, curB) {
  const maxIdx = LIVE.impChase ? 12 : 11;
  for (let i = 0; i < maxIdx; i++) {
    if (i !== curA && i !== curB && !seenSet.has(i) && !outSet.has(i)) return i;
  }
  for (let i = 0; i < 12; i++) {
    if (i !== curA && i !== curB && !outSet.has(i)) return i;
  }
  return clamp(Math.max(curA, curB) + 1, 0, 11);
}

function pickNextBowler(prevBowler, ballsByBowler) {
  for (let step = 1; step <= 11; step++) {
    const cand = (prevBowler + step) % 11;
    if (cand !== prevBowler && (ballsByBowler[cand] || 0) < 24) return cand;
  }
  return (prevBowler + 1) % 11;
}

function isChaseFinished() {
  if (!REPLAY || !REPLAY.latest) return false;
  return !!REPLAY.latest.decided || REPLAY.latest.legalBalls >= 120;
}

function recordBall(code) {
  if (isChaseFinished()) return;
  const spec = DELIVERY_SPECS[code];
  if (!spec) return;

  const s = LIVE.curStriker;
  const ns = LIVE.curNonStriker;
  const bw = LIVE.curBowler;
  const ic = (LIVE.impChase || s === 11 || ns === 11) ? 1 : 0;
  const ib = (LIVE.impBowl || bw === 11) ? 1 : 0;

  let nextS = s;
  let nextNS = ns;

  // 1. Handle wicket -> bring in next batter from Playing 11
  if (spec.isWicket) {
    const seen = new Set(REPLAY.seenBatters);
    const out = new Set(REPLAY.outBatters);
    seen.add(s); seen.add(ns); out.add(s);
    nextS = nextAvailableBatter(seen, out, s, ns);
  }

  // 2. Rotate strike on odd runs scored off bat / byes
  const runningRuns = spec.extraType === "wide" ? (spec.runsTotal - 1) : spec.extraType === "noball" ? (spec.runsTotal - 1) : spec.runsTotal;
  if (runningRuns % 2 === 1) {
    const tmp = nextS; nextS = nextNS; nextNS = tmp;
  }

  // 3. Rotate strike & advance suggested bowler at end of a 6-ball over
  const newLegalBalls = REPLAY.latest.legalBalls + (spec.legal ? 1 : 0);
  const completedOver = spec.legal && newLegalBalls > 0 && newLegalBalls % 6 === 0;
  if (completedOver) {
    const tmp = nextS; nextS = nextNS; nextNS = tmp;
  }

  LIVE.balls.push({
    code,
    striker: s,
    nonStriker: ns,
    bowler: bw,
    nextStriker: nextS,
    nextNonStriker: nextNS,
    impChase: ic,
    impBowl: ib,
  });

  if (LIVE.balls.length === 1) {
    $("live-setup-box").open = false;
  }

  LIVE.curStriker = nextS;
  LIVE.curNonStriker = nextNS;
  LIVE.impChase = ic;
  LIVE.impBowl = ib;

  recomputeAllLiveBalls();

  if (completedOver && !isChaseFinished()) {
    LIVE.curBowler = pickNextBowler(bw, REPLAY.ballsByBowler);
    syncCreaseDropdowns();
    saveLiveState();
  }
  refreshLiveUI();
}

function renderXIGrid() {
  const batters = (DATA.whatif && DATA.whatif.batters) || {};
  const battersBpd = (DATA.whatif && DATA.whatif.batters_bpd) || {};
  const battersAvg = (DATA.whatif && DATA.whatif.batters_avg) || {};
  const bowlersEcon = (DATA.whatif && DATA.whatif.bowlers_econ) || {};
  const bowlersWkt = (DATA.whatif && DATA.whatif.bowlers_wkt) || {};
  const bowlersBalls = (DATA.whatif && DATA.whatif.bowlers_balls) || {};
  const teamSquads = (DATA.whatif && DATA.whatif.team_squads) || {};
  const [cCol, bCol] = getMatchColors(LIVE.chaser, LIVE.bowler);

  const cLbl = $("xi-chaser-label"), bLbl = $("xi-bowler-label");
  if (cLbl) {
    cLbl.textContent = LIVE.chaser + " — Batting Playing 11";
    cLbl.style.color = cCol;
  }
  if (bLbl) {
    bLbl.textContent = LIVE.bowler + " — Bowling Playing 11";
    bLbl.style.color = bCol;
  }

  const chaserPool = (teamSquads[LIVE.chaser] || LIVE.xi.map((x) => x.name)).slice();
  const grid = $("live-xi-grid");
  grid.replaceChildren();
  LIVE.xi.forEach((slot, idx) => {
    const row = document.createElement("div");
    row.className = "xi-slot";
    const num = document.createElement("span");
    num.className = "slot-num";
    num.textContent = idx < 11 ? "#" + (idx + 1) : "IMP";
    num.title = idx < 11 ? "Batting position " + (idx + 1) : "12th man / Impact Player substitute";

    const sel = document.createElement("select");
    sel.setAttribute("aria-label", (idx < 11 ? "Chasing Batter " + (idx + 1) : "Chasing Impact Player"));
    const opts = chaserPool.includes(slot.name) ? chaserPool : [slot.name, ...chaserPool];
    opts.forEach((pName) => {
      const o = document.createElement("option");
      o.value = pName;
      o.textContent = pName;
      sel.appendChild(o);
    });
    sel.value = slot.name;

    const srTag = document.createElement("span");
    srTag.className = "sr-tag";
    srTag.textContent = "SR " + Number(slot.sr).toFixed(1);

    sel.addEventListener("change", () => {
      slot.name = sel.value;
      slot.sr = slot.name in batters ? batters[slot.name] : 125.0;
      slot.bpd = slot.name in battersBpd ? battersBpd[slot.name] : 18.0;
      slot.avg = slot.name in battersAvg ? battersAvg[slot.name] : 20.0;
      srTag.textContent = "SR " + Number(slot.sr).toFixed(1);
      recomputeAllLiveBalls();
      refreshLiveUI();
    });

    row.append(num, sel, srTag);
    grid.appendChild(row);
  });

  const bowlerPool = (teamSquads[LIVE.bowler] || (LIVE.bowl_xi || []).map((x) => x.name)).slice();
  const bGrid = $("live-bowl-xi-grid");
  if (bGrid) {
    bGrid.replaceChildren();
    if (!LIVE.bowl_xi || LIVE.bowl_xi.length !== 12) {
      LIVE.bowl_xi = defaultBowlingXI(LIVE.bowler);
    }
    LIVE.bowl_xi.forEach((slot, idx) => {
      const row = document.createElement("div");
      row.className = "xi-slot";
      const num = document.createElement("span");
      num.className = "slot-num";
      num.textContent = idx < 11 ? "#" + (idx + 1) : "IMP";
      num.title = idx < 11 ? "Bowling squad slot " + (idx + 1) : "12th man / Impact Player substitute";

      const sel = document.createElement("select");
      sel.setAttribute("aria-label", (idx < 11 ? "Bowling Player " + (idx + 1) : "Bowling Impact Player"));
      const opts = bowlerPool.includes(slot.name) ? bowlerPool : [slot.name, ...bowlerPool];
      opts.forEach((pName) => {
        const o = document.createElement("option");
        o.value = pName;
        o.textContent = pName;
        sel.appendChild(o);
      });
      sel.value = slot.name;

      const econTag = document.createElement("span");
      econTag.className = "sr-tag";
      econTag.textContent = "Econ " + Number(slot.econ).toFixed(2);

      sel.addEventListener("change", () => {
        slot.name = sel.value;
        slot.econ = slot.name in bowlersEcon ? bowlersEcon[slot.name] : 8.32;
        slot.wkt_rate = slot.name in bowlersWkt ? bowlersWkt[slot.name] : 0.04732;
        slot.balls = slot.name in bowlersBalls ? bowlersBalls[slot.name] : 0;
        econTag.textContent = "Econ " + Number(slot.econ).toFixed(2);
        recomputeAllLiveBalls();
        refreshLiveUI();
      });

      row.append(num, sel, econTag);
      bGrid.appendChild(row);
    });
  }
}

function syncCreaseDropdowns() {
  const b1 = $("lb-striker"), b2 = $("lb-nonstriker"), bw = $("lb-bowler");
  const ballsByBat = (REPLAY && REPLAY.ballsByBatter) || new Array(12).fill(0);
  const runsByBat = (REPLAY && REPLAY.runsByBatter) || new Array(12).fill(0);
  const ballsByBowl = (REPLAY && REPLAY.ballsByBowler) || new Array(12).fill(0);

  [b1, b2].forEach((sel) => {
    if (!sel) return;
    sel.replaceChildren();
    LIVE.xi.forEach((slot, idx) => {
      const o = document.createElement("option");
      o.value = idx;
      const bf = ballsByBat[idx] || 0;
      const rf = runsByBat[idx] || 0;
      const liveTxt = bf > 0 ? " · " + rf + "(" + bf + ")" : " · SR " + Number(slot.sr).toFixed(0);
      o.textContent = (idx < 11 ? "#" + (idx + 1) : "IMP") + " " + slot.name + liveTxt;
      sel.appendChild(o);
    });
  });
  if (b1) b1.value = clamp(LIVE.curStriker, 0, 11);
  if (b2) b2.value = clamp(LIVE.curNonStriker, 0, 11);

  if (bw && LIVE.bowl_xi) {
    bw.replaceChildren();
    LIVE.bowl_xi.forEach((slot, idx) => {
      const bb = ballsByBowl[idx] || 0;
      const o = document.createElement("option");
      o.value = idx;
      const quotaNote = bb >= 24 ? "4.0/4 — done" : fmtOvers(bb) + "/4 ov";
      o.textContent = (idx < 11 ? "#" + (idx + 1) : "IMP") + " " + slot.name + " (" + quotaNote + ", Econ " + Number(slot.econ).toFixed(2) + ")";
      bw.appendChild(o);
    });
    bw.value = clamp(LIVE.curBowler, 0, 11);
  }
}

function simulateNextBall(code) {
  const spec = DELIVERY_SPECS[code];
  const s = LIVE.curStriker;
  const ns = LIVE.curNonStriker;
  const bw = LIVE.curBowler;
  let nextS = s;
  let nextNS = ns;
  if (spec.isWicket) {
    const seen = new Set(REPLAY.seenBatters);
    const out = new Set(REPLAY.outBatters);
    seen.add(s); seen.add(ns); out.add(s);
    nextS = nextAvailableBatter(seen, out, s, ns);
  }
  const simBalls = [
    ...LIVE.balls,
    {
      code,
      striker: s,
      nonStriker: ns,
      bowler: bw,
      nextStriker: nextS,
      nextNonStriker: nextNS,
      impChase: (LIVE.impChase || s === 11 || ns === 11) ? 1 : 0,
      impBowl: (LIVE.impBowl || bw === 11) ? 1 : 0,
    },
  ];
  return replayBalls(simBalls, LIVE).latest;
}

function renderNextBallSensitivity(parent, baseP, cCol, bCol) {
  if (isChaseFinished()) return;
  const nextLegal = REPLAY.latest.legalBalls + 1;
  const nextLabel = Math.floor((nextLegal - 1) / 6) + "." + (((nextLegal - 1) % 6) + 1);
  const scenarios = [
    { title: "Wicket", code: "W" },
    { title: "Dot", code: "0" },
    { title: "Four", code: "4" },
    { title: "Six", code: "6" },
  ];

  const box = document.createElement("div");
  box.className = "sens-box";
  const head = document.createElement("div");
  head.className = "sens-head";
  const t = document.createElement("span");
  t.className = "sens-title";
  t.textContent = "Next-Ball Sensitivity (Ball " + nextLabel + ")";
  const hint = document.createElement("span");
  hint.className = "sens-sub";
  hint.textContent = "click to log";
  head.append(t, hint);
  box.appendChild(head);

  const strip = document.createElement("div");
  strip.className = "sens-strip sens-strip-4";
  scenarios.forEach((sc) => {
    const res = simulateNextBall(sc.code);
    const deltaPts = Math.round((res.p - baseP) * 100);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sens-pill";
    btn.title = "Record " + sc.title + " (" + sc.code + ") for Ball " + nextLabel;
    btn.addEventListener("click", () => recordBall(sc.code));

    const lbl = document.createElement("span");
    lbl.className = "sens-pill-lbl";
    lbl.textContent = sc.title + " (" + sc.code + ")";

    const valRow = document.createElement("span");
    valRow.className = "sens-pill-val";
    const probSpan = document.createElement("strong");
    probSpan.textContent = pct(res.p) + "%";
    probSpan.style.color = res.p >= 0.5 ? cCol : bCol;

    const deltaSpan = document.createElement("span");
    deltaSpan.className = "sens-delta " + (deltaPts > 0 ? "is-pos" : deltaPts < 0 ? "is-neg" : "is-flat");
    deltaSpan.textContent = (deltaPts > 0 ? "+" : deltaPts < 0 ? "−" : "") + Math.abs(deltaPts) + "%";
    valRow.append(probSpan, deltaSpan);

    btn.append(lbl, valRow);
    strip.appendChild(btn);
  });

  box.appendChild(strip);
  parent.appendChild(box);
}

function renderThisOverStrip() {
  const strip = $("this-over-strip");
  const lbl = $("this-over-lbl");
  if (!strip || !REPLAY) return;
  strip.replaceChildren();

  const legalBalls = REPLAY.latest.legalBalls;
  const activeOverNum = (legalBalls > 0 && legalBalls % 6 === 0 && !isChaseFinished())
    ? Math.floor(legalBalls / 6) + 1
    : Math.floor(legalBalls / 6) + 1;
  // Show balls of the current in-progress over, or if an over just ended show that completed over
  const displayOverNum = (legalBalls > 0 && legalBalls % 6 === 0)
    ? Math.floor(legalBalls / 6)
    : Math.floor(legalBalls / 6) + 1;

  const overBalls = REPLAY.computed.filter((b) => b.overNum === displayOverNum);
  const ovRuns = overBalls.reduce((s, b) => s + b.runsTotal, 0);
  if (lbl) {
    lbl.textContent = overBalls.length
      ? "Over " + displayOverNum + " (" + ovRuns + " runs)"
      : "Over " + activeOverNum + " — ready";
  }

  if (!overBalls.length) {
    const empty = document.createElement("span");
    empty.className = "note";
    empty.textContent = "No deliveries bowled in this over yet.";
    strip.appendChild(empty);
    return;
  }

  overBalls.forEach((b) => {
    const chip = document.createElement("span");
    let cls = "ball-bubble";
    if (b.isWicket) cls += " is-wkt";
    else if (b.code === "4" || b.code === "Nb+4") cls += " is-four";
    else if (b.code === "6" || b.code === "Nb+6") cls += " is-six";
    else if (b.extraType) cls += " is-extra";
    else if (b.runsTotal === 0) cls += " is-dot";
    chip.className = cls;
    chip.textContent = b.label;
    strip.appendChild(chip);
  });
}

function renderDepthAndQuotas(o, cCol, bCol) {
  const host = $("live-depth-grid");
  if (!host) return;
  host.replaceChildren();

  /* 1. Bowling Quota Tracker */
  const bowlCard = document.createElement("div");
  bowlCard.className = "live-stat-card depth-card";
  const bHead = document.createElement("div");
  bHead.className = "live-stat-head";
  bHead.textContent = LIVE.bowler + " — Bowling Quota Tracker";
  bHead.style.color = bCol;
  bowlCard.appendChild(bHead);

  const ballsByBowler = REPLAY.ballsByBowler || new Array(12).fill(0);
  const maxBowlIdx = (o.impBowl || (ballsByBowler[11] || 0) > 0) ? 12 : 11;
  const bowlItems = [];
  for (let idx = 0; idx < maxBowlIdx; idx++) {
    const slot = LIVE.bowl_xi && LIVE.bowl_xi[idx];
    if (!slot) continue;
    const bowledBalls = ballsByBowler[idx] || 0;
    const careerBalls = Number(slot.balls) || 0;
    bowlItems.push({
      idx,
      name: slot.name,
      econ: Number(slot.econ) || 8.32,
      careerBalls,
      bowledBalls,
      leftBalls: Math.max(0, 24 - bowledBalls),
    });
  }
  const frontline = bowlItems.filter((b) => b.bowledBalls > 0 || b.careerBalls >= 60);
  const restBowlers = bowlItems.filter((b) => !frontline.includes(b)).sort((a, b) => b.careerBalls - a.careerBalls);
  const displayBowlers = [...frontline, ...restBowlers.slice(0, Math.max(0, 6 - frontline.length))]
    .sort((a, b) => (b.bowledBalls > 0 ? 1 : 0) - (a.bowledBalls > 0 ? 1 : 0) || a.econ - b.econ)
    .slice(0, 7);

  const qList = document.createElement("div");
  qList.className = "quota-list";
  displayBowlers.forEach((b) => {
    const row = document.createElement("div");
    row.className = "quota-row" + (b.leftBalls === 0 ? " is-done" : "");

    const nameWrap = document.createElement("div");
    nameWrap.className = "quota-name";
    const nm = document.createElement("span");
    nm.textContent = b.name;
    nameWrap.appendChild(nm);
    if (b.idx === 11) {
      const badge = document.createElement("span");
      badge.className = "mini-tag";
      badge.textContent = "IMP";
      nameWrap.appendChild(badge);
    }

    const dots = document.createElement("div");
    dots.className = "quota-dots";
    dots.setAttribute("aria-label", fmtOvers(b.bowledBalls) + " of 4 overs bowled");
    for (let k = 0; k < 4; k++) {
      const dot = document.createElement("span");
      const overFill = clamp((b.bowledBalls - k * 6) / 6, 0, 1);
      dot.className = "q-dot" + (overFill >= 1 ? " used" : overFill > 0 ? " partial" : "");
      if (overFill >= 1) {
        dot.style.background = bCol;
      } else if (overFill > 0) {
        dot.style.background = "linear-gradient(90deg, " + bCol + " " + Math.round(overFill * 100) + "%, var(--paper) " + Math.round(overFill * 100) + "%)";
        dot.style.borderColor = bCol;
      }
      dots.appendChild(dot);
    }

    const meta = document.createElement("span");
    meta.className = "quota-meta";
    meta.textContent = (b.leftBalls === 0 ? "Done" : fmtOvers(b.leftBalls) + " ov left") + " · Econ " + f2(b.econ, 2);

    row.append(nameWrap, dots, meta);
    qList.appendChild(row);
  });
  bowlCard.appendChild(qList);

  /* 2. Dugout Batting Depth Review */
  const batCard = document.createElement("div");
  batCard.className = "live-stat-card depth-card";
  const batHead = document.createElement("div");
  batHead.className = "live-stat-head";
  batHead.textContent = LIVE.chaser + " — Dugout Batting Depth";
  batHead.style.color = cCol;
  batCard.appendChild(batHead);

  const battersAvg = (DATA.whatif && DATA.whatif.batters_avg) || {};
  const dugout = [];
  const maxBatIdx = o.impChase ? 12 : 11;
  for (let idx = 0; idx < maxBatIdx; idx++) {
    if (!REPLAY.seenBatters.has(idx) && LIVE.xi[idx]) {
      const slot = LIVE.xi[idx];
      const avg = slot.name in battersAvg ? Number(battersAvg[slot.name]) : 20.0;
      const sr = Number(slot.sr) || 125.0;
      dugout.push({ idx, name: slot.name, avg, sr });
    }
  }
  const top3Set = new Set(
    dugout.slice().sort((a, b) => b.avg - a.avg).slice(0, 3).map((x) => x.idx)
  );

  if (!dugout.length) {
    const empty = document.createElement("p");
    empty.className = "note";
    empty.style.marginTop = "6px";
    empty.textContent = "No batters remaining in the dugout.";
    batCard.appendChild(empty);
  } else {
    const dList = document.createElement("div");
    dList.className = "dugout-list";
    dugout.forEach((b) => {
      const row = document.createElement("div");
      row.className = "dugout-row";

      const left = document.createElement("div");
      left.className = "dugout-name";
      const pos = document.createElement("span");
      pos.className = "dugout-pos";
      pos.textContent = b.idx < 11 ? "#" + (b.idx + 1) : "IMP";
      const nm = document.createElement("span");
      nm.textContent = b.name;
      left.append(pos, nm);
      if (top3Set.has(b.idx)) {
        const badge = document.createElement("span");
        badge.className = "mini-tag top3-tag";
        badge.style.borderColor = cCol;
        badge.style.color = cCol;
        badge.textContent = "Top 3";
        left.appendChild(badge);
      }

      const stats = document.createElement("span");
      stats.className = "dugout-meta";
      stats.textContent = "Avg " + f2(b.avg, 1) + " · SR " + f2(b.sr, 1);

      row.append(left, stats);
      dList.appendChild(row);
    });
    batCard.appendChild(dList);
  }

  host.append(bowlCard, batCard);
}

function refreshLiveUI() {
  if (!LIVE || !REPLAY) return;
  const [cCol, bCol] = getMatchColors(LIVE.chaser, LIVE.bowler);
  document.documentElement.style.setProperty("--live-chaser-color", cCol);
  document.documentElement.style.setProperty("--live-bowler-color", bCol);
  const cLbl = $("xi-chaser-label"), bLbl = $("xi-bowler-label");
  if (cLbl) cLbl.style.color = cCol;
  if (bLbl) bLbl.style.color = bCol;

  const finished = isChaseFinished();
  const latest = REPLAY.latest;
  $("btn-undo-ball").disabled = LIVE.balls.length === 0;
  document.querySelectorAll("#ball-pad [data-ball]").forEach((btn) => {
    btn.disabled = finished;
  });

  if (finished) {
    $("live-over-title").textContent = latest.decided === "won"
      ? "Chase complete — " + LIVE.chaser + " won (" + latest.runs + "/" + latest.wkts + " in " + fmtOvers(latest.legalBalls) + " ov)"
      : "Chase complete — " + LIVE.bowler + " won (" + latest.runs + "/" + latest.wkts + " in " + fmtOvers(latest.legalBalls) + " ov)";
  } else {
    const nextLegal = latest.legalBalls + 1;
    const nextDisp = Math.floor((nextLegal - 1) / 6) + "." + (((nextLegal - 1) % 6) + 1);
    $("live-over-title").textContent = "Ball " + nextDisp + " — " + latest.runs + "/" + latest.wkts + " (Target " + LIVE.target + ")";
  }

  renderThisOverStrip();
  drawLiveWorm();
  drawLiveState();
  drawLiveLog();
}

function drawLiveWorm() {
  const svg = $("live-worm");
  if (!svg || !LIVE || !REPLAY) return;
  const [cCol, bCol] = getMatchColors(LIVE.chaser, LIVE.bowler);
  const legalPoints = REPLAY.computed
    .filter((b) => b.legal || b.decided)
    .map((b) => [b.legalBalls / 6.0, b.runs, b.wkts, b.p, b.pB]);
  renderWormSVG(svg, LIVE.chaser, LIVE.bowler, cCol, bCol, legalPoints, true, "live-clip");
}

function drawLiveState() {
  const s = $("live-state");
  if (!s || !LIVE || !REPLAY) return;
  s.replaceChildren();
  const [cCol, bCol] = getMatchColors(LIVE.chaser, LIVE.bowler);
  const add = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = txt; s.appendChild(e); return e; };

  const o = REPLAY.latest;
  const ctx = o.ctx || getContextStats(LIVE);
  const homeLabel = ctx.home_status === "chaser" ? (LIVE.chaser + " home")
    : ctx.home_status === "bowler" ? (LIVE.bowler + " home") : "Neutral";
  const diffStr = (ctx.target_vs_season_avg >= 0 ? "+" : "") + f2(ctx.target_vs_season_avg, 1);

  const b1 = LIVE.xi[LIVE.curStriker] || { name: "Batter 1", sr: 125 };
  const b2 = LIVE.xi[LIVE.curNonStriker] || { name: "Batter 2", sr: 125 };
  const b1Balls = REPLAY.ballsByBatter[LIVE.curStriker] || 0;
  const b2Balls = REPLAY.ballsByBatter[LIVE.curNonStriker] || 0;
  const b1Runs = REPLAY.runsByBatter[LIVE.curStriker] || 0;
  const b2Runs = REPLAY.runsByBatter[LIVE.curNonStriker] || 0;
  const bwSlot = (LIVE.bowl_xi && LIVE.bowl_xi[LIVE.curBowler]) || { name: "Bowler 1", econ: 8.32 };
  const bwBalls = REPLAY.ballsByBowler[LIVE.curBowler] || 0;

  add("div", "over", LIVE.balls.length === 0
    ? "Pre-innings: 0/0 (Target " + LIVE.target + ")"
    : "After " + fmtOvers(o.legalBalls) + " of 20.0 overs: " + o.runs + "/" + o.wkts + " (Target " + LIVE.target + ")");
  const big = add("div", "big", "");
  big.style.color = o.p >= 0.5 ? cCol : bCol;
  big.append(pct(o.p));
  const sm = document.createElement("small"); sm.textContent = "%"; big.append(sm);
  const cap = add("div", "big-cap", "");
  cap.replaceChildren(
    makeTeamBadge(LIVE.chaser, cCol),
    document.createTextNode(LIVE.balls.length === 0 ? " pre-chase win chance" : " live win chance (ball-by-ball)")
  );
  const sp = document.createElement("div"); sp.className = "split"; sp.style.background = bCol;
  const i = document.createElement("i"); i.style.width = (o.p * 100).toFixed(1) + "%"; i.style.background = cCol; sp.appendChild(i); s.appendChild(sp);

  const summaryDl = document.createElement("dl");
  const addRow = (k, v) => {
    const dt = document.createElement("dt"); dt.textContent = k;
    const dd = document.createElement("dd"); dd.textContent = v;
    summaryDl.append(dt, dd);
  };
  const parDiffStr = (o.par_score_diff >= 0 ? "+" : "") + f2(o.par_score_diff, 1);
  addRow("Needs", o.need + " off " + o.ballsLeft + " balls");
  addRow("Rates (CRR / RRR)", f2(o.crr) + " / " + f2(o.rrr) + " (" + (o.rrd >= 0 ? "+" : "") + f2(o.rrd) + ")");
  addRow("DLS status", f2(o.dls_resources, 1) + "% left · " + parDiffStr + " vs par");
  addRow("Run-rate rule", o.pB > 0.5 ? "Ahead/on rate (" + pct(o.pB) + "%)" : "Behind rate (" + pct(o.pB) + "%)");
  s.appendChild(summaryDl);

  if (o.contributions && o.contributions.length && !o.decided) {
    renderAttributionBars(s, o.contributions, cCol, bCol, "Why " + pct(o.p) + "%? Top drivers", 6);
  }
  renderNextBallSensitivity(s, o.p, cCol, bCol);

  const groupsWrap = $("live-stats-grid");
  if (!groupsWrap) return;
  groupsWrap.replaceChildren();
  const statsSub = $("live-stats-sub");
  if (statsSub) {
    statsSub.textContent = LIVE.chaser + " vs " + LIVE.bowler + " · " + LIVE.venue;
  }

  const makeGroup = (title, items) => {
    const card = document.createElement("div");
    card.className = "live-stat-card";
    const h = document.createElement("div");
    h.className = "live-stat-head";
    h.textContent = title;
    card.appendChild(h);
    const dl = document.createElement("dl");
    dl.className = "live-stat-dl";
    items.forEach(([k, parts]) => {
      const rowDiv = document.createElement("div");
      rowDiv.className = "live-stat-row";
      const dt = document.createElement("dt");
      dt.textContent = k;
      const dd = document.createElement("dd");
      const arr = Array.isArray(parts) ? parts : [parts];
      arr.forEach((pText, idx) => {
        if (idx > 0) {
          const sep = document.createElement("span");
          sep.className = "stat-dot";
          sep.textContent = "·";
          dd.appendChild(sep);
        }
        const span = document.createElement("span");
        span.className = idx === 0 ? "stat-main" : "stat-sub";
        span.textContent = pText;
        dd.appendChild(span);
      });
      rowDiv.append(dt, dd);
      dl.appendChild(rowDiv);
    });
    card.appendChild(dl);
    groupsWrap.appendChild(card);
  };

  const vParDiffStr = (ctx.target_vs_venue_par >= 0 ? "+" : "") + f2(ctx.target_vs_venue_par, 1);
  const phaseLabel = o.is_powerplay ? ("Powerplay (" + o.powerplay_balls_left + "b left)") : o.is_death ? "Death overs (15–20)" : "Middle overs (7–14)";

  makeGroup("Chase Rates & DLS State", [
    ["Needs", [o.need + " off " + o.ballsLeft + " balls", Math.round(o.runs_needed_frac * 100) + "% of target"]],
    ["Current / req. rate", [f2(o.crr) + " / " + f2(o.rrr), "gap " + (o.rrd >= 0 ? "+" : "") + f2(o.rrd)]],
    ["DLS resources & par", [f2(o.dls_resources, 1) + "% left", parDiffStr + " vs DLS par", f2(o.runs_needed_per_wicket, 1) + " R/wkt"]],
    ["Run-rate rule", [o.pB > 0.5 ? "Ahead/on rate (" + pct(o.pB) + "%)" : "Behind rate (" + pct(o.pB) + "%)"]],
  ]);

  makeGroup("Phase, Momentum & Partnership", [
    ["Match phase", [phaseLabel]],
    ["Last 18 balls", [o.runs_last_3 + "R, " + o.wkts_last_3 + "W, " + o.bounds_last_3 + "×4/6", "accel " + (o.accel >= 0 ? "+" : "") + f2(o.accel)]],
    ["Partnership", [o.bslw + "b since wkt", o.bat_runs_sum + "R by pair at crease"]],
    ["Impact players", ["Chaser: " + (o.impChase ? "Used" : "Unused"), "Bowler: " + (o.impBowl ? "Used" : "Unused")]],
  ]);

  makeGroup("Batting Crease & Dugout", [
    ["At the crease", [b1.name + "* " + b1Runs + "(" + b1Balls + ")", b2.name + " " + b2Runs + "(" + b2Balls + ")"]],
    ["Batter metrics", ["Mean SR " + f2(o.bat_sr_mean, 1), "BPD " + f2(o.bat_bpd_mean, 1), "Settled×SR " + f2(o.settled_sr_interaction, 1)]],
    ["Dugout depth", [o.rem_bat_n + " batters left", "Top-3 avg sum " + f2(o.rem_bat_quality, 1) + " (SR " + f2(o.rem_bat_sr, 1) + ")"]],
  ]);

  makeGroup("Bowling, Venue & Team Form", [
    ["Current bowler", [bwSlot.name, fmtOvers(bwBalls) + "/4 ov, Econ " + f2(bwSlot.econ, 2)]],
    ["Bowling attack", ["Rem. econ " + f2(o.bowl_rem_econ, 2), "Top-2 overs left " + f2(o.best_bowler_overs_left, 1)]],
    ["Venue & home edge", [LIVE.venue.split(",")[0] + " (" + f2(ctx.venue_rate * 100, 1) + "% chase)", homeLabel + " (" + (ctx.home_edge >= 0 ? "+" : "") + f2(ctx.home_edge, 3) + ")"]],
    ["Target vs par", [vParDiffStr + " vs venue par (" + f2(ctx.venue_par, 1) + ")", diffStr + " vs season avg"]],
    ["Team form (last 5)", ["Chaser " + f2(ctx.chaser_form, 2) + " (" + ctx.chaser_wins + "/5)", "Bowler " + f2(ctx.bowler_form, 2) + " (" + ctx.bowler_wins + "/5)"]],
  ]);

  renderDepthAndQuotas(o, cCol, bCol);
}

function drawLiveLog() {
  const wrap = $("live-log-wrap"), body = $("live-log-body");
  if (!wrap || !body || !LIVE || !REPLAY) return;
  if (!REPLAY.computed.length) {
    wrap.hidden = true;
    return;
  }
  wrap.hidden = false;
  body.replaceChildren();
  const [cCol, bCol] = getMatchColors(LIVE.chaser, LIVE.bowler);

  // Group deliveries by over number (newest over on top)
  const byOver = new Map();
  REPLAY.computed.forEach((b) => {
    if (!byOver.has(b.overNum)) byOver.set(b.overNum, []);
    byOver.get(b.overNum).push(b);
  });

  Array.from(byOver.entries()).reverse().forEach(([ovNum, list]) => {
    const last = list[list.length - 1];
    const tr = document.createElement("tr");
    const ovRuns = list.reduce((acc, x) => acc + x.runsTotal, 0);
    const ovWkts = list.reduce((acc, x) => acc + (x.isWicket ? 1 : 0), 0);
    const bwName = (LIVE.bowl_xi && LIVE.bowl_xi[last.bowler] && LIVE.bowl_xi[last.bowler].name) || ("#" + (last.bowler + 1));
    const b1 = (LIVE.xi[last.striker] && LIVE.xi[last.striker].name) || ("#" + (last.striker + 1));
    const b2 = (LIVE.xi[last.nonStriker] && LIVE.xi[last.nonStriker].name) || ("#" + (last.nonStriker + 1));

    const cells = [
      "Over " + ovNum,
      bwName,
      list.map((x) => x.label).join(" "),
      ovRuns + "R / " + ovWkts + "W",
      last.runs + "/" + last.wkts + " (" + fmtOvers(last.legalBalls) + " ov)",
      b1 + " (" + (last.runsByBatter[last.striker] || 0) + "), " + b2 + " (" + (last.runsByBatter[last.nonStriker] || 0) + ")",
      f2(last.rrr),
      pct(last.pB) + "%",
      pct(last.p) + "%",
    ];
    cells.forEach((c, idx) => {
      const td = document.createElement("td");
      if (idx === 8) {
        td.style.fontWeight = "700";
        td.style.color = last.p >= 0.5 ? cCol : bCol;
      }
      td.textContent = c;
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });
}

/* ---------- scenario simulator (ball-by-ball precision) ---------- */
let WI;
function initWhatIf() {
  WI = DATA.whatif;
  const [tmin, tmax] = WI.target_range;
  const t = $("wi-target");
  t.min = Math.max(60, tmin);
  t.max = tmax;
  const defaultParVal = Math.round((WI && WI.default_recent_par) || (DATA.meta && DATA.meta.mean_target_fit) || 195);
  t.value = defaultParVal;
  ["wi-target", "wi-balls", "wi-runs", "wi-wkts"].forEach((id) => $(id).addEventListener("input", drawWhatIf));
  $("wi-note").textContent = "Venue par is anchored at the recent IPL average (" + defaultParVal + " runs). Use the Live Ball-by-Ball Scorer above to include team lineups, venues, bowling quotas, and Impact Players.";
  drawWhatIf();
}

function wiProb(target, ballsBowled, runs, wk) {
  const ballsLeft = 120 - ballsBowled, need = target - runs, hand = 10 - wk;
  const rrr = Math.min(36, (need / ballsLeft) * 6), crr = (runs * 6) / ballsBowled;
  const dls_resources = computeDLSResources(ballsLeft, wk);
  const par_score_diff = runs - target * (1 - dls_resources / 100);
  const defaultPar = (DATA && DATA.whatif && DATA.whatif.default_recent_par) || (DATA && DATA.meta && DATA.meta.mean_target_fit) || 195;
  const v = {
    runs_so_far: runs, target, target_vs_venue_par: target - defaultPar, wickets_lost: wk, balls_left: ballsLeft,
    current_run_rate: crr, required_run_rate: rrr, run_rate_diff: rrr - crr, runs_needed_frac: need / target,
    resources: ballsLeft * hand, dls_resources, par_score_diff, runs_needed_per_wicket: need / hand,
  };
  const detailed = evalFullModelDetailed(v, false);
  return { p: detailed.p, contributions: detailed.contributions, need, ballsLeft, rrr: (need / ballsLeft) * 6, crr, ahead: crr >= (need / ballsLeft) * 6 };
}

function drawWhatIf() {
  if (!WI) return;
  const target = +$("wi-target").value, ballsBowled = +$("wi-balls").value, wk = +$("wi-wkts").value;
  const rs = $("wi-runs"); rs.min = 0; rs.max = target - 1;
  let runs = clamp(+rs.value || 0, 0, target - 1);
  if (!rs.dataset.init) { runs = Math.round((target / 120) * ballsBowled * 0.95); rs.dataset.init = "1"; }
  rs.value = runs;
  $("o-target").textContent = target;
  $("o-balls").textContent = fmtOvers(ballsBowled) + " ov (" + ballsBowled + " balls)";
  $("o-runs").textContent = runs;
  $("o-wkts").textContent = wk;
  const r = wiProb(target, ballsBowled, runs, wk);
  const s = $("wi-out"); s.replaceChildren();
  const add = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = txt; s.appendChild(e); return e; };
  const big = add("div", "big", "");
  big.style.color = r.p >= 0.5 ? css("--outfield") : css("--dusk");
  big.append(pct(r.p));
  const sm = document.createElement("small"); sm.textContent = "%"; big.append(sm);
  add("div", "big-cap", "chance the chasing team wins");
  const sp = document.createElement("div"); sp.className = "split"; sp.style.background = css("--dusk");
  const i = document.createElement("i"); i.style.width = (r.p * 100).toFixed(1) + "%"; i.style.background = css("--outfield"); sp.appendChild(i); s.appendChild(sp);
  const dl = document.createElement("dl");
  const row = (k, v) => { const dt = document.createElement("dt"); dt.textContent = k; const dd = document.createElement("dd"); dd.textContent = v; dl.append(dt, dd); };
  row("Needs", r.need + " off " + r.ballsLeft + " balls");
  row("Required rate", f2(r.rrr) + " an over");
  row("Scoring at", f2(r.crr) + " an over");
  row("Run-rate rule", r.ahead ? "on or ahead of the rate" : "behind the rate");
  s.appendChild(dl);
  if (r.contributions && r.contributions.length) {
    renderAttributionBars(s, r.contributions, css("--outfield"), css("--ball"), "Why " + pct(r.p) + "%? Top drivers", 5);
  }
}
