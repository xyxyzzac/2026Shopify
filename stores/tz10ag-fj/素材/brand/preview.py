from PIL import Image
import os
OUT = r"stores/tz10ag-fj/素材/brand"
def comp(bg, logo, dst):
    b = Image.new("RGBA", (900, 260), bg)
    l = Image.open(os.path.join(OUT, logo)).convert("RGBA")
    w = 760; h = int(l.height*w/l.width); l = l.resize((w,h), Image.LANCZOS)
    b.alpha_composite(l, ((900-w)//2, (260-h)//2))
    b.convert("RGB").save(os.path.join(OUT, dst))
comp((255,255,255,255), "glomyx-logo-black@2x.png", "preview-black-on-white.png")
comp((16,20,24,255), "glomyx-logo-white@2x.png", "preview-white-on-dark.png")
comp((16,20,24,255), "glomyx-logo@2x.png", "preview-primary-on-dark.png")
print("ok")
