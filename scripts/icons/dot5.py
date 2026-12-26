"""Đợt 5: icon dùng chung cho node, XPresso, vật liệu, texture, AOV, render, bài đọc. MAP: (loại, nguồn, nhóm con cuối của đường dẫn) → hình."""
from dot4 import *
NO=lambda g:B(4.6,3.6,14.8,16.8,2.4,'c',SW)+C(4.6,12,2)+C(19.4,12,2)+g   # khung node: hai cổng nối, hình bên trong
CHK=lambda x,y,s,n=3:''.join(B(x+i*s,y+j*s,s,s,.1) for i in range(n) for j in range(n) if (i+j)%2==0)
SW3=ln('M9 9.6 H15.4 M13.4 7.6 L15.6 9.6 L13.4 11.6 M15 14.6 H8.6 M10.6 12.6 L8.4 14.6 L10.6 16.6',1.5)
TX=lambda g:B(3.4,3.4,17.2,17.2,2.4,'c',SW)+g                              # khung texture: vuông
G={
's-node-construct':NO(PLUS(12,12,3.4)),
's-node-mesh':NO(ln('M12 7.4 L16 9.7 V14.3 L12 16.6 L8 14.3 V9.7 Z M8 9.7 L12 12 L16 9.7 M12 12 V16.6',1.4)),
's-node-spline':NO(ln('M8.6 15.6 C10 7.6 14 16.4 15.4 8.4',1.7)+C(8.6,15.6,1.3)+C(15.4,8.4,1.3)),
's-node-modifier':NO(ln('M8.4 16.4 C8.4 11.6 11 8 15.8 7.6 V11 C13 11.2 11.8 13.4 11.8 16.4 Z',1.6)),
's-node-generator':NO(B(8.2,12.4,3.8,3.8,.6)+B(10.6,10,3.8,3.8,.6,'t')+B(13,7.6,3.8,3.8,.6,'u')),
's-node-selection':NO(D('M8.4 8 H15.6 V16 H8.4 Z',1.5)+C(12,12,1.6)),
's-node-geoutil':NO(ln('M8.4 9.4 H15.6 M8.4 14.6 H15.6',1.4)+C(13.6,9.4,1.6)+C(10.4,14.6,1.6)),
's-node-distribution':NO(''.join(C(8.8+x*3.2,8.8+y*3.2,1.1) for x in range(3) for y in range(3))),
's-node-math':NO(ln('M8 9 H11 M9.5 7.5 V10.5 M13.4 9 H16.4 M8.4 13.8 L10.8 16.2 M10.8 13.8 L8.4 16.2 M13.4 14.2 H16.4 M13.4 16 H16.4',1.4)),
's-node-color':NO(C(12,9.2,2.5)+C(9.6,14.2,2.5,'t')+C(14.4,14.2,2.5,'u')),
's-node-convert':NO(SW3),
's-node-data':NO(ln('M10 7.4 H8.4 V16.6 H10 M14 7.4 H15.6 V16.6 H14',1.6)+dots(((12,9.4),(12,12),(12,14.6)),1)),
's-node-flow':NO(ln('M8.6 12 H11 L14.6 8.4 M11 12 L14.6 15.6',1.6)+C(8.8,12,1.2)+C(15,8.2,1.4)+C(15,15.8,1.4)),
's-node-string':NO(ln('M8.6 16 L12 7.8 L15.4 16 M9.8 13.2 H14.2',1.7)),
's-node-info':NO(ln('M12 11 V16',2)+C(12,7.9,1.2)),
's-node-utility':NO(dots(((8.8,12),(12,12),(15.2,12)),1.2)),
's-node-matgen':NO(CHK(8.2,8.2,2.55)),
's-node-context':NO(ln('M12 16.8 C9.8 14.2 8.8 12.6 8.8 11 A3.2 3.2 0 0 1 15.2 11 C15.2 12.6 14.2 14.2 12 16.8 Z',1.5)+C(12,11,.9)),
's-node-2d':NO(ln('M8 15.6 L10.6 11.6 L12.6 14 L13.8 12.8 L16 15.6 Z',1.4)+C(14.6,9,1.1)),
's-node-test':NO(ln('M10.4 7.4 H13.6 M11 7.4 V10.4 L8.6 15 A.9 .9 0 0 0 9.4 16.4 H14.6 A.9 .9 0 0 0 15.4 15 L13 10.4 V7.4',1.5)),
's-node-surface':NO(C(12,12,4,'c',1.5)+S('M14.2 9.4 A3.4 3.4 0 0 1 9.4 14.2 C12.4 14 14 12.2 14.2 9.4 Z','c',.4)),
's-node-material':NO(C(12,12,4.2)),
's-node-logic':NO(ln('M8.8 10 H15.2 M8.8 14 H15.2',1.8)+ln('M13.8 7.8 L10.2 16.2',1.4)),
's-node-bool':NO(C(10.6,12,2.9,'c',1.5)+C(13.4,12,2.9,'c',1.5)),
's-node-script':NO(ln('M8.4 9.2 L11.2 12 L8.4 14.8 M12.6 15 H15.8',1.7)),
's-node-loop':NO(ln('M15.2 10.6 A3.6 3.6 0 0 0 8.8 10.4 M8.6 7.8 V10.6 H11.4 M8.8 13.4 A3.6 3.6 0 0 0 15.2 13.6 M15.4 16.2 V13.4 H12.6',1.5)),
's-xpresso':A2.TAG['xpresso-tag'],
's-xgroup':D('M3.4 3.4 H20.6 V20.6 H3.4 Z')+B(6.4,7,4.6,4,.8,'c',1.6)+B(13,13,4.6,4,.8,'c',1.6)+ln('M11 9 C13.4 9 10.6 15 13 15',1.5),
's-read':ln('M12 6.4 C9.6 4.6 6.4 4.4 3.4 5 V18.4 C6.4 17.8 9.6 18 12 19.8 C14.4 18 17.6 17.8 20.6 18.4 V5 C17.6 4.4 14.4 4.6 12 6.4 Z M12 6.4 V19.8')+ln('M6.4 9.2 L9 9.6 M6.4 12.6 L9 13 M17.6 9.2 L15 9.6 M17.6 12.6 L15 13',1.4),
's-render-set':CLAP(ln('M7 14.8 H17',1.6)+C(10.4,14.8,2.2)),
's-render-gi':ln('M3.4 4 V20 H20.6')+ln('M19 4 L4.6 11.4 L11 19 L17 11.4',1.6)+C(18.6,4.4,2)+C(17.4,11,1.4),
's-render-view':WIN(PLAY(12,14,2.8)),
's-render-kernel':B(6.4,6.4,11.2,11.2,1.6,'c',SW)+B(10,10,4,4,.6)+ln('M9.4 3.4 V6 M14.6 3.4 V6 M9.4 18 V20.6 M14.6 18 V20.6 M3.4 9.4 H6 M3.4 14.6 H6 M18 9.4 H20.6 M18 14.6 H20.6',1.6),
's-render-proxy':D('M12 3 L20 7.5 V16.5 L12 21 L4 16.5 V7.5 Z',1.7)+face([(12,7.4),(16.2,9.7),(12,12),(7.8,9.7)],.1)+face([(7.8,9.7),(12,12),(12,16.8),(7.8,14.4)],.1,'t')+face([(16.2,9.7),(12,12),(12,16.8),(16.2,14.4)],.1,'u'),
's-material':U('sphere'),
's-material-base':ln('M12 3.2 A8.8 8.8 0 1 0 20.8 12')+C(12,12,4.4)+ln('M15.6 3.9 A8.8 8.8 0 0 1 20.1 8.4',2.4),
's-tex-pattern':TX(CHK(6.6,6.6,3.6)),
's-tex-image':TX(ln('M4 17 L9 11 L12.4 15 L15 12.4 L20 17.4',1.6)+C(15.4,8.2,1.5)),
's-tex-noise':TX(ln('M6.4 9 C8 6 10 11 12.4 8.4 C14 6.6 16 7 17.6 8.4 M6.4 13 C8.4 10 10.4 15 13 12.4 C14.8 10.8 16.4 11.4 17.6 12.6 M6.4 17 C8.4 14 10.4 19 13 16.4 C14.8 14.8 16.4 15.4 17.6 16.6',1.6)),
's-tex-gradient':TX(B(6.4,6.4,3.8,11.2,.4)+B(10.2,6.4,3.6,11.2,0,'t')+B(13.8,6.4,3.8,11.2,.4,'u')),
's-tex-util':TX(ln('M6 14 H8.4 C10.4 14 9.8 8.4 12 8.4 C14.2 8.4 13.6 14 15.6 14 H18')+ln('M7.4 17.4 H16.6',1.4)),
's-tex-attr':TX(ln('M7 16.6 L12 7.6 L17 16.6 Z',1.5)+dots(((7,16.6),(12,7.6),(17,16.6)),1.8)),
's-tex-color':TX(C(12,9.2,3.2)+C(9,14.4,3.2,'t')+C(15,14.4,3.2,'u')),
's-tex-math':TX(ln('M7 9 H11 M9 7 V11 M13.6 9 H17.4 M7.4 14 L10.6 17.2 M10.6 14 L7.4 17.2 M13.6 14.4 H17.4 M13.6 16.8 H17.4',1.6)),
's-tex-env':TX(ln('M6 15.6 A6 6 0 0 1 18 15.6 Z',1.6)+ln('M12 6.2 V7',1.6)),
's-tex-options':TX(ln('M6.6 9 H17.4 M6.6 15 H17.4',1.5)+C(14.4,9,2)+C(9.6,15,2)),
's-tex-map':TX(ln('M6.8 17 C13 17.2 11 6.8 17.2 7',1.7)+C(6.8,17,1.5)+C(17.2,7,1.5)),
's-tex-channel':ln('M9.4 3.4 H20.6 V14.6',1.7)+ln('M6.4 6.4 H17.6 V17.6',1.7)+B(3.4,9.4,11.2,11.2,1.4),
's-tex-disp':TX('')+S('M5.4 17.6 V14.6 C7.4 14.6 7.4 9 9.6 9 C11.6 9 11.4 12 13 12 C14.6 12 14.4 7 16 7 C17.6 7 17.4 11 18.6 12 V17.6 Z','c',.6),
's-volume':S('M7 18.8 A4.4 4.4 0 0 1 6.6 10 A5.8 5.8 0 0 1 17.6 8.8 A5 5 0 0 1 17.2 18.8 Z'),
's-medium':B(3.4,3.4,17.2,17.2,2,'t')+dots(((8,8.4),(14,7.4),(11.4,12),(16.6,12.4),(7.4,15.6),(13.6,16.8)),1.7),
's-aov':S('M12 2.8 L20.6 7 L12 11.2 L3.4 7 Z')+ln('M3.4 11.8 L12 16 L20.6 11.8 M3.4 16.4 L12 20.6 L20.6 16.4'),
's-scene':CUBE+S('M4.6 8.6 L11.4 12.4 V20 L4.6 16.2 Z','t',.4),
}
R,O,K='rs','oc','c4d'
MAP={('node',K,a):'s-node-'+b for a,b in {'Asset Construction':'construct','Geo Mesh':'mesh','Geo Spline':'spline','Geo Modifier':'modifier','Geo Generator':'generator','Geo Selection':'selection','Geometry Utility':'geoutil','Distribution':'distribution','Math':'math','Color':'color','Conversion':'convert','Data Structures':'data','Flow Control':'flow','String':'string','Info':'info','Utility':'utility','Material Generator':'matgen','Context':'context','2D':'2d','Experimental':'test','Surface':'surface','Material':'material'}.items()}
MAP.update({('xpresso',K,a):b for a,b in {'XPresso':'s-xpresso','XPresso Editor':'s-xpresso','General':'s-node-utility','Boole (Group)':'s-node-bool','Calculate (Group)':'s-node-math','Script (Group)':'s-node-script','Logic (Group)':'s-node-logic','Iterator (Group)':'s-node-loop','XPresso Nodes':'s-xgroup','Adapter (Group)':'s-node-convert'}.items()})
MAP.update({('render',R,'Redshift Render Options'):'s-render-set',('render',R,'Global Illumination'):'s-render-gi',('render',R,'Redshift Proxies'):'s-render-proxy',('render',R,'Render View'):'s-render-view',('render',O,'Render Kernels'):'s-render-kernel',('render',O,'Octane Render'):'s-render-view',
('material',R,'Material Shaders'):'s-material',('material',O,'Material Types'):'s-material',('material',O,'Octane Material'):'s-material-base',
('texture',R,'Texture Shaders'):'s-tex-pattern',('texture',R,'Utility Shaders'):'s-tex-util',('texture',R,'Attributes Shaders'):'s-tex-attr',('texture',R,'Color Shaders'):'s-tex-color',('texture',R,'Math Shaders'):'s-tex-math',('texture',R,'Environment Shaders'):'s-tex-env',('texture',R,'Texture Topics'):'s-tex-options',
('texture',O,'Textures'):'s-tex-image',('texture',O,'Generators'):'s-tex-noise',('texture',O,'Mappings'):'s-tex-map',('texture',O,'Utilities'):'s-tex-channel',('texture',O,'Displacement'):'s-tex-disp',('texture',O,'Cinema 4D Textures'):'s-tex-gradient',
('volume',R,'Volume Topics'):'s-volume',('volume',O,'Volume Objects'):'s-volume',('volume',O,'Using Mediums'):'s-medium',('aov',R,'AOV Topics'):'s-aov',('aov',O,'AOVs and Compositing'):'s-aov',('scene',R,'Redshift Objects'):'s-scene',('scene',O,'Octane Objects'):'s-scene'})
def sym(r): return 's-read' if r[2]=='read' else MAP.get((r[2],r[1],r[4].split(' › ')[-1]))
GROUP={'node':'gray','xpresso':'purple','scene':'gray','material':'gray','texture':'gray','volume':'green','render':'gray','aov':'gray','read':'gray'}
TYPE={'node':'s-node-flow','xpresso':'s-xpresso','scene':'s-scene','material':'s-material','texture':'s-tex-pattern','volume':'s-volume','render':'s-render-set','aov':'s-aov','read':'s-read'}
# node dựng hình mang màu của vật cùng loại ngoài khung nhìn
TONE={'s-node-mesh':'blue','s-node-spline':'blue','s-node-modifier':'purple','s-node-generator':'green','s-node-distribution':'green','s-tex-env':'yellow'}
