from PIL import Image,ImageDraw,ImageFilter
im=Image.open('reference/host_reference.png').convert('RGB')
boxes=dict(full=(40,25,205,482),shock=(10,495,236,742),think=(258,500,480,742),laugh=(498,495,704,743),warn=(712,495,922,744),thumb=(934,495,1196,746),shrug=(1196,499,1530,752),point=(6,748,356,1024),cross=(358,752,578,1024),explain=(975,752,1218,1024),cheer=(1227,768,1532,1024))
for k,b in boxes.items():
    c=im.crop(b);w,h=c.size
    p=Image.new('RGB',(w+2,h+2),'white');p.paste(c,(1,1));ImageDraw.floodfill(p,(0,0),(255,0,255),thresh=40)
    if k=='full': # also clear the white enclosed between legs and shoes
        for fy in(.7,.8,.9,.95):
            q=(w//2,int(h*fy))
            if min(p.getpixel(q))>200: ImageDraw.floodfill(p,q,(255,0,255),thresh=90)
    a=Image.new('L',p.size,255);a.putdata([0 if q==(255,0,255) else 255 for q in p.getdata()])
    o=c.convert('RGBA');o.putalpha(a.crop((1,1,w+1,h+1)).filter(ImageFilter.MinFilter(3)))
    o.save(f'assets/host/{k}.png')
