from PIL import Image
import sys, os
p = sys.argv[1]
im = Image.open(p).convert("RGB")
im.thumbnail((900, 900))
out = r".tools/img/one.png"
im.save(out)
print(out, im.size)
