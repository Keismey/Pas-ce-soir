"""Sceaux de cire : cinq masques d'humeur (img/humeur_*.webp), la croix et la coche des boutons de la porte (img/ui_non.webp, img/ui_oui.webp).
Usage : python3 outils/humeurs/sceaux.py   (Pillow, numpy, scipy)
Chaque sceau est un relief (galette irrégulière, bourrelet, creux du cachet, masque en saillie) éclairé d'en haut à gauche."""
import os
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter as flou

N = 768  # taille de travail ; image finale en 256
SORTIE = os.path.join(os.path.dirname(__file__), '..', '..', 'img')
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
dx, dy = (xx - N / 2) / (N / 2), (yy - N / 2) / (N / 2)
R, A = np.hypot(dx, dy), np.arctan2(dy, dx)

def lisse(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

def courbe(points, n=60):
    """Courbe de Bézier passant par les points de contrôle."""
    p = [np.array(q, float) for q in points]; out = []
    for t in np.linspace(0, 1, n):
        q = p
        while len(q) > 1: q = [a * (1 - t) + b * t for a, b in zip(q, q[1:])]
        out.append(q[0])
    return out

def trait(d, points, l0, l1=None, val=255):
    """Trait effilé : large au milieu (l0), fin aux bouts (l1)."""
    l1 = l0 * .35 if l1 is None else l1
    c = courbe(points)
    for i, (x, y) in enumerate(c):
        t = i / (len(c) - 1); r = (l1 + (l0 - l1) * np.sin(np.pi * t)) * N / 200
        X, Y = x * N / 100, y * N / 100
        d.ellipse([X - r, Y - r, X + r, Y + r], fill=val)

def miroir(p): return [(100 - x, y) for x, y in p]

def masque(humeur):
    im = Image.new('L', (N, N), 0); d = ImageDraw.Draw(im)
    deux = lambda p, *a: (trait(d, p, *a), trait(d, miroir(p), *a))
    nez = lambda: (trait(d, [(47.5, 41), (45, 52), (43, 58)], 2.6, 1.6), trait(d, [(43, 58), (50, 63), (57, 58)], 3.2, 2))
    if humeur == 'joie':
        deux([(27, 38), (35, 28), (45, 36)], 5); deux([(29, 47), (36, 39), (43, 47)], 3.6)
        nez(); deux([(50, 64), (38, 63), (27, 56)], 6, 1.4); trait(d, [(32, 66), (50, 86), (68, 66)], 6, 2)
    if humeur == 'colere':
        deux([(25, 32), (37, 36), (47, 44)], 7, 2.4); deux([(30, 45), (37, 43), (43, 49)], 4, 1.6)
        nez(); trait(d, [(32, 77), (50, 59), (68, 77)], 6.4, 2.4); deux([(48, 31), (47, 36), (48, 41)], 2, .8)
    if humeur == 'triste':
        deux([(26, 42), (35, 37), (45, 30)], 5, 1.8); deux([(29, 48), (36, 53), (43, 47)], 3.6, 1.4)
        nez(); trait(d, [(36, 76), (50, 65), (64, 76)], 4.6, 1.8); trait(d, [(31, 56), (31, 60), (31, 64)], 4, 1)
    if humeur == 'fuite':
        deux([(26, 36), (35, 28), (45, 33)], 4.2, 1.6)
        for x in (36, 64):
            for r, v in ((6.6, 255), (3.6, 0), (2, 255)): d.ellipse([(x + 2 - r) * N / 100, (45 - r) * N / 100, (x + 2 + r) * N / 100, (45 + r) * N / 100], fill=v)
        nez(); trait(d, [(36, 74), (43, 66), (50, 75)], 4, 1.8); trait(d, [(50, 75), (57, 82), (64, 72)], 4, 1.8)
    if humeur == 'ruse':
        trait(d, [(26, 40), (36, 38), (45, 43)], 5.4, 2); trait(d, miroir([(26, 34), (34, 24), (45, 34)]), 5.4, 2)
        trait(d, [(29, 48), (36, 50), (43, 48)], 3.4, 1.4); trait(d, miroir([(29, 46), (36, 38), (43, 47)]), 4, 1.6)
        nez(); trait(d, [(33, 70), (52, 80), (71, 60)], 5.6, 1.8); trait(d, [(69, 57), (73, 60), (73, 65)], 3, 1)
    if humeur == 'non':
        deux([(30, 30), (49, 51), (70, 70)], 8.5, 4)
    if humeur == 'oui':
        trait(d, [(28, 52), (36, 58), (44, 70)], 7.5, 4.5); trait(d, [(44, 70), (54, 48), (74, 30)], 8.5, 3.5)
    k = int(N * (1 if humeur in ('non', 'oui') else .92)); g = Image.new('L', (N, N), 0); g.paste(im.resize((k, k), Image.LANCZOS), ((N - k) // 2, (N - k) // 2 - N // 100))  # le masque tient dans le filet
    return np.asarray(g, np.float32) / 255

def sceau(nom, cire, graine):
    rng = np.random.default_rng(graine)
    bord = .89 + sum(rng.uniform(.006, .026) * np.sin(k * A + rng.uniform(0, 6.3)) for k in (2, 3, 4, 5, 7, 9))
    # relief
    h = lisse(0, .2, bord - R) * 34                                   # galette bombée sur les bords
    creux = 1 - lisse(.66, .73, R); h -= creux * 15                   # empreinte du cachet
    h += np.exp(-((R - .64) / .011) ** 2) * 6                        # filet
    perles = np.cos(A * 34) * .5 + .5; h += np.exp(-((R - .69) / .018) ** 2) * perles * 3
    m = flou(masque(nom), 3.2); h += np.sqrt(np.clip(m, 0, 1)) * 19
    bruit = flou(rng.normal(size=(N, N)), 16); h += bruit / bruit.std() * .9 + flou(rng.normal(size=(N, N)), 3) * 1.2
    h = flou(h, 2.2)
    gy, gx = np.gradient(h); nz = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1); nx, ny = -gx * nz, -gy * nz
    L = np.array([-.48, -.62, .62]); L /= np.linalg.norm(L)
    diff = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
    H = L + [0, 0, 1]; H /= np.linalg.norm(H); spec = np.clip(nx * H[0] + ny * H[1] + nz * H[2], 0, 1) ** 38
    occ = np.clip(1 + (h - flou(h, 22)) / 26, .5, 1.25)               # creux plus sombres
    base = np.array(cire, np.float32) / 255
    col = base * (.22 + 1.02 * diff[..., None] ** 1.25) * occ[..., None]
    col *= (.8 + .55 * np.clip(m, 0, 1))[..., None]                   # le masque ressort sur un fond plus sombre
    col += np.array([1, .86, .66]) * (spec * .42)[..., None]
    a = lisse(0, .018, bord - R)
    img = np.dstack([np.clip(col, 0, 1), a]) * 255
    Image.fromarray(img.astype(np.uint8), 'RGBA').resize((256, 256), Image.LANCZOS).save(os.path.join(SORTIE, f"{'ui' if nom in ('non', 'oui') else 'humeur'}_{nom}.webp"), quality=90)

if __name__ == '__main__':
    for i, (nom, cire) in enumerate({'joie': (222, 152, 52), 'colere': (184, 44, 36), 'triste': (88, 106, 126), 'fuite': (112, 122, 70), 'ruse': (134, 66, 92)}.items()): sceau(nom, cire, 7 + i)
    sceau('non', (186, 40, 32), 21); sceau('oui', (74, 128, 58), 33)
