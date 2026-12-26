"""Đợt 1: khối cơ bản, spline, Generator, Deformer, Effector, Field. Khóa là mã mục Danh mục, bỏ tiền tố c4d-."""
import math
from flat import f,SW,L,S,C,B,P,ICONS as K
cos,sin,pi=math.cos,math.sin,math.pi
U=lambda k:K[k][3]
D=lambda d,w=SW,k='c':L(d,k,w,' stroke-dasharray=".2 3.5"')            # nét chấm: ranh giới, vị trí cũ
def E(x,y,rx,ry,k='c',line=0,o=''): return f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(rx)}" ry="{f(ry)}" '+(f'fill="none" stroke="var(--{k})" stroke-width="{line}" stroke-linecap="round"{o}/>' if line else f'fill="var(--{k})"/>')
def ring(r,n=8,x=12,y=12):  # vòng nét đứt, chia đều
    c=2*pi*r/n; return f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="var(--c)" stroke-width="{SW}" stroke-linecap="round" stroke-dasharray="{f(c*.46)} {f(c*.54)}"/>'
def face(q,g=.7,k='c'):    # mặt phẳng thu vào g đơn vị để chừa khe
    n=len(q); a=sum(q[i][0]*q[(i+1)%n][1]-q[(i+1)%n][0]*q[i][1] for i in range(n)); s=1 if a>0 else -1; ln=[]
    for i in range(n):
        (x,y),(X,Y)=q[i],q[(i+1)%n]; l=math.hypot(X-x,Y-y); nx,ny=-(Y-y)/l*s,(X-x)/l*s; ln.append((x+nx*(g+.5),y+ny*(g+.5),(X-x)/l,(Y-y)/l))
    o=[]
    for i in range(n):
        x,y,u,v=ln[i-1]; X,Y,p,r=ln[i]; d=u*r-v*p; t=((X-x)*r-(Y-y)*p)/d; o.append((x+u*t,y+v*t))
    return S(P(o)+' Z',k,1)
def ext(F,dx,dy): # khối đùn: mọi cạnh kéo ra sau, mặt trước đè lên
    n=len(F); return ''.join(S(P([F[i],F[(i+1)%n],(F[(i+1)%n][0]+dx,F[(i+1)%n][1]+dy),(F[i][0]+dx,F[i][1]+dy)])+' Z','t',.4) for i in range(n))+S(P(F)+' Z','c',.8)
pol=lambda r,a,x=12,y=12:(x+r*cos(math.radians(a)),y+r*sin(math.radians(a)))
sq=lambda x,y,r,k='c',a=0,line=SW:B(x-r,y-r,2*r,2*r,.8,k,line,f' transform="rotate({a} {x} {y})"' if a else '')
arrow=lambda x,y,X,Y,h=2.6,w=SW:(lambda a:L(f'M{f(x)} {f(y)} L{f(X)} {f(Y)} M{f(X+h*cos(a+2.4))} {f(Y+h*sin(a+2.4))} L{f(X)} {f(Y)} L{f(X+h*cos(a-2.4))} {f(Y+h*sin(a-2.4))}','c',w))(math.atan2(Y-y,X-x))
prompt=lambda x=0,y=0,s=1:L(f'M{f(7.4+x)} {f(8.8+y)} L{f(10.6+x)} {f(12+y)} L{f(7.4+x)} {f(15.2+y)} M{f(12.8+x)} {f(15.2+y)} H{f(16.6+x)}')
FX=L('M13.2 4.8 C10.6 3.4 9.6 5 9.1 8 L7.4 17 C6.8 20 5.2 20.6 3.4 19.7 M5.2 10.2 H12.4 M14 12.8 L20.2 19.6 M20.2 12.8 L14 19.6')
T=[(4.2,4),(19.8,4),(19.8,8.2),(14.2,8.2),(14.2,20),(9.8,20),(9.8,8.2),(4.2,8.2)]
PIX='M8.8 3.4 H15.2 V5.8 H18.2 V8.8 H20.6 V15.2 H18.2 V18.2 H15.2 V20.6 H8.8 V18.2 H5.8 V15.2 H3.4 V8.8 H5.8 V5.8 H8.8 Z'
CLOCK=C(12,12,8.6,'c',SW)+L('M12 7.2 V12 L15.4 14')
def gear():
    q=[]
    for i in range(8):
        for r,a in((6.4,-15),(9.2,-9),(9.2,9),(6.4,15)): q.append(pol(r,i*45+a))
    return L(P(q)+' Z')+C(12,12,2.6,'c',SW)
flower=lambda:L(P([pol(6.6+2.5*cos(6*math.radians(a)),a) for a in range(0,360,4)])+' Z')
star=lambda R,r,n,rot=-90:P([pol(R if i%2==0 else r,rot+i*180/n) for i in range(2*n)])+' Z'
CLOTH='M4 4.4 H20 C18.6 9 21 13.4 19.6 18.6 C17 21.6 14.8 16.4 12 18.8 C9.2 21.2 7 16.2 4.4 18.8 C3 13.4 5.4 9 4 4.4 Z'
HILL='M2.8 20.6 V17.6 C7 12.6 17 12.6 21.2 17.6 V20.6 Z'
def cells(q,k): return ''.join(face(x,.55) for x in q)
G={
# ---------- Khối cơ bản: solid, xanh lơ ----------
'text':ext([(3.2,7),(15.6,7),(15.6,10.8),(11.4,10.8),(11.4,20.6),(7.4,20.6),(7.4,10.8),(3.2,10.8)],4.6,-3.6),
'cube-object':U('cube'),'cylinder-object':U('cylinder'),'sphere-object':U('sphere'),
'disc-object':'<path fill="var(--c)" fill-rule="evenodd" d="M2.4 12 A9.6 5.2 0 1 0 21.6 12 A9.6 5.2 0 1 0 2.4 12 Z M8.8 12 A3.2 1.6 0 1 0 15.2 12 A3.2 1.6 0 1 0 8.8 12 Z"/>',
'plane-object':''.join(face([(12+(a-b)*5.4,4.4+(a+b)*3.8),(12+(a+1-b)*5.4,4.4+(a+1+b)*3.8),(12+(a-b)*5.4,4.4+(a+b+2)*3.8),(12+(a-b-1)*5.4,4.4+(a+b+1)*3.8)],.35) for a in(0,1) for b in(0,1)),
'polygon-object':S('M4 17.6 L7.6 5.4 L18.6 18.8 Z')+S('M10.6 5 L20.6 7.2 L20 16.4 Z','t'),
'capsule-object':'<path fill="var(--c)" d="M6.2 7.6 A5.8 5.8 0 0 1 17.8 7.6 Z M6.2 16.4 A5.8 5.8 0 0 0 17.8 16.4 Z"/>'+B(6.2,9,11.6,6,.4),
'cone-object':S('M12 3 L19.4 17.4 C18.6 19.8 15.2 20.8 12 20.8 C8.8 20.8 5.4 19.8 4.6 17.4 Z'),
'figure-object':C(12,4.9,2.9)+L('M12 11.2 V14.4','c',5)+L('M5 12.6 L10.4 10.4 M19 12.6 L13.6 10.4','c',2.5)+L('M10.8 15 L8.6 20.6 M13.2 15 L15.4 20.6','c',2.7),
'landscape-object':S('M12.6 19.6 L16.6 9.4 L21.2 19.6 Z','t')+S('M2.8 19.6 L9.2 5 L12 11.4 L13.2 9.6 L17 19.6 Z'),
'oil-tank-object':'<path fill="var(--c)" d="M4.4 7.2 C5 4.4 8.4 3 12 3 C15.6 3 19 4.4 19.6 7.2 Z M4.4 16.8 C5 19.6 8.4 21 12 21 C15.6 21 19 19.6 19.6 16.8 Z"/>'+B(4.4,8.6,15.2,6.8,.4),
'pyramid-object':S('M11 4.4 L3.4 16.2 L11 20.4 Z')+S('M13 4.4 L20.6 16.2 L13 20.4 Z'),
'platonic-object':(lambda a,b,l,r,m:face([a,l,m],.4)+face([a,m,r],.4)+face([l,b,m],.4)+face([m,b,r],.4))((12,1.4),(12,22.6),(2.8,11),(21.2,11),(9.8,14)),
'tube-object':'<path fill="var(--c)" fill-rule="evenodd" d="M4 6.2 A8 3.7 0 1 0 20 6.2 A8 3.7 0 1 0 4 6.2 Z M8.4 6.2 A3.6 1.4 0 1 0 15.6 6.2 A3.6 1.4 0 1 0 8.4 6.2 Z"/>'+S('M4.6 10 C6.4 11.6 9.2 12.2 12 12.2 C14.8 12.2 17.6 11.6 19.4 10 V18 C19.4 20 15.8 21.2 12 21.2 C8.2 21.2 4.6 20 4.6 18 Z'),
'torus-object':'<path fill="var(--c)" fill-rule="evenodd" d="M2.2 12 A9.8 7 0 1 0 21.8 12 A9.8 7 0 1 0 2.2 12 Z M7.2 10.6 C8.6 12.4 10.2 13 12 13 C13.8 13 15.4 12.4 16.8 10.6 C15.4 9.4 13.8 9 12 9 C10.2 9 8.6 9.4 7.2 10.6 Z"/>',
'bezier-object':S('M3.4 7.6 C8.4 2.6 14.6 10.6 20.6 5.4 V16.4 C14.6 21.6 8.4 13.6 3.4 18.6 Z'),
'polygon-object-mesh':''.join(B(3+x*6.4,3+y*6.4,5.2,5.2,.8,'t' if (x,y)==(1,1) else 'c') for x in range(3) for y in range(3)),
# ---------- Spline: line, xanh lơ ----------
'arc-object':L('M4.8 18.8 C4.8 10.8 10.8 4.8 18.8 4.8')+C(4.8,18.8,2.2)+C(18.8,4.8,2.2),
'circle-object':U('circle'),'helix-object':U('helix'),'spline':U('spline'),
'n-side-object':L(P([pol(9,i*60-90) for i in range(6)])+' Z'),
'rectangle-object':B(4.4,6.4,15.2,11.2,.6,'c',SW)+''.join(B(x-1.8,y-1.8,3.6,3.6,.8) for x in(4.4,19.6) for y in(6.4,17.6)),
'4-sided-object':L('M8 5.2 H20.8 L16 18.8 H3.2 Z'),
'cissoid-object':L('M18.6 3.4 C17.8 9 13 12 4.4 12 C13 12 17.8 15 18.6 20.6'),
'cogwheel-object':gear(),
'cycloid-object':L('M2.8 16.6 C3.4 5.8 11.4 5.8 12 16.6 C12.6 5.8 20.6 5.8 21.2 16.6'),
'flower-object':flower(),
'profile':L('M5 3.8 H19 V7.6 H14 V16.4 H19 V20.2 H5 V16.4 H10 V7.6 H5 Z'),
'star-object':L(star(9.4,4.4,5)),
'text-spline-object':L(P(T)+' Z'),
'formula-object':L('M3 12 C6 1.6 9 1.6 12 12 C15 22.4 18 22.4 21 12')+D('M3.2 12 H21','1.4'),
# ---------- Generator: solid, xanh lá ----------
'null':L('M12 3.4 V8 M12 16 V20.6 M3.4 12 H8 M16 12 H20.6','c',2.4)+C(12,12,2),
'subdivision-surface':B(3,3,18,18,1.4,'t')+C(12,12,7),
'cloth-surface':'<g transform="translate(1.6 2)">'+S(CLOTH,'t')+'</g><g transform="translate(-1.2 -1.4)">'+S(CLOTH)+'</g>',
'extrude-object':U('extrude'),'lathe-object':U('lathe'),'cloner-object':U('cloner'),
'loft-object':S('M8.4 5 C8.4 10.4 3.8 13 3.6 18.4 H20.4 C20.2 13 15.6 10.4 15.6 5 Z','t',.4)+E(12,5,3.8,1.6)+E(12,11.4,5.6,1.7)+E(12,18.4,8.8,2.6),
'sweep-object':L('M6.6 17 C6.6 5 17.4 17.6 17.4 6','t',6.4)+C(6.6,17.2,3.9),
'spline-mask':C(8.8,12,6,'c',SW)+C(15.2,12,6,'c',SW)+S('M12 7.7 A5.2 5.2 0 0 1 12 16.3 A5.2 5.2 0 0 1 12 7.7 Z','c',.8),
'boole-object-legacy':S('M3.6 8.6 H9.4 A6.4 6.4 0 0 0 15.4 14.8 V20.4 H3.6 Z')+ring(5.2,8,16,8),
'boolean-generator':S('M3.6 8.6 H9.2 A6.8 6.8 0 0 0 15.4 14.8 V20.4 H3.6 Z')+C(16,8,5.4,'t'),
'connect-object':B(3,3,9,9,1.6)+B(12,12,9,9,1.6)+L('M9.4 9.4 L14.6 14.6','c',5.4),
'thicken':'<path d="M4.4 17 C7.4 7.4 16.6 7.4 19.6 17" fill="none" stroke="var(--t)" stroke-width="7"/>'+'<path d="M2.2 13.6 C6.6 2.6 17.4 2.6 21.8 13.6" fill="none" stroke="var(--c)" stroke-width="2.4"/>',
'symmetry-object':S('M9.4 5 V19 H3.2 Z')+S('M14.6 5 V19 H20.8 Z','t')+D('M12 3 V21.4'),
'instance-object':B(9.4,3,11.6,11.6,1.8,'t')+B(3,9.4,11.6,11.6,1.8),
'array-object':''.join(C(*pol(8.2,i*45),2.2) for i in range(8))+C(12,12,2.6,'t'),
'atom-array':L('M12 4.6 L4.8 17.6 H19.2 Z M12 4.6 V13 M4.8 17.6 L12 13 L19.2 17.6','c',1.5)+C(12,4.8,2.5)+C(4.8,17.8,2.5)+C(19.2,17.8,2.5)+C(12,13,2),
'remesh':face([(2.4,2.6),(10.6,2.6),(5.6,9)],.4,'t')+face([(2.4,2.8),(5.6,9),(2.4,16)],.4,'t')+face([(10.6,2.8),(10.6,13),(5.6,9)],.4,'t')+face([(5.6,9),(10.6,13),(2.4,21.4)],.4,'t')+face([(10.6,13.2),(10.6,21.4),(2.4,21.4)],.4,'t')+''.join(B(12.4+x*4.7,3+y*6.4,3.9,5.2,.7) for x in(0,1) for y in range(3)),
'polygon-reduction-generator':''.join(B(3+i*4.7,3.2,3.9,3.9,.7,'t') for i in range(4))+B(3,8.8,8.4,4.6,.8)+B(12.6,8.8,8.4,4.6,.8)+B(3,15.2,18,5.6,1),
'metaball-object':C(8,13.4,5.2)+C(17,8.6,3.9)+S('M8.6 8.4 C12 9.6 13.4 7.6 14.8 5.6 L18.6 12.2 C15.6 12 13.6 13.6 12.6 16 Z','c',.4)+C(18.4,18.2,2),
'lod':C(7.6,14.4,5.4)+S(P([pol(3.4,i*60,16.6,8.6) for i in range(6)])+' Z','c',.8)+S('M20.6 2.8 L22 5.4 H19.2 Z','c',.8),
'relief-object':S('M3 16 C6.4 16 5.8 5.4 9.6 5.4 C13 5.4 12.2 11 15 11 C17.6 11 17.4 16 21 16 Z')+B(3,17.8,18,3,.8,'t'),
'vectorizer':''.join(B(3+x*4.4,y,3.8,3.8,.5,'t') for x,y in((0,17.2),(0,12.8),(1,12.8),(1,8.4),(2,8.4),(2,4),(3,4)))+L('M7.4 20.2 C9.4 13.6 13.6 16 16 11.4 C17 9.2 18.4 8 20.6 8')+C(20,8.2,2)+C(7.6,19.6,2),
'architectural-grass':S('M4.4 20.4 C5 15.4 4.4 12.4 2.8 9.8 C6.4 12 7.4 15.6 7.6 20.4 Z','c',.6)+S('M7.8 20.4 C8.2 13.6 7.6 9 6.6 4.6 C10.4 9 11 14.4 11 20.4 Z','c',.6)+S('M12 20.4 C11.8 13 13 7.4 16.6 3.4 C15.4 9 15.6 14.6 15.2 20.4 Z','c',.6)+S('M16.4 20.4 C16.6 15.4 18 11.6 21.2 9.4 C19.8 12.4 19.6 16 19.6 20.4 Z','c',.6),
'python-generator':B(3,4.4,18,15.2,3,'t')+prompt(),
'plant-object':L('M12 20.6 V10.4','c',2.2)+S('M12 13.6 C6.6 14 3.8 11 3.6 6.4 C8.8 6 12 8.6 12 13.6 Z')+S('M12.2 9.6 C12.4 5.2 15.2 3 20.2 3.2 C20.2 7.8 17.2 10.4 12.2 9.6 Z')+L('M7 20.6 H17','c',2.2),
'fur':S('M3.4 20.4 C4.8 15.4 19.2 15.4 20.6 20.4 Z','t')+L('M5.4 16.8 C5.8 12.4 4.6 9.6 3 8 M9.4 15.2 C9.8 10 8.8 6.6 7.4 4 M14 15 C14.6 10.4 14.2 6.6 13 3.4 M18.2 16.6 C19.4 12.4 19.4 9.2 18.6 6.4','c',2),
'matrix-object':''.join(C(5+x*7,5+y*7,2.1) for x in range(3) for y in range(3)),
'redshift-matrix-scatter':S(HILL,'t')+''.join(C(x,y,1.8) for x,y in((5.4,12.2),(10,8.8),(14.6,10.4),(19.2,12.4),(6.6,6),(12.8,4.2),(18.4,6.6))),
'scatter-object':S(HILL,'t')+sq(5.8,10.8,2.1,a=-28,line=0)+sq(12,7.4,2.9,a=8,line=0)+sq(18.6,10.6,2.3,a=24,line=0),
'fracture-object':cells([[(2.6,2.6),(11.6,2.6),(8,12),(2.6,10)],[(12.6,2.6),(21.4,2.6),(21.4,13.6),(9,12.4)],[(2.6,11.2),(8,13.2),(12.6,21.4),(2.6,21.4)],[(9.2,13.6),(21.4,14.8),(21.4,21.4),(13.6,21.4)]],0),
'voronoi-fracture':cells([[(2.4,2.4),(9.6,2.4),(10.6,7.6),(6,11),(2.4,9)],[(9.6,2.4),(21.6,2.4),(21.6,6.6),(16.4,9.6),(10.6,7.6)],[(2.4,9),(6,11),(7.4,16.6),(4.8,21.6),(2.4,21.6)],[(6,11),(10.6,7.6),(16.4,9.6),(15.4,15),(7.4,16.6)],[(16.4,9.6),(21.6,6.6),(21.6,16.8),(15.4,15)],[(7.4,16.6),(15.4,15),(21.6,16.8),(21.6,21.6),(4.8,21.6)]],0),
'moinstance':C(5,18.4,2.2,'u')+C(10,13.8,3.2,'t')+C(16.4,7.6,4.8),
'tracer':L('M3.6 19.8 C6 11.4 9.4 20.4 12 14.4 C13.2 11.6 13.6 10 15.4 8.6','c',2.4)+C(17.4,6.6,3.8),
'mospline':L('M9.6 21 C10.4 13 11 10.6 14.6 9.2 C18.6 7.8 21 11 19.4 13.2 C18 15 15.4 13.8 16.2 12.2 M10.6 14.4 C10.2 9.6 8.4 7.4 5.8 7.6 C3 7.8 3 11.4 5.4 11.4 M11.6 11.6 C11 7 12 4.4 14.6 3.2','c',2.4),
'volume-builder':''.join(B(2.8+x*4.7,2.8+y*4.7,4.1,4.1,.7,'t' if (x,y) in((1,1),(2,2)) else 'c') for x in range(4) for y in range(4) if (x,y) not in((0,0),(3,0),(0,3),(3,3))),
'volume-mesher':S('M11 3.4 H8.8 V5.8 H5.8 V8.8 H3.4 V15.2 H5.8 V18.2 H8.8 V20.6 H11 Z','t',.6)+S('M13 3.4 A8.6 8.6 0 0 1 13 20.6 Z','c',.6),
'redshift-volume':S('M7 18.8 A4.4 4.4 0 0 1 6.6 10 A5.8 5.8 0 0 1 17.6 8.8 A5 5 0 0 1 17.2 18.8 Z'),
'volume-filter':S(PIX,'t',.6)+S('M6.6 7.4 H17.4 L13.4 12.4 V17.4 L10.6 15.8 V12.4 Z'),
'volume-loader':S(PIX,'t',.6)+L('M12 6.6 V16 M8 12.4 L12 16.6 L16 12.4','c',2.6),
# ---------- Deformer: line, tím xanh ----------
'bend-object':U('bend'),'bulge-object':U('bulge'),'twist-object':U('twist'),
'shear-object':L('M9 4 H20.8 L15 20 H3.2 Z')+L('M7 9.4 H18.8 M5.2 14.6 H17','c',1.4),
'taper-object':L('M9.4 4 H14.6 L19.8 20 H4.2 Z')+L('M7.8 9.2 H16.2 M6 14.6 H18','c',1.4),
'ffd-object':L('M4.4 4.8 L12 4.4 L20 7.6 M4.4 12 H12 L18.6 13 M4.4 19.6 H19.4 M4.4 4.8 V19.6 M12 4.4 V19.6 M20 7.6 L18.6 13 L19.4 19.6','c',1.4)+''.join(C(x,y,1.8) for x,y in((4.4,4.8),(12,4.4),(20,7.6),(4.4,12),(12,12),(18.6,13),(4.4,19.6),(12,19.6),(19.4,19.6))),
'camera-deformer':L('M3.6 8 V5 A1.4 1.4 0 0 1 5 3.6 H8 M16 3.6 H19 A1.4 1.4 0 0 1 20.4 5 V8 M20.4 16 V19 A1.4 1.4 0 0 1 19 20.4 H16 M8 20.4 H5 A1.4 1.4 0 0 1 3.6 19 V16')+L('M8 8.6 L16.4 7.4 L15.4 16.8 L8.8 15.4 Z'),
'correction-deformer':L('M3.8 18.8 L9 11.6 L15 16.4 L20.2 9.4')+''.join(C(x,y,1.9) for x,y in((3.8,18.8),(9,11.6),(20.2,9.4)))+C(15,16.4,2.4)+arrow(15,11.6,15,4.2),
'mesh-deformer':L(P([pol(9.4,i*60-90) for i in range(6)])+' Z')+C(12,12,4.4,'c',SW),
'melt-object':L('M7.6 3.8 H16.4 V11.4 C16.4 15.4 21 15.4 21 18 C21 20 17.6 20.2 12 20.2 C6.4 20.2 3 20 3 18 C3 15.4 7.6 15.4 7.6 11.4 Z'),
'explosion':''.join(L(P([pol(3.1,a+d,*pol(7.4,a)) for d in(0,125,235)])+' Z') for a in(-90,-18,54,126,198)),
'explosion-fx-object':L(P([pol((9.8,4.8,8,4.6,9.8,5,8.2,4.6,9.4,4.8,8.4,4.6)[i],i*30-96) for i in range(12)])+' Z'),
'shatter-object':L('M4 3.6 H20 V10 L16.6 7.8 L13.4 11 L9.4 8 L4 10.6 Z')+L('M5.4 15 L8.8 14 L8 17.4 Z M13 15.4 L16 16.8 L13.4 18.8 Z M18.6 12.8 L20.6 15 L18 15.8 Z','c',1.5)+L('M9 20.8 H9.1 M18.8 20.4 H18.9','c',2),
'jiggle':C(12,12,4.8,'c',SW)+L('M4.8 7.6 C3.2 10.2 3.2 13.8 4.8 16.4 M19.2 7.6 C20.8 10.2 20.8 13.8 19.2 16.4'),
'squash-and-stretch':E(12,12,9,3.6,'c',SW)+arrow(12,2.8,12,6.2,2.2)+arrow(12,21.2,12,17.8,2.2),
'collision-deformer':C(12,7.6,4.6,'c',SW)+L('M2.8 11.4 C5.6 11.4 5.8 16.8 12 16.8 C18.2 16.8 18.4 11.4 21.2 11.4 M2.8 20.6 H21.2'),
'shrinkwrap-deformer':C(12,12,4.2,'c',SW)+''.join(arrow(12+a*9,12+b*9,12+a*5,12+b*5,2.8) for a in(-1,1) for b in(-1,1)),
'spherify-deformer':C(12,12,6.6,'c',SW)+D('M3.4 3.4 H20.6 V20.6 H3.4 Z'),
'delta-mush':L('M3.4 6.4 H11.4 C15.6 6.4 17.6 8.4 17.6 12.6 V20.6 M3.4 14 H8 C9.4 14 10 14.6 10 16 V20.6')+L('M17.8 6.6 L20.6 3.8 M14.4 4 V2.8 M20 9.6 H21.2','c',1.5),
'smoothing-deformer':L('M3 9.6 L6 4.4 L9 9.6 L12 4.4 L15 9.6 L18 4.4 L21 9.6','c',1.5)+L('M3 17.6 C6 13.4 9 13.4 12 17.2 C15 21 18 21 21 16.8'),
'surface-deformer':L('M2.8 18.4 C7 11.6 10.6 21.6 21.2 13')+L('M7.4 10.4 C10 9.6 12.4 13 17.6 9.4 L16.8 4.4 C12.6 8 9.4 4.6 6.6 5.6 Z'),
'wrap-object':L('M3 20.2 H13 A8.2 8.2 0 1 0 4.8 12 C4.8 14 5.6 15.8 6.8 17')+C(13,12,2.6,'c',SW),
'projection-deformer':B(7,3.2,10,4.4,.8,'c',SW)+D('M7 11 V15 M12 11 V14 M17 11 V15')+L('M3 20.4 C6.6 16.6 17.4 16.6 21 20.4'),
'spline-deformer':D('M3.4 6.8 C8 3 16 3 20.6 6.8')+L('M3.4 20 C8 13.6 16 21.4 20.6 14.6')+arrow(12,7.6,12,12.6),
'spline-rail-object':L('M4 3.4 C9.6 8 4.4 14 7.4 20.6 M20 3.4 C14.4 8 19.6 14 16.6 20.6')+L('M8.6 7.6 H15.4 M8.4 12 H15.6 M9 16.4 H15','c',1.4),
'spline-wrap':L('M4.6 20.4 C2.6 9.4 11 14 12.6 10 C13.8 7 13.4 4.8 15.2 3.4 L20.4 5.6 C19 7 19.4 11 17 13.8 C14 17.2 9.8 13.6 10.4 19.6 Z')+D('M7.6 17.6 C7.4 10.4 14 15 15.6 9.4 C16.2 7.4 16.6 6.6 17.2 5.4',1.4),
'displacer-object':L('M3.4 19.6 V13.4 C5 13.4 5.2 7.4 7.4 7.4 C9.4 7.4 9 11.4 11 11.4 C13 11.4 12.6 4.4 15 4.4 C17.6 4.4 17.2 13.4 20.6 13.4 V19.6 Z')+D('M7 15.8 H17.4',1.5),
'formula-object-deformer':E(12,12,9.4,6.2,'c',SW)+E(12,12,5.6,3.4,'c',1.5)+E(12,12,1.8,1.1),
'morph-deformer':C(6.8,8,3.9,'c',SW)+B(13.4,4.2,7.6,7.6,.8,'c',SW)+arrow(4.6,18,19.4,18,3),
'point-cache-deformer':''.join(C(*pol(9,i*45+22.5),1.4) for i in range(8))+L('M9.8 8.2 L15.8 12 L9.8 15.8 Z'),
'wind-object':L('M5 3.4 V20.8')+L('M5 5 C9.4 2.4 12.6 7.8 20.4 5 V13.6 C12.6 16.4 9.4 11 5 13.6'),
'bevel-deformer':L('M4 20 V13 A9 9 0 0 1 13 4 H20 V20 Z')+D('M4 8.6 V4 H8.6'),
'moextrude':L('M3.4 20.4 V15.4 H20.6 V20.4 Z M6.2 15.4 V10.2 H17.8 V15.4 M9 10.2 V5 H15 V10.2'),
'polyfx':B(3.4,12.8,7.6,7.6,.8,'c',SW)+B(13,12.8,7.6,7.6,.8,'c',SW)+B(3.4,3.2,7.6,7.6,.8,'c',SW)+sq(17.4,6.4,3.2,a=28),
# ---------- Effector: line, tím xanh ----------
'plain':''.join(sq(x,8.6,2.6) for x in(5,12,19))+''.join(D(f'M{x} 14.6 V18.2') for x in(5,12,19)),
'delay-effectors':C(16,12,4.8,'c',SW)+L('M9.6 6.4 C7.6 9.8 7.6 14.2 9.6 17.6')+L('M5.4 8 C4 10.4 4 13.6 5.4 16','c',1.5),
'formula-effectors':FX,
'inheritance':sq(6.8,6.8,3.4)+sq(17.2,17.2,3.4)+L('M6.8 14 V16 A1.6 1.6 0 0 0 8.4 17.6 H10.4 M8.6 15.2 L11 17.6 L8.6 20'),
'push-apart':C(12,7.4,3.6,'c',SW)+C(12,16.6,3.6,'c',SW)+arrow(7,12,2.8,12)+arrow(17,12,21.2,12),
'python-effector':B(3.4,4.4,17.2,15.2,2.4,'c',SW)+prompt(),
'randomize':U('random'),
'reeffector':L('M4 4.2 V9.4 H9.2 M4.4 9.2 A8.4 8.4 0 1 1 3.8 13.4')+B(9.7,10,4.8,4.8,.7),
'shader':B(3.6,3.6,16.8,16.8,1.8,'c',SW)+B(6.6,6.6,5.4,5.4,.4)+B(12,12,5.4,5.4,.4),
'sound':L('M3.6 10.4 V13.6 M7.8 6.8 V17.2 M12 3.6 V20.4 M16.2 8 V16 M20.4 10.4 V13.6','c',2),
'spline-effectors':L('M2.8 18.6 C6 -2 15 24 21.2 5.4','c',1.5)+sq(5.2,11.2,2.6,a=-24,line=0)+sq(12.2,11.8,2.6,a=22,line=0)+sq(19,10.6,2.6,a=-24,line=0),
'step':''.join(B(x,y,4.4,20.2-y,.8,'c',SW) for x,y in((3.4,15.4),(9.8,10),(16.2,4.6))),
'target':C(12,12,6.4,'c',SW)+C(12,12,1.9)+L('M12 2.8 V5.6 M12 18.4 V21.2 M2.8 12 H5.6 M18.4 12 H21.2'),
'time':CLOCK,
'volume':L('M12 2.8 L20.2 7.4 V16.6 L12 21.2 L3.8 16.6 V7.4 Z')+''.join(B(x-1.5,y-1.5,3,3,.6) for x,y in((12,8),(8.4,13),(15.6,13))),
'group':L('M7 3.6 H3.6 V20.4 H7 M17 3.6 H20.4 V20.4 H17')+sq(12,8.2,2.4)+sq(12,15.8,2.4),
'scene-nodes-effector':B(3,4,7.4,5.6,1.2,'c',SW)+B(13.6,14.4,7.4,5.6,1.2,'c',SW)+L('M10.4 6.8 C15 6.8 9 17.2 13.6 17.2'),
# ---------- Field: line, tím hồng. Nét đứt là ranh giới vùng ----------
'linear-field':U('linear'),'spherical-field':U('spherical'),'random-field':U('rfield'),
'radial-field':ring(8.8)+S('M12.9 11.1 V5 A6.6 6.6 0 0 1 19 11.1 Z','c',.8),
'box-field':D('M3.4 3.4 H20.6 V20.6 H3.4 Z')+B(8.6,8.6,6.8,6.8,1),
'cylinder-field':E(12,5.8,7,2.8,'c',SW)+D('M5 9.6 V17 M19 9.6 V17')+L('M5 18.2 C5.4 20 8.4 21 12 21 C15.6 21 18.6 20 19 18.2'),
'cone-field':D('M11 6.2 L5.2 14.8 M13 6.2 L18.8 14.8')+E(12,18,7.4,2.8,'c',SW)+C(12,3.8,1.7),
'capsule-field':D('M6 9 A6 6 0 0 1 18 9 V15 A6 6 0 0 1 6 15 Z')+B(10,7.6,4,8.8,2),
'torus-field':ring(8.8,9)+C(12,12,4,'c',2.6),
'shader-field':ring(8.8)+B(7.6,7.6,4.4,4.4,.4)+B(12,12,4.4,4.4,.4),
'sound-field':L('M3.2 9.6 H6.4 L11 5.6 V18.4 L6.4 14.4 H3.2 Z')+L('M14.4 9.2 C15.8 10.8 15.8 13.2 14.4 14.8 M17.8 6.4 C21 9.6 21 14.4 17.8 17.6'),
'formula-field':D('M3.4 4.4 H20.6 M3.4 19.6 H20.6')+L('M3 12 C6 5.4 9 5.4 12 12 C15 18.6 18 18.6 21 12'),
'python-field':ring(9.2,9)+L('M8 8.8 L11 12 L8 15.2 M12.8 15.2 H15.8'),
'group-field':C(9,9.4,5.8,'c',SW)+ring(5.8,7,15,14.6),
'scene-nodes-field':C(6,6.4,3,'c',SW)+C(6,17.6,3,'c',SW)+C(18,12,3,'c',SW)+L('M9 6.4 C13 6.4 11 12 15 12 M9 17.6 C13 17.6 11 12 15 12'),
'convert':arrow(3.6,8,20,8,3.6)+arrow(20.4,16,4,16,3.6),
'solid-field-layer':B(3.6,3.6,16.8,16.8,1.8,'c',SW)+B(6.8,11.4,10.4,5.8,.6),
'mograph-field-layer':B(3,9,4.6,6,.8,'c',1.6)+B(9.7,6.4,4.6,11.2,.8,'c',1.6)+B(15.7,3.4,6,17.2,.9),
'particle-field-layer':ring(5.8,7,14,10)+C(14,10,2)+C(5.4,6,1.5)+C(5,15.4,1.7)+C(12.4,20,1.4)+C(20.4,18.4,1.5),
'point-object-field-layer':L('M5.6 6.4 L18 4.8 L19 17.6 L6.6 19.2 Z','c',1.5)+''.join(C(x,y,2.4) for x,y in((5.6,6.4),(18,4.8),(19,17.6),(6.6,19.2))),
'step-field-layer':L('M3 20 H7.8 V15 H12.4 V10 H17 V5 H21'),
'spline-field-layer':L('M4 17.4 C8 5.6 15.6 18.4 20 6.6')+D('M3.4 12 C7.4 2.4 13.4 11.6 15.8 4.4 M8.4 19.6 C12.4 13 17.4 20.4 20.6 12.2',1.5),
'track':L('M3 17.6 H21')+L('M4.6 11.6 C8 3 14 14.4 19.4 4.8','c',1.5)+''.join(sq(x,17.6,2,a=45,line=0) for x in(5.4,12,18.6)),
'variable-tag-field-layer':L('M3.8 5.2 A1.4 1.4 0 0 1 5.2 3.8 H11.6 L20.2 12.4 A1.4 1.4 0 0 1 20.2 14.4 L14.4 20.2 A1.4 1.4 0 0 1 12.4 20.2 L3.8 11.6 Z')+C(8.2,8.2,1.7),
'volume-object-field-layer':L(PIX)+B(9.6,9.6,4.8,4.8,.6),
'time-field-layer':L('M6 3.4 H18 M6 20.6 H18 M7.4 3.4 V6.8 C7.4 9.8 12 10.6 12 12 C12 13.4 7.4 14.2 7.4 17.2 V20.6 M16.6 3.4 V6.8 C16.6 9.8 12 10.6 12 12 C12 13.4 16.6 14.2 16.6 17.2 V20.6')+S('M9.8 18.6 C9.8 17 11 16.4 12 15.8 C13 16.4 14.2 17 14.2 18.6 Z','c',.6),
'decay':L('M3.8 3.4 V20.2 H20.8','c',1.5)+L('M7 5 C8 12.4 12 16 19.8 16.6'),
'range-map':L('M5 3.8 V20.2 M19 8.6 V15.4','c',2.6)+D('M8.4 4.8 L15.8 9 M8.4 19.2 L15.8 15',1.6),
'clamp':L('M3 6 H21 M3 18 H21')+L('M3.4 14.8 C5 11.4 6 9.4 7.6 9.4 H10 C12.6 9.4 11.4 14.6 14 14.6 H16.4 C18 14.6 19 12.6 20.6 9.2'),
'colorizer':B(3,6,5.4,7,.8)+B(9.3,6,5.4,7,.8,'t')+B(15.6,6,5.4,7,.8,'u')+''.join(S(f'M{x} 15.8 L{f(x+1.9)} 19 H{f(x-1.9)} Z','c',1) for x in(5.7,12,18.3)),
'freeze':''.join(f'<g transform="rotate({a} 12 12)">'+L('M12 12 V3 M9.6 4.6 L12 7 L14.4 4.6')+'</g>' for a in range(0,360,60)),
'color-filter':C(12,8.4,5.2,'c',SW)+C(8.4,14.8,5.2,'c',SW)+C(15.6,14.8,5.2,'c',SW),
'formula':FX,
'invert':C(12,12,8.8,'c',SW)+S('M12 5.4 A6.6 6.6 0 0 1 12 18.6 Z','c',.8),
'curve':B(3.4,3.4,17.2,17.2,1.8,'c',1.5)+L('M6.8 17.2 C13 17.2 11 6.8 17.2 6.8')+C(6.8,17.2,1.7)+C(17.2,6.8,1.7),
'noise-remap':L('M3 13 L5.2 8.4 L7.4 15.4 L9.6 5 L12 18.6 L14.4 7.2 L16.6 15 L18.8 9.6 L21 12.6'),
'python':L('M4.4 6.4 L10.4 12 L4.4 17.6 M12.8 17.6 H20','c',2),
'quantize':L('M3.4 19.4 H8.2 V14.4 H12.8 V9.4 H17.4 V4.6 H20.8')+D('M3.6 14 L13.4 3.6',1.5),
'remap':L('M3.4 7.4 H20.6 M3.4 16.6 H20.6','c',1.6)+C(8.2,7.4,2.8)+C(15.8,16.6,2.8),
'delay':L('M2.8 12 C4.4 -1.4 6.2 1 7.8 12 C9 20.6 10.4 20 11.6 12 C12.6 6.4 13.8 7 14.8 12 C15.6 15.6 16.6 15 17.4 12 C18 10.4 19 11 19.6 12 H21.2'),
}
# nhóm màu theo loại mục
GROUP={'primitive':'blue','spline':'blue','generator':'green','deformer':'purple','effector':'purple','field':'pink'}
TYPE={'primitive':'cube-object','spline':'spline','generator':'cloner-object','deformer':'bend-object','effector':'plain','field':'spherical-field'}
