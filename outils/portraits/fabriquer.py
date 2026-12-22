"""Ce que le client porte sur lui, à poser par-dessus son portrait (img/porte_*.webp, transparents).
Usage : python3 outils/portraits/fabriquer.py   (Node avec Playwright, et Pillow, nécessaires)
capuche, boue, bête et joues rouges : dessinées ici en SVG ; épée, bâton et chope : les images des badges, tournées et agrandies."""
import os
import subprocess
import tempfile
from PIL import Image, ImageDraw, ImageFilter
ICI = os.path.dirname(os.path.abspath(__file__)); IMG = os.path.join(ICI, '..', '..', 'img')
T = 384


def svgs(*noms):
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(['node', os.path.join(ICI, 'svg.js'), d, *noms], check=True)
        return {n: Image.open(os.path.join(d, n + '.png')).convert('RGBA') for n in noms}


def sans_halo(b):
    """Le badge du bâton a un halo crème opaque autour du cristal : on l'efface en partant des bords."""
    px = b.load(); w, h = b.size
    vus = set(); pile = [(x, y) for x in range(w) for y in range(h) if px[x, y][3] < 40]
    while pile:
        x, y = pile.pop()
        for i, j in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= i < w and 0 <= j < h and (i, j) not in vus:
                r, g, bl, a = px[i, j]
                if a >= 40 and r > 150 and r >= bl - 4 and g > 120:
                    vus.add((i, j)); pile.append((i, j))
    for p in vus:
        px[p] = (0, 0, 0, 0)
    return b


def objet(nom, taille, angle, x, y, fond=None):
    """Pose l'image d'un badge (agrandie, tournée, avec une ombre) sur une feuille transparente de 512."""
    b = Image.open(os.path.join(IMG, f'badge_{nom}.webp')).convert('RGBA')
    if nom == 'magie':
        b = sans_halo(b)
    b = b.crop(b.getbbox())
    b = b.resize((round(b.width * taille / b.height), taille), Image.LANCZOS).rotate(angle, Image.BICUBIC, expand=True)
    f = fond or Image.new('RGBA', (512, 512))
    ombre = Image.new('RGBA', b.size, (0, 0, 0, 0)); ombre.putalpha(b.getchannel('A').point(lambda v: v * 6 // 10))
    c = Image.new('RGBA', (512, 512)); c.paste(ombre, (x - 8, y + 10)); f.alpha_composite(c.filter(ImageFilter.GaussianBlur(9)))
    c = Image.new('RGBA', (512, 512)); c.paste(b, (x, y)); f.alpha_composite(c)
    return f


def main():
    res = svgs('capuche', 'boue', 'bete', 'ivre')
    res['arme'] = objet('arme', 430, -22, 270, 110)
    lueur = Image.new('RGBA', (512, 512), (120, 170, 255, 0))
    m = Image.new('L', (512, 512)); ImageDraw.Draw(m).ellipse((-10, 60, 170, 240), fill=120)
    lueur.putalpha(m.filter(ImageFilter.GaussianBlur(28)))
    res['magie'] = objet('magie', 420, 44, -205, 26, lueur)
    res['ivre'] = objet('ivre', 215, 8, 6, 300, res['ivre'])
    for n, im in res.items():
        im.resize((T, T), Image.LANCZOS).save(os.path.join(IMG, f'porte_{n}.webp'), quality=86, method=6)


main()
