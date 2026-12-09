// physics-core.js: projectile physics: analytic solution + Euler + RK4 + angle searches
const Physics = (() => {
  const RAD = Math.PI / 180;

  // State: [x, y, vx, vy]. Air resistance: a = -k * |v| * v (quadratic drag)
  const deriv = (s, g, k) => {
    const sp = Math.hypot(s[2], s[3]);
    return [s[2], s[3], -k * sp * s[2], -g - k * sp * s[3]];
  };
  const add = (s, d, h) => s.map((v, i) => v + d[i] * h);

  const stepEuler = (s, g, k, h) => add(s, deriv(s, g, k), h);
  const stepRK4 = (s, g, k, h) => {
    const k1 = deriv(s, g, k);
    const k2 = deriv(add(s, k1, h / 2), g, k);
    const k3 = deriv(add(s, k2, h / 2), g, k);
    const k4 = deriv(add(s, k3, h), g, k);
    return s.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  };

  // Numerical simulation; finds the landing point by linear interpolation in the step that crosses the floor.
  function simulate({ v0, angle, g, k = 0, h0 = 0, dt = 0.05, method = 'rk4' }) {
    const a = angle * RAD;
    let s = [0, h0, v0 * Math.cos(a), v0 * Math.sin(a)];
    let t = 0, maxH = h0;
    const pts = [{ x: 0, y: h0, t: 0 }];
    const step = method === 'euler' ? stepEuler : stepRK4;
    for (let i = 0; i < 200000; i++) {
      const n = step(s, g, k, dt);
      if (n[1] < 0) {
        const f = s[1] / (s[1] - n[1]);
        const x = s[0] + f * (n[0] - s[0]);
        t += f * dt;
        pts.push({ x, y: 0, t });
        return { pts, range: x, maxH, time: t };
      }
      s = n; t += dt;
      maxH = Math.max(maxH, s[1]);
      pts.push({ x: s[0], y: s[1], t });
    }
    const last = pts[pts.length - 1];
    return { pts, range: last.x, maxH, time: t };
  }

  // Closed-form solution without air resistance: y(t) = h0 + vy t - g t^2 / 2 = 0
  function analytic({ v0, angle, g, h0 = 0 }, n = 150) {
    const a = angle * RAD, vx = v0 * Math.cos(a), vy = v0 * Math.sin(a);
    const time = (vy + Math.sqrt(vy * vy + 2 * g * h0)) / g;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = (time * i) / n;
      pts.push({ x: vx * t, y: Math.max(0, h0 + vy * t - 0.5 * g * t * t), t });
    }
    return { pts, range: vx * time, maxH: h0 + (vy > 0 ? (vy * vy) / (2 * g) : 0), time };
  }

  // Ternary search: range is assumed to have a single peak as a function of angle.
  function optimalAngle(p) {
    let lo = 1, hi = 89;
    const range = (ang) => simulate({ ...p, angle: ang, method: 'rk4', dt: Math.min(p.dt, 0.02) }).range;
    for (let i = 0; i < 40; i++) {
      const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3;
      if (range(m1) < range(m2)) lo = m1; else hi = m2;
    }
    const angle = (lo + hi) / 2;
    return { angle, range: range(angle) };
  }


  // Point where the ball crosses height H going downward (linear interpolation). null if it never does.
  function crossing(res, H) {
    const q = res.pts;
    for (let i = 1; i < q.length; i++) {
      if (q[i - 1].y >= H && q[i].y < H) {
        const f = (q[i - 1].y - H) / (q[i - 1].y - q[i].y);
        return { x: q[i - 1].x + f * (q[i].x - q[i - 1].x), t: q[i - 1].t + f * (q[i].t - q[i - 1].t) };
      }
    }
    return null;
  }

  // Crossing of rim height without air resistance (closed form, larger root = descending branch).
  function analyticRim({ v0, angle, g, h0 = 0 }, H) {
    const a = angle * RAD, vx = v0 * Math.cos(a), vy = v0 * Math.sin(a);
    const disc = vy * vy - 2 * g * (H - h0);
    if (disc < 0) return null;
    const t = (vy + Math.sqrt(disc)) / g;
    return { x: vx * t, t };
  }

  // Finds the angle that brings the ball to height H (the rim) at distance D for the given speed.
  // Scans down from 89° (high arc), then refines the sign change with bisection.
  function findAngle(p, D, H) {
    const xAt = (a) => {
      const c = crossing(simulate({ ...p, angle: a, method: 'rk4', dt: 0.01 }), H);
      return c ? c.x : -Infinity;
    };
    let prevA = 89, prev = xAt(89);
    for (let a = 88.5; a >= 15; a -= 0.5) {
      const x = xAt(a);
      if (prev < D && x >= D) {
        let lo = prevA, hi = a;
        for (let i = 0; i < 40; i++) {
          const mid = (lo + hi) / 2;
          if (xAt(mid) < D) lo = mid; else hi = mid;
        }
        return (lo + hi) / 2;
      }
      prevA = a; prev = x;
    }
    return null;
  }

  return { simulate, analytic, optimalAngle, crossing, analyticRim, findAngle };
})();
if (typeof module !== 'undefined') module.exports = Physics;
