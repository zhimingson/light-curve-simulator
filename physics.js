// Error bars, noise and the single-lens fit. Magnifications come from engine.js.
{
const CADENCE_MINUTES = 12.1, SEASON_DAYS = 70.5, SIZE_FLUX_EXPONENT = 0.225, FLOOR = 0.001;

function season(cadenceMinutes = CADENCE_MINUTES) {
  const step = cadenceMinutes / 1440, count = Math.floor(SEASON_DAYS / step) + 1;
  return Float64Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * step);
}

function pointSource(u) {
  const u2 = u * u;
  return (u2 + 2) / Math.sqrt(u2 * (u2 + 4));
}

function singleLens(engine, time, { t0, u0, tE, rho }) {
  const impact = Math.max(Math.abs(u0), 1e-12);
  return time.map(t => {
    const x = (t - t0) / tE, u = Math.hypot(impact, x);
    return u < 50 * rho ? engine._finite_source(u, rho) : pointSource(u);
  });
}

function binaryLens(engine, time, { t0, u0, tE, rho, s, q, alpha }) {
  const n = time.length, memory = engine._malloc(8 * (7 + 2 * n)), start = memory / 8;
  engine.HEAPF64.set([Math.log(s), Math.log(q), u0, alpha, Math.log(rho), Math.log(tE), t0], start);
  engine.HEAPF64.set(time, start + 7);
  engine._binary_light_curve(memory, memory + 56, memory + 56 + 8 * n, n);
  const result = engine.HEAPF64.slice(start + 7 + n, start + 7 + 2 * n);
  engine._free(memory);
  return result;
}

function binarySource(engine, time, { t0, u0, tE, rho, fluxRatio, separation, angle }) {
  const first = singleLens(engine, time, { t0, u0, tE, rho });
  const second = singleLens(engine, time, {
    t0: t0 + tE * separation * Math.cos(angle),
    u0: u0 + separation * Math.sin(angle),
    tE,
    rho: rho * fluxRatio ** SIZE_FLUX_EXPONENT,
  });
  return first.map((a, i) => (a + fluxRatio * second[i]) / (1 + fluxRatio));
}

function fixedPrecision(precision) {
  const photon = precision ** 2 - FLOOR ** 2;
  return { baseline: 1, error: f => Math.sqrt(photon * f + (FLOOR * f) ** 2) };
}

function roman(sourceMagnitude, sourceShare, crowding) {
  const seconds = 67, background = 9 * ((3.43 + 1.072) * seconds + 12.12 ** 2);
  const source = 0.763 * 10 ** (0.4 * (27.615 - sourceMagnitude)) * seconds;
  return {
    baseline: source / sourceShare,
    error: f => Math.sqrt(crowding * (f + background) + (FLOOR * f) ** 2),
  };
}

function normals(seed) {
  let a = seed >>> 0;
  const uniform = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform());
}

function drawNoise(kind, time, seed) {
  if (kind === "none") return new Float64Array(time.length);
  const normal = normals(seed), white = time.map(() => normal());
  if (kind === "gaussian") return white;
  const memory = Math.exp(-(time[1] - time[0]) / 0.1), kick = Math.sqrt(1 - memory ** 2);
  let drift = normal();
  return white.map((w, i) => {
    if (i) drift = memory * drift + kick * normal();
    return w + 0.3 * drift;
  });
}

// Fluxes come back in units of the baseline.
function observe(time, magnification, sourceShare, errors, noise) {
  const truth = magnification.map(a => sourceShare * a + 1 - sourceShare);
  const error = truth.map(f => errors.error(f * errors.baseline) / errors.baseline);
  return { time, truth, error, flux: truth.map((f, i) => f + error[i] * noise[i]) };
}

function chi2({ flux, error }, model) {
  return flux.reduce((sum, f, i) => sum + ((f - model[i]) / error[i]) ** 2, 0);
}

function withBestFluxes(curve, magnification) {
  const { flux, error } = curve;
  let w = 0, a = 0, f = 0;
  for (let i = 0; i < flux.length; i++) {
    const weight = 1 / error[i] ** 2;
    w += weight; a += weight * magnification[i]; f += weight * flux[i];
  }
  a /= w; f /= w;
  let covariance = 0, variance = 0;
  for (let i = 0; i < flux.length; i++) {
    const weight = 1 / error[i] ** 2, da = magnification[i] - a;
    covariance += weight * da * (flux[i] - f); variance += weight * da * da;
  }
  const source = variance > 0 ? Math.max(0, covariance / variance) : 0;
  return magnification.map(m => f + source * (m - a));
}

function solve(matrix, vector) {
  const rows = matrix.map((row, i) => [...row, vector[i]]), n = rows.length;
  for (let c = 0; c < n; c++) {
    let pivot = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(rows[r][c]) > Math.abs(rows[pivot][c])) pivot = r;
    [rows[c], rows[pivot]] = [rows[pivot], rows[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const factor = rows[r][c] / rows[c][c];
      for (let k = c; k <= n; k++) rows[r][k] -= factor * rows[c][k];
    }
  }
  return rows.map((row, i) => row[n] / row[i]);
}

function descend(engine, curve, start) {
  const n = curve.time.length;
  const evaluate = x => {
    const [t0, u0, logTE, logRho] = x;
    const lens = { t0, u0: Math.abs(u0), tE: Math.exp(logTE), rho: Math.exp(logRho) };
    const model = withBestFluxes(curve, singleLens(engine, curve.time, lens));
    return { x, lens, model, chi2: chi2(curve, model) };
  };
  const bounded = x => {
    x[2] = Math.min(Math.log(1000), Math.max(Math.log(0.05), x[2]));
    x[3] = Math.min(Math.log(1), Math.max(Math.log(1e-5), x[3]));
    return x;
  };
  let best = evaluate(bounded([start.t0, start.u0, Math.log(start.tE), Math.log(start.rho)]));
  let damping = 1e-3;
  for (let round = 0; round < 60; round++) {
    const tE = best.lens.tE, u = Math.max(best.lens.u0, 1e-3);
    const steps = [1e-3 * tE * u, 1e-3 * u, 1e-3, 0.03];
    const slopes = steps.map((step, k) => {
      const x = [...best.x];
      x[k] += k === 3 && x[k] + step > 0 ? -step : step;
      const { model } = evaluate(x), h = x[k] - best.x[k];
      return model.map((m, i) => (m - best.model[i]) / h / curve.error[i]);
    });
    const residual = curve.flux.map((f, i) => (f - best.model[i]) / curve.error[i]);
    const dot = (a, b) => { let sum = 0; for (let i = 0; i < n; i++) sum += a[i] * b[i]; return sum; };
    const normal = slopes.map(a => slopes.map(b => dot(a, b))), gradient = slopes.map(a => dot(a, residual));
    let gain = 0;
    while (damping < 1e10) {
      const damped = normal.map((row, i) => row.map((v, j) => (i === j ? v * (1 + damping) + 1e-9 : v)));
      const move = solve(damped, gradient);
      const next = evaluate(bounded(best.x.map((v, i) => v + move[i])));
      if (next.chi2 < best.chi2) {
        gain = best.chi2 - next.chi2; best = next; damping = Math.max(damping / 10, 1e-9);
        break;
      }
      damping *= 10;
    }
    if (gain < 1e-3) break;
  }
  return best;
}

function bestSingleLens(engine, curve, { t0, u0, tE, rho }) {
  const peak = curve.time[curve.flux.indexOf(curve.flux.reduce((a, b) => Math.max(a, b)))];
  const starts = [{ t0, u0, tE, rho }, ...[0.03, 0.3, 1].map(b => ({ t0: peak, u0: b, tE, rho: 1e-3 }))];
  return starts.map(s => descend(engine, curve, s)).reduce((a, b) => (b.chi2 < a.chi2 ? b : a));
}

globalThis.Physics = {
  season, singleLens, binaryLens, binarySource, fixedPrecision, roman, drawNoise, observe, chi2, bestSingleLens,
};
}
