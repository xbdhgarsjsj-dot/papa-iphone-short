#!/usr/bin/env python3
"""Study a reference video/image: contact sheet, dense strip (lips and hands), main colours.

  python analyze_reference.py ref.mp4 out_dir [--strip START_FRAME]
"""
import os, subprocess, sys
import cv2
import numpy as np

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
cap = cv2.VideoCapture(src)
n = max(1, int(cap.get(cv2.CAP_PROP_FRAME_COUNT)))


def grab(i):
    cap.set(cv2.CAP_PROP_POS_FRAMES, i)
    return cap.read()[1]


def sheet(frames, name, cols):
    tiles = [cv2.resize(f, (270, int(f.shape[0] * 270 / f.shape[1]))) for f in frames if f is not None]
    while len(tiles) % cols:
        tiles.append(np.full_like(tiles[0], 255))
    cv2.imwrite(os.path.join(out, name), np.vstack([np.hstack(tiles[i:i + cols]) for i in range(0, len(tiles), cols)]))


if n < 3:
    sample = [cv2.imread(src)]
else:
    sample = [grab(int(i)) for i in np.linspace(0, n - 2, 24)]
sheet(sample, 'sheet.jpg', 6 if n >= 3 else 1)
if '--strip' in sys.argv:
    s = int(sys.argv[sys.argv.index('--strip') + 1])
    sheet([grab(i) for i in range(s, min(n, s + 36))], 'strip.jpg', 9)
px = np.vstack([cv2.resize(f, (90, 160)).reshape(-1, 3) for f in sample if f is not None]).astype(np.float32)
_, lab, cen = cv2.kmeans(px, 8, None, (3, 20, 1), 3, cv2.KMEANS_PP_CENTERS)
for i in np.argsort(-np.bincount(lab.ravel(), minlength=8)):
    b, g, r = cen[i].astype(int)
    print(f'#{r:02X}{g:02X}{b:02X}  rgb({r},{g},{b})')
