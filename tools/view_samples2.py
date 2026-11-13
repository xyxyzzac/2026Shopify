from PIL import Image
import sys
pairs = [
  ('stores/tz10ag-fj/data/images/rebrand-2026-11-12/samples/compare-full-sample-jdm.png', '.tools/img/s2.png'),
  ('stores/tz10ag-fj/data/images/rebrand-2026-11-12/samples/compare-full-sample-brightmas-pos4.png', '.tools/img/s3.png'),
]
for src, out in pairs:
    im = Image.open(src).convert('RGB')
    im.thumbnail((900, 900))
    im.save(out)
    print(out, im.size)