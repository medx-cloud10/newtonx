// Tests de non-régression de la physique (Node, zéro dépendance).
// Lancer : node tests/physics.test.js   (ou : npm test)
// Principe : on extrait les fonctions de calcul de app.js sans rien modifier.
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');

function grab(startMarker, endMarker) {
  const a = src.indexOf(startMarker), b = src.indexOf(endMarker, a);
  if (a < 0 || b < 0) throw new Error('Fonction introuvable dans app.js : ' + startMarker);
  return src.slice(a, b);
}
const code = 'var G=9.81,H=1/240,p,S,pp;\n' +
  grab('function step(dt){', 'function sample()') +
  grab('function pK(){', 'function pStop()') +
  '\nreturn {step:step,pK:pK,pAt:pAt,setP:function(v){p=v},setS:function(v){S=v},getS:function(){return S},setPP:function(v){pp=v}};';
const E = new Function(code)();

let pass = 0, fail = 0;
function near(name, got, want, tol) {
  tol = tol === undefined ? 1e-6 : tol;
  const ok = Math.abs(got - want) <= tol;
  ok ? pass++ : fail++;
  console.log((ok ? 'OK   ' : 'FAIL ') + name + ' -> ' + got + (ok ? '' : '  (attendu ' + want + ')'));
}
function is(name, cond) { cond ? pass++ : fail++; console.log((cond ? 'OK   ' : 'FAIL ') + name); }

// ---- Plan incliné ----
const D = Math.PI / 180;
function incline(P, s0, v0, T) {
  E.setP(Object.assign({ theta: 30, m: 2, mus: 0.5, muk: 0.35, L: 5 }, P));
  E.setS({ t: 0, s: s0, v: v0, a: 0, f: 0, N: 0, Wp: 0, state: 'static' });
  E.step(0);
  let smax = s0;
  for (let i = 0, n = Math.round(T * 240); i < n; i++) { E.step(1 / 240); smax = Math.max(smax, E.getS().s); }
  return { S: E.getS(), smax: smax };
}
let r = incline({ theta: 20 }, 3, 0, 1);
is('Plan incliné 20°, repos : état statique', r.S.state === 'static');
near('Plan incliné 20° : f statique = mg·sinθ (N)', r.S.f, 2 * 9.81 * Math.sin(20 * D), 1e-4);
near('Plan incliné 20° : a = 0', r.S.a, 0);
r = incline({ theta: 30 }, 4, 0, 0.01);
near('Plan incliné 30°, repos : |a| = 1.9315 m/s²', Math.abs(r.S.a), 1.9315, 1e-3);
near('Plan incliné 30° : R = mg·cosθ = 16.9914 N', r.S.N, 16.9914, 1e-3);
r = incline({ theta: 30 }, 1, 3, 3);
near('Montée 3 m/s depuis s=1 m : s_max = 1.5711748 m', r.smax, 1.5711748, 1e-5);
r = incline({ theta: 30, mus: 0, muk: 0 }, 4, 0, 0.01);
near('Surface lisse 30° : |a| = 4.905 m/s²', Math.abs(r.S.a), 4.905, 1e-6);
r = incline({ theta: 0, mus: 0, muk: 0 }, 2, 1, 1);
near('Surface lisse 0° : vitesse constante = 1', r.S.v, 1, 1e-9);
near('Surface lisse 0° : s = 3 m après 1 s', r.S.s, 3, 1e-6);
r = incline({ theta: 30 }, 4.5, 8, 3);
is('Le bloc ne dépasse pas le haut du plan (s ≤ 5)', r.smax <= 5 + 1e-9);
r = incline({ theta: 30 }, 1, 0, 5);
is('Le bloc s\'arrête en bas (s = 0, v = 0)', r.S.s === 0 && r.S.v === 0);
const A = JSON.stringify(incline({ theta: 25 }, 3, 1.5, 4).S), B = JSON.stringify(incline({ theta: 25 }, 3, 1.5, 4).S);
is('Déterminisme : deux exécutions identiques', A === B);

// ---- Projectile ----
E.setPP({ v0: 20, al: 45, h0: 0, m: 1 });
const K = E.pK();
near('Projectile : vx = 14.14 m/s', K.vx, 14.14, 5e-3);
near('Projectile : T = 2.88 s', K.T, 2.88, 5e-3);
near('Projectile : H = 10.19 m', K.H, 10.19, 5e-3);
near('Projectile : R = 40.77 m', K.R, 40.77, 5e-3);
const L = E.pAt(K.T, K);
near('Projectile : vitesse à l\'impact = 20.00 m/s', L.v, 20, 1e-6);
near('Projectile : angle à l\'impact = 45°', Math.abs(Math.atan2(L.vy, L.vx)) / D, 45, 1e-6);
let maxDE = 0;
for (let i = 0; i <= 50; i++) {
  const c = E.pAt(K.T * i / 50, K);
  maxDE = Math.max(maxDE, Math.abs(0.5 * c.v * c.v + 9.81 * c.y - 200));
}
near('Projectile : E = Ek + Ep = 200 J à chaque instant (écart max)', maxDE, 0, 1e-9);

console.log('\n' + pass + ' réussis, ' + fail + ' échoués');
process.exit(fail ? 1 : 0);
