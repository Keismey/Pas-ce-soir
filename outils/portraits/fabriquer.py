"""Ce que le client porte sur lui, à poser par-dessus son portrait (img/porte_*.webp, transparents).
Usage : python3 outils/portraits/fabriquer.py   (Pillow et numpy nécessaires)
loup et boue : images peintes sur fond vert (loup.jpg, boue.jpg), détourées ici ; épée, bâton et chope : les images des badges, tournées et agrandies.
La capuche et les joues rouges, propres à chaque visage, viennent de capuches.py."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
ICI = os.path.dirname(os.path.abspath(__file__)); IMG = os.path.join(ICI, '..', '..', 'img')
T = 384


def detourer(nom):
    """Fond vert vers transparence : l'alpha suit l'excès de vert, puis le reflet vert est retiré des bords."""
    a = np.asarray(Image.open(os.path.join(ICI, nom + '.jpg')).convert('RGB'), dtype=np.float32)
    autre = np.maximum(a[..., 0], a[..., 2])
    exces = a[..., 1] - autre
    alpha = np.clip(1 - (exces - 14) / 90, 0, 1)
    if nom == 'boue':   # des bavures restent mêlées de vert : la boue, elle, est toujours plus rouge que verte
        alpha *= np.clip((a[..., 0] - a[..., 1] + 2) / 12, 0, 1)
    fond = np.array([0, 255, 0], dtype=np.float32)
    al = np.maximum(alpha, .05)[..., None]
    c = ((a - fond * (1 - al)) / al).clip(0, 255)
    c[..., 1] = np.minimum(c[..., 1], np.maximum(c[..., 0], c[..., 2]) * .97)
    im = Image.fromarray(np.dstack([c, alpha * 255]).astype('uint8'), 'RGBA')
    im.putalpha(im.getchannel('A').filter(ImageFilter.MinFilter(3)))
    return im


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
    res = {}
    # le loup, assis devant l'épaule droite du client
    loup = detourer('loup'); loup = ImageOps.mirror(loup.crop(loup.getbbox())); h = 285
    loup = loup.resize((round(loup.width * h / loup.height), h), Image.LANCZOS)
    f = Image.new('RGBA', (512, 512)); x, y = 512 - loup.width + 52, 512 - h + 26
    ombre = Image.new('RGBA', (512, 512)); ombre.paste((0, 0, 0, 150), (x - 8, y + 6), loup.getchannel('A'))
    f.alpha_composite(ombre.filter(ImageFilter.GaussianBlur(10)))
    c = Image.new('RGBA', (512, 512)); c.paste(loup, (x, y)); f.alpha_composite(c); res['bete'] = f
    res['boue'] = detourer('boue').resize((512, 512), Image.LANCZOS)
    res['arme'] = objet('arme', 430, -22, 270, 110)
    lueur = Image.new('RGBA', (512, 512), (120, 170, 255, 0))
    m = Image.new('L', (512, 512)); ImageDraw.Draw(m).ellipse((-10, 60, 170, 240), fill=120)
    lueur.putalpha(m.filter(ImageFilter.GaussianBlur(28)))
    res['magie'] = objet('magie', 420, 44, -205, 26, lueur)
    res['ivre'] = objet('ivre', 215, 8, 6, 300)
    for n, im in res.items():
        im.resize((T, T), Image.LANCZOS).save(os.path.join(IMG, f'porte_{n}.webp'), quality=86, method=6)


main()
