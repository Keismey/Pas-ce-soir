"""Salles agrandies aux couleurs du Pack Patron : tissus verts et guirlande du décor exclusif, posés sur bg_salle_4 et bg_salle_5.
   python3 outils/salles_pack.py (Pillow, numpy, scipy)"""
import os
from PIL import Image,ImageFilter,ImageDraw
import numpy as np
from scipy import ndimage as nd
I=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img','')
B=Image.open(I+'bg_salle_patron.webp').convert('RGB')
L=[(20,133),(72,138),(122,135),(168,121),(211,100),(250,74),(291,74),(325,100),(360,117),(395,130),(433,121),(476,110),(497,94),(531,105),(564,129),(599,149),(637,158),(677,161),(717,157),(757,145)]
Z={4:[(300,225,406,430),(700,220,768,465)],5:[(85,200,172,452),(150,200,312,262),(236,240,306,455),(300,225,406,430)]}
for k in (4,5):
    im=Image.open(I+f'bg_salle_{k}.webp').convert('RGB'); a=np.asarray(im).astype(float)
    r,g,b=a[...,0],a[...,1],a[...,2]
    # rouges sombres (tissu) vers vert ; l'or garde sa couleur
    w=np.clip((.47-g/(r+1))/.12,0,1)*np.clip((r-g-14)/22,0,1)*np.clip((225-r)/30,0,1)
    z=np.zeros(r.shape); 
    for x0,y0,x1,y1 in Z[k]: z[y0:y1,x0:x1]=1
    w=nd.gaussian_filter(w,.7)*z; w=w[...,None]
    v=np.stack([r*.17+g*.25,r*.37+g*.45,r*.21+b*.4],-1); a=a*(1-w)+v*w
    im=Image.fromarray(a.clip(0,255).astype('uint8'))
    # guirlande : câble, halos, lanternes du décor exclusif
    c=Image.new('L',(768*3,220*3),0); d=ImageDraw.Draw(c); P=[(x*3,(y-15)*3) for x,y in L]; d.line([(-30,(118)*3-10)]+P+[(2330,125*3)],fill=235,width=6,joint='curve'); c=c.resize((768,220),Image.LANCZOS)
    im.paste((38,22,12),(0,0),c)
    h=Image.new('RGB',im.size); d=ImageDraw.Draw(h)
    for x,y in L: d.ellipse((x-22,y-22,x+22,y+22),fill=(120,84,36))
    im=Image.fromarray(np.minimum(255,np.asarray(im).astype(int)+np.asarray(h.filter(ImageFilter.GaussianBlur(20)))).astype('uint8'))
    m=Image.new('L',(768*4,220*4),0); d=ImageDraw.Draw(m)
    for x,y in L: d.ellipse(((x-14)*4,(y-15)*4,(x+14)*4,(y+15)*4),fill=255)
    m=m.resize((768,220),Image.LANCZOS).filter(ImageFilter.GaussianBlur(.8)); im.paste(B.crop((0,0,768,220)),(0,0),m)
    im.save(I+f'bg_salle_patron_{k}.webp',quality=84,method=6)
