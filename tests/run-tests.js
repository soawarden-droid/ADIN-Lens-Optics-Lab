// Extracts the pure logic core from index.html and tests it.
// Run: node tests/run-tests.js
const fs = require("fs");
const path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const core = html.split("// CORE-START")[1].split("// CORE-END")[0];
const api = new Function(core + `
return {C_LIGHT,NEAR_POINT_CM,fmt,fmtSigned,imageFor,lensCaseName,mirrorCaseName,
MATERIALS,materialByName,speedInMedium,criticalAngleDeg,snell,
powerFromFocalCm,focalCmFromPower,combinePowers,myopiaPower,hyperopiaPower,lensmaker,
magnifierM,telescopeM,microscopeM,apertureMm,fNumber,lightRatio,stopsBetween,
STANDARD_STOPS,LEARN,QUIZ};`)();

let pass = 0, fail = 0;
function eq(actual, expected, name) {
  const a = String(actual), e = String(expected);
  if (a === e) { pass++; } else { fail++; console.log("FAIL:", name, "\n  got:", a, "\n  want:", e); }
}
function ok(cond, name) { eq(!!cond, true, name); }
function approx(actual, expected, tol, name) {
  if (Math.abs(actual - expected) <= tol) { pass++; }
  else { fail++; console.log("FAIL:", name, "\n  got:", actual, "\n  want:", expected, "±", tol); }
}
const { imageFor, snell, criticalAngleDeg } = api;

// --- thin lens: textbook cases ---
let r = imageFor(10, 30, 4);
approx(r.di, 15, 1e-9, "f=10 do=30 -> di=15");
approx(r.m, -0.5, 1e-9, "f=10 do=30 -> m=-0.5");
approx(r.hi, -2, 1e-9, "ho=4 -> hi=-2");
ok(r.real && !r.upright && r.sizeWord === "smaller", "camera zone: real inverted smaller");

r = imageFor(10, 20);
approx(r.di, 20, 1e-9, "do=2f -> di=2f");
approx(r.m, -1, 1e-9, "do=2f -> m=-1");
eq(r.sizeWord, "same size", "do=2f same size");

r = imageFor(10, 15);
approx(r.di, 30, 1e-9, "projector f=10 do=15 -> di=30");
approx(r.m, -2, 1e-9, "projector m=-2");
ok(r.real && !r.upright && r.sizeWord === "bigger", "projector: real inverted bigger");

ok(imageFor(10, 10).atInfinity, "do=f -> image at infinity");

r = imageFor(10, 5);
approx(r.di, -10, 1e-9, "magnifier f=10 do=5 -> di=-10");
approx(r.m, 2, 1e-9, "magnifier m=+2");
ok(!r.real && r.upright && r.sizeWord === "bigger", "magnifier: virtual upright bigger");

r = imageFor(10, 100);
approx(r.di, 100 / 9, 1e-9, "far object di=100/9");
approx(r.m, -1 / 9, 1e-9, "far object m=-1/9");

r = imageFor(-10, 30);
approx(r.di, -7.5, 1e-9, "diverging f=-10 do=30 -> di=-7.5");
approx(r.m, 0.25, 1e-9, "diverging m=+0.25");
ok(!r.real && r.upright && r.sizeWord === "smaller", "diverging: virtual upright smaller");

r = imageFor(-25, 100);
approx(r.di, -20, 1e-9, "glasses f=-25 do=100 -> di=-20");
approx(r.m, 0.2, 1e-9, "glasses m=0.2");

ok(imageFor(10, 0).error, "do=0 rejected");
ok(imageFor(0, 30).error, "f=0 rejected");
ok(imageFor(10, -5).error, "negative do rejected");

// --- property sweep: the lens equation always holds ---
for (const f of [-50, -25, -10, -4, 4, 7.5, 10, 25, 50]) {
  for (const doDist of [1, 2.5, 5, 9, 11, 20, 33, 80, 250, 1000]) {
    const res = imageFor(f, doDist);
    if (res.atInfinity) { approx(doDist, f, 1e-9, "infinity only at do=f"); continue; }
    approx(1 / f, 1 / doDist + 1 / res.di, 1e-9,
      "lens equation f=" + f + " do=" + doDist);
    approx(res.m, -res.di / doDist, 1e-12, "m=-di/do f=" + f + " do=" + doDist);
    eq(res.real, res.di > 0, "real iff di>0");
    eq(res.upright, res.m > 0, "upright iff m>0");
    if (f < 0) ok(!res.real && res.upright && Math.abs(res.m) < 1,
      "diverging always virtual upright smaller f=" + f + " do=" + doDist);
    if (f > 0 && doDist < f) ok(!res.real && res.upright && res.m > 1,
      "inside f always virtual upright bigger f=" + f + " do=" + doDist);
    if (f > 0 && doDist > f) ok(res.real && !res.upright,
      "outside f always real inverted f=" + f + " do=" + doDist);
  }
}

// --- mirrors: same maths, mirror words ---
r = imageFor(20, 60, 10);                       // concave make-up/dish zone
approx(r.di, 30, 1e-9, "concave f=20 do=60 -> di=30");
approx(r.m, -0.5, 1e-9, "concave m=-0.5");
r = imageFor(20, 10);                           // make-up mirror
approx(r.di, -20, 1e-9, "make-up mirror di=-20");
approx(r.m, 2, 1e-9, "make-up mirror m=+2");
r = imageFor(-40, 500);                         // car side mirror
approx(r.di, -500 * 40 / 540, 1e-9, "convex mirror di");
ok(!r.real && r.upright && Math.abs(r.m) < 1, "convex mirror virtual upright smaller");
ok(api.mirrorCaseName(-40, 500).name.includes("Convex"), "convex case named");
ok(api.mirrorCaseName(20, 10).name.includes("make-up"), "make-up case named");
ok(api.lensCaseName(10, 100).name.includes("camera"), "camera case named");
ok(api.lensCaseName(10, 15).name.includes("projector"), "projector case named");
ok(api.lensCaseName(10, 5).name.includes("magnifying"), "magnifier case named");
ok(api.lensCaseName(-10, 30).name.includes("Diverging"), "diverging case named");
for (const [f, d] of [[10, 100], [10, 20], [10, 15], [10, 10], [10, 5], [-10, 30]])
  ok(api.lensCaseName(f, d).use.length > 40, "lens case explains use f=" + f + " do=" + d);
for (const [f, d] of [[20, 100], [20, 40], [20, 30], [20, 20], [20, 10], [-20, 30]])
  ok(api.mirrorCaseName(f, d).use.length > 40, "mirror case explains use f=" + f + " do=" + d);

// --- Snell's law ---
r = snell(1.0003, 45, 1.333);                   // air -> water
approx(r.theta2Deg, 32.1, 0.15, "air->water 45deg -> ~32.1deg");
ok(r.bend.includes("toward"), "into slower material bends toward normal");
r = snell(1.333, 30, 1.0003);                   // water -> air
approx(r.theta2Deg, 41.8, 0.15, "water->air 30deg -> ~41.8deg");
ok(r.bend.includes("away"), "into faster material bends away from normal");
r = snell(1.52, 0, 1.0003);
approx(r.theta2Deg, 0, 1e-12, "straight-on ray never bends");
r = snell(1.333, 60, 1.0003);
ok(r.tir, "water->air 60deg total internal reflection");
approx(r.criticalDeg, 48.6, 0.15, "water critical angle ~48.6deg");
ok(!snell(1.0003, 89, 1.333).tir, "air->water can never TIR");
ok(snell(1.0, 91, 1.33).error, "angle >90 rejected");
ok(snell(1.0, -1, 1.33).error, "negative angle rejected");
// reversibility: bend there and back returns the start angle
for (const a of [5, 20, 40, 60, 80]) {
  const there = snell(1.0003, a, 1.52);
  const back = snell(1.52, there.theta2Deg, 1.0003);
  approx(back.theta2Deg, a, 1e-9, "Snell reversible at " + a + "deg");
}
approx(criticalAngleDeg(2.417, 1.0003), 24.4, 0.15, "diamond critical angle ~24.4deg");
approx(criticalAngleDeg(1.52, 1.0003), 41.1, 0.15, "crown glass critical ~41.1deg");
eq(criticalAngleDeg(1.0, 1.33), null, "no critical angle into slower material");
eq(criticalAngleDeg(1.33, 1.33), null, "no critical angle same material");

// --- materials + light speed ---
eq(api.MATERIALS.length, 10, "10 materials");
eq(new Set(api.MATERIALS.map(m => m.name)).size, 10, "material names unique");
for (let i = 0; i < api.MATERIALS.length; i++) {
  const m = api.MATERIALS[i];
  ok(m.n >= 1, m.name + " n >= 1");
  ok(m.note.length > 15, m.name + " has a note");
  if (i > 0) ok(m.n > api.MATERIALS[i - 1].n, "materials sorted by n at " + m.name);
  approx(api.speedInMedium(m.n), api.C_LIGHT / m.n, 1, m.name + " speed c/n");
}
eq(api.C_LIGHT, 299792458, "c exact SI value");
approx(api.speedInMedium(1.333) / 1e6, 224.9, 0.2, "light in water ~224.9 Mm/s");
approx(api.speedInMedium(2.417) / 1e6, 124.0, 0.2, "light in diamond ~124 Mm/s");
eq(api.materialByName("Diamond").n, 2.417, "diamond n");
eq(api.materialByName("Unobtainium"), null, "unknown material null");

// --- lens power + glasses ---
approx(api.powerFromFocalCm(50), 2, 1e-12, "f=50cm -> +2D");
approx(api.powerFromFocalCm(25), 4, 1e-12, "f=25cm -> +4D");
approx(api.powerFromFocalCm(-50), -2, 1e-12, "f=-50cm -> -2D");
approx(api.focalCmFromPower(2), 50, 1e-12, "+2D -> f=50cm");
approx(api.focalCmFromPower(-4), -25, 1e-12, "-4D -> f=-25cm");
approx(api.combinePowers(2, 3), 5, 1e-12, "powers add 2+3=5");
approx(api.combinePowers(-2, 0.5), -1.5, 1e-12, "powers add -2+0.5=-1.5");
approx(api.myopiaPower(0.5), -2, 1e-12, "far point 0.5m -> -2D");
approx(api.myopiaPower(0.25), -4, 1e-12, "far point 0.25m -> -4D");
approx(api.myopiaPower(2), -0.5, 1e-12, "far point 2m -> -0.5D");
approx(api.hyperopiaPower(100), 3, 1e-12, "near point 100cm -> +3D");
approx(api.hyperopiaPower(50), 2, 1e-12, "near point 50cm -> +2D");
approx(api.hyperopiaPower(25), 0, 1e-12, "near point 25cm -> no lens needed");

// --- lensmaker ---
r = api.lensmaker(1.5, 10, -10);
approx(r.power, 10, 1e-9, "biconvex n=1.5 R=10cm -> +10D");
approx(r.fCm, 10, 1e-9, "biconvex f=10cm");
r = api.lensmaker(1.5, 10, 1e9);                 // plano-convex
approx(r.power, 5, 1e-6, "plano-convex -> +5D");
approx(r.fCm, 20, 1e-4, "plano-convex f=20cm");
r = api.lensmaker(1.52, -10, 10);                // biconcave
approx(r.power, -10.4, 1e-9, "biconcave n=1.52 -> -10.4D");
ok(api.lensmaker(1.5, 0, -10).error, "zero radius rejected");
ok(api.lensmaker(1.5, 10, 10).error, "cancelling surfaces rejected");

// --- instruments ---
approx(api.magnifierM(5).relaxed, 5, 1e-12, "magnifier f=5cm -> 5x relaxed");
approx(api.magnifierM(5).max, 6, 1e-12, "magnifier f=5cm -> 6x max");
approx(api.magnifierM(2.5).relaxed, 10, 1e-12, "magnifier f=2.5cm -> 10x");
approx(api.telescopeM(1000, 25), 40, 1e-12, "telescope 1000/25=40x");
approx(api.telescopeM(1200, 10), 120, 1e-12, "telescope 1200/10=120x");
r = api.microscopeM(4, 25);
approx(r.objective, -40, 1e-12, "microscope objective -40x");
approx(r.eyepiece, 10, 1e-12, "microscope eyepiece 10x");
approx(r.total, -400, 1e-9, "microscope total -400x");
approx(api.microscopeM(16, 25).total, -100, 1e-9, "microscope 16mm objective -100x");

// --- camera f-number ---
approx(api.apertureMm(50, 2), 25, 1e-12, "50mm f/2 opening 25mm");
approx(api.apertureMm(50, 8), 6.25, 1e-12, "50mm f/8 opening 6.25mm");
approx(api.apertureMm(85, 1.4), 85 / 1.4, 1e-9, "85mm f/1.4 opening");
approx(api.fNumber(50, 25), 2, 1e-12, "50mm/25mm = f/2");
approx(api.lightRatio(2, 8), 1 / 16, 1e-12, "f/2->f/8 light 1/16");
approx(api.lightRatio(8, 2), 16, 1e-12, "f/8->f/2 light 16x");
approx(api.stopsBetween(2, 8), 4, 1e-12, "f/2->f/8 is 4 stops");
approx(api.stopsBetween(1.4, 2.8), 2, 1e-12, "f/1.4->f/2.8 is 2 stops");
approx(api.stopsBetween(4, 4), 0, 1e-12, "same f-number 0 stops");
eq(api.STANDARD_STOPS.length, 10, "10 standard stops");
for (let i = 1; i < api.STANDARD_STOPS.length; i++) {
  const ratio = api.STANDARD_STOPS[i] / api.STANDARD_STOPS[i - 1];
  approx(ratio, Math.SQRT2, 0.06,
    "stop step ~sqrt2: f/" + api.STANDARD_STOPS[i - 1] + "->f/" + api.STANDARD_STOPS[i]);
  approx(api.lightRatio(api.STANDARD_STOPS[i - 1], api.STANDARD_STOPS[i]), 0.5, 0.05,
    "each stop halves light at f/" + api.STANDARD_STOPS[i]);
}

// --- formatting ---
eq(api.fmt(15), "15", "fmt trims zeros");
eq(api.fmt(7.5), "7.5", "fmt keeps needed decimal");
eq(api.fmt(-0.0001), "0", "fmt no -0");
eq(api.fmt(1 / 3, 4), "0.3333", "fmt 4 digits");
eq(api.fmtSigned(2), "+2", "signed positive");
eq(api.fmtSigned(-2), "−2", "signed negative");
eq(api.fmt(Infinity), "∞", "fmt infinity");

// --- learn + quiz integrity (answers recomputed from textbook values) ---
ok(api.LEARN.length >= 8, "at least 8 learn cards");
for (const c of api.LEARN) ok(c.title.length > 3 && c.body.length > 60,
  "learn card complete: " + c.title);
eq(api.QUIZ.length, 8, "8 quiz questions");
const expectedInAnswer = ["15 cm", "7.5 cm", "32°", "49°", "+4 D", "40×", "25 mm", "2×"];
api.QUIZ.forEach((q, i) => {
  ok(q.options.length >= 3, "quiz " + i + " has options");
  eq(new Set(q.options).size, q.options.length, "quiz " + i + " options unique");
  ok(q.answer >= 0 && q.answer < q.options.length, "quiz " + i + " answer index valid");
  ok(q.options[q.answer].includes(expectedInAnswer[i]),
    "quiz " + i + " correct option holds textbook value " + expectedInAnswer[i] +
    " (got: " + q.options[q.answer] + ")");
  ok(q.why.length > 40, "quiz " + i + " explains why");
});

console.log(pass + "/" + (pass + fail) + " tests passed");
if (fail) process.exit(1);
