import sys,subprocess
from PIL import Image
# usage: pix.py nodeId  -> prints rows with text-like pixels in the screen area per 20px band
subprocess.run(['./shot.sh',sys.argv[1],'/tmp/p.png','1'],check=True)
im=Image.open('/tmp/p.png').convert('RGB'); print(im.size)
for y in range(150,584,3):
    m=max(sum(im.getpixel((x,y))) for x in range(16,330))
    print(y,m,end=' | ')
