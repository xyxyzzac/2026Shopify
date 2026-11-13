from PIL import Image
import os, json
base='stores/tz10ag-fj/data/img'
outdir='stores/tz10ag-fj/data/img/_gif_png'
os.makedirs(outdir, exist_ok=True)
files=["bdzuml-app-controlled-led-christmas-curtain-lights__10__53522692472920.gif","bdzuml-app-controlled-led-christmas-curtain-lights__11__53522692505688.gif","bdzuml-app-controlled-led-christmas-curtain-lights__12__53522692538456.gif","console__3__53522595381336.gif","console__4__53522595414104.gif","console__5__53522595446872.gif","cozythrone__7__53522678415448.gif","cozythrone__8__53522678448216.gif","retrotvpixel-retro-tv-game-console__1__53522601476184.gif","retrotvpixel-retro-tv-game-console__2__53522601508952.gif","retrotvpixel-retro-tv-game-console__3__53522601541720.gif"]
for f in files:
    try:
        im=Image.open(os.path.join(base,f)); im.seek(0); im.convert('RGB').save(os.path.join(outdir, f.replace('.gif','.png')))
    except Exception as e:
        print('ERR', f, e)
print('GIF_DONE', len(files))