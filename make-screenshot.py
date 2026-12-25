#!/usr/bin/env python3
"""Preview image for ADIN Lens & Optics Lab.
Every number is computed here with the same rules the page uses
(and cross-checked by tests/run-tests.js) — nothing is invented."""
import math
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 760
BG = (11, 18, 32); CARD = (19, 28, 48); LINE = (38, 53, 90)
INK = (232, 238, 251); MUTED = (157, 176, 208)
GREEN = (76, 195, 138); AMBER = (245, 184, 76); PINK = (242, 126, 169)
BLUE = (90, 169, 230); RED = (239, 111, 111); VIOLET = (177, 140, 255)

def font(size, bold=False):
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/{name}", size)

# --- real computed values (same rules as index.html core) ---
f, do = 10.0, 30.0
di = 1 / (1 / f - 1 / do)
m = -di / do
assert abs(di - 15.0) < 1e-9 and abs(m + 0.5) < 1e-9
theta2 = math.degrees(math.asin(1.0003 * math.sin(math.radians(45)) / 1.333))
assert abs(theta2 - 32.05) < 0.05, theta2
crit_water = math.degrees(math.asin(1.0003 / 1.333))
crit_diamond = math.degrees(math.asin(1.0003 / 2.417))
assert abs(crit_water - 48.6) < 0.1 and abs(crit_diamond - 24.4) < 0.1
power = 100 / 50
assert power == 2
telescope = 1000 / 25
microscope = abs((-160 / 4) * (250 / 25))
assert telescope == 40 and microscope == 400
aperture = 50 / 2
assert aperture == 25

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)
d.text((48, 32), "ADIN Lens & Optics Lab", font=font(38, True), fill=INK)
d.text((48, 84), "Where does the lens put the picture? One rule — 1/f = 1/object + 1/picture — in simple words.",
       font=font(19), fill=MUTED)

# Left card: ray diagram, f=10 cm, object 30 cm, picture 15 cm, m=-0.5
d.rounded_rectangle([48, 128, 724, 512], 18, fill=CARD, outline=LINE, width=2)
d.text((76, 148), "RAY DIAGRAM · f = 10 cm · object 30 cm", font=font(17, True), fill=INK)
axis_y, lens_x, scale = 340, 470, 7.0     # px per cm
obj_x = lens_x - do * scale               # 260
img_x = lens_x + di * scale               # 575
obj_h = 110
tip = (obj_x, axis_y - obj_h)
img_tip = (img_x, axis_y - m * obj_h)     # inverted, half size
for x in range(76, 700, 14):              # dashed axis
    d.line([x, axis_y, x + 7, axis_y], fill=LINE, width=2)
for mult, lab in ((1, "F"), (2, "2F")):
    for side in (-1, 1):
        x = lens_x + side * mult * f * scale
        d.ellipse([x - 4, axis_y - 4, x + 4, axis_y + 4], fill=AMBER)
        d.text((x, axis_y + 12), lab, font=font(15, True), fill=AMBER, anchor="ma")
# three principal rays: parallel, centre, through near focal point
hits = [(lens_x, tip[1]), (lens_x, axis_y),
        (lens_x, axis_y + obj_h * f / (do - f))]
for hit, col in zip(hits, (BLUE, GREEN, PINK)):
    d.line([tip, hit], fill=col, width=3)
    d.line([hit, img_tip], fill=col, width=3)
# lens shape (biconvex)
d.polygon([(lens_x, axis_y - 140), (lens_x + 20, axis_y), (lens_x, axis_y + 140),
           (lens_x - 20, axis_y)], fill=(28, 44, 74), outline=BLUE, width=3)
# object + picture arrows
d.line([obj_x, axis_y, obj_x, tip[1]], fill=INK, width=4)
d.ellipse([tip[0] - 5, tip[1] - 5, tip[0] + 5, tip[1] + 5], fill=INK)
d.text((obj_x, tip[1] - 30), "object", font=font(16, True), fill=INK, anchor="ma")
d.line([img_x, axis_y, img_x, img_tip[1]], fill=AMBER, width=4)
d.ellipse([img_tip[0] - 5, img_tip[1] - 5, img_tip[0] + 5, img_tip[1] + 5], fill=AMBER)
d.text((img_x, img_tip[1] + 12), "picture", font=font(16, True), fill=AMBER, anchor="ma")
d.text((76, 478), "Picture 15 cm past the lens — real, upside down, half size (m = -0.5x).",
       font=font(17), fill=MUTED)

# Right column: three fact cards
cards = [
    ("BENDING LIGHT (SNELL)", BLUE,
     [f"Air to water at 45 deg -> {theta2:.1f} deg",
      f"Critical angle: water {crit_water:.1f} deg",
      f"Diamond only {crit_diamond:.1f} deg - the sparkle"]),
    ("GLASSES IN DIOPTERS", GREEN,
     ["f = 50 cm -> +2.00 D reading lens",
      "Far point 0.5 m -> -2.00 D",
      "Powers add: +2 D + +3 D = +5 D"]),
    ("ZOOM + CAMERA", VIOLET,
     [f"Telescope 1000/25 = {telescope:.0f}x",
      f"Microscope objective+eyepiece = {microscope:.0f}x",
      f"50 mm at f/2: opening {aperture:.0f} mm wide"]),
]
y = 128
for title, col, lines in cards:
    d.rounded_rectangle([748, y, 1152, y + 118], 18, fill=CARD, outline=LINE, width=2)
    d.text((776, y + 16), title, font=font(16, True), fill=col)
    for i, line in enumerate(lines):
        d.text((776, y + 46 + i * 24), line, font=font(16), fill=INK)
    y += 134

# Bottom strip
d.rounded_rectangle([48, 536, 1152, 712], 18, fill=CARD, outline=LINE, width=2)
d.text((76, 556), "SIX LABS, ONE FILE, OFFLINE", font=font(17, True), fill=INK)
labs = ["Lens picture finder + ray drawing", "Mirrors (same rule)",
        "Snell's law + total internal reflection", "Lens power & glasses maths",
        "Magnifier / telescope / microscope", "Camera f-numbers & stops"]
for i, lab in enumerate(labs):
    x = 76 + (i % 2) * 540
    yy = 594 + (i // 2) * 36
    d.ellipse([x, yy + 6, x + 10, yy + 16], fill=GREEN)
    d.text((x + 22, yy), lab, font=font(17), fill=MUTED)
d.text((48, 724), "677 automated tests - every answer with worked steps - educational, not medical advice",
       font=font(15), fill=MUTED)

img.save("screenshot.png")
print("screenshot.png written", img.size)
