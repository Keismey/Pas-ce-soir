"""Parchemin peint des cartes, bulles et listes : img/ui_parchemin.webp.
Usage : python3 outils/matieres.py   (Pillow, numpy)
Fibres, taches légères et bords brûlés irréguliers. La feuille de style le découpe en neuf morceaux (border-image, 58 px) : il s'adapte à toutes les tailles."""
import os
import numpy as np
from PIL import Image

SORTIE = os.path.join(os.path.dirname(__file__), '..', 'img', 'ui_parchemin.webp')
L, H = 640, 880

def bruit(l, h, tailles, graine):
    """Somme de bruits lissés, du plus gros grain au plus fin."""
    r, a = np.zeros((h, l)), 1
    for k in tailles:
        g = np.random.default_rng(int(k * 10 + graine)).random((max(2, int(h / k)), max(2, int(l / k))))
        n = Image.fromarray((g * 255).astype('uint8')).resize((l, h), Image.BICUBIC)
        r += a * (np.asarray(n) / 255 - .5); a *= .55
    return r

y, x = np.mgrid[0:H, 0:L].astype(float)
bord = np.minimum(np.minimum(x, L - 1 - x), np.minimum(y, H - 1 - y))
d = bord - 7 + bruit(L, H, (46, 17, 7, 3), 3) * 13 + bruit(L, H, (5, 2.5), 8) * 4  # distance au bord déchiré
grain = 1 + bruit(L, H, (190, 80, 30), 11) * .045 + bruit(L, H, (3, 1.6), 21) * .055 + np.repeat(bruit(L, 1, (2, 1.2), 31), H, 0) * .02
c = np.array([250, 234, 200.]) * grain[..., None]
brule, roussi = np.exp(-np.clip(d, 0, None) / 11)[..., None] * .78, np.exp(-np.clip(d, 0, None) / 46)[..., None]
c *= 1 - roussi * .24 * np.array([.55, .9, 1.5])
c = c * (1 - brule) + np.array([74, 38, 14]) * brule
clair = np.exp(-((d - 4.5) / 1.6) ** 2)[..., None] * .18  # tranche du papier
c = c * (1 - clair) + np.array([255, 235, 190]) * clair
Image.fromarray(np.dstack([c.clip(0, 255), np.clip(d / 1.6, 0, 1) * 255]).astype('uint8'), 'RGBA').save(SORTIE, quality=88, method=5)
