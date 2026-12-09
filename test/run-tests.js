// Run with:  node test/run-tests.js
const Physics = require('../physics-core.js');

let passed = 0, failed = 0;
function test(name, ok) {
  if (ok) { passed++; console.log('PASS  ' + name); }
  else { failed++; console.log('FAIL  ' + name); }
}
const close = (a, b, tol) => Math.abs(a - b) <= tol;

// Projectile motion
const p = { v0: 20, angle: 30, g: 9.81, h0: 0, k: 0, dt: 0.01 };
const an = Physics.analytic(p);
test('Analytic range equals v0^2 * sin(2*theta) / g', close(an.range, 400 * Math.sin(Math.PI / 3) / 9.81, 1e-9));
test('Analytic max height equals (v0 * sin(theta))^2 / (2g)', close(an.maxH, 100 / (2 * 9.81), 1e-9));
test('RK4 range is very close to the analytic one (dt = 0.01)', close(Physics.simulate({ ...p, method: 'rk4' }).range, an.range, 1e-3));
test('Euler error is larger than RK4 error (dt = 0.1)', (() => {
  const q = { ...p, dt: 0.1 };
  return Math.abs(Physics.simulate({ ...q, method: 'euler' }).range - an.range) > Math.abs(Physics.simulate({ ...q, method: 'rk4' }).range - an.range);
})());
test('Air resistance reduces the range', Physics.simulate({ ...p, k: 0.01 }).range < an.range);
test('Best angle without air resistance is about 45 degrees', close(Physics.optimalAngle(p).angle, 45, 0.5));
test('Range on the Moon is larger than on Earth', Physics.analytic({ ...p, g: 1.62 }).range > an.range);

// Basketball
const b = { v0: 7.6, angle: 55, g: 9.81, h0: 2.2, k: 0, dt: 0.01 };
const rim = Physics.analyticRim(b, 3.05);
const sim = Physics.crossing(Physics.simulate({ ...b, method: 'rk4' }), 3.05);
test('At rim height RK4 agrees with the analytic solution', close(rim.x, sim.x, 1e-3));
const a = Physics.findAngle(b, 4.6, 3.05);
test('findAngle finds an angle for a free-throw distance', a !== null && a > 45 && a < 85);
test('With that angle the ball crosses rim height near 4.6 m', close(Physics.analyticRim({ ...b, angle: a }, 3.05).x, 4.6, 0.01));
test('At a very low speed the ball cannot reach rim height', Physics.analyticRim({ ...b, v0: 4 }, 3.05) === null);

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
