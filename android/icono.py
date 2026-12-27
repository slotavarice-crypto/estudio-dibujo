# trazo de pincel blanco sobre naranja, dibujado al cuádruple y reducido
import math
from PIL import Image, ImageDraw
def trazo(S,k,cx,cy):
    im=Image.new('RGBA',(S*4,S*4),(0,0,0,0)); d=ImageDraw.Draw(im); N=500; q=S*4*k
    for i in range(N+1):
        t=i/N; x=-.40+.80*t; y=.20*math.sin(t*math.pi*1.9+.35)-.10*t+.05
        w=.105*math.sin(math.pi*min(1,t*1.02+.02))**.62*(.55+.55*t)
        X,Y,W=(cx*S*4+x*q),(cy*S*4+y*q),w*q; d.ellipse([X-W,Y-W,X+W,Y+W],fill=(27,27,29,255))
    for x,y,r in((.33,-.30,.035),(.43,-.20,.018),(.24,-.36,.014)): X,Y,W=cx*S*4+x*q,cy*S*4+y*q,r*q; d.ellipse([X-W,Y-W,X+W,Y+W],fill=(27,27,29,255))
    return im.resize((S,S),Image.LANCZOS)
trazo(432,.60,.5,.5).save('res/drawable-nodpi/ic_frente.png')
S=192; b=Image.new('RGBA',(S*4,S*4),(0,0,0,0)); ImageDraw.Draw(b).rounded_rectangle([16,16,S*4-16,S*4-16],170,fill=(255,133,82,255)); b=b.resize((S,S),Image.LANCZOS); b.alpha_composite(trazo(S,.86,.5,.5)); b.save('res/mipmap-xxxhdpi/ic.png')
m=Image.new('RGB',(432*2+192,432),'#ddd'); f=Image.new('RGBA',(432,432),(255,133,82,255)); f.alpha_composite(Image.open('res/drawable-nodpi/ic_frente.png')); k=Image.new('L',(432,432),0); ImageDraw.Draw(k).ellipse([72,72,360,360],fill=255); m.paste(f.convert('RGB'),(0,0),k); m.paste(b,(440,100),b); m.save('/tmp/ic.png')
