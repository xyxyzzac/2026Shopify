from PIL import Image
import sys, os
src = sys.argv[1]; out = sys.argv[2]
im = Image.open(src).convert("RGB")
im.thumbnail((900, 900))
im.save(out)
print(out, im.size)
