#!/usr/bin/env python3
"""Render a scene.json into a 1080x1920 paper-cutout video plus report.json (read by gate.py).

  python engine.py scene.json out_dir [--stills 0,45,90] [--voice voice.wav]
"""
import argparse, glob, json, math, os, random, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import rigs
from rigs import CREAM, texture, Pen

try:
    import custom_parts  # noqa: F401  (project-specific builders register themselves)
except ImportError:
    pass

W, H, FPS = 1080, 1920, 30
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, '..', 'assets', 'anton-latin-400-normal.woff')
CAPTION_Y = .775
STYLE = dict(caption_fill=[245, 238, 230], caption_text=[15, 9, 6], caption_highlight=[245, 52, 29],
             title_fill=[245, 210, 42], title_text=[74, 48, 7], saturation=1.18)
font = lambda s: ImageFont.truetype(FONT, s)
clamp = lambda t: max(0.0, min(1.0, t))
ease = lambda t: 4 * t ** 3 if t < .5 else 1 - (-2 * t + 2) ** 3 / 2
back = lambda t: 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2
MOODS = {
    'village_day':      ((128, 194, 221), (222, 240, 232), (110, 164, 44), (214, 178, 112)),
    'sunset':           ((202, 128, 100), (249, 226, 180), (150, 128, 56), (197, 156, 104)),
    'night':            ((30, 30, 66),    (94, 92, 140),   (52, 76, 74),   (92, 84, 108)),
    'street':           ((150, 200, 226), (240, 232, 214), (188, 164, 128), (150, 140, 134)),
    'room_day':         ((236, 208, 160), (226, 190, 140), (182, 122, 78), (182, 122, 78)),
    'room_night':       ((108, 92, 130),  (150, 126, 162), (104, 74, 90),  (104, 74, 90)),
    'room_living_warm': ((232, 196, 144), (210, 168, 118), (168, 110, 68), (168, 110, 68)),
    'room_study':       ((118, 108, 144), (160, 142, 174), (118, 86, 86),  (118, 86, 86)),
    'room_birthday':    ((244, 214, 166), (238, 194, 142), (180, 120, 76), (180, 120, 76)),
    'house_front':      ((116, 188, 222), (226, 240, 230), (104, 162, 46), (204, 168, 114)),
    'street_friends':   ((132, 196, 226), (236, 236, 222), (118, 168, 52), (178, 164, 146)),
    'sunset_home':      ((188, 104, 92),  (248, 208, 152), (132, 120, 56), (184, 144, 98)),
    'closeup_wood':     ((86, 56, 44),    (128, 84, 62),   (98, 62, 44),   (98, 62, 44)),
}


def paste(canvas, im, x, y):
    x, y = int(round(x)), int(round(y))
    sx, sy = max(0, -x), max(0, -y)
    ex, ey = min(im.width, canvas.width - x), min(im.height, canvas.height - y)
    if ex > sx and ey > sy:
        canvas.alpha_composite(im, (x + sx, y + sy), (sx, sy, ex, ey))


# --------------------------------------------------------------- background
def _add_sunbeam(im, pts, alpha=46, col=(255, 234, 170)):
    beam = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(beam).polygon(pts, fill=col + (alpha,))
    beam = beam.filter(ImageFilter.GaussianBlur(28))
    im.alpha_composite(beam)


def background(mood):
    top, low, ground, path = MOODS[mood]
    g = np.linspace(0, 1, 1120)[:, None]
    sky = np.array(top) * (1 - g) + np.array(low) * g
    im = Image.new('RGBA', (W, H), tuple(low) + (255,))
    im.paste(Image.fromarray(np.repeat(sky[:, None, :], W, 1).astype(np.uint8)), (0, 0))
    r = random.Random(11 if not mood.startswith('closeup') else 29)
    p = Pen(W, H, edge=CREAM, ow=4)

    if mood == 'closeup_wood':
        # Rich macro study-desk corner: textured upper wall + hanging shelf & corkboard + walnut planks + oak desk surface
        p.poly([(-20, -20), (W + 20, -20), (W + 20, 720), (-20, 720)], (146, 114, 96), edge=False)
        for x in range(36, W, 80):
            for y in range(44, 680, 84):
                p.oval(x + (y // 84 % 2) * 40, y, 6, 6, (124, 94, 78), edge=False)
        # Hanging shelf with colorful paper-cutout books & pencil cup
        p.poly([(60, 415), (560, 415), (560, 444), (60, 444)], (124, 80, 52))
        for i, col in enumerate(((214, 78, 68), (58, 116, 174), (238, 186, 72), (102, 158, 86), (186, 104, 162), (228, 128, 56))):
            bx = 84 + i * 48
            p.poly([(bx, 310 + (i % 3) * 16), (bx + 36, 310 + (i % 3) * 16), (bx + 36, 413), (bx, 413)], col, ow=3)
            p.stroke([(bx + 6, 336 + (i % 3) * 16), (bx + 30, 336 + (i % 3) * 16)], CREAM, 3)
        # Cork pinboard on upper-right wall with pinned notes
        p.poly([(620, 150), (1020, 150), (1020, 470), (620, 470)], (134, 88, 58))
        p.poly([(642, 172), (998, 172), (998, 448), (642, 448)], (196, 150, 102), ow=3)
        for nx, ny, ncol in ((672, 200, (250, 244, 214)), (820, 192, (248, 224, 124)), (688, 318, (214, 236, 248)), (840, 326, (248, 224, 230))):
            p.poly([(nx, ny), (nx + 108, ny), (nx + 108, ny + 96), (nx, ny + 96)], ncol, ow=3)
            p.oval(nx + 54, ny + 12, 8, 8, (212, 62, 54), ow=2)
            p.stroke([(nx + 18, ny + 42), (nx + 88, ny + 42)], (100, 90, 96), 3)
            p.stroke([(nx + 18, ny + 64), (nx + 72, ny + 64)], (100, 90, 96), 3)
        # Warm walnut wainscoted middle band
        for y in range(720, 1148, 106):
            shade = (96 + (y // 106 % 2) * 10, 62 + (y // 106 % 2) * 6, 44)
            p.poly([(-20, y), (W + 20, y), (W + 20, y + 102), (-20, y + 102)], shade, edge=False)
            p.stroke([(-20, y + 102), (W + 20, y + 102)], (60, 38, 28), 4)
        p.poly([(-20, 704), (W + 20, 704), (W + 20, 736), (-20, 736)], (134, 88, 58))
        # Warm oak tabletop surface with wood grain & soft desk blotter mat
        p.poly([(-20, 1148), (W + 20, 1148), (W + 20, H + 20), (-20, H + 20)], (148, 96, 60), edge=False)
        p.poly([(-20, 1134), (W + 20, 1134), (W + 20, 1164), (-20, 1164)], (176, 122, 80))
        p.poly([(380, 1178), (1020, 1178), (1040, 1365), (360, 1365)], (78, 96, 112), ow=3)
        for y in (1240, 1390, 1520, 1660, 1800):
            p.stroke([(-20, y), (W + 20, y)], (118, 74, 44), 4)
        for gx in range(40, W, 190):
            p.stroke([(gx, 1430), (gx + 120, 1446)], (124, 78, 48), 3)
        layer = p.finish(1.0, shadow=False)
        im.alpha_composite(layer)
        spot = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(spot).ellipse([160, 380, 960, 1420], fill=(255, 228, 178, 48))
        im.alpha_composite(spot.filter(ImageFilter.GaussianBlur(70)))
        return texture(im, .85)

    if mood.startswith('room'):
        dark_room = mood == 'room_night' or mood == 'room_study'
        # Wallpaper motifs
        for x in range(34, W, 88):
            for y in range(50, 1020, 96):
                p.oval(x + (y // 96 % 2) * 44, y, 7, 7, tuple(int(c * .88) for c in top), edge=False)
        # Ceiling crown trim
        p.poly([(-20, -10), (W + 20, -10), (W + 20, 64), (-20, 64)], (134, 88, 60))
        # Wainscoting & floor
        p.poly([(-20, 1040), (W + 20, 1040), (W + 20, H + 20), (-20, H + 20)], ground)
        for x in range(-100, W + 100, 140):
            p.stroke([(x + 70, 1046), (x - 45, H)], tuple(int(c * .82) for c in ground), 4)
        p.poly([(-20, 996), (W + 20, 996), (W + 20, 1044), (-20, 1044)], (146, 98, 68))
        # Wall clock (positioned cleanly below bunting zone)
        p.oval(535, 445, 62, 62, (246, 242, 232), ow=9)
        p.stroke([(535, 445), (535, 405)], rigs.INK, 7)
        p.stroke([(535, 445), (564, 460)], rigs.INK, 7)
        # Framed wall art
        for x, y, w, col in ((410, 585, 114, (120, 170, 214)), (576, 565, 92, (238, 190, 92)), (702, 620, 96, (142, 188, 128))):
            p.poly([(x, y), (x + w, y), (x + w, y + w * 1.18), (x, y + w * 1.18)], (136, 90, 60))
            p.poly([(x + 14, y + 14), (x + w - 14, y + 14), (x + w - 14, y + w * 1.18 - 14), (x + 14, y + w * 1.18 - 14)], col, ow=3)
            p.oval(x + w / 2, y + w * .48, w * .17, w * .17, (250, 214, 180), ow=3)
        # Bookshelf
        p.poly([(735, 412), (1055, 412), (1055, 440), (735, 440)], (146, 100, 70))
        for i, col in enumerate(((217, 83, 79), (62, 120, 180), (242, 193, 78), (110, 164, 90), (190, 110, 170), (232, 130, 60))):
            x = 758 + i * 44
            p.poly([(x, 320 + i % 3 * 18), (x + 34, 320 + i % 3 * 18), (x + 34, 410), (x, 410)], col, ow=3)
        # Woven patterned rug on floor
        rug_col = (196, 86, 88) if not dark_room else (142, 74, 106)
        p.oval(540, 1368, 440, 96, rug_col)
        p.oval(540, 1368, 320, 64, (238, 196, 96), ow=3)
        p.oval(540, 1368, 180, 32, (245, 238, 230), ow=2)

        layer = p.finish(1.0, shadow=False)
        im.alpha_composite(layer)
        # Diagonal warm sunbeam / evening glow from left window
        if not dark_room:
            _add_sunbeam(im, [(60, 540), (340, 540), (880, 1520), (140, 1520)], alpha=42, col=(255, 236, 174))
        else:
            _add_sunbeam(im, [(120, 580), (310, 580), (620, 1460), (80, 1460)], alpha=26, col=(186, 206, 255))
        return texture(im, .75)

    # Outdoor scenes: sky, distant city/village silhouettes, rolling hills, paved sidewalk
    is_night = mood == 'night'
    is_sunset = mood in ('sunset', 'sunset_home')
    if is_night:
        for _ in range(70):
            p.oval(r.randint(0, W), r.randint(20, 760), 3, 3, (250, 246, 220), edge=False)
        p.oval(860, 300, 76, 76, (244, 240, 214))
    else:
        sun_y = 540 if is_sunset else 280
        p.oval(850, sun_y, 92, 92, (255, 224, 132) if not is_sunset else (255, 192, 118), edge=False)
        for cx, cy in ((190, 290), (610, 440), (960, 140)):
            for dx, dy, rr in ((-70, 12, 55), (0, -10, 80), (75, 15, 52)):
                p.oval(cx + dx, cy + dy, rr, rr * .6, (250, 248, 242), edge=False)

    # Distant muted neighborhood blocks (adds depth like reference outdoor sets)
    dim = .62 if is_night else (.82 if is_sunset else 1.0)
    dist_col = (int(184 * dim), int(196 * dim), int(214 * dim))
    for bx, bw, bh in ((20, 130, 220), (165, 110, 280), (290, 140, 200), (680, 120, 250), (820, 150, 290), (980, 120, 210)):
        p.poly([(bx, 1080 - bh), (bx + bw, 1080 - bh), (bx + bw, 1090), (bx, 1090)], dist_col, ow=3)
        for wy in range(1080 - bh + 28, 1040, 48):
            for wx in range(bx + 20, bx + bw - 22, 38):
                p.poly([(wx, wy), (wx + 20, wy), (wx + 20, wy + 24), (wx, wy + 24)],
                       (246, 226, 160) if is_sunset or is_night else (216, 228, 238), ow=2)

    for cx, cy, rx, ry, col in ((150, 1140, 640, 330, (142, 174, 106)), (940, 1160, 660, 300, (124, 156, 92))):
        p.oval(cx, cy, rx, ry, tuple(int(c * dim) for c in col))
    p.poly([(-40, 1060), (300, 1030), (700, 1070), (1120, 1035), (1120, H + 40), (-40, H + 40)], ground)
    p.poly([(-40, 1215), (400, 1185), (1120, 1230), (1120, 1440), (600, 1470), (-40, 1425)], path)
    if mood == 'street_friends':
        # Sidewalk curb joints
        for sx in range(40, W, 160):
            p.stroke([(sx, 1200), (sx - 40, 1450)], (146, 134, 120), 4)
    for _ in range(60):
        x, y = r.randint(0, W), r.randint(1240, 1405)
        p.oval(x, y, r.randint(7, 18), 7, tuple(int(c * .88) for c in path), edge=False)
    for _ in range(110):
        x = r.randint(0, W)
        y = r.choice([r.randint(1080, 1175), r.randint(1490, 1900)])
        for dx in (-12, 0, 12):
            p.stroke([(x, y), (x + dx, y - r.randint(18, 34))], tuple(int(c * .68) for c in ground), 4)

    layer = p.finish(1.0, shadow=False)
    im.alpha_composite(layer)
    if is_sunset:
        _add_sunbeam(im, [(680, 480), (960, 480), (780, 1480), (200, 1480)], alpha=46, col=(255, 196, 120))
    return texture(im, .7)


# --------------------------------------------------------------- lip sync
def visemes(line, fps=FPS):
    """Per-frame mouth shape for a spoken line, from its Roman-script text."""
    syl = []
    for word in re.findall(r"[A-Za-z]+", line['text'].lower()):
        found = re.findall(r"([^aeiou]*)([aeiou]+)", word) or [('', 'a')]
        for onset, v in found:
            if onset[-1:] in ('m', 'b', 'p'):
                syl.append(('closed', .5))
            syl.append(({'a': 'A', 'o': 'O', 'u': 'O', 'e': 'E', 'i': 'E'}[v[0]], 1.0))
            syl.append(('small', .45))
        syl.append(('closed', .5))
    total = sum(d for _, d in syl) or 1
    n = max(1, int((line['end'] - line['start']) * fps))
    frames, t = [], 0.0
    for shape, d in syl:
        t += d
        frames += [shape] * (int(round(t / total * n)) - len(frames))
    i = 0
    while i < len(frames):
        frames[i:i + 3] = [frames[i]] * len(frames[i:i + 3])
        i += 3
    return frames


def voice_env(path):
    from scipy.io import wavfile
    tmp = path + '.env.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-ac', '1', '-ar', '16000', tmp], check=True)
    sr, x = wavfile.read(tmp)
    os.remove(tmp)
    x = x.astype(np.float32) / 32768
    hop = sr // FPS
    e = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x) - hop, hop)])
    return e / (e.max() + 1e-9)


# --------------------------------------------------------------- overlays
def torn_box(w, h, fill, seed):
    c = Image.new('RGBA', (w + 60, h + 60))
    r = random.Random(seed)
    pts = []
    corners = [(30, 30), (30 + w, 30), (30 + w, 30 + h), (30, 30 + h)]
    for i, a in enumerate(corners):
        b = corners[(i + 1) % 4]
        n = max(1, int(math.dist(a, b) / 16))
        for k in range(n):
            pts.append((a[0] + (b[0] - a[0]) * k / n + r.uniform(-4, 4),
                        a[1] + (b[1] - a[1]) * k / n + r.uniform(-4, 4)))
    s = Image.new('RGBA', c.size)
    ImageDraw.Draw(s).polygon([(x + 4, y + 10) for x, y in pts], fill=(20, 8, 8, 130))
    c.alpha_composite(s.filter(ImageFilter.GaussianBlur(8)))
    ImageDraw.Draw(c).polygon(pts, fill=fill + (255,))
    return texture(c, .8)


def chunks(line):
    words = line['text'].upper().split()
    groups, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) == 3 or len(' '.join(cur)) >= 14 or w[-1] in '.!?,':
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)
    total = sum(len(''.join(g)) for g in groups)
    t = line['start']
    for g in groups:
        d = (line['end'] - line['start']) * len(''.join(g)) / total
        yield t, t + d, g
        t += d


def caption(im, t, caps):
    for a, b, words in caps:
        if not a <= t < b:
            continue
        size = 96
        while font(size).getlength(' '.join(words)) > 900:
            size -= 4
        ft = font(size)
        ws = [ft.getlength(w) for w in words]
        box = torn_box(int(sum(ws) + 26 * (len(words) - 1)) + 76, 132, tuple(STYLE['caption_fill']), int(a * 100))
        d = ImageDraw.Draw(box)
        prog, acc, on = (t - a) / (b - a) * sum(map(len, words)), 0, len(words) - 1
        for j, w in enumerate(words):
            acc += len(w)
            if prog < acc:
                on = j
                break
        x = 68
        for j, w in enumerate(words):
            d.text((x, 96), w, font=ft, anchor='lm',
                   fill=tuple(STYLE['caption_highlight'] if j == on else STYLE['caption_text']))
            x += ws[j] + 26
        s = float(np.interp((t - a) * FPS, [0, 3, 7], [.85, 1.14, 1.0]))
        box = box.resize((int(box.width * s), int(box.height * s)), Image.LANCZOS)
        paste(im, box, W / 2 - box.width / 2, H * CAPTION_Y - box.height / 2)
        half = box.height / 2 - 30
        return (W / 2 - box.width / 2 + 30, H * CAPTION_Y - half,
                W / 2 + box.width / 2 - 30, H * CAPTION_Y + half)
    return None


def title(im, f, text, subtitle=None, badge=None):
    if not text or f >= 72:
        return
    size = 122
    while font(size).getlength(text) > 840:
        size -= 4
    box = torn_box(int(font(size).getlength(text)) + 92, 184, tuple(STYLE['title_fill']), 41)
    ImageDraw.Draw(box).text((box.width / 2, box.height / 2), text, font=font(size), anchor='mm',
                             fill=tuple(STYLE['title_text']))
    s = float(np.interp(f, [0, 3, 5, 12], [.71, .92, 1.03, 1.0]))
    box = box.resize((int(box.width * s), int(box.height * s)), Image.LANCZOS).rotate(2, Image.BICUBIC, expand=True)
    alpha_scale = (72 - f) / 10 if f > 62 else 1.0
    if alpha_scale < 1.0:
        box.putalpha(box.getchannel('A').point(lambda v: int(v * alpha_scale)))
    paste(im, box, W / 2 - box.width / 2, H * .125 - box.height / 2)

    if subtitle:
        sub_sz = 44
        sub_box = torn_box(int(font(sub_sz).getlength(subtitle)) + 54, 74, (250, 245, 236), 73)
        ImageDraw.Draw(sub_box).text((sub_box.width / 2, sub_box.height / 2), subtitle, font=font(sub_sz),
                                     anchor='mm', fill=(32, 24, 24))
        sub_box = sub_box.resize((int(sub_box.width * s), int(sub_box.height * s)), Image.LANCZOS)
        if alpha_scale < 1.0:
            sub_box.putalpha(sub_box.getchannel('A').point(lambda v: int(v * alpha_scale)))
        paste(im, sub_box, W / 2 - sub_box.width / 2, H * .212 - sub_box.height / 2)

    if badge:
        b = Image.new('RGBA', (148, 148))
        bd = ImageDraw.Draw(b)
        bd.ellipse([8, 12, 140, 144], fill=(20, 8, 8, 110))
        bd.ellipse([4, 4, 132, 132], fill=(230, 52, 42, 255), outline=(245, 238, 230, 255), width=6)
        bd.text((68, 68), badge, font=font(32), anchor='mm', fill=(255, 246, 224))
        b = texture(b, .8).rotate(-8, Image.BICUBIC, expand=True)
        b = b.resize((int(b.width * s), int(b.height * s)), Image.LANCZOS)
        if alpha_scale < 1.0:
            b.putalpha(b.getchannel('A').point(lambda v: int(v * alpha_scale)))
        paste(im, b, W * .88 - b.width / 2, H * .065 - b.height / 2)


# --------------------------------------------------------------- transitions
def torn_line(y):
    r = random.Random(3)
    return [(x, y + r.uniform(-16, 16)) for x in range(-20, W + 40, 34)]


def torn_vline(x):
    r = random.Random(5)
    return [(x + r.uniform(-15, 15), y) for y in range(-20, H + 40, 44)]


def transition(kind, a, b, t):
    if kind == 'fade':
        return Image.blend(a, b, ease(t))
    if kind == 'flash':
        white = Image.new('RGBA', (W, H), 'white')
        return Image.blend(a, white, clamp(t * 3)) if t < .3 else Image.blend(white, b, clamp((t - .3) / .7))
    if kind == 'tear':
        r = random.Random(9)
        zig = [(W / 2 + (34 if i % 2 else -34) + r.uniform(-14, 14), y) for i, y in enumerate(range(-40, H + 100, 90))]
        c = b.copy()
        for side in (-1, 1):
            mask = Image.new('L', (W, H), 0)
            ImageDraw.Draw(mask).polygon(zig + [(0 if side < 0 else W, H + 100), (0 if side < 0 else W, -40)], fill=255)
            half = Image.new('RGBA', (W, H))
            half.paste(a, (0, 0), mask)
            ImageDraw.Draw(half).line(zig, fill=CREAM + (255,), width=16)
            paste(c, half, side * t ** 2.2 * (W / 2 + 120), 0)
        return c
    if kind == 'push_h':
        p = ease(t) * (W + 60)
        c = a.copy()
        paste(c, a, -p, 0)
        line = torn_vline(W + 30 - p)
        mask = Image.new('L', (W, H), 0)
        ImageDraw.Draw(mask).polygon(line + [(W + 80, H + 40), (W + 80, -20)], fill=255)
        moved = Image.new('RGBA', (W, H))
        paste(moved, b, max(0, W - p), 0)
        c.paste(moved, (0, 0), mask)
        ImageDraw.Draw(c).line(line, fill=CREAM + (255,), width=16)
        return c
    p = ease(t) * (H + 60)
    c = a.copy()
    paste(c, a, 0, -p)
    line = torn_line(H + 30 - p)
    mask = Image.new('L', (W, H), 0)
    ImageDraw.Draw(mask).polygon(line + [(W + 40, H + 80), (-20, H + 80)], fill=255)
    moved = Image.new('RGBA', (W, H))
    paste(moved, b, 0, max(0, H - p))
    c.paste(moved, (0, 0), mask)
    ImageDraw.Draw(c).line(line, fill=CREAM + (255,), width=16)
    return c


TRANS_LEN = {'push': 20, 'push_h': 18, 'tear': 18, 'flash': 12, 'fade': 8, 'cut': 0}


class Film:
    def __init__(self, scene, voice=None):
        self.s = scene
        STYLE.update(scene.get('style', {}))
        for mood, cols in scene.get('moods', {}).items():
            MOODS[mood] = tuple(tuple(c) for c in cols)
        self.cast = scene['cast']
        for aid, c in self.cast.items():
            if c['type'] not in rigs.ACTORS:
                sys.exit(f"NO BUILDER for actor type '{c['type']}' ({aid}). Draw it in custom_parts.py; never substitute or skip it.")
        self.shots, start = [], 0
        for sh in scene['shots']:
            n = int(round(sh['dur'] * FPS))
            self.shots.append(dict(sh, start=start, n=n))
            start += n
            for pr in sh.get('props', []):
                if pr['type'] not in rigs.PROPS:
                    sys.exit(f"NO BUILDER for prop '{pr['type']}'. Draw it in custom_parts.py; never substitute or skip it.")
        self.n = start
        self.env = voice_env(voice) if voice else None
        self.caps, self.mouths = [], {}
        for sh in self.shots:
            for ln in sh.get('lines', []):
                ln = dict(ln, start=ln['start'] + sh['start'] / FPS, end=ln['end'] + sh['start'] / FPS)
                self.caps += list(chunks(ln))
                if ln.get('who'):
                    f0 = int(ln['start'] * FPS)
                    for i, m in enumerate(visemes(ln)):
                        if self.env is not None and f0 + i < len(self.env) and self.env[f0 + i] < .05:
                            m = 'closed'
                        self.mouths[(ln['who'], f0 + i)] = m
        self.bgs, self.props, self.cache = {}, {}, {}
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        rad = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) / math.sqrt(2)
        self.vig = np.interp(rad, [0, .24, .42, .62, .82, 1.0], [1, 1, .95, .83, .67, .52]).astype(np.float32)[..., None]
        self.report = {'shots': [dict(actors={}, props=[], caption_over_face=0, bg=sh['bg']) for sh in self.shots]}

    def prop_image(self, spec):
        key = json.dumps({k: v for k, v in spec.items() if k not in ('x', 'y', 'scale', 'flip', 'manifest')}, sort_keys=True)
        if key not in self.props:
            self.props[key] = rigs.PROPS[spec['type']](spec)
        return self.props[key]

    def state(self, sh, a, f, local):
        t = local / FPS
        st = dict(t=t, expr=a.get('expr', 'neutral'), look=a.get('look', 1))
        for at, ex in a.get('exprs', []):
            if t >= at:
                st['expr'] = ex
        if a.get('tears'):
            st['tears'] = True
        for at, tr in a.get('tears_at', []):
            if t >= at:
                st['tears'] = tr
        if a.get('hold'):
            st['hold'] = a['hold']
        for at, hd in a.get('holds', []):
            if t >= at:
                st['hold'] = hd
        if a.get('pocket_phone'):
            st['pocket_phone'] = True
        keys = [[-1, 'rest']] + sorted(a.get('gestures', []))
        i = max(j for j, (at, _) in enumerate(keys) if at <= t)
        st['pose'], st['pose_from'] = keys[i][1], keys[max(0, i - 1)][1]
        st['pose_t'] = back(clamp((t - keys[i][0]) * FPS / 6)) if i else 1.0
        x = a['x']
        if 'walk_to' in a:
            t0, t1 = a.get('walk_time', [0, sh['dur']])
            u = clamp((t - t0) / max(.01, t1 - t0))
            x = a['x'] + (a['walk_to'] - a['x']) * u
            if 0 < u < 1:
                st['walk'] = t * a.get('step_rate', 1.7) * math.pi * 2
        st['mouth'] = self.mouths.get((a['id'], f))
        if (f + sum(map(ord, a['id']))) % 90 < 4:
            st['eyes'] = 'closed'
        return st, x

    def shot(self, k, f, log=True):
        sh = self.shots[k]
        local = max(0, min(f - sh['start'], sh['n'] - 1))
        f = sh['start'] + local
        if sh['bg'] not in self.bgs:
            self.bgs[sh['bg']] = background(sh['bg'])
        c = self.bgs[sh['bg']].copy()
        rep = self.report['shots'][k]
        layers = []
        for spec in sh.get('props', []):
            im = self.prop_image(spec)
            s = spec.get('scale', 1)
            if s != 1:
                im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
            if spec.get('flip'):
                im = im.transpose(Image.FLIP_LEFT_RIGHT)
            layers.append((spec.get('z', spec.get('y', 1200)), 'prop', spec, im, spec['x'] - im.width / 2, spec['y'] - im.height))
        for a in sh.get('actors', []):
            look = self.cast[a['id']]
            st, x = self.state(sh, a, f, local)
            q = {k_: (round(v, 1) if isinstance(v, float) else v) for k_, v in st.items()}
            key = a['id'] + json.dumps(q, sort_keys=True)
            if key not in self.cache:
                if len(self.cache) > 120:
                    self.cache.clear()
                self.cache[key] = rigs.ACTORS[look['type']](look, q)
            im, face = self.cache[key]
            s = a.get('scale', look.get('scale', 1))
            if s != 1:
                im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
                face = tuple(v * s for v in face)
            if a.get('face', 'right') == 'left':
                im = im.transpose(Image.FLIP_LEFT_RIGHT)
                face = (im.width - face[2], face[1], im.width - face[0], face[3])
            px, py = x - im.width / 2, a['y'] - rigs.FEET * s
            layers.append((a['y'] + 1, 'actor', (a, st), im, px, py, face))
        cam = sh.get('camera', {})
        u = local / max(1, sh['n'] - 1)
        zoom = cam.get('from', 1.0) + (cam.get('to', 1.08) - cam.get('from', 1.0)) * u
        fx, fy = cam.get('focus', [W / 2, 1100])
        cw, ch = W / zoom, H / zoom
        x0 = min(max(fx - fx / zoom, 0), W - cw)
        y0 = min(max(fy - fy / zoom, 0), H - ch)
        view = lambda bx: ((bx[0] - x0) * zoom, (bx[1] - y0) * zoom, (bx[2] - x0) * zoom, (bx[3] - y0) * zoom)
        faces = []
        dim_scene = sh['bg'] in ('room_study', 'closeup_wood', 'room_night', 'night', 'sunset_home')
        for layer in sorted(layers, key=lambda v: v[0]):
            _, kind, spec, im, px, py = layer[:6]
            if kind == 'actor':
                # Soft ground shadow
                sw, sh_ = im.width * .36, 38
                shd = Image.new('RGBA', (int(sw) + 40, sh_ + 40))
                ImageDraw.Draw(shd).ellipse([20, 20, 20 + sw, 20 + sh_], fill=(42, 22, 24, 85))
                paste(c, shd.filter(ImageFilter.GaussianBlur(10)), px + im.width / 2 - shd.width / 2, spec[0]['y'] - shd.height / 2)
                if dim_scene:
                    # Subtle back-halo behind character so dark hair/outline pops cleanly off dim walls
                    hw_, hh_ = int(im.width * .55), int(im.height * .65)
                    halo = Image.new('RGBA', (hw_, hh_))
                    ImageDraw.Draw(halo).ellipse([20, 20, hw_ - 20, hh_ - 20], fill=(255, 222, 170, 38))
                    paste(c, halo.filter(ImageFilter.GaussianBlur(28)), px + im.width / 2 - hw_ / 2, py + im.height * .12)
            paste(c, im, px, py)
            bb = im.getchannel('A').point(lambda v: 255 if v > 128 else 0).getbbox()
            box = view((px + bb[0], py + bb[1], px + bb[2], py + bb[3]))
            vis = max(0, min(W, box[2]) - max(0, box[0])) * max(0, min(H, box[3]) - max(0, box[1]))
            vis /= max(1, (box[2] - box[0]) * (box[3] - box[1]))
            if kind == 'prop':
                if log and local == sh['n'] // 2:
                    rep['props'].append(dict(type=spec['type'], manifest=spec.get('manifest'), visible=round(vis, 2)))
            else:
                a, st = spec
                face = layer[6]
                faces.append(view((px + face[0], py + face[1], px + face[2], py + face[3])))
                if log:
                    r = rep['actors'].setdefault(a['id'], dict(frames=0, visible=0, height=0, mouths=[], poses=[], speaking=0, walking=0))
                    r['frames'] += 1
                    r['visible'] += vis
                    r['height'] += (box[3] - box[1]) / H
                    r['walking'] += 'walk' in st
                    if st['mouth']:
                        r['speaking'] += 1
                        if st['mouth'] not in r['mouths']:
                            r['mouths'].append(st['mouth'])
                    if st['pose'] not in r['poses']:
                        r['poses'].append(st['pose'])
        fx_ = sh.get('effect')
        if fx_:
            effect(c, fx_, local)
        return c.resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + cw, y0 + ch)), faces

    def frame(self, f):
        k = max(i for i, s in enumerate(self.shots) if s['start'] <= f)
        im, faces = self.shot(k, f)
        sh = self.shots[k]
        kind = sh.get('transition', 'push')
        n = TRANS_LEN[kind]
        if k and n and f - sh['start'] < n:
            prev, _ = self.shot(k - 1, sh['start'] - 1, log=False)
            im = transition(kind, prev, im, (f - sh['start']) / n)
            faces = []
        a = np.asarray(im, np.float32)[..., :3] * self.vig
        lum = a @ np.array([.299, .587, .114], np.float32)
        a = lum[..., None] + (a - lum[..., None]) * STYLE['saturation']
        a = 24 + a * (242 - 24) / 255
        im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')
        title(im, f, self.s.get('title'), self.s.get('subtitle'), self.s.get('badge'))
        box = caption(im, f / FPS, self.caps)
        if box and any(min(box[2], fc[2]) > max(box[0], fc[0]) and min(box[3], fc[3]) > max(box[1], fc[1]) for fc in faces):
            self.report['shots'][k]['caption_over_face'] += 1
        return im.convert('RGB')

    def finish_report(self):
        for s in self.report['shots']:
            for r in s['actors'].values():
                r['visible'] = round(r['visible'] / r['frames'], 2)
                r['height'] = round(r['height'] / r['frames'], 3)
        self.report.update(width=W, height=H, fps=FPS, frames=self.n)
        return self.report


def effect(c, kind, local):
    d = ImageDraw.Draw(c, 'RGBA')
    if kind.startswith('zzz'):
        x, y = map(int, kind.split('@')[1].split(','))
        for i in range(3):
            a = (local / 40 + i / 3) % 1
            d.text((x + a * 190, y - a * 280), 'Z', font=font(int(46 + a * 56)), fill=(255, 255, 255, 255),
                   stroke_width=5, stroke_fill=(96, 64, 50, 255))
        return
    r = random.Random(5)
    t = local / FPS
    for i in range(130):
        x, y0, sp = r.uniform(0, W), r.uniform(0, H), r.uniform(.8, 1.2)
        if kind == 'rain':
            y = (y0 + t * 1500 * sp) % H
            d.line([(x, y), (x - 9, y + 52)], fill=(225, 232, 250, 110), width=3)
        elif kind == 'confetti':
            y = y0 - 1300 + t * 800 * sp
            col = r.choice([(245, 210, 42), (243, 52, 29), (62, 88, 160), (255, 255, 255)])
            a = t * 9 + i
            d.line([(x, y), (x + math.cos(a) * 24, y + math.sin(a) * 24)], fill=col, width=10)


# --------------------------------------------------------------- audio
def make_audio(film, path, voice=None):
    from scipy.io import wavfile
    sr, dur = 44100, film.n / FPS
    out = np.zeros(int(sr * dur), np.float32)

    def add(at, sig, gain):
        i = int(at * sr)
        n = min(len(sig), len(out) - i)
        if n > 0:
            out[i:i + n] += sig[:n] * gain

    tt = lambda d: np.arange(int(sr * d)) / sr
    # Gentle emotional arpeggio: A-minor poignancy shifting to warm C-major hope in Act 3
    arp_sad = [220.00, 261.63, 329.63, 261.63, 174.61, 220.00, 261.63, 220.00,
               261.63, 329.63, 392.00, 329.63, 196.00, 246.94, 293.66, 246.94]
    arp_warm = [261.63, 329.63, 392.00, 523.25, 196.00, 246.94, 293.66, 392.00,
                220.00, 261.63, 329.63, 440.00, 174.61, 220.00, 261.63, 349.23]
    step = 0.36
    for i in range(int(dur / step)):
        at = i * step
        notes = arp_sad if at < dur * 0.56 else arp_warm
        f = notes[i % len(notes)]
        t = tt(0.95)
        sig = (np.sin(2 * np.pi * f * t) + 0.22 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 3.8) * np.minimum(1, t * 140)
        add(at, sig, 0.14)
        if i % 4 == 0:
            bass = f * 0.5
            add(at, np.sin(2 * np.pi * bass * t) * np.exp(-t * 2.4) * np.minimum(1, t * 90), 0.16)

    # Subtle paper-tear / swipe SFX on shot transitions
    rng = np.random.default_rng(2)
    for sh in film.shots[1:]:
        n = rng.normal(0, 1, int(sr * .45))
        n = n - np.convolve(n, np.ones(14) / 14, 'same')
        add(max(0, sh['start'] / FPS + .02), n * np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2, .06)

    out *= np.minimum(1, np.linspace(dur, 0, len(out)) * 2.5)
    wavfile.write(path, sr, (np.clip(out, -1, 1) * 32767).astype(np.int16))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('scene')
    ap.add_argument('out')
    ap.add_argument('--stills')
    ap.add_argument('--voice')
    ap.add_argument('--frames', help='A:B render only this range (long videos: keep B-A <= 250)')
    ap.add_argument('--join', action='store_true', help='join rendered parts, add audio, write report')
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    film = Film(json.load(open(args.scene)), args.voice)
    if args.stills:
        tiles = [film.frame(int(i)).resize((360, 640), Image.LANCZOS) for i in args.stills.split(',')]
        sheet = Image.new('RGB', (360 * 4, 640 * ((len(tiles) + 3) // 4)), 'white')
        for i, t in enumerate(tiles):
            sheet.paste(t, (360 * (i % 4), 640 * (i // 4)))
        sheet.save(os.path.join(args.out, 'sheet.jpg'), quality=88)
        return
    if not args.join:
        lo, hi = map(int, args.frames.split(':')) if args.frames else (0, film.n)
        hi = min(hi, film.n)
        part = os.path.join(args.out, f'part_{lo:06d}')
        proc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                                 '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', part + '.mp4'], stdin=subprocess.PIPE)
        for f in range(lo, hi):
            proc.stdin.write(film.frame(f).tobytes())
        proc.stdin.close()
        if proc.wait():
            sys.exit('ffmpeg failed')
        json.dump(dict(lo=lo, hi=hi, shots=film.report['shots']), open(part + '.json', 'w'))
        print('rendered frames', lo, hi, 'of', film.n)
        if args.frames:
            return
    join(film, args)


def join(film, args):
    parts = sorted(glob.glob(os.path.join(args.out, 'part_*.json')))
    seen = 0
    for path in parts:
        d = json.load(open(path))
        if d['lo'] != seen:
            sys.exit(f"missing frames {seen}:{d['lo']}")
        seen = d['hi']
        for total, got in zip(film.report['shots'], d['shots']):
            total['props'] += got['props']
            total['caption_over_face'] += got['caption_over_face']
            for aid, r in got['actors'].items():
                t = total['actors'].setdefault(aid, dict(frames=0, visible=0, height=0, mouths=[], poses=[], speaking=0, walking=0))
                for k in ('frames', 'visible', 'height', 'speaking', 'walking'):
                    t[k] += r[k]
                for k in ('mouths', 'poses'):
                    t[k] = sorted(set(t[k]) | set(r[k]))
    if seen != film.n:
        sys.exit(f'missing frames {seen}:{film.n}')
    listing = os.path.join(args.out, 'parts.txt')
    open(listing, 'w').write(''.join(f"file '{os.path.abspath(p[:-5])}.mp4'\n" for p in parts))
    bed, raw_mix, mp4 = os.path.join(args.out, 'bed.wav'), os.path.join(args.out, 'mix_raw.wav'), os.path.join(args.out, 'video.mp4')
    make_audio(film, bed)
    if args.voice:
        subprocess.run([
            'ffmpeg', '-v', 'error', '-y', '-i', bed, '-i', args.voice,
            '-filter_complex', '[0:a]volume=0.22[b];[1:a]acompressor=threshold=-22dB:ratio=2.5:attack=10:release=120[v];[b][v]amix=inputs=2:duration=first:normalize=0',
            '-ar', '44100', '-ac', '2', raw_mix
        ], check=True)
    else:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', bed, '-ar', '44100', '-ac', '2', raw_mix], check=True)
    # 2-pass loudnorm so integrated loudness reliably hits -14.0 LUFS
    p1 = subprocess.run([
        'ffmpeg', '-hide_banner', '-i', raw_mix, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json', '-f', 'null', '-'
    ], capture_output=True, text=True, check=True)
    m = re.search(r'\{[^{}]*"input_i"[^{}]*\}', p1.stderr, re.S)
    ln_af = 'loudnorm=I=-14:TP=-1.5:LRA=7'
    if m:
        st_ = json.loads(m.group(0))
        ln_af = (f"loudnorm=I=-14:TP=-1.5:LRA=7:measured_I={st_['input_i']}:measured_TP={st_['input_tp']}:"
                 f"measured_LRA={st_['input_lra']}:measured_thresh={st_['input_thresh']}:offset={st_['target_offset']}:linear=true")
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', listing, '-i', raw_mix,
           '-af', ln_af, '-map', '0:v', '-map', '1:a', '-ar', '44100', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
           '-t', str(film.n / FPS), '-movflags', '+faststart', mp4]
    subprocess.run(cmd, check=True)
    for p in parts:
        os.remove(p)
        os.remove(p[:-5] + '.mp4')
    os.remove(bed)
    os.remove(raw_mix)
    os.remove(listing)
    report = film.finish_report()
    report['engine'] = 'paper-cutout-studio'
    json.dump(report, open(os.path.join(args.out, 'report.json'), 'w'), indent=1)
    print('wrote', mp4)


if __name__ == '__main__':
    main()
