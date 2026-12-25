"""Paper-cutout builders. Every builder is registered by name; an unknown name is a hard error,
never a silent substitute. Add new ones in custom_parts.py with @actor / @prop."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SS = 2                       # supersampling
INK = (65, 52, 66)
CREAM = (245, 238, 230)
ACTORS, PROPS = {}, {}
CW, CH, FEET = 760, 1120, 1070   # actor canvas, feet baseline


def actor(name):
    def reg(fn):
        ACTORS[name] = fn
        return fn
    return reg


def prop(name):
    def reg(fn):
        PROPS[name] = fn
        return fn
    return reg


def _noise(w, h):
    rng = np.random.default_rng(7)
    out = 0
    for cell, amp in ((3, .030), (14, .012)):
        a = rng.normal(0, 1, (h // cell + 1, w // cell + 1))
        im = Image.fromarray(np.clip(128 + a * 40, 0, 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        out = out + (np.asarray(im, np.float32) - 128) / 40 * amp
    return out.astype(np.float32)


PAPER = _noise(2600, 3200)


def texture(im, k=1.0):
    a = np.asarray(im, np.float32).copy()
    h, w = a.shape[:2]
    a[..., :3] *= (1 + PAPER[:h, :w] * k)[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')


class Pen:
    """Draws on a supersampled layer using 1x coordinates."""
    def __init__(self, w, h, edge=INK, ow=4.5):
        self.im = Image.new('RGBA', (w * SS, h * SS))
        self.d = ImageDraw.Draw(self.im)
        self.edge, self.ow, self.size = edge, ow, (w, h)

    def _s(self, pts):
        return [(x * SS, y * SS) for x, y in pts]

    def poly(self, pts, fill, edge=True, ow=None, rough=1.2):
        r = random.Random(int(pts[0][0] * 13 + len(pts)))
        out = []
        for i, a in enumerate(pts):
            b = pts[(i + 1) % len(pts)]
            n = max(1, int(math.dist(a, b) / 26))
            for k in range(n):
                t = k / n
                out.append((a[0] + (b[0] - a[0]) * t + r.uniform(-rough, rough),
                            a[1] + (b[1] - a[1]) * t + r.uniform(-rough, rough)))
        p = self._s(out)
        self.d.polygon(p, fill=fill)
        if edge:
            self.d.line(p + p[:2], fill=self.edge, width=int((ow or self.ow) * SS), joint='curve')

    def oval(self, cx, cy, rx, ry, fill, edge=True, ow=None, rough=.8):
        pts = [(cx + rx * math.cos(i * math.pi / 24), cy + ry * math.sin(i * math.pi / 24)) for i in range(48)]
        self.poly(pts, fill, edge, ow, rough)

    def stroke(self, pts, color, width):
        p = self._s(pts)
        self.d.line(p, fill=color, width=max(1, int(width * SS)), joint='curve')
        r = width * SS / 2
        for x, y in (p[0], p[-1]):
            self.d.ellipse([x - r, y - r, x + r, y + r], fill=color)

    def limb(self, pts, r, fill):
        self.stroke(pts, self.edge, 2 * (r + self.ow * .8))
        self.stroke(pts, fill, 2 * r)

    def finish(self, tex=1.0, shadow=True):
        im = self.im.reduce(SS)
        im = texture(im, tex)
        if shadow:       # paper layer lifted off the page
            a = im.getchannel('A').point(lambda v: v * 70 // 255).filter(ImageFilter.GaussianBlur(5))
            s = Image.new('RGBA', im.size, (40, 20, 30, 0))
            s.putalpha(a)
            base = Image.new('RGBA', im.size)
            base.alpha_composite(s, (6, 8))
            base.alpha_composite(im)
            return base
        return im


def polar(p, ang, length):
    """ang in degrees from straight down, positive toward +x."""
    a = math.radians(ang)
    return (p[0] + math.sin(a) * length, p[1] + math.cos(a) * length)


# --------------------------------------------------------------- humans
KINDS = {  # head w/h, torso, leg, shoulder half-width, limb radius, arm segment
    'boy':   dict(hw=262, hh=250, torso=205, leg=215, sw=68, lr=19, arm=92),
    'girl':  dict(hw=252, hh=245, torso=205, leg=215, sw=62, lr=17, arm=90),
    'man':   dict(hw=185, hh=222, torso=300, leg=390, sw=92, lr=23, arm=145),
    'woman': dict(hw=178, hh=212, torso=285, leg=385, sw=72, lr=19, arm=132),
}
DEFAULTS = {
    'boy':   dict(skin='#FECFA8', hair='#2E2432', hair_style='spiky', outfit='uniform', top='#3E58A0', bottom='#C9C6D0'),
    'girl':  dict(skin='#FBCBA6', hair='#5A2F22', hair_style='ponytail', outfit='frock', top='#E9668F', bottom='#E9668F'),
    'man':   dict(skin='#E9B28E', hair='#2B2026', hair_style='short', outfit='shirt', top='#9CC3E0', bottom='#6B5844', mustache=True),
    'woman': dict(skin='#E8AF8C', hair='#2B2026', hair_style='bun', outfit='saree', top='#8DB596', bottom='#E27F86', bindi=True),
}
# arm pose = (shoulder, elbow) in degrees; 'b' is the back arm, 'f' the front (facing side) arm
POSES = {
    'rest':     dict(b=(-10, -4), f=(10, 4), hb='relaxed', hf='relaxed'),
    'explain':  dict(b=(-12, -6), f=(48, 62), hb='relaxed', hf='open'),
    'point':    dict(b=(-10, -4), f=(78, 14), hb='relaxed', hf='point'),
    'both_up':  dict(b=(-135, -25), f=(135, 25), hb='open', hf='open'),
    'hold':     dict(b=(-28, 88), f=(28, -88), hb='fist', hf='fist'),
    'wave':     dict(b=(-10, -4), f=(100, 72), hb='relaxed', hf='open'),
    'think':    dict(b=(-10, 30), f=(28, -168), hb='relaxed', hf='relaxed'),
    'reach':    dict(b=(-14, -4), f=(70, 8), hb='relaxed', hf='open'),
    'sad':      dict(b=(-3, 6), f=(3, -6), hb='relaxed', hf='relaxed'),
}


def hand(p, wrist, ang, shape, skin, r):
    a = math.radians(ang)
    ux, uy = math.sin(a), math.cos(a)
    palm = (wrist[0] + ux * r * .9, wrist[1] + uy * r * .9)
    fingers = {'open': [(-58, 1.55), (-22, 1.85), (6, 1.95), (34, 1.75), (88, 1.3)],
               'point': [(0, 2.4), (86, 1.0)],
               'fist': [(70, .8)],
               'relaxed': [(-24, 1.1), (-4, 1.25), (16, 1.15), (62, .9)]}[shape]
    ends = []
    for off, ln in fingers:
        ends.append(polar(palm, ang + off, r * ln))
    for e in ends:
        p.stroke([palm, e], p.edge, r * .52 + p.ow * 1.5)
    p.oval(palm[0], palm[1], r * .95, r * .95, skin, ow=p.ow * .8)
    for e in ends:
        p.stroke([palm, e], skin, r * .52)


def mouth(p, cx, cy, w, shape):
    dark, tongue = (122, 40, 44), (226, 104, 104)
    if shape == 'closed':
        p.stroke([(cx - w * .42, cy), (cx, cy + w * .07), (cx + w * .42, cy)], p.edge, 6)
    elif shape == 'smile':
        p.stroke([(cx - w * .55, cy - w * .08), (cx - w * .2, cy + w * .14), (cx + w * .2, cy + w * .14), (cx + w * .55, cy - w * .08)], p.edge, 6)
    elif shape == 'frown':
        p.stroke([(cx - w * .42, cy + w * .14), (cx, cy - w * .06), (cx + w * .42, cy + w * .14)], p.edge, 6)
    elif shape == 'O':
        p.oval(cx, cy + w * .08, w * .27, w * .36, dark, ow=5)
        p.oval(cx, cy + w * .28, w * .17, w * .12, tongue, edge=False)
    else:
        hw, hh = {'small': (.34, .16), 'A': (.50, .48), 'E': (.58, .24)}[shape]
        top = [(cx - w * hw, cy), (cx + w * hw, cy)]
        curve = [(cx + w * hw * math.cos(t), cy + w * hh * math.sin(t)) for t in np.linspace(0, math.pi, 14)]
        p.poly(top + curve[1:-1], dark, ow=5, rough=.4)
        if shape in ('A', 'E'):
            p.poly([(cx - w * hw * .7, cy + 3), (cx + w * hw * .7, cy + 3), (cx + w * hw * .55, cy + w * .09), (cx - w * hw * .55, cy + w * .09)], (250, 248, 244), edge=False, rough=.2)
        if shape == 'A':
            p.oval(cx, cy + w * hh * .7, w * .22, w * .11, tongue, edge=False)


def face(p, c, k, o, st):
    cx, cy = c
    hw, hh = k['hw'] / 2, k['hh'] / 2
    kid = k['leg'] < 300
    ex, er = hw * .36, hw * (.235 if kid else .18)
    ey = cy - hh * .02
    look = st.get('look', 1) * er * .28
    expr, eyes = st.get('expr', 'neutral'), st.get('eyes', 'open')
    for sgn in (-1, 1):
        x = cx + sgn * ex + hw * .08
        if eyes == 'closed' or expr == 'laugh':
            bend = -1 if expr in ('laugh', 'happy') else 1
            p.stroke([(x - er * .8, ey), (x, ey + bend * er * .4), (x + er * .8, ey)], p.edge, 6)
        else:
            r = er * (1.18 if expr == 'shocked' else 1)
            p.oval(x, ey, r, r * 1.08, (255, 255, 255), ow=4)
            pr = r * (.24 if expr == 'shocked' else .40)
            p.oval(x + look, ey + r * .12, pr, pr, (38, 24, 30), edge=False)
            p.oval(x + look + pr * .35, ey - pr * .2, pr * .28, pr * .28, (255, 255, 255), edge=False)
            if eyes == 'half' or expr == 'smug':
                p.poly([(x - r - 3, ey - r * 1.2), (x + r + 3, ey - r * 1.2), (x + r + 3, ey - r * .1), (x - r - 3, ey - r * .1)], o['skin'], edge=False)
                p.stroke([(x - r, ey - r * .1), (x + r, ey - r * .1)], p.edge, 5)
        # brows: inner end up = sad / scared, inner end down = angry
        tilt = {'sad': -14, 'scared': -12, 'angry': 15}.get(expr, 0)
        by = ey - er * 1.55 - (14 if expr == 'shocked' else 0)
        p.stroke([(x - sgn * er * .8, by + tilt * .7), (x + sgn * er * .8, by - tilt * .7)], o['hair'], 9 if kid else 7)
    p.stroke([(cx + hw * .08, ey + er * .9), (cx + hw * .2, ey + er * 1.35), (cx + hw * .06, ey + er * 1.5)], p.edge, 5)
    mshape = st.get('mouth') or {'happy': 'smile', 'laugh': 'A', 'sad': 'frown', 'angry': 'frown', 'shocked': 'O', 'scared': 'small'}.get(expr, 'closed')
    mouth(p, cx + hw * .08, cy + hh * .52, hw * (.62 if kid else .58), mshape)
    if o.get('mustache'):
        for sgn in (-1, 1):
            p.oval(cx + hw * .08 + sgn * hw * .2, cy + hh * .41, hw * .22, hh * .075, o['hair'], ow=3)
    if o.get('bindi'):
        p.oval(cx + hw * .08, ey - er * 2.0, 7, 7, (210, 40, 40), edge=False)
    if o.get('glasses'):
        for sgn in (-1, 1):
            x = cx + sgn * ex + hw * .08
            p.d.ellipse([(x - er * 1.3) * SS, (ey - er * 1.3) * SS, (x + er * 1.3) * SS, (ey + er * 1.3) * SS], outline=p.edge, width=10)
    if expr == 'sad' or st.get('tears'):
        for sgn in (-1, 1):
            x = cx + sgn * ex + hw * .08
            p.limb([(x, ey + er * 1.1), (x + sgn * 3, ey + er * 1.1 + 40 + 18 * st.get('t', 0) % 1)], 6, (168, 210, 242))


def hair_back(p, c, k, o):
    cx, cy, hw, hh = c[0], c[1], k['hw'] / 2, k['hh'] / 2
    s, col = o['hair_style'], o['hair']
    if s == 'ponytail':
        p.oval(cx - hw * 1.02, cy + hh * .2, hw * .34, hh * .72, col)
    if s == 'bun':
        p.oval(cx - hw * .95, cy - hh * .1, hw * .42, hh * .34, col)
        p.oval(cx, cy - hh * .12, hw * 1.08, hh * 1.0, col)
    if s == 'long':
        p.poly([(cx - hw * 1.12, cy - hh * .3), (cx + hw * 1.12, cy - hh * .3), (cx + hw * 1.0, cy + hh * 1.5), (cx - hw * 1.0, cy + hh * 1.5)], col)


def hair_front(p, c, k, o):
    cx, cy, hw, hh = c[0], c[1], k['hw'] / 2, k['hh'] / 2
    s, col = o['hair_style'], o['hair']
    if s == 'bald':
        return
    arc = [(cx + hw * 1.04 * math.cos(t), cy - hh * .12 + hh * .95 * math.sin(t)) for t in np.linspace(math.pi, 2 * math.pi, 22)]
    if s == 'spiky':
        arc = [(x + (x - cx) * .2 * (i % 2), y - 34 * (i % 2)) for i, (x, y) in enumerate(arc)]
        fringe = [(cx + hw * .8, cy - hh * .42), (cx + hw * .42, cy - hh * .6), (cx + hw * .2, cy - hh * .38), (cx - hw * .15, cy - hh * .62), (cx - hw * .42, cy - hh * .36), (cx - hw * .72, cy - hh * .5)]
    elif s == 'bowl':
        fringe = [(cx + hw * .98, cy - hh * .08), (cx + hw * .5, cy - hh * .42), (cx, cy - hh * .34), (cx - hw * .5, cy - hh * .42), (cx - hw * .98, cy - hh * .08)]
    else:
        fringe = [(cx + hw * .86, cy - hh * .3), (cx + hw * .2, cy - hh * .62), (cx - hw * .05, cy - hh * .72), (cx - hw * .3, cy - hh * .6), (cx - hw * .88, cy - hh * .28)]
    p.poly(arc + fringe, col)
    if o.get('bindi') and s == 'bun':
        p.stroke([(cx - 2, cy - hh * 1.02), (cx - 2, cy - hh * .72)], (205, 40, 40), 7)


def torso_and_legs(p, k, o, hip, sh, walk, cx):
    lr, skin = k['lr'], o['skin']
    outfit, long_skirt = o['outfit'], o['outfit'] == 'saree'
    feet = []
    for sgn, phase in ((-1, math.pi), (1, 0)):
        swing = math.sin(walk + phase) * 17 if walk is not None else sgn * 3
        lift = max(0, math.cos(walk + phase)) * 22 if walk is not None else 0
        if long_skirt:                      # a saree keeps the feet close under the hem
            swing, lift = swing * .4, lift * .5
        top = (cx + sgn * k['sw'] * .42, hip)
        foot = (top[0] + math.sin(math.radians(swing)) * k['leg'], FEET - 14 - lift)
        leg_col = o['bottom'] if outfit in ('shirt', 'kurta') else skin
        p.limb([top, foot], lr, leg_col)
        if outfit not in ('shirt', 'kurta'):
            p.limb([(foot[0], foot[1] - 34), (foot[0], foot[1] - 4)], lr + 2, (244, 242, 238))
        feet.append(foot)
    for fx, fy in feet:
        p.oval(fx + 13, fy + 6, lr * 1.9, lr * .95, (52, 40, 50))
    sw = k['sw']
    body = [(cx - sw, sh), (cx + sw, sh), (cx + sw * .92, hip + 14), (cx - sw * .92, hip + 14)]
    if long_skirt:
        p.poly([(cx - sw * .9, hip - 20), (cx + sw * .9, hip - 20), (cx + sw * 1.15, FEET - 26), (cx - sw * 1.15, FEET - 26)], o['bottom'])
        p.poly(body, o['top'])
        p.poly([(cx + sw * .2, sh - 2), (cx + sw, sh), (cx - sw * .55, hip + 40), (cx - sw * .95, hip - 14)], o['bottom'])
        p.stroke([(cx - sw * 1.1, FEET - 48), (cx + sw * 1.1, FEET - 48)], (240, 196, 70), 8)
        for i in range(-3, 4):
            p.stroke([(cx + i * sw * .2, hip + 50), (cx + i * sw * .28, FEET - 62)], (196, 96, 108), 2)
    elif outfit == 'frock':
        p.poly([(cx - sw * .85, sh), (cx + sw * .85, sh), (cx + sw * .7, hip - 40), (cx + sw * 1.6, hip + 80), (cx - sw * 1.6, hip + 80), (cx - sw * .7, hip - 40)], o['top'])
        p.stroke([(cx - sw * .7, hip - 40), (cx + sw * .7, hip - 40)], (255, 244, 236), 12)
    else:
        p.poly(body, o['top'])
        if outfit == 'uniform':
            p.poly([(cx - sw * .93, hip - 6), (cx + sw * .93, hip - 6), (cx + sw, hip + 86), (cx + 6, hip + 86), (cx, hip + 36), (cx - 6, hip + 86), (cx - sw, hip + 86)], o['bottom'])
            p.poly([(cx - sw * .42, sh), (cx + sw * .42, sh), (cx, sh + k['torso'] * .42)], (248, 246, 242))
            p.poly([(cx - 9, sh + 8), (cx + 9, sh + 8), (cx + 17, sh + k['torso'] * .5), (cx, sh + k['torso'] * .62), (cx - 17, sh + k['torso'] * .5)], (222, 62, 52), ow=3)
            for i in (0, 1):
                p.oval(cx, sh + k['torso'] * (.7 + i * .14), 8, 8, (246, 196, 60), ow=2)
        else:
            p.stroke([(cx, sh + 30), (cx, hip)], p.edge, 4)
            p.poly([(cx - 40, sh - 2), (cx, sh + 34), (cx + 40, sh - 2)], o.get('collar', '#F4F1EC'), ow=3)
            p.stroke([(cx - sw * .9, hip - 4), (cx + sw * .9, hip - 4)], (72, 52, 40), 16)


@actor('human')
def human(o, st):
    """o = look, st = per-frame state: poses(from,to,t), mouth, eyes, expr, walk, look, t."""
    kind = o.get('kind', 'boy')
    k = KINDS[kind]
    o = {**DEFAULTS[kind], **o}
    p = Pen(CW, CH)
    cx = CW / 2
    walk = st.get('walk')
    bob = abs(math.sin(walk)) * 12 if walk is not None else 0
    breathe = math.sin(st.get('t', 0) * 2 * math.pi / 3) * 3
    hip = FEET - 14 - k['leg'] - bob
    sh = hip - k['torso'] - breathe
    head = (cx + st.get('lean', 0) * 10, sh - k['hh'] * .5 - 8 + (14 if st.get('expr') == 'sad' else 0))
    a, b, t = POSES[st.get('pose_from', 'rest')], POSES[st.get('pose', 'rest')], st.get('pose_t', 1.0)
    arms = {}
    for side, sgn in (('b', -1), ('f', 1)):
        s = a[side][0] + (b[side][0] - a[side][0]) * t
        e = a[side][1] + (b[side][1] - a[side][1]) * t
        if walk is not None and st.get('pose', 'rest') == 'rest':
            s += math.sin(walk + (0 if sgn < 0 else math.pi)) * 20
        if st.get('pose') == 'wave' and side == 'f':
            e += math.sin(st.get('t', 0) * 12) * 18 * t
        root = (cx + sgn * k['sw'] * .93, sh + 26)
        elbow = polar(root, s, k['arm'])
        wrist = polar(elbow, s + e, k['arm'] * .92)
        arms[side] = (root, elbow, wrist, s + e, (b if t > .5 else a)['h' + side])

    def draw_arm(side):
        root, elbow, wrist, ang, shape = arms[side]
        sleeve = o['top']
        if o['outfit'] in ('saree', 'frock'):
            p.limb([root, elbow, wrist], k['lr'] * .82, o['skin'])
            p.limb([root, polar(root, math.degrees(math.atan2(elbow[0] - root[0], elbow[1] - root[1])), k['arm'] * .55)], k['lr'] * 1.15, sleeve)
        else:
            p.limb([root, elbow, wrist], k['lr'], sleeve)
            p.limb([((elbow[0] + wrist[0] * 5) / 6, (elbow[1] + wrist[1] * 5) / 6), wrist], k['lr'] * .9, (246, 244, 240))
        hand(p, wrist, ang, shape, o['skin'], k['lr'] * 1.15)

    hair_back(p, head, k, o)
    front_first = arms['b'][2][1] < sh + k['torso']     # raised or folded back arm goes in front
    if not front_first:
        draw_arm('b')
    torso_and_legs(p, k, o, hip, sh, walk, cx)
    if front_first:
        draw_arm('b')
    p.limb([(cx, sh + 4), (head[0], head[1] + k['hh'] * .38)], k['lr'] * 1.05, o['skin'])
    hw, hh = k['hw'] / 2, k['hh'] / 2
    p.oval(head[0] - hw * .98, head[1] + hh * .12, hw * .2, hh * .2, o['skin'])
    jaw = [(head[0] + hw * math.cos(t_) * (1 if math.sin(t_) < 0 else 1 - .12 * math.sin(t_)), head[1] + hh * math.sin(t_)) for t_ in np.linspace(0, 2 * math.pi, 56)[:-1]]
    p.poly(jaw, o['skin'], rough=.6)
    for sgn in (-1, 1):
        p.oval(head[0] + hw * .08 + sgn * hw * .56, head[1] + hh * .32, hw * .13, hh * .08, (246, 158, 140), edge=False)
    face(p, head, k, o, st)
    hair_front(p, head, k, o)
    draw_arm('f')
    im = p.finish(.9)
    face_box = (head[0] - hw, head[1] - hh, head[0] + hw, head[1] + hh)
    return im, face_box


# --------------------------------------------------------------- animals
@actor('hare')
def hare(o, st):
    fur, belly, pink = o.get('fur', '#DEA060'), '#FAECD6', '#F0A0A0'
    p = Pen(CW, CH, edge=CREAM, ow=4)
    walk = st.get('walk')
    cx, hop = CW / 2, abs(math.sin(walk)) * 46 if walk is not None else 0
    by = FEET - 175 - hop
    p.oval(cx - 112, by + 55, 44, 40, belly)
    for sgn in (-1, 1):
        sw = math.sin(walk + sgn) * 40 if walk is not None else 0
        p.oval(cx + sgn * 40 + sw, by + 145, 76, 33, fur)
    p.oval(cx, by, 104, 132, fur)
    p.oval(cx + 22, by + 20, 60, 90, belly, edge=False)
    hx, hy = cx + 34, by - 190
    for dx, tilt in ((-55, -16), (25, 9)):
        base = (hx + dx, hy - 55)
        tip = (base[0] + math.sin(math.radians(tilt - (35 if walk is not None else 0))) * 230, base[1] - math.cos(math.radians(tilt)) * 230)
        p.limb([base, tip], 30, fur)
        p.stroke([base, ((base[0] + tip[0] * 3) / 4, (base[1] + tip[1] * 3) / 4)], pink, 26)
    p.oval(hx, hy + 20, 118, 108, fur)
    p.oval(hx + 22, hy + 66, 72, 46, belly, edge=False)
    _animal_face(p, hx + 8, hy + 6, 34, st, fur, mouth_at=(hx + 34, hy + 68, 74))
    p.oval(hx + 36, hy + 34, 18, 13, (214, 92, 100), edge=False)
    a = math.sin(walk) * 40 if walk is not None else {'explain': 70, 'point': 92, 'both_up': 140, 'wave': 120}.get(st.get('pose'), 14)
    p.limb([(cx + 40, by - 50), polar((cx + 40, by - 50), a, 105)], 24, fur)
    im = p.finish(1.0)
    if walk is not None:                       # running: lean forward, speed lines, dust
        im = im.rotate(-9, Image.BICUBIC, center=(cx, FEET - 100))
        d = ImageDraw.Draw(im)
        for i in range(7):
            y = by - 120 + i * 40
            x = cx - 150 - (i * 67 + int(st.get('t', 0) * 690)) % 130
            d.line([(x - 100, y), (x, y)], fill=(255, 255, 255, 235), width=6)
        for i in range(4):
            r = 14 + i * 9
            d.ellipse([cx - 140 - i * 52 - r, FEET - 40 - r, cx - 140 - i * 52 + r, FEET - 40 + r], fill=(236, 214, 170, 200 - i * 40))
    return im, (hx - 118, hy - 88, hx + 118, hy + 128)


def _animal_face(p, x, y, r, st, lid, mouth_at):
    expr, eyes = st.get('expr', 'neutral'), st.get('eyes', 'open')
    for dx in (-r * 1.05, r * 1.05):
        if eyes == 'closed' or expr == 'sleep':
            p.stroke([(x + dx - r * .7, y), (x + dx, y + r * .35), (x + dx + r * .7, y)], INK, 6)
            continue
        rr = r * (1.2 if expr == 'shocked' else .9)
        p.oval(x + dx, y, rr * .82, rr, (255, 255, 255), ow=3)
        p.oval(x + dx + st.get('look', 1) * rr * .2, y + rr * .12, rr * .38, rr * .42, (45, 28, 28), edge=False)
        p.oval(x + dx + st.get('look', 1) * rr * .2 + 4, y - 2, 4, 4, (255, 255, 255), edge=False)
        if expr == 'smug' or eyes == 'half':
            p.poly([(x + dx - rr, y - rr - 4), (x + dx + rr, y - rr - 4), (x + dx + rr, y - rr * .2), (x + dx - rr, y - rr * .2)], lid, edge=False)
    mx, my, mw = mouth_at
    mouth(p, mx, my, mw, st.get('mouth') or {'happy': 'smile', 'shocked': 'O', 'sad': 'frown', 'laugh': 'A'}.get(expr, 'smile'))


@actor('tortoise')
def tortoise(o, st):
    skin, shell = o.get('skin', '#84B25C'), o.get('shell', '#96623A')
    p = Pen(CW, CH, edge=CREAM, ow=4)
    walk = st.get('walk')
    cx, base = CW / 2 - 60, FEET
    bob = abs(math.sin(walk)) * 8 if walk is not None else math.sin(st.get('t', 0) * 2) * 3

    def leg(x, ph):
        sw = math.sin((walk or 0) + ph) * 30 if walk is not None else 0
        p.limb([(x, base - 100), (x + sw, base - 28)], 30, '#6C964A')

    for x in (cx - 120, cx + 90):
        leg(x, math.pi)
    p.limb([(cx + 130, base - 130), (cx + 220, base - 170 - bob)], 34, skin)
    dome = [(cx - 190 * math.cos(math.pi * i / 30), base - 90 - bob - 190 * math.sin(math.pi * i / 30)) for i in range(31)]
    p.poly(dome, shell)
    for dx, dy, r in ((0, -205, 46), (-90, -165, 40), (90, -165, 40), (-135, -115, 26), (-35, -122, 36), (50, -122, 36), (132, -115, 26)):
        p.poly([(cx + dx + r * math.cos(i * math.pi / 3), base - bob + dy + r * .78 * math.sin(i * math.pi / 3)) for i in range(6)], '#BA8444', ow=3)
    p.poly([(cx - 198, base - 100 - bob), (cx + 198, base - 100 - bob), (cx + 180, base - 68 - bob), (cx - 180, base - 68 - bob)], '#D6A85A')
    for x in (cx - 75, cx + 135):
        leg(x, 0)
    hx, hy = cx + 250, base - 215 - bob * 1.4
    p.oval(hx, hy, 92, 80, skin)
    _animal_face(p, hx + 14, hy - 14, 23, st, '#6C964A', mouth_at=(hx + 38, hy + 36, 56))
    return p.finish(1.0), (hx - 92, hy - 80, hx + 92, hy + 80)


# --------------------------------------------------------------- props (anchor = bottom centre)
def _prop(w, h, fn, edge=CREAM):
    p = Pen(w, h, edge=edge, ow=4)
    fn(p)
    return p.finish(1.1)


def rect(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


@prop('house')
def house(o):
    def f(p):
        p.poly(rect(60, 200, 460, 470), o.get('wall', '#F4D9A0'))
        p.poly([(20, 215), (260, 40), (500, 215)], o.get('roof', '#C9503C'))
        for y in (120, 165):
            p.stroke([(260 - (y - 40) * 1.25, y), (260 + (y - 40) * 1.25, y)], (160, 56, 44), 5)
        p.poly(rect(380, 70, 425, 170), '#9C5A44')
        p.poly(rect(215, 320, 305, 470), '#7A4A2E')
        p.oval(288, 398, 8, 8, '#F2C14E', ow=2)
        for x in (95, 345):
            p.poly(rect(x, 270, x + 80, 350), '#FFE39A')
            p.stroke([(x + 40, 272), (x + 40, 348)], (140, 90, 50), 5)
            p.stroke([(x + 2, 310), (x + 78, 310)], (140, 90, 50), 5)
    return _prop(520, 480, f)


@prop('tree')
def tree(o):
    def f(p):
        p.poly([(185, 250), (255, 250), (275, 530), (165, 530)], '#8C5C34')
        r = random.Random(3)
        for cx, cy, rr, col in ((125, 195, 110, '#48822E'), (315, 190, 108, '#549232'), (220, 110, 120, '#64A438'), (220, 220, 105, '#5A9834')):
            p.oval(cx, cy, rr, rr * .85, col, rough=3)
        for _ in range(34):
            x, y = r.randint(60, 380), r.randint(50, 270)
            p.oval(x, y, 9, 13, '#86BC4A', ow=2)
    return _prop(440, 540, f)


@prop('building')
def building(o):
    def f(p):
        p.poly(rect(20, 30, 260, 590), o.get('wall', '#C9D2DE'))
        p.poly(rect(10, 16, 270, 46), '#9AA6B6')
        r = random.Random(o.get('seed', 4))
        for row in range(7):
            for col in range(3):
                x, y = 46 + col * 70, 76 + row * 70
                p.poly(rect(x, y, x + 46, y + 44), r.choice(['#FFE39A', '#7C93B4', '#7C93B4']), ow=3)
    return _prop(280, 600, f)


@prop('school')
def school(o):
    def f(p):
        p.poly(rect(30, 140, 690, 430), '#F6E3B4')
        p.poly([(10, 150), (360, 40), (710, 150)], '#B8503C')
        p.poly(rect(240, 160, 480, 215), '#2F4F86')
        p.poly(rect(315, 300, 405, 430), '#7A4A2E')
        for x in (70, 165, 480, 575):
            for y in (175, 290):
                p.poly(rect(x, y, x + 70, y + 80), '#7FB4E0')
    return _prop(720, 440, f)


@prop('bed')
def bed(o):
    def f(p):
        p.poly(rect(20, 60, 50, 260), '#7A4A2E')
        p.poly(rect(470, 130, 500, 260), '#7A4A2E')
        p.poly(rect(40, 150, 480, 215), '#E7E3EE')
        p.poly(rect(170, 135, 482, 220), o.get('blanket', '#D9534F'))
        p.oval(105, 140, 60, 30, '#FFFFFF')
    return _prop(520, 270, f)


@prop('table')
def table(o):
    def f(p):
        for x in (60, 330):
            p.poly(rect(x, 60, x + 28, 220), '#7A4A2E')
        p.poly(rect(20, 40, 400, 80), '#A9713F')
    return _prop(420, 230, f)


@prop('window')
def window(o):
    def f(p):
        night = o.get('night')
        p.poly(rect(30, 20, 290, 320), '#2C3668' if night else '#BFE4F4')
        p.oval(220, 90, 34, 34, '#F4F0D8' if night else '#FFE072')
        p.stroke([(160, 25), (160, 318)], (150, 100, 60), 14)
        p.stroke([(32, 170), (288, 170)], (150, 100, 60), 14)
        for x0, x1 in ((0, 62), (258, 320)):
            p.poly([(x0, 5), (x1, 5), ((x0 + x1) / 2 + (12 if x0 else -12), 340), (x0, 340)], o.get('curtain', '#D9707A'))
    return _prop(320, 350, f)


@prop('flower_pot')
def flower_pot(o):
    def f(p):
        for dx, dy in ((-40, -10), (0, -45), (40, -5), (-15, -5), (20, -25)):
            p.oval(100 + dx, 100 + dy, 30, 42, '#4F9540', ow=3)
        p.poly([(50, 110), (150, 110), (132, 200), (68, 200)], '#C8643C')
    return _prop(200, 210, f)


@prop('bush')
def bush(o):
    def f(p):
        for cx, cy, r in ((70, 100, 58), (160, 75, 72), (245, 102, 56)):
            p.oval(cx, cy, r, r * .8, '#4E8C34', rough=3)
        for x, y in ((80, 80), (170, 55), (230, 95), (130, 100)):
            p.oval(x, y, 11, 11, o.get('flower', '#F27C8D'), ow=2)
    return _prop(320, 160, f)


@prop('lamp_post')
def lamp_post(o):
    def f(p):
        p.poly(rect(66, 90, 88, 500), '#4A4458')
        p.poly([(40, 40), (114, 40), (100, 100), (54, 100)], '#FFE39A')
        p.poly([(30, 44), (77, 8), (124, 44)], '#4A4458')
    return _prop(160, 510, f)


@prop('flag')
def flag(o):
    def f(p):
        p.poly(rect(40, 20, 58, 380), '#785438')
        p.poly([(58, 30), (220, 75), (58, 130)], o.get('color', '#F33A13'))
    return _prop(240, 390, f)


@prop('finish_line')
def finish_line(o):
    def f(p):
        for x in (22, 578):
            p.poly(rect(x, 30, x + 22, 400), '#785438')
        for i in range(18):
            for j in range(3):
                p.d.rectangle([(44 + i * 30) * SS, (40 + j * 30) * SS, (74 + i * 30) * SS, (70 + j * 30) * SS],
                              fill=(30, 24, 24) if (i + j) % 2 else (248, 244, 236))
    return _prop(620, 410, f)
