"""Objective QC on the two samples: gradient smoothness / banding / patch seams.
- banding: on a horizontal scanline across the glow, count how many adjacent-pixel steps
  exceed 1 level (a smooth 8-bit gradient should almost never jump more than 1-2).
- flat-region noise: std of the near-black background patch.
- patch seam: for the photo sample, scan for vertical/horizontal straight edges with a
  constant colour difference (a naive metric, reported, not a verdict).
"""
import numpy as np, sys, os
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
D = r'C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\素材\产出\logo-rebrand-2026-11-28'

b = np.asarray(Image.open(os.path.join(D, 'samples', 'B_camera-darkcard-1536x768.png')).convert('RGB')).astype(np.int16)
print('B shape', b.shape)
# horizontal scanline through the glow, right of the letters (x 700..1400), y = centre of glow
for y in (200, 384, 560):
    line = b[y, 700:1450, 0]  # red channel
    d = np.abs(np.diff(line))
    print(f'  y={y} max_jump={d.max()} mean_jump={d.mean():.2f} steps>1: {(d > 1).sum()}')
# flat background patch (top-left corner, far from glow)
patch = b[20:120, 40:340]
print('  bg patch mean', patch.reshape(-1, 3).mean(axis=0).round(1), 'std', patch.reshape(-1, 3).std(axis=0).round(2))
# glow core patch noise (inside glow, away from letters) around x=640,y=560
gp = b[540:600, 600:680]
print('  glow patch mean', gp.reshape(-1, 3).mean(axis=0).round(1), 'std', gp.reshape(-1, 3).std(axis=0).round(2))

a = np.asarray(Image.open(os.path.join(D, 'samples', 'A_motor-desc03-1024x1024.png')).convert('RGB')).astype(np.int16)
print('A shape', a.shape)
print('  A global std', a.reshape(-1, 3).std(axis=0).round(2))
# look for suspicious axis-aligned colour steps: compare column-mean profiles
col = a.mean(axis=0).mean(axis=1)
row = a.mean(axis=1).mean(axis=1)
dc = np.abs(np.diff(col)); dr = np.abs(np.diff(row))
print('  col-profile max jump', round(float(dc.max()), 2), 'row-profile max jump', round(float(dr.max()), 2))
