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
    def line(points,w=22): d.line([(round(x*S),round(y*S)) for x,y in points],fill=1,width=w,joint='curve')
    def bez(p): line(curve(p))
    def ellipse(box): d.ellipse(tuple(round(v*S) for v in box),outline=1,width=20)
    # Recognisable line portraits from the game's existing Gandhi and Hitler icons.
    bez([(12,24),(12,7),(36,7),(36,24)])
    bez([(12,24),(7,19),(5,30),(13,32)])
    bez([(36,24),(41,19),(43,30),(35,32)])
    bez([(13,32),(17,46),(31,46),(35,32)])
    if person=='gandhi':
        ellipse((13,19,23,29)); ellipse((25,19,35,29)); line([(23,24),(25,24)]);line([(13,24),(10,24)]);line([(35,24),(38,24)])
        bez([(17,34),(21,31),(27,31),(31,34)]);line([(22,38),(26,38)])
    else:
        bez([(12,19),(20,19),(26,16),(29,12)]);bez([(29,12),(30,17),(33,19),(36,20)])
        line([(17,24),(19,24)],22);line([(29,24),(31,24)],22);line([(22,30),(26,30)],24)
        line([(17,40),(24,44),(31,40)])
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
