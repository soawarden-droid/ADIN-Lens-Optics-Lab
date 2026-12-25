// Smoke test: runs the page's whole script against a minimal DOM stub.
// Catches syntax errors and crashes in first paint. It does NOT replace
// opening the page in a real browser (clicks need a real browser).
// Run: node tests/smoke.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const script = html.split("<script>")[1].split("</script>")[0];

// Default input values, mirroring the HTML defaults.
const defaults = {
  "lens-kind": "converging", "lens-f": "10", "lens-do": "30", "lens-ho": "4",
  "mirror-kind": "concave", "mirror-f": "20", "mirror-do": "60", "mirror-ho": "10",
  "snell-from": "Air", "snell-to": "Water", "snell-angle": "45",
  "power-f": "50", "power-p": "2", "power-add": "0",
  "eye-far": "0.5", "eye-near": "100",
  "maker-n": "1.5", "maker-r1": "10", "maker-r2": "-10",
  "zoom-mag-f": "5", "zoom-tel-obj": "1000", "zoom-tel-eye": "25",
  "zoom-mic-obj": "4", "zoom-mic-eye": "25",
  "cam-focal": "50", "cam-fnum": "2", "cam-fnum2": "8"
};
function makeEl(id) {
  return {
    id, value: defaults[id] !== undefined ? defaults[id] : "",
    textContent: "", innerHTML: "", className: "", style: {}, dataset: {},
    classList: { add() {}, remove() {} },
    addEventListener() {},
    getAttribute() { return "0"; }
  };
}
const els = {};
const sandbox = { console, setTimeout };
sandbox.document = {
  getElementById: id => (els[id] = els[id] || makeEl(id)),
  querySelectorAll: () => []
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(script, sandbox);

let pass = 0, fail = 0;
function ok(cond, name) {
  if (cond) { pass++; } else { fail++; console.log("FAIL:", name); }
}
function has(id, text, name) {
  ok((els[id] && els[id].innerHTML.includes(text)),
    name + " (looking for '" + text + "' in #" + id + ")");
}
// First paint rendered every lab with the default textbook values.
has("lens-answer", "Picture at 15 cm", "lens default f=10 do=30 -> 15 cm");
has("lens-answer", "upside down", "lens default inverted");
has("lens-svg", "object", "ray diagram drawn");
has("lens-svg", "picture", "ray diagram labels picture");
has("mirror-answer", "Picture 30 cm in front", "mirror default f=20 do=60 -> 30 cm");
has("snell-answer", "45° becomes 32°", "snell default air->water 45 -> 32");
has("materials-table", "Diamond", "materials table rendered");
has("power-answer", "+2 D", "power default f=50cm -> +2D");
has("eye-answer", "−2 D", "eye default myopia -2D");
has("eye-answer", "+3 D", "eye default hyperopia +3D");
has("maker-answer", "f = 10 cm", "lensmaker default f=10cm");
has("zoom-answer", "Telescope 40×", "zoom default telescope 40x");
has("zoom-answer", "Microscope 400×", "zoom default microscope 400x");
has("camera-answer", "opening 25 mm", "camera default 50mm f/2 -> 25mm");
has("stops-table", "f/2.8", "stops table rendered");
has("learn-grid", "learn-card", "learn cards rendered");
has("quiz-box", "quizPick", "quiz rendered with handlers");
has("lens-presets", "lensPreset", "lens presets rendered");
has("mirror-presets", "mirrorPreset", "mirror presets rendered");

// Exercise the interactive paths the stub can reach.
sandbox.lensPreset(2);                       // magnifying glass
has("lens-answer", "virtual", "magnifier preset virtual picture");
sandbox.lensPreset(4);                       // torch, object at f
has("lens-answer", "focal point", "torch preset at focal point");
sandbox.lensPreset(5);                       // diverging glasses
has("lens-answer", "same side", "diverging preset same-side picture");
sandbox.mirrorPreset(2);                     // car side mirror
has("mirror-answer", "behind the mirror", "convex mirror picture behind");
sandbox.quizPick(0, 0);                      // correct answer
ok(els["why0"].textContent.startsWith("✓"), "quiz correct pick marked");
sandbox.quizPick(1, 0);                      // wrong answer
ok(els["why1"].textContent.startsWith("✗"), "quiz wrong pick marked");
ok(els["quiz-score"].textContent.includes("Answered 2 / 8"), "quiz score updates");

console.log(pass + "/" + (pass + fail) + " smoke checks passed");
if (fail) process.exit(1);
