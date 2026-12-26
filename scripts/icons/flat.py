"""Bộ icon phẳng của Hub. Lưới 24. c = màu nhóm, t = cùng màu nhạt hơn, n = ghi (nền sáng) / trắng (nền tối). Nét 1.8, đầu tròn."""
import math
f=lambda v:('%.2f'%v).rstrip('0').rstrip('.')
SW=1.8
def L(d,k='c',w=SW,o=''): return f'<path d="{d}" fill="none" stroke="var(--{k})" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"{o}/>'
def S(d,k='c',r=1.2): return f'<path d="{d}" fill="var(--{k})" stroke="var(--{k})" stroke-width="{r}" stroke-linejoin="round" fill-rule="evenodd"/>'
def C(x,y,r,k='c',line=0): return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" '+(f'fill="none" stroke="var(--{k})" stroke-width="{line}"/>' if line else f'fill="var(--{k})"/>')
def B(x,y,w,h,r=1,k='c',line=0,o=''): return f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="{r}" '+(f'fill="none" stroke="var(--{k})" stroke-width="{line}" stroke-linejoin="round"{o}/>' if line else f'fill="var(--{k})"{o}/>')
P=lambda q:'M'+' L'.join(f(x)+' '+f(y) for x,y in q)
def bend():
    A=math.radians(88);cx=20.6;cy=20.4;s=''
    p=lambda r,a:(cx-r*math.cos(a),cy-r*math.sin(a))
    a,b=16.4,9.6; e=lambda r,q:' '.join(map(f,p(r,q)))
    s+=L(f'M{e(b,0)} L{e(a,0)} A{a} {a} 0 0 1 {e(a,A)} L{e(b,A)} A{b} {b} 0 0 0 {e(b,0)} Z')
    for q in(A/3,2*A/3): s+=L(f'M{e(b,q)} L{e(a,q)}','c',1.4)
    return s
def twist():
    n=80; g=lambda ph:[(12+5.6*math.cos(ph+math.pi*2*i/n),20.4-16.8*i/n) for i in range(n+1)]
    a,b=g(0),g(math.pi); q=n//4; w=5
    return L(P(a[:3*q-w]))+L(P(a[3*q+w:]))+L(P(b[:q-w]))+L(P(b[q+w:]))+L('M6.4 20.4 H17.6 M6.4 3.6 H17.6 M7.4 12 H16.6')
def helix():
    n=150;q=[]
    for i in range(n+1): t=i/n*2.5*2*math.pi+math.pi*.75; q.append((12+7.2*math.cos(t),17.6-11.2*i/n+3.5*math.sin(t)))
    return L(P(q))
def extrude():  # tiết diện chữ L kéo chéo ra sau; mặt trên nhạt vừa, mặt bên nhạt hơn
    F=[(3.4,9.6),(8.2,9.6),(8.2,15.4),(14.6,15.4),(14.6,20.6),(3.4,20.6)]; dx,dy=6,-6
    q=lambda i,j,k:S(P([F[i],F[j],(F[j][0]+dx,F[j][1]+dy),(F[i][0]+dx,F[i][1]+dy)])+' Z',k,.5)
    return q(1,2,'u')+q(3,4,'u')+q(0,1,'t')+q(2,3,'t')+S(P(F)+' Z','c',.9)
def sphere():
    p=lambda r,d:f'{f(12+r*math.cos(math.radians(d)))} {f(12+r*math.sin(math.radians(d)))}'
    return f'<path fill-rule="evenodd" fill="var(--c)" d="M12 2.2 A9.8 9.8 0 1 0 12 21.8 A9.8 9.8 0 1 0 12 2.2 Z M{p(6.9,188)} A6.9 6.9 0 0 1 {p(6.9,262)} A1 1 0 0 1 {p(4.9,262)} A4.9 4.9 0 0 0 {p(4.9,188)} A1 1 0 0 1 {p(6.9,188)} Z"/>'
ICONS={ # khóa: (tên, nghĩa, nhóm, hình)
'cube':('Cube','Khối hộp','blue',S('M12 2.9 L19.9 7.2 L12 11.5 L4.1 7.2 Z')+S('M3.4 9.6 L10.9 13.7 V21.2 L3.4 17.1 Z')+S('M20.6 9.6 L13.1 13.7 V21.2 L20.6 17.1 Z')),
'sphere':('Sphere','Khối cầu','blue',sphere()),
'cylinder':('Cylinder','Khối trụ','blue','<ellipse cx="12" cy="5.4" rx="7.6" ry="3" fill="var(--c)"/>'+S('M5 8.8 C6.6 10.6 9.4 11.2 12 11.2 C14.6 11.2 17.4 10.6 19 8.8 V18.4 C19 20.2 15.8 21.4 12 21.4 C8.2 21.4 5 20.2 5 18.4 Z')),
'spline':('Spline','Đường cong','sp',L('M5 18.6 C8.6 5 15.4 19 19 5.4')+C(5,18.6,2.3)+C(19,5.4,2.3)),
'circle':('Circle','Hình tròn','sp',C(12,12,7.6,'c',SW)+''.join(B(x-2,y-2,4,4,.9) for x,y in((12,4.4),(12,19.6),(4.4,12),(19.6,12)))),
'helix':('Helix','Đường xoắn ốc','sp',helix()),
'extrude':('Extrude','Đùn spline','green',extrude()),
'lathe':('Lathe','Tiện tròn','green',S('M11 3.4 H5 C5 8.8 7 11.8 10 12.6 V17 C7.8 17.4 6 18.4 6 20.6 H11 Z','t')+S('M13 3.4 H19 C19 8.8 17 11.8 14 12.6 V17 C16.2 17.4 18 18.4 18 20.6 H13 Z')),
'cloner':('Cloner','Nhân bản','green',B(3,12,9,9,1.8)+S('M7.6 9.4 V8.6 A.9 .9 0 0 1 8.5 7.7 H15.4 A.9 .9 0 0 1 16.3 8.6 V15.5 A.9 .9 0 0 1 15.4 16.4 H14.6 V11 A1.6 1.6 0 0 0 13 9.4 Z')+S('M12.4 4.9 V4.3 A.9 .9 0 0 1 13.3 3.4 H19.7 A.9 .9 0 0 1 20.6 4.3 V10.7 A.9 .9 0 0 1 19.7 11.6 H19.1 V6.5 A1.6 1.6 0 0 0 17.5 4.9 Z')),
'emitter':('Basic Emitter','Nguồn phát hạt','green',S('M8.2 17.6 H15.8 L18.4 21 H5.6 Z')+C(12,13.6,1.9)+C(7.4,10.6,1.6)+C(16.6,10.6,1.6)+C(12,7.6,1.5)+C(4.4,5.6,1.3)+C(19.6,5.6,1.3)+C(12,2.8,1.1)),
'bend':('Bend','Uốn cong','purple',bend()),
'twist':('Twist','Xoắn','purple',twist()),
'bulge':('Bulge','Phình, thắt','purple',L('M8 3.4 H16 C20.4 8.8 20.4 15.2 16 20.6 H8 C3.6 15.2 3.6 8.8 8 3.4 Z')+L('M9 12 H15 M10.4 9.8 L8.2 12 L10.4 14.2 M13.6 9.8 L15.8 12 L13.6 14.2')),
'random':('Random','Ngẫu nhiên','purple',''.join(B(x-r,y-r,2*r,2*r,.9,'c',SW,f' transform="rotate({a} {x} {y})"') for x,y,r,a in((7,7.2,3.3,-14),(17.6,6,2.3,26),(6.4,17.6,2.3,20),(16.4,16.4,3.9,-10)))),
'rigid':('Rigid Body','Vật cứng rơi','purple',B(8.2,3.4,10,10,1.2,'c',SW,' transform="rotate(24 13.2 8.4)"')+L('M3.4 20.8 H20.6')+L('M4.6 6 V9.6 M4.6 13 V13.8','n')),
'cloth':('Cloth','Vải','purple',L('M4 4.4 H20 C18.6 9 21 13.4 19.6 18.6 C17 21.6 14.8 16.4 12 18.8 C9.2 21.2 7 16.2 4.4 18.8 C3 13.4 5.4 9 4 4.4 Z')+L('M9.6 4.8 C9.2 8.4 10.2 11.4 9.6 14.4 M14.6 4.8 C14.2 8.4 15.2 11.4 14.6 14.4','c',1.4)),
'gravity':('Gravity','Trọng lực','purple',C(12,5.6,2.9,'c',SW)+L('M12 11.4 V17 M9.2 14.4 L12 17.2 L14.8 14.4')+L('M4 20.8 H20','n')),
'spherical':('Spherical Field','Vùng hình cầu','pink',C(12,12,3)+f'<circle cx="12" cy="12" r="8.8" fill="none" stroke="var(--c)" stroke-width="{SW}" stroke-linecap="round" stroke-dasharray="3.2 3.71"/>'),
'linear':('Linear Field','Vùng theo hướng','pink',L('M4.4 4 V20')+L('M19.6 4 V20','c',SW,' stroke-dasharray=".2 3.95"')+L('M8.4 12 H15.4 M12.6 9.2 L15.4 12 L12.6 14.8')),
'rfield':('Random Field','Vùng ngẫu nhiên','pink',L('M12 3.2 C16.6 2.4 21.6 6.2 20.4 10.8 C19.6 13.8 21.4 17.4 17.4 19.8 C13.6 22 10.2 19.4 7.2 19.8 C3 20 2.4 15.4 3.8 12.2 C5.2 9 6.6 4.2 12 3.2 Z')+L('M12.6 8 C15.2 7.6 16.8 9.6 16 11.8 C15.4 13.8 15.6 15.8 12.8 15.8 C10.4 15.8 7.6 15.2 8 12.6 C8.4 10.2 10 8.4 12.6 8 Z')),
'area':('Area Light','Đèn tấm','yellow',B(4,3.6,16,4.8,1.2,'c',SW)+L('M12 12.2 V20.4 M7.4 12.2 L4.8 19.4 M16.6 12.2 L19.2 19.4')),
'camera':('Camera','Máy quay','yellow',B(3,10.6,12.4,9.4,1.6,'c',SW)+L('M15.4 14 L21 11 V19.6 L15.4 16.6')+C(6.2,6.4,2.4,'c',SW)+C(12.6,5.8,3,'c',SW)),
'sky':('Physical Sky','Trời và nắng','yellow',L('M6.6 16.6 A5.4 5.4 0 0 1 17.4 16.6')+L('M2.8 16.6 H21.2 M7.4 20.4 H16.6')+L('M12 4 V6.6 M4.8 7.6 L6.6 9.4 M19.2 7.6 L17.4 9.4')),
'loopcut':('Loop/Path Cut','Cắt vòng cạnh','orange',L('M10 4.4 H5.4 A1.2 1.2 0 0 0 4.2 5.6 V18.4 A1.2 1.2 0 0 0 5.4 19.6 H10 M14 4.4 H18.6 A1.2 1.2 0 0 1 19.8 5.6 V18.4 A1.2 1.2 0 0 1 18.6 19.6 H14','n')+L('M12 6 V18')+C(12,4.4,2.2)+C(12,19.6,2.2)),
'bevel':('Bevel','Bo cạnh','orange',L('M4 20 V16 M20 4 H16','n')+L('M4 16 A12 12 0 0 1 16 4')+C(4,16,2.2)+C(16,4,2.2)+L('M4 8.4 V4 H8.4','n',SW,' stroke-dasharray=".2 3.6"')),
'extool':('Extrude','Đùn mặt','orange',B(7.4,8.6,9.2,5,1)+L('M12 6.6 V2.8 M9.8 4.6 L12 2.6 L14.2 4.6')+L('M4.8 13.6 H3.6 V20.6 H20.4 V13.6 H19.2','n')),
'objman':('Object Manager','Danh sách vật','gray',B(3.4,4,17.2,16,2,'c',SW)+L('M3.4 8.6 H20.6','c',1.4)+L('M7.4 12.2 H7.5 M10.4 12.2 H16.6 M7.4 16 H7.5 M10.4 16 H14.6')),
'attr':('Attribute Manager','Bảng thông số','gray',L('M4 6.6 H20 M4 12 H20 M4 17.4 H20','c',1.6)+C(15.6,6.6,2.4)+C(8,12,2.4)+C(13,17.4,2.4)),
'queue':('Render Queue','Hàng chờ render','gray',L('M4 5.6 H20 M4 10.6 H10.4 M4 15.6 H10.4')+S('M14 11 L20.4 15.2 L14 19.4 Z')),
}
GRP=[('blue','Khối cơ bản','Solid, xanh lơ'),('sp','Spline','Line, xanh lơ'),('green','Generator, Cloner, nguồn phát hạt','Solid, xanh lá'),('purple1','Deformer, Effector','Line, tím xanh'),('purple2','Tag mô phỏng, lực','Line, tím xanh'),('pink','Field','Line, tím hồng'),('yellow','Đèn, camera, môi trường','Line, vàng'),('orange','Công cụ dựng hình','Solid và Line, cam'),('gray','Cửa sổ, lệnh chung','Line, xám')]
SIM={'rigid','cloth','gravity'}
def members(g): return [k for k,v in ICONS.items() if (v[2]=='purple' and (k in SIM)==(g=='purple2')) ] if g.startswith('purple') else [k for k,v in ICONS.items() if v[2]==g]
PAL={'red':('#d23c3c','#f47c74'),'blue':('#1f94cc','#62c3ee'),'sp':('#1f94cc','#62c3ee'),'green':('#2a9d4e','#63d681'),'purple':('#625bd6','#9a96f5'),'pink':('#b552c2','#dc97e4'),'yellow':('#b88400','#f2c744'),'orange':('#d86f16','#f59f52'),'gray':('#6c6d77','#b4b5be')}
NEU=('#8d8e98','#ffffff'); CARD=('#ffffff','#1d1d21')
mx=lambda a,b,t:'#'+''.join('%02x'%round(int(a[i:i+2],16)*t+int(b[i:i+2],16)*(1-t)) for i in(1,3,5))
def tint(k,d): return mx(PAL[ICONS[k][2]][d],CARD[d],.11 if not d else .17)
def svg(k,size,d=0,extra=''):
    c=PAL[ICONS[k][2]][d]; b=ICONS[k][3].replace('var(--c)',c).replace('var(--t)',mx(c,CARD[d],.5)).replace('var(--u)',mx(c,CARD[d],.3)).replace('var(--n)',NEU[d])
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="{size}" height="{size}"{extra}>{b}</svg>'
