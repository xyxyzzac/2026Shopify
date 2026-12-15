import os
import numpy as np
from PIL import Image

BASE = r'stores\tz10ag-fj\素材\产出\about-2026-11-29\deliver'
d = Image.open(os.path.join(BASE, 'about-hero-desktop-2400x1350.jpg')).convert('L')
m = Image.open(os.path.join(BASE, 'about-hero-mobile-1200x1500.jpg')).convert('L')


def stat(img, box, label):
    a = np.asarray(img.crop(box), dtype=np.float32)
    print('%-34s mean=%5.1f  p05=%5.1f  p95=%5.1f  sd=%5.1f  max=%5.1f'
          % (label, a.mean(), np.percentile(a, 5), np.percentile(a, 95), a.std(), a.max()))


W, H = d.size
print('=== desktop 2400x1350 ===')
stat(d, (0, 0, W, int(H * 0.25)), 'top band 0-25% h (full w)')
stat(d, (0, 0, int(W * 0.40), int(H * 0.25)), 'top-left 40%w x 25%h')
stat(d, (int(W * 0.05), int(H * 0.05), int(W * 0.45), int(H * 0.22)), '标题安全区(左5-45%,上5-22%)')
stat(d, (int(W * 0.30), 0, int(W * 0.70), int(H * 0.25)), 'top-center 30-70%w x 25%h')
stat(d, (0, 0, W, H), 'full image')

W, H = m.size
print('=== mobile 1200x1500 ===')
stat(m, (0, 0, W, int(H * 0.20)), 'top band 0-20% h')
stat(m, (0, 0, W, int(H * 0.30)), 'top band 0-30% h')
stat(m, (0, 0, W, H), 'full image')
