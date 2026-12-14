# Prestationsbilderna för Game Center (1024×1024 PNG utan alfa) i Pixelskolans stil: grön skoltavla med träram,
# en guldmedalj och prestationens symbol mitt i. Ingen text.
#   python app/tools/gamecenter-bilder.py      → app/store/gamecenter/<id>.png (id = sista delen av vendorIdentifier)
import os, random
from PIL import Image, ImageDraw, ImageFont

UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'store', 'gamecenter')
EMOJI = 'C:/Windows/Fonts/seguiemj.ttf'
# samma ordning och symboler som utbyggnad.js PRESTATIONER
MEDALJER = [('forsta', '🎒'), ('stj100', '⭐'), ('stj500', '🌟'), ('fyran', '4️⃣'), ('fyran10', '🏅'), ('huvud25', '⚡'),
            ('sida', '📒'), ('album', '🌈'), ('djur3', '🐹'), ('djur6', '🦜'), ('uppdrag10', '📋'), ('krita', '🖍️')]


def bild(sym, seed):
    S = 1024
    im = Image.new('RGB', (S, S), (107, 74, 42))
    d = ImageDraw.Draw(im)
    d.rectangle([56, 56, S - 56, S - 56], fill=(38, 74, 56))
    rnd = random.Random(seed)
    for _ in range(2600):   # kritdamm
        x, y = rnd.randrange(60, S - 60), rnd.randrange(60, S - 60)
        d.rectangle([x, y, x + 3, y + 3], fill=(52, 92, 70))
    d.rectangle([0, S - 70, S, S], fill=(138, 98, 58))   # kritlisten
    cx, cy, r = S // 2, S // 2 - 10, 320
    d.polygon([(cx - 170, 70), (cx - 40, 70), (cx + 20, cy - r + 40), (cx - 110, cy - r + 60)], fill=(214, 42, 42))
    d.polygon([(cx + 170, 70), (cx + 40, 70), (cx - 20, cy - r + 40), (cx + 110, cy - r + 60)], fill=(42, 134, 238))
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(154, 111, 16))
    d.ellipse([cx - r + 26, cy - r + 26, cx + r - 26, cy + r - 26], fill=(232, 179, 31))
    d.ellipse([cx - r + 70, cy - r + 70, cx + r - 70, cy + r - 70], fill=(248, 214, 110))
    f = ImageFont.truetype(EMOJI, 109)
    tmp = Image.new('RGBA', (160, 160), (0, 0, 0, 0))
    ImageDraw.Draw(tmp).text((80, 80), sym, font=f, embedded_color=True, anchor='mm')
    tmp = tmp.resize((400, 400), Image.NEAREST)   # pixligt, som spelet
    im.paste(tmp, (cx - 200, cy - 200), tmp)
    return im


os.makedirs(UT, exist_ok=True)
for i, (gid, sym) in enumerate(MEDALJER):
    bild(sym, i).save(os.path.join(UT, gid + '.png'))
    print('bild', gid)
