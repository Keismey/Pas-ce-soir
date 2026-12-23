"""Repères du visage de chaque portrait (yeux, nez, menton, joues, contour), écrits dans reperes.json.
Usage : python3 outils/portraits/reperes.py face_landmarker.task portrait…   (paquet mediapipe ; modèle : storage.googleapis.com/mediapipe-models)"""
import json
import os
import sys
import numpy as np
import mediapipe as mp
from mediapipe.tasks import python as base
from mediapipe.tasks.python import vision
from PIL import Image
ICI = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(ICI, 'reperes.json')
OVALE = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]
rep = json.load(open(F)) if os.path.exists(F) else {}
det = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=base.BaseOptions(model_asset_path=sys.argv[1]),
                                                                             min_face_detection_confidence=.2, min_face_presence_confidence=.2))
for n in sys.argv[2:]:
    im = Image.open(os.path.join(ICI, '..', '..', 'img', n + '.webp')).convert('RGB').resize((512, 512), Image.BICUBIC)
    r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.array(im))).face_landmarks
    if not r:
        print('aucun visage trouvé :', n); continue
    p = lambda i: [round(r[0][i].x * 512, 1), round(r[0][i].y * 512, 1)]
    rep[n] = {'og': p(468), 'od': p(473), 'nez': p(4), 'menton': p(152), 'jg': p(50), 'jd': p(280), 'ovale': [p(i) for i in OVALE]}
json.dump(rep, open(F, 'w'), separators=(',', ':'), sort_keys=True)
print(len(rep), 'portraits')
