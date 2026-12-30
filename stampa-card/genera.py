import math, zipfile, struct, os
from PIL import Image, ImageDraw
from xml.sax.saxutils import escape

OUT = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(os.path.dirname(OUT), 'assets')
S = 10

def curve(points):
    p0,p1,p2,p3=points
    return [((1-t)**3*p0[0]+3*(1-t)**2*t*p1[0]+3*(1-t)*t*t*p2[0]+t**3*p3[0],(1-t)**3*p0[1]+3*(1-t)**2*t*p1[1]+3*(1-t)*t*t*p2[1]+t**3*p3[1]) for t in (i/20 for i in range(21))]

def make_face(person):
    im=Image.new('1',(48*S,48*S),0); d=ImageDraw.Draw(im)
    def line(points,w=16):
        coords=[(round(x*S),round(y*S)) for x,y in points]
        d.line(coords,fill=1,width=w,joint='curve')
        for x,y in (coords[0],coords[-1]): d.ellipse((x-w//2,y-w//2,x+w//2,y+w//2),fill=1)
    def bez(p,w=16): line(curve(p),w)
    def ellipse(box): d.ellipse(tuple(round(v*S) for v in box),outline=1,width=20)
    if person=='gandhi':
        # A rounded head, round glasses, a little smile and the draped shawl.
        bez([(13,22),(11,4),(37,4),(35,22)],18)
        bez([(13,22),(7,18),(7,29),(13,30)],18)
        bez([(35,22),(41,18),(41,29),(35,30)],18)
        bez([(13,29),(15,39),(19,41),(24,41)],18)
        bez([(24,41),(29,41),(33,39),(35,29)],18)
        ellipse((12.5,20,22.5,30)); ellipse((25.5,20,35.5,30))
        bez([(22.5,24),(23.4,23.2),(24.6,23.2),(25.5,24)],16)
        line([(12.5,24),(10.5,23)],15);line([(35.5,24),(37.5,23)],15)
        bez([(23,27),(22.5,29.3),(23,30.5),(24.7,30.5)],13)
        bez([(20,34),(22.2,36),(25.8,36),(28,34)],15)
        bez([(17,40),(14,41),(12,43),(10,46)],17)
        bez([(31,40),(34,41),(36,43),(38,46)],17)
        bez([(15,43),(19,45),(23,46),(29,46)],14)
    else:
        # Hair, eyebrows and moustache are graphic shapes without political insignia.
        bez([(13,22),(11,7),(35,6),(35,22)],18)
        bez([(13,19),(20,19),(26,16),(29,12)],19)
        bez([(29,12),(30,17),(33,19),(35,20)],18)
        bez([(13,22),(7,19),(8,29),(13,30)],18)
        bez([(35,22),(40,19),(40,29),(35,30)],18)
        bez([(13,29),(15,39),(19,41),(24,41)],18)
        bez([(24,41),(29,41),(33,39),(35,29)],18)
        bez([(16,22),(18,21),(20,21),(21,22)],14)
        bez([(27,22),(28,21),(30,21),(32,22)],14)
        line([(18,25),(19.5,25)],20);line([(28.5,25),(30,25)],20)
        bez([(24,25),(23.5,27),(23.5,28),(25,29)],13)
        line([(22,31),(26,31)],23)
        bez([(21,35),(23,36),(25,36),(27,35)],14)
        bez([(17,40),(14,41),(12,43),(10,46)],17)
        bez([(31,40),(34,41),(36,43),(38,46)],17)
    return im

def mesh_box():
    # Superellipse corners: tangent to the straight edges, flatter than circular fillets.
    r=10; perimeter=[]
    for cx,cy,start in [(54,10,-90),(54,70,0),(10,70,90),(10,10,180)]:
        for i in range(17):
            a=math.radians(start+90*i/16); co=math.cos(a); si=math.sin(a)
            perimeter.append((cx+r*math.copysign(abs(co)**.5,co),cy+r*math.copysign(abs(si)**.5,si)))
    n=len(perimeter); v=[(x,y,0) for x,y in perimeter]+[(x,y,2) for x,y in perimeter]+[(32,40,0),(32,40,2)]; f=[]
    for i in range(n):
        j=(i+1)%n
        f.extend([(2*n,j,i),(2*n+1,n+i,n+j),(i,j,n+j),(i,n+j,n+i)])
    return v,f

def relief(im):
    pix=im.load(); w,h=im.size; step=.115; vertices=[]; faces=[]; index={}
    def vert(x,y,z):
        key=(x,y,z)
        if key not in index:
            index[key]=len(vertices); vertices.append(((64-w*step)/2+x*step,(80-h*step)/2+(h-y)*step,2+z*.6))
        return index[key]
    def quad(a,b,c,d): faces.extend([(vert(*a),vert(*b),vert(*c)),(vert(*a),vert(*c),vert(*d))])
    def on(x,y): return 0<=x<w and 0<=y<h and pix[x,y]
    for y in range(h):
        for x in range(w):
            if not on(x,y): continue
            quad((x,y,1),(x,y+1,1),(x+1,y+1,1),(x+1,y,1))
            quad((x,y,0),(x+1,y,0),(x+1,y+1,0),(x,y+1,0))
            if not on(x-1,y): quad((x,y,0),(x,y+1,0),(x,y+1,1),(x,y,1))
            if not on(x+1,y): quad((x+1,y+1,0),(x+1,y,0),(x+1,y,1),(x+1,y+1,1))
            if not on(x,y-1): quad((x+1,y,0),(x,y,0),(x,y,1),(x+1,y,1))
            if not on(x,y+1): quad((x,y+1,0),(x+1,y+1,0),(x+1,y+1,1),(x,y+1,1))
    return vertices,faces

def xmlmesh(v,f):
    a=['<mesh><vertices>'];a.extend('<vertex x="%.3f" y="%.3f" z="%.3f"/>'%p for p in v);a.append('</vertices><triangles>');a.extend('<triangle v1="%d" v2="%d" v3="%d"/>'%t for t in f);a.append('</triangles></mesh>');return ''.join(a)

def write_stl(path, vertices, triangles):
    with open(path, 'wb') as out:
        out.write(b'Prove Me Wrong - millimeters'.ljust(80, b'\0'))
        out.write(struct.pack('<I', len(triangles)))
        for a,b,c in triangles:
            out.write(struct.pack('<12fH', 0,0,0, *vertices[a], *vertices[b], *vertices[c], 0))

def write_svg(person, im):
    # Each horizontal run becomes a path: the web silhouette matches the printed mask exactly.
    pix=im.load(); w,h=im.size; runs=[]
    for y in range(h):
        x=0
        while x<w:
            if not pix[x,y]: x+=1; continue
            begin=x
            while x<w and pix[x,y]: x+=1
            runs.append(f'M{begin} {y}h{x-begin}v1h-{x-begin}z')
    svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d"><path fill="white" d="%s"/></svg>'%(w,h,''.join(runs))
    with open(os.path.join(ASSETS,person+'.svg'),'w',encoding='utf-8') as out: out.write(svg)

def generate(person):
    base,faces=mesh_box(); mask=make_face(person); v,f=relief(mask); color='#F72F35FF' if person=='gandhi' else '#222222FF'; reliefcolor='#FFFFFFFF'
    write_svg(person,mask)
    write_stl(os.path.join(OUT,person+'-base.stl'),base,faces)
    write_stl(os.path.join(OUT,person+'-ritratto.stl'),v,f)
    model=('<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xml:lang="it-IT" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Title">Card '+escape(person.title())+'</metadata><resources><basematerials id="1"><base name="Base" displaycolor="'+color+'"/><base name="Rilievo" displaycolor="'+reliefcolor+'"/></basematerials><object id="2" type="model" pid="1" pindex="0" name="Base">'+xmlmesh(base,faces)+'</object><object id="3" type="model" pid="1" pindex="1" name="Ritratto">'+xmlmesh(v,f)+'</object><object id="4" type="model" name="Card '+escape(person.title())+'"><components><component objectid="2"/><component objectid="3"/></components></object></resources><build><item objectid="4"/></build></model>')
    types='<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>'
    rels='<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>'
    path=os.path.join(OUT,person+'.3mf')
    with zipfile.ZipFile(path,'w',zipfile.ZIP_DEFLATED) as z: z.writestr('[Content_Types].xml',types);z.writestr('_rels/.rels',rels);z.writestr('3D/3dmodel.model',model)
    print(person, 'vertices',len(v),'faces',len(f),'file',os.path.getsize(path))
if __name__ == '__main__':
    for name in ['gandhi','hitler']: generate(name)
