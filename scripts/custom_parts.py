"""Bespoke paper-cutout actors and story props for 'Papa Ka Phone'.

Loaded automatically by engine.py. Registers custom props and an upgraded
expressive human builder while keeping all rigs.KINDS and rigs.POSES intact.
"""
import math
import os
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFont

import rigs
from rigs import (
    Pen, CW, CH, FEET, SS, INK, CREAM,
    KINDS, DEFAULTS, POSES,
    actor, prop, polar, hand, mouth, hair_back, hair_front, torso_and_legs,
)

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, '..', 'assets', 'anton-latin-400-normal.woff')
_FONTS = {}


def get_font(size):
    s = max(8, int(round(size * SS)))
    if s not in _FONTS:
        _FONTS[s] = ImageFont.truetype(FONT, s)
    return _FONTS[s]


def draw_text(p, x, y, text, size, color=(34, 24, 28), anchor='mm'):
    p.d.text((x * SS, y * SS), text, font=get_font(size), fill=color, anchor=anchor)


def rect(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def rounded_poly(cx, cy, rx, ry, n=28):
    return [(cx + rx * math.cos(2 * math.pi * i / n), cy + ry * math.sin(2 * math.pi * i / n)) for i in range(n)]


def _prop(w, h, fn, edge=CREAM, ow=4):
    p = Pen(w, h, edge=edge, ow=ow)
    fn(p)
    return p.finish(1.1)


# --------------------------------------------------------------- upgraded human rig
def _draw_held_item(p, wrist, ang, item, o):
    """Draw a small paper-cutout prop gripped in the character's front hand."""
    a = math.radians(ang)
    ux, uy = math.sin(a), math.cos(a)
    hx, hy = wrist[0] + ux * 16, wrist[1] + uy * 16
    if item == 'broken_phone':
        pts = rect(hx - 18, hy - 32, hx + 18, hy + 32)
        p.poly(pts, '#2E323C', ow=3)
        p.poly(rect(hx - 14, hy - 25, hx + 14, hy + 23), '#98A8B6', ow=2)
        p.stroke([(hx - 10, hy - 18), (hx + 2, hy - 2), (hx - 6, hy + 12)], (48, 52, 60), 2.5)
        p.stroke([(hx + 2, hy - 2), (hx + 11, hy + 8)], (48, 52, 60), 2)
    elif item == 'new_iphone':
        p.poly(rect(hx - 19, hy - 34, hx + 19, hy + 34), '#222834', ow=3)
        p.poly(rect(hx - 15, hy - 28, hx + 15, hy + 28), '#6CC4F0', ow=2)
        p.stroke([(hx - 10, hy - 16), (hx + 10, hy - 26)], (245, 250, 255), 3)
        p.oval(hx + 14, hy - 28, 7, 7, '#FFF28A', edge=False)
    elif item == 'parchi_phone':
        p.poly(rect(hx - 20, hy - 34, hx + 20, hy + 34), '#3D424D', ow=3)
        p.poly(rect(hx - 16, hy - 18, hx + 16, hy + 16), '#F5D22A', ow=2.5)
        p.stroke([(hx - 10, hy - 6), (hx + 10, hy - 6)], (90, 62, 20), 2.5)
        p.stroke([(hx - 10, hy + 4), (hx + 8, hy + 4)], (90, 62, 20), 2.5)
    elif item == 'office_bag':
        bx, by = hx, hy + 20
        p.poly(rect(bx - 34, by - 22, bx + 34, by + 24), '#7A4B2E', ow=3.5)
        p.poly([(bx - 34, by - 22), (bx + 34, by - 22), (bx + 28, by - 1), (bx - 28, by - 1)], '#9C623E', ow=3)
        p.poly(rect(bx - 6, by - 6, bx + 6, by + 5), '#E6B84C', ow=2)
        p.stroke([(bx - 14, by - 22), (bx - 11, by - 35), (bx + 11, by - 35), (bx + 14, by - 22)], '#5A341F', 4.5)
    elif item == 'parchi':
        p.poly(rect(hx - 22, hy - 18, hx + 22, hy + 18), '#F5D22A', ow=3)
        p.stroke([(hx - 14, hy - 6), (hx + 14, hy - 6)], (80, 50, 20), 3)
        p.stroke([(hx - 14, hy + 4), (hx + 10, hy + 4)], (80, 50, 20), 3)


def _rich_face(p, c, k, o, st):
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
            p.stroke([(x - er * .8, ey), (x, ey + bend * er * .42), (x + er * .8, ey)], p.edge, 6.5)
        else:
            r = er * (1.18 if expr == 'shocked' else 1.0)
            p.oval(x, ey, r, r * 1.1, (255, 255, 255), ow=4)
            pr = r * (.24 if expr == 'shocked' else .42)
            p.oval(x + look, ey + r * .10, pr, pr, (34, 22, 28), edge=False)
            p.oval(x + look + pr * .35, ey - pr * .22, pr * .30, pr * .30, (255, 255, 255), edge=False)
            if st.get('tears') or expr == 'sad':
                # watery lower-lid sheen matching emotional closeup in reference
                p.oval(x, ey + r * .78, r * .65, r * .22, (164, 214, 248), edge=False)
            if eyes == 'half' or expr == 'smug':
                p.poly([(x - r - 3, ey - r * 1.2), (x + r + 3, ey - r * 1.2),
                        (x + r + 3, ey - r * .1), (x - r - 3, ey - r * .1)], o['skin'], edge=False)
                p.stroke([(x - r, ey - r * .1), (x + r, ey - r * .1)], p.edge, 5)
        tilt = {'sad': -15, 'scared': -13, 'angry': 16}.get(expr, 0)
        by = ey - er * 1.56 - (15 if expr == 'shocked' else 0)
        p.stroke([(x - sgn * er * .85, by + tilt * .7), (x + sgn * er * .85, by - tilt * .7)],
                 o['hair'], 10 if kid else 8)

    # subtle nose + ear inner curve
    p.stroke([(cx + hw * .08, ey + er * .86), (cx + hw * .21, ey + er * 1.34), (cx + hw * .06, ey + er * 1.48)], p.edge, 5)
    mshape = st.get('mouth') or {
        'happy': 'smile', 'laugh': 'A', 'sad': 'frown', 'angry': 'frown', 'shocked': 'O', 'scared': 'small'
    }.get(expr, 'closed')
    mouth(p, cx + hw * .08, cy + hh * .52, hw * (.62 if kid else .58), mshape)

    if o.get('mustache'):
        for sgn in (-1, 1):
            p.oval(cx + hw * .08 + sgn * hw * .20, cy + hh * .40, hw * .22, hh * .078, o['hair'], ow=3)
    if o.get('bindi'):
        p.oval(cx + hw * .08, ey - er * 2.0, 7, 7, (210, 40, 40), edge=False)
    if o.get('glasses'):
        for sgn in (-1, 1):
            x = cx + sgn * ex + hw * .08
            p.d.ellipse([(x - er * 1.3) * SS, (ey - er * 1.3) * SS, (x + er * 1.3) * SS, (ey + er * 1.3) * SS],
                        outline=p.edge, width=10)
    if expr == 'sad' or st.get('tears'):
        for sgn in (-1, 1):
            x = cx + sgn * ex + hw * .08
            drop_y = ey + er * 1.05 + (28 * (st.get('t', 0) % 1))
            p.limb([(x, ey + er * .95), (x + sgn * 4, drop_y)], 5.5, (158, 212, 248))
            p.oval(x + sgn * 4, drop_y + 4, 8, 10, (196, 232, 255), ow=2)


@actor('human')
def rich_human(o, st):
    """Upgraded layered paper-cutout human with held props, pocket detail, and expressive face."""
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
        if o['outfit'] in ('saree', 'frock') or o.get('short_sleeve'):
            p.limb([root, elbow, wrist], k['lr'] * .85, o['skin'])
            p.limb([root, polar(root, math.degrees(math.atan2(elbow[0] - root[0], elbow[1] - root[1])), k['arm'] * .56)],
                   k['lr'] * 1.15, sleeve)
        else:
            p.limb([root, elbow, wrist], k['lr'], sleeve)
            cuff = o.get('cuff', (246, 244, 240))
            p.limb([((elbow[0] + wrist[0] * 5) / 6, (elbow[1] + wrist[1] * 5) / 6), wrist], k['lr'] * .9, cuff)
        if side == 'f' and st.get('hold'):
            _draw_held_item(p, wrist, ang, st['hold'], o)
        hand(p, wrist, ang, shape, o['skin'], k['lr'] * 1.15)

    hair_back(p, head, k, o)
    front_first = arms['b'][2][1] < sh + k['torso']
    if not front_first:
        draw_arm('b')
    torso_and_legs(p, k, o, hip, sh, walk, cx)

    # Extra outfit detail: pocket / stripe / phone corner peeking from Dad's shirt pocket
    if o.get('pocket'):
        px0, py0 = cx + k['sw'] * .28, sh + k['torso'] * .24
        p.poly(rect(px0, py0, px0 + 34, py0 + 40), o.get('pocket_col', '#7AA6C8'), ow=2.5)
        if st.get('pocket_phone'):
            p.poly(rect(px0 + 6, py0 - 16, px0 + 28, py0 + 4), '#2E323C', ow=2)
    if o.get('stripe'):
        p.poly(rect(cx - k['sw'] * .94, sh + k['torso'] * .45, cx + k['sw'] * .94, sh + k['torso'] * .58),
               o['stripe'], ow=2.5)

    if front_first:
        draw_arm('b')
    p.limb([(cx, sh + 4), (head[0], head[1] + k['hh'] * .38)], k['lr'] * 1.05, o['skin'])
    hw, hh = k['hw'] / 2, k['hh'] / 2
    p.oval(head[0] - hw * .98, head[1] + hh * .12, hw * .2, hh * .2, o['skin'])
    jaw = [(head[0] + hw * math.cos(t_) * (1 if math.sin(t_) < 0 else 1 - .12 * math.sin(t_)),
            head[1] + hh * math.sin(t_)) for t_ in np.linspace(0, 2 * math.pi, 56)[:-1]]
    p.poly(jaw, o['skin'], rough=.6)
    for sgn in (-1, 1):
        p.oval(head[0] + hw * .08 + sgn * hw * .56, head[1] + hh * .32, hw * .13, hh * .08, (246, 158, 140), edge=False)
    _rich_face(p, head, k, o, st)
    hair_front(p, head, k, o)
    if o.get('grey_temples') and o['hair_style'] != 'bald':
        for sgn in (-1, 1):
            p.oval(head[0] + sgn * hw * .92, head[1] - hh * .08, hw * .13, hh * .22, '#B6B4BC', ow=2)
    draw_arm('f')
    im = p.finish(.9)
    face_box = (head[0] - hw, head[1] - hh, head[0] + hw, head[1] + hh)
    return im, face_box


# --------------------------------------------------------------- story props
@prop('broken_phone')
def broken_phone(o):
    def f(p):
        p.poly(rect(24, 18, 196, 332), '#2C313A', ow=4)
        p.poly(rect(36, 42, 184, 294), '#8B9AA8', ow=3)
        # cracked screen spiderweb
        cx, cy = 122, 148
        for pts in ([(cx, cy), (44, 62)], [(cx, cy), (176, 80)], [(cx, cy), (56, 224)],
                    [(cx, cy), (174, 266)], [(cx, cy), (95, 286)], [(80, 108), (156, 128)]):
            p.stroke(pts, (36, 40, 48), 3.5)
        p.oval(110, 314, 11, 11, '#58606E', ow=2)
        # taped broken corner
        p.poly([(142, 262), (202, 232), (204, 268), (154, 296)], '#E8D9B5', ow=2.5)
        draw_text(p, 110, 92, 'OLD', 20, (55, 62, 72))
    return _prop(220, 350, f)


@prop('new_iphone')
def new_iphone(o):
    def f(p):
        p.poly(rect(28, 22, 192, 332), '#252B36', ow=4)
        p.poly(rect(38, 34, 182, 318), '#5EC2F2', ow=3)
        p.poly([(40, 220), (180, 115), (180, 175), (40, 280)], '#A6E1FF', edge=False)
        p.poly(rect(84, 42, 136, 54), '#161920', edge=False)
        # triple camera inset badge at top-left
        p.poly(rect(46, 44, 96, 94), '#3A4454', ow=2.5)
        for lx, ly in ((62, 60), (62, 80), (80, 70)):
            p.oval(lx, ly, 7, 7, '#1B2028', ow=2)
        # sparkle stars
        for sx, sy, sr in ((198, 42, 16), (22, 290, 12)):
            p.poly([(sx, sy - sr), (sx + sr * .3, sy - sr * .3), (sx + sr, sy), (sx + sr * .3, sy + sr * .3),
                    (sx, sy + sr), (sx - sr * .3, sy + sr * .3), (sx - sr, sy), (sx - sr * .3, sy - sr * .3)],
                   '#FFE866', ow=2)
    return _prop(224, 356, f)


@prop('iphone_box')
def iphone_box(o):
    def f(p):
        # lifted lid behind
        p.poly([(55, 22), (315, 22), (335, 165), (35, 165)], '#F7F5F0', ow=4)
        draw_text(p, 185, 92, 'iPHONE', 34, (40, 44, 52))
        # bottom box tray
        p.poly([(30, 150), (340, 150), (360, 325), (10, 325)], '#E9E5DC', ow=4)
        p.poly([(32, 175), (338, 175), (346, 305), (24, 305)], '#D7D1C6', ow=3)
        # brand new iPhone nestled inside
        p.poly(rect(128, 168, 242, 296), '#252B36', ow=3.5)
        p.poly(rect(136, 178, 234, 286), '#66CAFA', ow=2)
        p.stroke([(146, 245), (224, 194)], (245, 250, 255), 7)
        # red gift ribbon bow
        p.poly([(250, 275), (352, 275), (356, 300), (246, 300)], '#DE3E32', ow=2.5)
        p.oval(300, 272, 24, 16, '#F04E42', ow=2.5)
    return _prop(370, 340, f)


@prop('gallery_screen')
def gallery_screen(o):
    def f(p):
        # outer phone body
        p.poly(rect(24, 18, 436, 612), '#2A2F3A', ow=5)
        p.poly(rect(42, 54, 418, 570), '#F4F1EA', ow=3)
        # top bar
        p.poly(rect(42, 54, 418, 114), '#3B5998', ow=3)
        draw_text(p, 230, 84, 'GALLERY - iPHONE', 30, (255, 255, 255))
        # grid of iPhone photos
        coords = [(62, 134), (176, 134), (290, 134), (62, 274), (176, 274), (290, 274), (62, 414), (176, 414), (290, 414)]
        cols = ['#B8E2F8', '#FCE4B4', '#D6ECBE', '#B8E2F8', '#FFF2A8', '#E2D4F4', '#FCE4B4', '#B8E2F8', '#D6ECBE']
        for idx, ((x, y), col) in enumerate(zip(coords, cols)):
            p.poly(rect(x, y, x + 102, y + 120), col, ow=3)
            if idx == 4:
                # center highlighted note photo!
                p.poly(rect(x + 12, y + 14, x + 90, y + 106), '#FFFDF4', ow=2.5)
                p.stroke([(x + 22, y + 36), (x + 80, y + 36)], (210, 60, 50), 4)
                p.stroke([(x + 22, y + 58), (x + 76, y + 58)], (60, 80, 140), 3)
                p.stroke([(x + 22, y + 78), (x + 72, y + 78)], (60, 80, 140), 3)
                p.poly(rect(x - 4, y - 4, x + 106, y + 124), (0, 0, 0, 0), ow=5)
            else:
                p.poly(rect(x + 30, y + 18, x + 72, y + 96), '#252B36', ow=2)
                p.poly(rect(x + 35, y + 24, x + 67, y + 90), '#64C4F4', ow=1.5)
                draw_text(p, x + 51, y + 108, 'iPHONE', 14, (45, 45, 55))
    return _prop(460, 630, f)


@prop('savings_paper')
def savings_paper(o):
    def f(p):
        # torn ruled notebook paper
        pts = [(26, 28), (120, 20), (240, 32), (360, 20), (474, 28),
               (474, 528), (380, 518), (260, 532), (140, 518), (26, 528)]
        p.poly(pts, '#FFFBF0', ow=4, rough=2.0)
        p.stroke([(82, 34), (82, 518)], (232, 112, 112), 4)
        for y in range(118, 495, 58):
            p.stroke([(36, y), (464, y)], (164, 202, 232), 3)
        # red pin / tape at top
        p.poly(rect(200, 10, 300, 44), '#E8D494', ow=2.5)
        draw_text(p, 265, 82, 'BETE KE JANMDIN KE LIYE', 27, (196, 40, 34))
        rows = [('JAN BACHAT', '+ 500'), ('FEB BACHAT', '+ 450'), ('MAR BACHAT', '+ 600'),
                ('APR BACHAT', '+ 550'), ('CHHOTI BACHAT', 'JARI...')]
        for idx, (lbl, val) in enumerate(rows):
            ry = 152 + idx * 58
            draw_text(p, 102, ry, lbl, 23, (44, 54, 96), anchor='lm')
            draw_text(p, 442, ry, val, 24, (30, 118, 62), anchor='rm')
        p.oval(390, 466, 62, 28, (255, 240, 150), ow=3)
        draw_text(p, 390, 466, 'TOTAL', 22, (176, 42, 34))
    return _prop(500, 550, f)


@prop('savings_paper_back')
def savings_paper_back(o):
    def f(p):
        pts = [(26, 28), (140, 18), (260, 30), (380, 18), (474, 28),
               (474, 468), (360, 456), (240, 472), (120, 456), (26, 468)]
        p.poly(pts, '#F7EED8', ow=4, rough=2.0)
        p.poly(rect(198, 12, 302, 42), '#E2C67E', ow=2.5)
        draw_text(p, 250, 108, 'KAAGAZ KE PEECHE...', 24, (112, 92, 76))
        p.poly(rect(52, 165, 448, 365), '#FFF8DE', ow=4)
        draw_text(p, 250, 224, 'APNA PHONE', 40, (206, 42, 36))
        draw_text(p, 250, 280, 'AGLI DIWALI', 44, (206, 42, 36))
        draw_text(p, 250, 332, 'BADLUNGA.', 38, (48, 42, 48))
        p.stroke([(96, 362), (404, 362)], (206, 42, 36), 6)
    return _prop(500, 490, f)


@prop('parchi_phone')
def parchi_phone(o):
    def f(p):
        # back of Papa's old cracked phone
        p.poly(rect(58, 18, 342, 492), '#3B404A', ow=4.5)
        p.poly(rect(82, 40, 152, 104), '#252930', ow=3)
        p.oval(117, 72, 18, 18, '#14171C', ow=2.5)
        # cracks on old plastic back
        p.stroke([(66, 430), (145, 392), (185, 460)], (26, 28, 34), 3)
        # bright yellow torn parchi taped to the back!
        p.poly([(22, 130), (378, 122), (370, 388), (30, 394)], '#F7D636', ow=4, rough=2.5)
        # translucent masking tape strips
        p.poly(rect(144, 104, 256, 138), '#EAE3C4', ow=2.5)
        p.poly(rect(148, 376, 252, 406), '#EAE3C4', ow=2.5)
        draw_text(p, 200, 188, 'AGLI DIWALI NAHI', 30, (198, 36, 32))
        draw_text(p, 200, 232, 'PAPA!', 36, (44, 30, 20))
        draw_text(p, 200, 282, 'AAPKA NAYA PHONE', 28, (30, 56, 118))
        draw_text(p, 200, 328, 'IS MAHINE AAYEGA', 29, (30, 56, 118))
        p.oval(326, 348, 12, 12, '#DF3B34', ow=2)
    return _prop(400, 510, f)


@prop('office_bag')
def office_bag(o):
    def f(p):
        p.stroke([(76, 70), (92, 22), (168, 22), (184, 70)], '#5C3822', 12)
        p.poly(rect(24, 66, 236, 210), '#825032', ow=4)
        p.poly([(22, 66), (238, 66), (224, 132), (36, 132)], '#A26842', ow=3.5)
        p.poly(rect(114, 116, 146, 146), '#E8B848', ow=2.5)
        for sx in (60, 200):
            p.stroke([(sx, 68), (sx, 208)], '#5C3822', 6)
    return _prop(260, 224, f)


@prop('photo_frame')
def photo_frame(o):
    def f(p):
        p.poly(rect(16, 16, 184, 214), '#8B5A38', ow=4)
        p.poly(rect(34, 34, 166, 196), '#D8ECF8', ow=3)
        # Papa & Beta mini silhouette portrait
        p.oval(78, 92, 24, 24, '#E8B28E', ow=2.5)
        p.poly([(54, 118), (102, 118), (106, 194), (50, 194)], '#7AA6C8', ow=2.5)
        p.oval(128, 116, 22, 22, '#FECFA8', ow=2.5)
        p.poly([(106, 140), (150, 140), (154, 194), (102, 194)], '#3D6AA8', ow=2.5)
    return _prop(200, 230, f)


@prop('calendar_months')
def calendar_months(o):
    def f(p):
        p.poly(rect(24, 28, 206, 234), '#FAF7EE', ow=4)
        p.poly(rect(24, 28, 206, 78), '#D6453A', ow=3.5)
        draw_text(p, 115, 54, o.get('label', 'MAHINA'), 24, (255, 255, 255))
        for r in range(3):
            for c in range(4):
                x, y = 52 + c * 42, 108 + r * 38
                p.oval(x, y, 10, 10, '#C8C2B8' if not (r == 2 and c == 2) else '#D6453A', ow=2)
        draw_text(p, 115, 214, o.get('sub', '18 TARIKH'), 20, (55, 48, 52))
    return _prop(230, 250, f)


@prop('birthday_bunting')
def birthday_bunting(o):
    def f(p):
        p.stroke([(10, 24), (450, 62), (890, 24)], (92, 68, 56), 5)
        cols = ['#F5341D', '#F5D22A', '#3B82C4', '#58A846', '#EC6E92', '#F58A2A']
        for i in range(9):
            x = 55 + i * 96
            sag = math.sin(math.pi * (i + 0.5) / 9) * 34
            y = 26 + sag
            p.poly([(x - 32, y), (x + 32, y), (x, y + 72)], cols[i % len(cols)], ow=3)
    return _prop(900, 140, f)


@prop('coin_jar')
def coin_jar(o):
    def f(p):
        p.poly([(36, 46), (144, 46), (156, 186), (24, 186)], '#CFEAF7', ow=4)
        p.poly(rect(46, 22, 134, 46), '#9E6840', ow=3)
        for cx, cy in ((56, 162), (90, 166), (124, 160), (74, 140), (108, 142), (88, 120)):
            p.oval(cx, cy, 17, 13, '#F2C14E', ow=2.5)
        p.poly(rect(44, 72, 136, 108), '#FFF5D6', ow=2.5)
        draw_text(p, 90, 90, 'BACHAT', 22, (186, 48, 40))
    return _prop(180, 200, f)


@prop('sofa')
def sofa(o):
    def f(p):
        col = o.get('color', '#C96E4B')
        cush = o.get('cushion', '#DF8560')
        p.poly([(36, 44), (444, 44), (460, 165), (20, 165)], col, ow=4)
        p.poly(rect(16, 110, 68, 220), col, ow=3.5)
        p.poly(rect(412, 110, 464, 220), col, ow=3.5)
        p.poly(rect(66, 142, 240, 202), cush, ow=3.5)
        p.poly(rect(240, 142, 414, 202), cush, ow=3.5)
        p.poly(rect(54, 202, 426, 232), '#7A4A2E', ow=3.5)
        p.poly([(82, 102), (138, 102), (144, 148), (76, 148)], '#F5D22A', ow=3)
    return _prop(480, 250, f)


@prop('study_lamp')
def study_lamp(o):
    def f(p):
        p.poly([(46, 210), (144, 210), (134, 236), (56, 236)], '#485468', ow=3.5)
        p.stroke([(95, 210), (70, 120), (112, 62)], '#485468', 11)
        p.poly([(82, 42), (154, 62), (168, 108), (72, 92)], '#5EA66A', ow=3.5)
        p.oval(122, 102, 16, 12, '#FFF098', ow=2)
    return _prop(200, 250, f)


@prop('doorway')
def doorway(o):
    def f(p):
        p.poly(rect(20, 20, 240, 560), '#8E5A38', ow=4)
        p.poly(rect(42, 44, 218, 558), '#A87048', ow=3.5)
        for y0, y1 in ((74, 256), (294, 514)):
            p.poly(rect(68, y0, 192, y1), '#925E3A', ow=3)
        p.oval(196, 290, 11, 11, '#F2C14E', ow=2.5)
    return _prop(260, 580, f)
