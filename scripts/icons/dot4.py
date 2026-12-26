"""Đợt 4: cửa sổ và lệnh chung, hoạt hình, nhân vật, bám cảnh quay, Sketch and Toon. Màu theo Cinema 4D 2027 (xem ngày 26/12/2026). Khóa bỏ tiền tố c4d-."""
from dot3 import *
KEY=lambda x,y,s=2,line=0:sq(x,y,s,a=45,line=line)
PLAY=lambda x,y,s=4,fill=1:(S(f'M{f(x-s*.7)} {f(y-s)} L{f(x+s*.9)} {f(y)} L{f(x-s*.7)} {f(y+s)} Z','c',1.2) if fill else ln(f'M{f(x-s*.7)} {f(y-s)} L{f(x+s*.9)} {f(y)} L{f(x-s*.7)} {f(y+s)} Z'))
BACK=lambda x,y,s=4,fill=1:rot3(PLAY(x,y,s,fill),180,x,y)
PLUS=lambda x,y,s=3.2:ln(f'M{x} {y-s} V{y+s} M{x-s} {y} H{x+s}',2)
def BONE(x,y,X,Y,w=2.3,r=2.4,k='c'):
    a=math.atan2(Y-y,X-x); nx,ny=-sin(a)*w,cos(a)*w; d=r+1.6; bx,by=x+cos(a)*d,y+sin(a)*d
    return L(f'M{f(x-r)} {f(y)} A{r} {r} 0 1 0 {f(x+r)} {f(y)} A{r} {r} 0 1 0 {f(x-r)} {f(y)} Z',k,1.7)+S(P([(bx+nx,by+ny),(X,Y),(bx-nx,by-ny)])+' Z',k,1.2)
KET=lambda x=12,y=12,s=1:C(x,y-5.6*s,2.4*s,'c',SW)+S(P([(x-4.4*s,y-2.4*s),(x+4.4*s,y-2.4*s),(x+6.8*s,y+7.4*s),(x-6.8*s,y+7.4*s)])+' Z')
CLAP=lambda g:ln('M3.6 9.4 H20.4 V18.8 A1.4 1.4 0 0 1 19 20.2 H5 A1.4 1.4 0 0 1 3.6 18.8 Z M3.6 9.4 V5.4 H20.4 V9.4 M8.6 5.4 L6.8 9.2 M13.4 5.4 L11.6 9.2 M18 5.4 L16.4 9.2',1.7)+g
IMG=lambda x,y,w,h:B(x,y,w,h,1.4,'c',SW)+ln(f'M{f(x+.8)} {f(y+h*.78)} L{f(x+w*.34)} {f(y+h*.42)} L{f(x+w*.58)} {f(y+h*.68)} L{f(x+w*.74)} {f(y+h*.54)} L{f(x+w-.8)} {f(y+h*.8)}',1.5)
FLOP=lambda x,y,s=1:ln(f'M{f(x)} {f(y)} H{f(x+6*s)} L{f(x+8*s)} {f(y+2*s)} V{f(y+8*s)} H{f(x)} Z M{f(x+2*s)} {f(y+8*s)} V{f(y+5*s)} H{f(x+6*s)} V{f(y+8*s)}',1.6)
X=lambda x,y,s=2.6:ln(f'M{x-s} {y-s} L{x+s} {y+s} M{x+s} {y-s} L{x-s} {y+s}',2)
SWAP=ln('M4 8.4 H19 M15.6 5 L19.2 8.4 L15.6 11.8 M20 15.6 H5 M8.4 12.2 L4.8 15.6 L8.4 19')
REF=lambda s=1:ln('M19.6 9.4 A8.2 8.2 0 0 0 4.8 8.2 M4.4 4 V8.6 H9 M4.4 14.6 A8.2 8.2 0 0 0 19.2 15.8 M19.6 20 V15.4 H15')
WALK=C(13.4,4.4,2.3)+ln('M12.6 8.6 L11.4 14 M12.6 9 L8 10.8 L7 14 M12.8 9.4 L16 12 L18.6 11.4 M11.4 14 L14.8 16.4 L15.2 21 M11.4 14 L9.6 17.6 L5.8 20.4',2.3)
BODY=C(12,4.8,2.6)+ln('M12 10 V14.4',4.4)+ln('M5 12 L10 9.8 M19 12 L14 9.8 M11 15 L9.4 21 M13 15 L14.6 21',2.3)
MANAGE={
'object-manager':ln('M5 4.6 V17.6 H9.4 M5 11 H9.4',1.6)+B(3,3,4,4,.8)+B(10,8.6,10.6,4.6,1,'c',SW)+B(10,15.4,10.6,4.6,1,'c',SW)+ln('M10 5 H18',SW),
'merge-objects':FILE+ln('M2.6 14.4 H11.4 M8.4 11 L11.8 14.4 L8.4 17.8',2),
'save-selected-objects-as':D('M3.4 3.4 H13 V13 H3.4 Z')+B(6.2,6.2,4,4,.6)+FLOP(12,12.4,1.05),
'layer-manager':lay(''),'attribute-manager':U('attr'),'render-queue':U('queue'),
'modeling-settings':'<g transform="translate(-.6 -1.6) scale(.74)">'+L('M12 3 L20 7.5 V16.5 L12 21 L4 16.5 V7.5 Z M4 7.5 L12 12 L20 7.5 M12 12 V21','c',2.4)+'</g>'+ln('M4 19.6 H20.6 M17.6 4 V13.6',1.6)+C(10,19.6,2)+C(17.6,8,2),
'viewport-settings':FRAME+ln('M7.4 8 V15.4 H12.6',1.7)+ln('M15.6 8 V16',1.6)+C(15.6,11,1.9),
'user-data':ln('M3.4 6.6 H20.6 M3.4 13 H20.6 M3.4 19.4 H11',1.6)+C(14.6,6.6,2.2)+C(8.4,13,2.2)+PLUS(17.4,18.6,2.8),
'coordinate-manager':''.join(B(8.6,y,12,4.2,.9,'c',1.6) for y in(3.6,9.9,16.2))+ln('M3.4 4.4 L5.8 7 M5.8 4.4 L3.4 7 M3.4 10.7 L4.6 12 L5.8 10.7 M4.6 12 V13.6 M3.4 17 H5.8 L3.4 19.6 H5.8',1.5),
'material-manager':C(7.4,7.4,4,'c',SW)+C(16.6,7.4,4)+C(7.4,16.6,4)+C(16.6,16.6,4,'c',SW),
'structure-manager':B(3.4,4,17.2,16,1.6,'c',SW)+ln('M3.4 9 H20.6 M3.4 14.4 H20.6 M9 4 V20 M14.8 4 V20',1.5),
'take-manager':ln('M8 3.6 H20.6 V13',1.7)+ln('M5.6 6.6 H17.6 V16',1.7)+B(3,9.8,11.8,10.4,1.4,'c',SW)+PLAY(8.7,15,2.6),
'projection-man':cam(2.6,8.8,6.4,6.2)+D('M14.6 9.4 L19 5 M14.6 14.6 L19 19',1.6)+ln('M20.6 3.6 V20.4',2.4),
'picture-viewer':WIN(ln('M4 18 L9 12.4 L12.4 16 L15 13.6 L20 18',1.6)+C(15.6,11.2,1.2)),
'asset-browser':ln('M3.4 20.4 H20.6')+B(4.4,4.4,3.8,13,.6,'c',SW)+B(10,7.4,3.8,10,.6)+rot3(B(15.4,5.6,3.6,12,.6,'c',SW),-10,17,12),
'ai-search-asset-browser':C(10,11,6,'c',SW)+ln('M14.4 15.4 L20 21',2.4)+spark(18.2,5.4,3.8),
'project-asset-inspector':FILE+ln('M12 11 V14.6',2)+C(12,17.6,1.2),
'export':ln('M9 9 H5.4 A1.6 1.6 0 0 0 3.8 10.6 V19 A1.6 1.6 0 0 0 5.4 20.6 H18.6 A1.6 1.6 0 0 0 20.2 19 V10.6 A1.6 1.6 0 0 0 18.6 9 H15')+arrow(12,15.4,12,3.4,3.4),
'scene-info':C(12,12,8.8,'c',SW)+ln('M12 11.2 V16.6 M10.4 11.2 H12',2)+C(12,7.6,1.3),
'render-view-viewport':FRAME+PLAY(12,12,3.8),
'render-region':D('M3.4 4 H20.6 V20 H3.4 Z')+PLAY(12,12,3.8),
'render-selection':D('M3.4 3.6 H18.6 V16 H3.4 Z')+PLAY(9.6,9.8,3)+CUR(13.6,12.6),
'render-to-picture-viewer':CLAP(PLAY(12,14.8,2.9)),
'redshift-aov-manager':lay('')[:0]+ln('M12 2.8 L20.6 6.8 L12 10.8 L3.4 6.8 Z M3.4 11.4 L12 15.4 L20.6 11.4')+ln('M4.4 19.4 H19.6',1.6)+C(15,19.4,2),
'add-to-render-queue':ln('M4 5.6 H20 M4 10.6 H12 M4 15.6 H10',1.8)+PLUS(17,16,3.6),
'interactive-render-region':ln('M6 5 H18 M19 6 V18 M18 19 H6 M5 18 V6',1.6)+''.join(B(x-1.9,y-1.9,3.8,3.8,.6) for x in(5,19) for y in(5,19))+PLAY(12,12,2.8),
'render-settings':CLAP(ln('M7 14.8 H17',1.6)+C(13.4,14.8,2.2)),
'viewport-renderer':B(3,4,18,12.4,1.8,'c',SW)+ln('M8.4 20.4 H15.6 M12 16.4 V20.4')+PLAY(12,10.2,2.8),
'post-effects':IMG(3.4,7.6,13.2,12.6)+spark(17.8,6.4,4.4),
'node-space':B(3,3.6,6.4,5,1.1,'c',SW)+B(14.6,3.6,6.4,5,1.1)+B(14.6,15.4,6.4,5,1.1,'c',SW)+ln('M9.4 6.1 H14.6 M9.4 6.1 C12.6 6.1 11.4 17.9 14.6 17.9',1.6),
'lens-distortion-tool':ln('M4.4 5 C9 7.4 15 7.4 19.6 5 C17.4 9.4 17.4 14.6 19.6 19 C15 16.6 9 16.6 4.4 19 C6.6 14.6 6.6 9.4 4.4 5 Z M12 6.8 V17.2 M6 12 H18',1.7),
'console':WIN(ln('M7 11.4 L9.6 14 L7 16.6 M12 16.8 H16.6',1.8)),
'script-manager':FILE+ln('M10 11.6 L7.8 14 L10 16.4 M14 11.6 L16.2 14 L14 16.4',1.7),
'ae-live-link':B(3,3.6,9,7,1.2,'c',SW)+B(12,13.4,9,7,1.2,'c',SW)+ln('M15.6 5.4 H18 V9.6 M16 7.8 L18 9.9 L20 7.8 M8.4 18.6 H6 V14.4 M4 16.2 L6 14.1 L8 16.2',1.6),
'combine-scene':B(3.4,4,6,6,.8,'c',SW)+B(14.6,4,6,6,.8,'c',SW)+ln('M6.4 11.6 L10 15 M17.6 11.6 L14 15',1.6)+B(8,15,8,5.8,.8),
'substance':C(12,12,8.8,'c',SW)+ln('M4.2 9.6 C8 6.6 10 12.4 13.6 10.4 C16 9 17.6 8.4 20 9.2 M3.6 14.4 C7.4 11.6 9.6 17.4 13.4 15.2 C16 13.6 18 13.6 20.2 14.6',1.6),
'substance-connector':ln('M8.6 8.4 V4 M15.4 8.4 V4',2)+ln('M5.6 8.4 H18.4 V11.6 A6.4 5.6 0 0 1 5.6 11.6 Z M12 17.2 V21')+C(12,12,1.4),
'go-zbrush':S('M3 20 V13.6 C5.4 13.6 5 7.4 7.8 7.4 C10.6 7.4 10.2 13.6 12.6 13.6 V20 Z')+arrow(12,5,19.4,5,3)+B(15,11.6,6,8.4,.8,'c',SW)+ln('M15 15.8 H21 M18 11.6 V20',1.3),
'spatial-preview':ln('M4.6 7 C9 5.4 15 5.4 19.4 7 C21.6 8 21.6 15.4 19.4 16.8 C17 18.2 15 17.6 13.6 15.8 C12.6 14.6 11.4 14.6 10.4 15.8 C9 17.6 7 18.2 4.6 16.8 C2.4 15.4 2.4 8 4.6 7 Z'),
'customize':FRAME+ln('M3.4 9 H20.6 M9.4 9 V19.6 M9.4 14.4 H20.6',1.6),
'object-profiler':C(10.4,13.2,7,'c',SW)+ln('M10.4 9.4 V13.2 L13 15 M8.4 3.4 H12.4 M10.4 3.4 V6')+ln('M19 6 H21 M18.6 10 H21 M19.6 14 H21',1.7),
'task-manager':ln('M3.4 5.4 L5 7 L8 3.8 M11.4 5.6 H20.6 M11.4 12 H20.6 M11.4 18.4 H20.6')+''.join(C(5.6,y,1.7,'c',1.5) for y in(12,18.4)),
'staircases':S('M3 20.6 V16 H7.6 V11.6 H12.2 V7.2 H16.8 V3 H21 V20.6 Z'),
'fold-my-design':S('M8 9.4 H16 V16.6 H8 Z')+S('M8 8 L6.4 3.4 H17.6 L16 8 Z','t')+S('M6.6 9.4 L2.8 7.4 V18.6 L6.6 16.6 Z','t')+S('M17.4 9.4 L21.2 7.4 V18.6 L17.4 16.6 Z','t')+S('M8 18 H16 L17 21 H7 Z','t'),
}
TL=lambda g:B(3,4,18,16,1.8,'c',SW)+ln('M3 8.4 H21 M7.5 4.6 V6.4 M12 4.6 V6.4 M16.5 4.6 V6.4',1.4)+g
ANIM={
'animation-palette':B(2.6,7,18.8,10,2,'c',SW)+PLAY(8,12,2.4)+KEY(15.6,12,2),
'timeline':TL(KEY(7.4,12,1.4)+KEY(14,12,1.4)+KEY(10.4,16.4,1.4)+KEY(17,16.4,1.4)),
'timeline-navigation':ln('M3.4 4.4 V19.6 M20.6 4.4 V19.6')+ln('M7 12 H17 M10 8.8 L6.8 12 L10 15.2 M14 8.8 L17.2 12 L14 15.2'),
'timeline-objects-area':B(3,4,18,16,1.8,'c',SW)+S('M4 5.6 H9.4 V18.4 H4 Z','c',1)+ln('M13 9 H18 M13 12.4 H18 M13 15.8 H16',1.5),
'timeline-ruler':ln('M3 6 H21 M4 6 V10 M8 6 V8.4 M16 6 V8.4 M20 6 V10',1.7)+ln('M12 7 V20.4')+S('M9 3.4 H15 V7 L12 10 L9 7 Z','c',.8),
'timeline-keys-area':''.join(KEY(x,y,1.7,l) for x,y,l in((5,6,0),(12,6,0),(19,6,1.4),(5,12,1.4),(12,12,0),(19,12,0),(5,18,0),(12,18,1.4),(19,18,0))),
'timeline-layers-palette':B(3,4,18,16,1.8,'c',SW)+''.join(B(6,y,3,2.4,.5,k)+ln(f'M11.6 {y+1.2} H18',1.5) for y,k in((7,'c'),(10.8,'t'),(14.6,'u'))),
'timeline-create-menu':WIN(PLUS(12,14.2,3)),
'timeline-edit-menu':WIN(ln('M8.4 17 L9 14.8 L14 9.9 L16 11.9 L10.8 17 Z',1.6)),
'timeline-filter-menu':WIN(ln('M7.6 11.2 H16.4 L13.2 14.4 V17.4 L10.8 16.4 V14.4 Z',1.5)),
'timeline-view-menu':WIN(C(11.4,13.4,2.7,'c',1.6)+ln('M13.6 15.6 L15.6 17.6',1.8)),
'timeline-frames-menu':WIN(ln('M7.4 11 V17.2 M10.5 11 V17.2 M13.6 11 V17.2 M16.7 11 V17.2',1.7)),
'timeline-functions-menu':WIN(ln('M13.6 10.8 C11.8 10.2 11.4 11.4 11.1 13 L10.4 16.4 C10.2 17.6 9.4 17.8 8.6 17.4 M9 13.4 H13 M14 14.2 L16.6 17.2 M16.6 14.2 L14 17.2',1.4)),
'timeline-keys-menu':WIN(KEY(9.4,14.2,1.8)+KEY(15,14.2,1.7,1.4)),
'timeline-f-curves-menu':WIN(ln('M7 17 C11 17 10 11.2 17 11.2',1.7)),
'timeline-marker-menu':WIN(ln('M9 18 V11 H15.6 L13.8 13.2 L15.6 15.4 H9',1.6)),
'timeline-bookmark-menu':WIN(S('M9.4 11 H14.6 V17.4 L12 15.4 L9.4 17.4 Z','c',.8)),
'motion-system':B(3,4,11,4.4,1.2)+B(7.6,9.8,11,4.4,1.2,'c',SW)+B(3,15.6,8,4.4,1.2,'c',SW)+B(13,15.6,8,4.4,1.2),
'play-mode':ln('M7 5.6 H16.4 A4.2 4.2 0 0 1 20.6 9.8 V12 M17 18.4 H7.6 A4.2 4.2 0 0 1 3.4 14.2 V12 M9.4 2.8 L6.6 5.6 L9.4 8.4 M14.6 15.6 L17.4 18.4 L14.6 21.2')+PLAY(12,12,2.2),
'play-forwards-play-backwards-stop':BACK(5.4,12,3.4)+PLAY(18.6,12,3.4)+ln('M10.4 8.4 V15.6 M13.6 8.4 V15.6',2),
'play-sound':ln('M3.2 9.6 H6.4 L11 5.6 V18.4 L6.4 14.4 H3.2 Z')+PLAY(17,12,3.4),
'goto-start-goto-end':ln('M3.4 6.6 V17.4 M20.6 6.6 V17.4',2.2)+BACK(8,12,3.6)+PLAY(16,12,3.6),
'goto-frame':PLAY(6.6,12,4.2)+B(13,6.4,8,11.2,1.2,'c',SW)+ln('M17 9.6 V14.4',1.7),
'goto-next-frame-goto-previous-frame':BACK(5.6,12,3.4,0)+ln('M12 5.6 V18.4',2.2)+PLAY(18.4,12,3.4,0),
'goto-next-key-goto-previous-key':BACK(5.2,12,3.2)+KEY(12,12,2.4)+PLAY(18.8,12,3.2),
'record-active-objects':C(12,12,8.8,'c',SW)+C(12,12,4.6),
'record-animated':C(9.4,9.4,6.2,'c',SW)+C(9.4,9.4,3)+ln('M12.6 20 C16.6 20 16 13 21 13'),
'record-hierarchy':C(7.6,7.6,4.8,'c',SW)+C(7.6,7.6,2.2)+ln('M7.6 15 V19 H13.4 M7.6 15.4 H13.4',1.6)+C(16.6,14,2)+C(16.6,19.4,2),
'delete-keys':KEY(8.6,8.6,3.6)+X(17,17,3),
'autokeying':C(12,12,8.8,'c',SW)+ln('M8.4 16.4 L12 7 L15.6 16.4 M9.8 13.4 H14.2'),
'keyframe-selection':D('M3.6 3.6 H20.4 V20.4 H3.6 Z')+KEY(12,12,3.2),
'tween-tool':KEY(4.8,8,2)+KEY(19.2,8,2)+KEY(12,8,2.6,SW)+ln('M4 17.6 H20')+C(12,17.6,2.5),
'record-position-scale-rotation':arrow(6.8,10.6,6.8,2.8,2.4)+arrow(6.8,10.6,3,10.6,0.1,0.01)+B(13.6,3.6,6.8,6.8,.8,'c',SW)+ln('M15.8 16 A4.4 4.4 0 1 0 16.4 18.4 M16.6 13 V16.4 H13.2')+ln('M6.8 13.4 V13.5',.01),
'playback-frame-rate':ln('M4.4 18 A9 9 0 1 1 19.6 18')+ln('M12 13 L16.4 8.2',2)+C(12,13.2,2)+ln('M5.6 13 H6.4 M12 6.6 V7.2 M17.6 13 H18.4',1.6),
'show-tracks':B(3,4,18,16,1.8,'c',SW)+ln('M6 16 C10 16 10 8.4 18 8.4',1.6)+KEY(7,15.6,1.4)+KEY(16.8,8.6,1.4),
'make-preview':B(3,4.4,18,15.2,1.8,'c',SW)+ln('M7 4.4 V19.6 M17 4.4 V19.6 M3 9.4 H7 M3 14.6 H7 M17 9.4 H21 M17 14.6 H21',1.4)+PLAY(12,12,2.6),
'cappuccino-tool':ln('M9 8.6 A4.4 4.4 0 0 1 17.8 8.6 V11.6 A4.4 4.4 0 0 1 9 11.6 Z M13.4 4.4 V8.4',1.7)+D('M4 6 C3 14 6 20.6 19.6 20',1.9),
'add-animation-layer':B(3,4,14,4.4,1.2)+B(3,10,9.4,4.4,1.2,'c',SW)+B(3,16,7,4.4,1.2,'c',SW)+PLUS(17.4,16,3.6),
'add-motion-clip':B(3,5,17,7.6,1.4,'c',SW)+KEY(8,8.8,1.4)+KEY(14.6,8.8,1.4)+PLUS(17.2,17.6,3)+ln('M3.4 17 H10.6',1.7),
'add-empty-motion-layer':D('M3.4 5 H20.4 V12.4 H3.4 Z')+PLUS(17.2,17.6,3)+ln('M3.4 17 H10.6',1.7),
'pivot':arrow(8.4,15.6,8.4,4,2.8)+arrow(8.4,15.6,20,15.6,2.8)+arrow(8.4,15.6,3.6,20.4,2.6)+C(8.4,15.6,2.2)+KEY(16.4,7.4,2.2),
'auto-redraw':REF()+C(12,12,2.6),
}
ANIM['record-position-scale-rotation']=ln('M7 3 V11 M3 7 H11 M5.6 4.4 L7 2.9 L8.4 4.4 M5.6 9.6 L7 11.1 L8.4 9.6 M4.4 5.6 L2.9 7 L4.4 8.4 M9.6 5.6 L11.1 7 L9.6 8.4',1.5)+B(14,3.6,7,7,.8,'c',SW)+B(14,7.6,3,3,.3)+ln('M15.6 15.6 A4.2 4.2 0 1 0 16.2 18 M16.2 12.8 V16 H13',1.7)
CHAR={
'pose-libraries':ln('M4.6 3.6 H18 A1.6 1.6 0 0 1 19.6 5.2 V20.4 H6.2 A1.8 1.8 0 0 1 4.4 18.6 Z M4.4 18.6 A1.8 1.8 0 0 1 6.2 16.8 H19.6',1.7)+C(12,6.6,1.4)+ln('M9 9.4 H15 M12 9 V11.6 L10.2 14 M12 11.6 L13.8 14',1.5),
'weight-manager':C(12,6.4,2.4,'c',SW)+ln('M7.6 9.6 H16.4 L18.8 19.4 H5.2 Z'),
'property-transfer':B(3,3.6,7,7,1,'c',SW)+B(14,13.4,7,7,1)+ln('M13 6 H18 V10.2 M16 8.4 L18 10.4 L20 8.4 M11 18 H6 V13.8 M4 15.6 L6 13.6 L8 15.6',1.6),
'character-object':BODY,'cmotion':WALK,
'cmotion-step':'<g transform="translate(-1 6) rotate(-8 8 12)">'+E(8,8.6,2.9,4)+E(8.2,15.2,1.9,2)+'</g><g transform="translate(8 -2.6) rotate(8 8 12)">'+E(8,8.6,2.9,4)+E(7.8,15.2,1.9,2)+'</g>',
'build-character':MAN(7.4)+FLOP(12.4,11.4,1.05)+ln('M13 5 H20 M13 8 H17.4',1.5),
'joint-tool':nn(BONE(5.6,18,10,5.4))+PEN(12,9.6),
'joint-align':BONE(7,5.8,7,17.6,2)+BONE(17,5.8,17,17.6,2)+ln('M3.4 20.6 H20.6'),
'mirror-tool-rigging':nn(BONE(6.4,6,6.4,19.6,2.2))+BONE(17.6,6,17.6,19.6,2.2)+ND('M12 3 V21',1.8),
'bind':nn(BONE(7,17.2,16.8,6.6,2.2))+ln('M3 14 C4 8 8.4 3.4 14 3 M10 21 C15.6 20.4 20 16 21 10',2.2),
'weight-tool':nn(ln('M5.4 12.4 H11.8 L13.6 20 H3.6 Z')+C(8.6,9.6,2,'c',SW))+BR(1,-1.4),
'rigging-conversion-commands':ln('M3 12 C5 4.4 7.6 4 9.4 9',SW)+C(3.8,12,1.6)+arrow(4.6,18.6,10.6,18.6,2.4)+BONE(13.6,7.4,19.4,18.8,2.2,2.2),
'joint-object':BONE(6.8,6.8,18.8,18.8,3,3),
'skin':rot3(B(7.4,2.6,9.2,18.8,4.6,'c',SW),38)+rot3(BONE(12,7.4,12,17.4,1.5,1.7),38),
'cluster':ring(8.8)+dots(((9,9.4),(14.4,9),(12,14)),1.8),
'character-definition-tag':TAGO+C(12.4,11,1.6)+ln('M10 13.4 L12.4 15.4 L14.8 13.4',1.7),
'character-solver-tag':TAGO+ln('M9.8 14.6 L14.4 10 M11.4 9.8 H14.6 V13',1.8),
'falloff-object':C(12,12,8.8,'c',1.5)+C(12,12,5.4,'t')+C(12,12,2.6),
}
TRK=lambda x,y,s=2.2:ln(f'M{f(x-s)} {f(y)} H{f(x+s)} M{f(x)} {f(y-s)} V{f(y+s)}',1.7)
TRACKER={
'motion-tracker-object':cam(3,10.6,10,8.4)+TRK(5.4,5)+TRK(12.4,4.6)+TRK(19.4,6),
'object-tracker':'<g transform="translate(1.8 3.4) scale(.78)">'+L('M12 3 L20 7.5 V16.5 L12 21 L4 16.5 V7.5 Z M4 7.5 L12 12 L20 7.5 M12 12 V21','c',2.2)+'</g>'+TRK(4.4,5,2)+TRK(19.8,5,2)+TRK(20,19.6,2),
'position-constraint':ln('M12 21 C7.4 15.8 5.4 12.8 5.4 9.8 A6.6 6.6 0 0 1 18.6 9.8 C18.6 12.8 16.6 15.8 12 21 Z')+ln('M12 7 V12.6 M9.2 9.8 H14.8',1.7),
'vector-constraint':arrow(5,19,18.4,5.6,3.8)+C(5,19,2.2)+ln('M10.4 19.6 H20 M20 17.8 V21.2',1.6),
'planar-constraint':ln('M8 6 H21 L16 18 H3 Z')+dots(((8,6),(21,6),(3,18)),2.1)+ln('M12.4 14.4 V10',1.6),
'mask-constraint':FRAME+S('M8 9.4 C9.4 7.4 13 8.6 14.6 7.8 C17 7 18 10 16.8 12 C15.6 14 16 16.4 13.4 16.4 C10.6 16.4 6.6 13.6 8 9.4 Z'),
'camera-orientation-constraint':cam(3,9.4,8.6,7.4)+ln('M5 5.6 C9 2.6 15.4 3 18.6 6.6 M19.2 3 L18.8 7 L14.8 6.6')+ln('M6 20.4 H18',1.6),
'the-motion-tracker-graph':ln('M3.8 3.6 V20.2 H20.6',1.7)+ln('M6.8 7 C10 7.6 10 13 13 13.4 C15.6 13.8 17 15.6 20 16')+ln('M6.8 12.4 L10.4 15 L14 9 L19.4 7',1.5),
}
BALL=C(12,12,8.8,'c',SW)
SKETCH={
'sketch-and-toon':ln('M10.6 4.2 L3.8 8 V16 L10.6 20 L13 18.6 M3.8 8 L10.6 12 L17.4 8 L10.6 4.2 M10.6 12 V20')+'<g transform="translate(1.4 1.8)">'+PEN(12,11,.9)+'</g>',
'sketch-material':S('M3 15.6 C7 6 11 20 14.6 11 C16.4 6.6 18.6 5.4 21 5 C18.6 7 18 9.6 16.8 12.6 C13.4 21.4 8.4 11 3 15.6 Z','c',.6)+ln('M4 20.4 H20',1.5),
'art-shader':B(3,3.4,10.4,8.6,1.2,'c',SW)+C(8.2,7.7,1.8)+C(15.6,15.4,5.4,'c',SW)+C(14.2,13.8,1.5),
'cel-shader':BALL+S('M18.6 8 A7.6 7.6 0 0 1 8 18.6 C6.6 18 5.6 17 5 15.6 C11.6 16.4 16.4 11.6 15.6 5 C17 5.6 18 6.6 18.6 8 Z','t',.4)+S('M19 10.6 A7.2 7.2 0 0 1 10.6 19 C15.4 18.4 18.4 15.4 19 10.6 Z','c',.8),
'hatch-shader':BALL+ln('M19.4 9 L9 19.4 M18.6 5.6 L5.6 18.6 M20.2 13.4 L13.4 20.2',1.6),
'spots-shader':''.join(C(4.6+x*4.9,4.6+y*4.9,.8+.36*(x+y)*.92) for x in range(4) for y in range(4)),
}
G={**MANAGE,**ANIM,**CHAR,**TRACKER,**SKETCH}
GROUP={'manage':'gray','anim':'gray','character':'gray','tracker':'purple','sketch':'gray'}
TYPE={'manage':'object-manager','anim':'play-forwards-play-backwards-stop','character':'character-object','tracker':'motion-tracker-object','sketch':'cel-shader'}
COLOR={k:g for g,ks in {'red':'record-active-objects record-animated record-hierarchy autokeying','blue':'pivot character-object cmotion cmotion-step',
'orange':'joint-tool mirror-tool-rigging bind weight-tool','green':'joint-object staircases fold-my-design','purple':'skin cluster falloff-object character-definition-tag character-solver-tag',
'yellow':'motion-tracker-object object-tracker','gray':'the-motion-tracker-graph'}.items() for k in ks.split()}
