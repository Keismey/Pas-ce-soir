"""Variantes d'un portrait, fabriquées à partir de l'image du client (512 × 512 de travail, repères du visage dans reperes.json) :
- img/capuche_<portrait>.webp : le client sous la capuche peinte d'Isolde, reteintée en gros drap ;
- img/ivre_<portrait>.webp et img/ivre_c_<portrait>.webp : joues et nez rougis, dans la peau du portrait (transparent autour), sans et avec capuche.
Usage : python3 outils/portraits/capuches.py [portrait…]   (Pillow et numpy ; sans argument : tous ceux de reperes.json)
Nouveau portrait : ajouter ses repères avec reperes.py avant."""
import json
import multiprocessing
import os
import sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
ICI = os.path.dirname(os.path.abspath(__file__)); IMG = os.path.join(ICI, '..', '..', 'img')
REP = json.load(open(os.path.join(ICI, 'reperes.json')))
T = 512
SORTIE = 320
SANS = ('isolde', 'anselme', 'borin_heros')   # Isolde et Anselme ont déjà leur capuche, Borin n'en porte pas
# bord intérieur de la capuche d'Isolde, sur son image agrandie à 1024
OUVERTURE = [(512, 180), (560, 188), (606, 210), (646, 250), (674, 306), (690, 370), (706, 450), (728, 540), (752, 624), (772, 690), (782, 730), (766, 768), (716, 796),
             (650, 822), (606, 842), (582, 872), (590, 910), (618, 965), (650, 1030), (376, 1030), (408, 965), (436, 910), (446, 872), (424, 842), (378, 818), (310, 794), (262, 768),
             (242, 728), (250, 690), (274, 620), (300, 530), (318, 440), (334, 366), (352, 300), (384, 246), (424, 210), (466, 188)]


def portrait(n):
    return Image.open(os.path.join(IMG, n + '.webp')).convert('RGB').resize((T, T), Image.LANCZOS)


def flou(m, r):
    return np.asarray(m.filter(ImageFilter.GaussianBlur(r)), dtype=np.float32) / 255


def cape():
    """L'image d'Isolde sans son visage : tissu gris brun, liseré de cuir. Rend (image, ouverture)."""
    g = Image.open(os.path.join(IMG, 'isolde.webp')).convert('RGB').resize((1024, 1024), Image.LANCZOS)
    a = np.asarray(g, dtype=np.float32)
    ouv = Image.new('L', (1024, 1024)); ImageDraw.Draw(ouv).polygon(OUVERTURE, fill=255)
    r, v, b = a[..., 0], a[..., 1], a[..., 2]
    lum = a @ np.array([.35, .4, .25], dtype=np.float32)
    violet = np.clip((b - v + 2) / 12, 0, 1)[..., None]
    drap = np.clip(lum * 1.75 + 10, 0, 255)[..., None] * np.array([1.0, .86, .7], dtype=np.float32)
    a = a * (1 - violet) + drap * violet
    # le liseré doré (juste autour de l'ouverture) devient un ourlet de cuir
    bord = flou(ouv.filter(ImageFilter.MaxFilter(41)), 4)[..., None] * (1 - violet)
    a = a * (1 - bord) + (lum[..., None] * np.array([.78, .56, .38], dtype=np.float32)) * bord
    im = Image.fromarray(a.clip(0, 255).astype('uint8'))
    return im.resize((T, T), Image.LANCZOS), ouv.resize((T, T), Image.LANCZOS)


def lacet(im):
    """Cordon de cuir entre les deux agrafes."""
    g = im.resize((1024, 1024), Image.LANCZOS); d = ImageDraw.Draw(g)
    pts = [(428 + i * 4.1, 886 + 18 * (1 - ((i - 20) / 20) ** 2)) for i in range(41)]
    d.line([(x, y + 4) for x, y in pts], fill=(20, 11, 7), width=11, joint='curve')
    d.line(pts, fill=(112, 72, 40), width=8, joint='curve'); d.line([(x, y - 2) for x, y in pts], fill=(168, 116, 68), width=2)
    return g.resize((T, T), Image.LANCZOS)


def pose(n):
    """Échelle et décalage qui amènent le visage du portrait à la place de celui d'Isolde."""
    p, i = REP[n], REP['isolde']
    mil = lambda r: ((r['og'][0] + r['od'][0]) / 2, (r['og'][1] + r['od'][1]) / 2)
    (px, py), (ix, iy) = mil(p), mil(i)
    e = min((i['od'][0] - i['og'][0]) / (p['od'][0] - p['og'][0]), (i['menton'][1] - iy) / (p['menton'][1] - py)) * 1.02
    return e, ix - e * (px * .5 + p['nez'][0] * .5), iy - e * py


def encapuchonner(n, base, ouv):
    e, dx, dy = pose(n)
    # le bas du portrait est prolongé : une fois remonté, il ne doit pas laisser de vide sous le col
    p = Image.fromarray(np.pad(np.asarray(portrait(n)), ((0, 120), (0, 0), (0, 0)), 'reflect'))
    f = p.transform((T, T), Image.AFFINE, (1 / e, 0, -dx / e, 0, 1 / e, -dy / e), Image.BICUBIC)
    a = np.asarray(f, dtype=np.float32)
    ov = [(x * e + dx, y * e + dy) for x, y in REP[n]['ovale']]
    cx = sum(x for x, _ in ov) / len(ov); cy = sum(y for _, y in ov) / len(ov)
    tete = Image.new('L', (T, T)); d = ImageDraw.Draw(tete)
    d.polygon([(cx + (x - cx) * 1.16, cy + (y - cy) * 1.1) for x, y in ov], fill=255)
    d.polygon([(cx - 60, cy + 40), (cx + 60, cy + 40), (cx + 95, T), (cx - 95, T)], fill=205)
    clair = flou(tete, 13)
    prof = flou(ouv.filter(ImageFilter.MinFilter(13)), 12)                 # l'ombre du bord de la capuche
    haut = np.clip((np.arange(T, dtype=np.float32)[:, None] - 92) / 78, 0, 1) ** .8   # et celle du dessus
    k = (.1 + .9 * clair) * (.18 + .82 * prof) * (.22 + .78 * haut)
    dedans = a * k[..., None] + np.array([14, 8, 6], dtype=np.float32) * (1 - k[..., None])
    m = flou(ouv, 1.1)[..., None]
    return Image.fromarray((np.asarray(base, dtype=np.float32) * (1 - m) + dedans * m).clip(0, 255).astype('uint8')), (e, dx, dy)


def rougir(im, n, tr=(1, 0, 0)):
    """Joues, nez et pommettes rougis en multipliant la peau : les ombres et les traits du portrait restent."""
    e, dx, dy = tr; r = {k: ([(x * e + dx, y * e + dy) for x, y in v] if k == 'ovale' else (v[0] * e + dx, v[1] * e + dy)) for k, v in REP[n].items()}
    u = r['od'][0] - r['og'][0]
    vis = Image.new('L', (T, T)); ImageDraw.Draw(vis).polygon(r['ovale'], fill=255)
    m = Image.new('L', (T, T)); d = ImageDraw.Draw(m)
    for (x, y), w, h, f in ((r['jg'], .25, .17, 235), (r['jd'], .25, .17, 235), (r['nez'], .15, .11, 215)):
        d.ellipse((x - w * u, y - h * u, x + w * u, y + h * u), fill=f)
    d.line([r['jg'], (r['nez'][0], r['nez'][1] - .2 * u), r['jd']], fill=95, width=max(1, int(.16 * u)))
    m = ImageChops.multiply(m.filter(ImageFilter.GaussianBlur(.085 * u)), vis.filter(ImageFilter.GaussianBlur(3)))
    a = np.asarray(im, dtype=np.float32)
    rouge = a * np.array([1.04, .56, .52], dtype=np.float32) + np.array([10, 0, 0], dtype=np.float32)
    al = np.asarray(m.filter(ImageFilter.GaussianBlur(1)), dtype=np.float32) * .7
    return Image.fromarray(np.dstack([rouge.clip(0, 255), al]).astype('uint8'), 'RGBA')


def garder(im, nom, q):
    im.resize((SORTIE, SORTIE), Image.LANCZOS).save(os.path.join(IMG, nom + '.webp'), quality=q, method=6)


def fabriquer(n):
    im, tr = encapuchonner(n, *cape())
    im = lacet(im)
    garder(im, 'capuche_' + n, 82)
    garder(rougir(portrait(n), n), 'ivre_' + n, 78)
    garder(rougir(im, n, tr), 'ivre_c_' + n, 78)


def main():
    with multiprocessing.Pool() as p:
        p.map(fabriquer, sys.argv[1:] or [x for x in REP if x not in SANS])
    for n in SANS:
        garder(rougir(portrait(n), n), 'ivre_' + n, 78)


if __name__ == '__main__':
    main()
