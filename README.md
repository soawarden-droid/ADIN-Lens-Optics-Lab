# ADIN Lens & Optics Lab

Glasses, cameras, telescopes and phone screens all bend light the same few
ways — but the schoolbook rules are usually taught as formulas to memorize.
This lab shows you where a lens or mirror puts the picture, how big it is,
and why, with a live ray drawing and every step of the maths in simple
words. One HTML file, works offline, nothing you type leaves your device.

![ADIN Lens & Optics Lab](screenshot.png)

## What is inside

1. **Lens picture finder** — converging or diverging lens, focal length,
   object distance and height → picture distance, magnification, real or
   virtual, upright or upside down, with worked steps and an SVG ray diagram
   (three principal rays, F and 2F marked, dashed extensions for virtual
   pictures). Presets: camera, projector, magnifying glass, photocopier
   100%, torch, short-sight glasses. Names the zone you are in and what
   real device lives there.
2. **Mirrors** — concave and convex mirrors with the same
   `1/f = 1/object + 1/picture` rule, curve radius R = 2f, presets for
   make-up mirror, satellite dish, car side mirror and dentist mirror.
3. **Bending light (Snell's law)** — pick any two of 10 materials (vacuum
   to diamond, real refractive indices), enter an angle, get the bent angle
   with steps, light speeds, and honest total-internal-reflection detection
   with the critical angle. Full materials table with critical angles.
4. **Lens power & glasses** — focal length ⇄ diopters, powers adding when
   lenses stack, schoolbook short-sight/long-sight correction maths, and
   the lensmaker's rule `1/f = (n−1)(1/R₁ − 1/R₂)` for designing a lens
   from two curved surfaces.
5. **Magnifier · telescope · microscope** — angular magnification done
   honestly: magnifier 25/f (relaxed) and 25/f + 1 (maximum), telescope
   f_objective/f_eyepiece, microscope objective × eyepiece with the
   standard 160 mm tube.
6. **Camera f-number** — aperture diameter from focal length and f-number,
   light ratio and stops between any two settings, and the standard stop
   table (f/1 … f/22) showing where the √2 steps come from.
7. **Learn + quiz** — eight simple-words ideas and an 8-question quiz whose
   answers are computed by the same maths as the labs.

## How to use

Open `index.html` in any browser. No server, no build, no account. Tap a
preset or type your own numbers — every lab updates as you type.

## Tests

```
node tests/run-tests.js   # 677/677 — pure logic core extracted from index.html
node tests/smoke.js       # 26/26 — whole page script against a DOM stub
python3 make-screenshot.py  # regenerates screenshot.png from computed values
```

Textbook checks include: f = 10 cm, object 30 cm → picture 15 cm, m = −0.5;
object at 2f → life-size; magnifier zone m = +2; diverging f = −10 →
picture −7.5 cm, m = +0.25; air→water at 45° → 32.0°; critical angles
water 48.6°, diamond 24.4°; f = 25 cm → +4 D; far point 0.5 m → −2 D;
biconvex n = 1.5, R = 10 cm → f = 10 cm; telescope 1000/25 = 40×;
microscope −400×; 50 mm at f/2 → 25 mm opening, f/2→f/8 = 4 stops and
1/16 the light. A property sweep verifies the lens equation, sign rules
and zone behaviour across 90 focal-length/distance combinations, and
Snell's law is checked for reversibility.

## Honest status and limits

- Thin-lens, paraxial (small-angle) maths. Real lenses have aberrations
  and colour spreading (dispersion) that this lab does not model — that is
  why real camera lenses stack several glass elements.
- Refractive indices are standard textbook values near 589 nm; they shift
  slightly with wavelength and temperature.
- The glasses section is schoolbook education, **not medical advice**.
  Real prescriptions come from an eye test.
- The smoke test runs the page script against a DOM stub; it catches
  crashes and wrong first-paint numbers but does not replace opening the
  page in a real browser.
- English only. Built by ADIN — https://adin-company.netlify.app

## License

MIT — see `LICENSE`.
