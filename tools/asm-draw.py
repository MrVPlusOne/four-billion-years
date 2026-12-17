import json,sys
from PIL import Image, ImageDraw
d=json.load(open(sys.argv[1])); S=12
im=Image.new("RGB",(int(d["W"]*S),int(d["H"]*S)),(250,247,240)); dr=ImageDraw.Draw(im)
per=d["per"]; x=d["x"]; y=d["y"]
for m in range(len(x)//per):
  for k in range(per):
    i=m*per+k; r=0.5*S
    col=(47,109,181) if d["head"][i] else (214,140,40)
    dr.ellipse([x[i]*S-r,y[i]*S-r,x[i]*S+r,y[i]*S+r],fill=col)
im.save(sys.argv[2])
