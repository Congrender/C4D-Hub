"""Sinh content/shortcuts.json. Nguồn: trang Keyboard Shortcuts của Cinema 4D 2027 (html/Shortcuts.html).
Cách ghi: "Ctrl+R" là bấm cùng lúc, "K L" là bấm lần lượt, " / " ngăn các cách khác nhau. * ở đầu tên = nên thuộc trước."""
import json, re
L = {l["id"] for l in json.load(open("content/lessons.json"))}
G = {
"Chung": """
Ctrl+Z|*Hoàn tác|Undo||std
Ctrl+Y|Làm lại|Redo||std
Ctrl+C|Chép|Copy||std
Ctrl+V|Dán|Paste||std
Shift+C|*Gọi lệnh theo tên (Commander)|Commander|L1.1
Space|*Đổi qua lại giữa công cụ đang dùng và công cụ chọn|Switch last tool and Selection
Backspace / Delete|Xóa thứ đang chọn|Delete
V|Mở vòng lệnh nhanh quanh con trỏ|Quick command selection
Ctrl+F1|Mở trang trợ giúp của thông số dưới con trỏ|Open Help
Ctrl+Tab|Phóng cửa sổ đang dùng ra toàn màn hình|Full-screen mode
Ctrl+N|Tạo cảnh mới|New Project
Ctrl+O|Mở cảnh|Open Project
Ctrl+S|*Lưu|Save Project
Ctrl+Shift+S|Lưu thành tên khác|Save Project As
Ctrl+Alt+S|Lưu thành bản đánh số kế tiếp|Save Incremental
Ctrl+Shift+O|Gộp một cảnh khác vào cảnh này|Merge Project
""",
"Khung nhìn": """
1+Drag / Alt+MMB|*Kéo khung nhìn sang ngang, lên xuống|Move camera|L1.1
2+Drag / Alt+RMB|*Tới gần, lùi xa|Dolly camera|L1.1
3+Drag / Alt+LMB|*Xoay quanh vật|Orbit camera|L1.1
O / Alt+O|*Đưa vật đang chọn vào giữa khung|Zoom to selected object|L1.1
S / Alt+S|*Đưa phần đang chọn vào giữa khung|Zoom to selected elements|L1.1
H / Alt+H|Nhìn thấy toàn bộ cảnh|Zoom to geometry
MMB|Phóng to hoặc thu nhỏ một khung nhìn|Viewport large/small
F1|Khung nhìn phối cảnh|Perspective view|L1.1
F2|Nhìn từ trên|Top view
F3|Nhìn từ bên phải|Right view
F4|Nhìn từ phía trước|Front view|L1.1
F5|Hiện cả bốn khung nhìn|All views
Ctrl+Shift+Z|Quay lại góc nhìn trước|Undo view
Ctrl+Shift+Y|Trở lại góc nhìn vừa bỏ|Redo view
N A|Hiện vật có đánh bóng|Gouraud Shading
N B|*Hiện vật kèm đường lưới|Gouraud Shading (Lines)
N H|Đổi lưới sang kiểu khung dây|Wireframe
N Q|Bật hoặc tắt hiện texture|Textures
N P|Ẩn mặt sau|Backface Culling
N R|Nhìn xuyên vật|X-Ray
Alt+D|Hiện hoặc ẩn trục của vật|Show/hide axes
""",
"Di chuyển và dựng hình": """
E|*Di chuyển|Move|L1.1
R|*Xoay|Rotate|L1.1
T|*Phóng to, thu nhỏ|Scale|L1.1
X|Khóa hoặc mở trục X|X axis
Y|Khóa hoặc mở trục Y|Y axis
Z|Khóa hoặc mở trục Z|Z axis
W|Đổi giữa trục của vật và trục của thế giới|Change coordinate system
7+Drag|Dời vật cha mà không kéo theo con|Move parent
C|*Chuyển đối tượng tham số thành lưới|Make editable|L1.4
Enter|Đổi qua lại giữa chế độ vật và chế độ sửa lưới|Switch modeling mode|L1.4
D / M T|*Đùn mặt ra|Extrude|L1.4
I / M W|*Thu mặt vào trong|Extrude Inner|L1.4
M S|*Vát, bo cạnh|Bevel|L1.4
K L / M L|*Thêm vòng cạnh|Loop/Path Cut|L1.4
K K / M K|Cắt tự do theo đường vẽ|Line Cut
K J / M J|Cắt bằng một mặt phẳng|Plane Cut
M E|Vẽ và sửa mặt bằng Polygon Pen|Polygon Pen|L1.4
M B / B|Nối hai mép với nhau|Bridge
M D|Vá lỗ hở|Close Polygon Hole
M N / Ctrl+Backspace|Bỏ cạnh hoặc điểm mà giữ mặt|Dissolve
M O|Trượt cạnh dọc bề mặt|Slide
M Q|Gộp nhiều điểm thành một|Merge (Weld)
M R / .|Chỉnh trọng số cho Subdivision Surface|SDS weighting|L1.4
U O|Dọn điểm trùng nhau|Optimize
U D|Tách rời phần đang chọn|Disconnect
U R|Lật ngược hướng mặt|Reverse Normals
U A|Chỉnh mọi mặt về cùng hướng|Align Normals
U S|Chia nhỏ lưới|Subdivide
Shift+S|Bật hoặc tắt bắt dính|Snapping on/off
Shift+Q|Bật hoặc tắt nhảy theo nấc|Quantize on/off
Q|*Tắt, bật generator cha để xem lưới gốc|Toggle parent generator|L1.4
""",
"Chọn": """
9|*Cọ chọn|Live Selection
0|Chọn theo khung chữ nhật|Rectangle Selection
8|Chọn theo nét vẽ tự do|Freehand Selection
Ctrl+A|Chọn tất cả|Select all
Ctrl+Shift+A|Bỏ chọn tất cả|Deselect all
U L|*Chọn cả vòng cạnh|Loop Selection|L1.10
U B|Chọn dải cạnh song song|Ring Selection
U M|Chọn cạnh theo đường đi|Path Selection|L1.10
U F|Đổ đầy vùng đã khoanh|Fill Selection
U Q|Chọn đường viền của vùng|Outline Selection
U N|Chọn các mặt liền nhau tới chỗ gãy góc|Phong Break Selection
U W|Chọn cả mảng nối liền|Select Connected
U I|Đảo vùng chọn|Invert Selection
U Y|Nới vùng chọn ra|Grow Selection
U K|Thu vùng chọn lại|Shrink Selection
U X|Đổi vùng chọn giữa điểm, cạnh, mặt|Convert Selection
""",
"Chuyển động": """
F9|*Ghi khóa cho vật đang chọn|Record active objects|L1.8
Ctrl+F9|Bật hoặc tắt Autokeying|Autokeying|L1.8
F8|*Phát hoặc dừng|Play forward/Stop|L1.8
F6|Phát lùi hoặc dừng|Play backwards/Stop
F7|Dừng|Stop
Shift+F|Về khung đầu|Go to start
Shift+G|Tới khung cuối|Go to end
F|Lùi một khung|Previous frame
G|Tới một khung|Next frame
Ctrl+F|Về khóa trước|Previous key
Ctrl+G|Tới khóa sau|Next key
J+Drag|Kéo thời gian ngay trong khung nhìn|Change animation time
""",
"Timeline": """
Shift+F3|*Mở Timeline|Timeline|L1.8
Tab|*Đổi giữa Dope Sheet và F-Curve|Switch Dope Sheet/F-Curve|L1.8
S|Nhìn vừa các khóa đang chọn|Show selected
H|Nhìn vừa mọi khóa|Show all
O|Nhảy tới khung hiện tại|Go to current frame
Alt+L / T 6|*Đổi khóa sang Linear|Linear|L4.1
Alt+T / T 7|Đổi khóa sang Step|Step|L1.8
Alt+S / T 8|Đổi khóa sang Soft|Soft
Alt+I / T I|Chậm dần khi vào khóa|Ease In|L1.8
Alt+O / T O|Nhanh dần khi rời khóa|Ease Out|L1.8
Alt+E / T 9|Chậm cả vào lẫn ra|Ease Ease|L1.8
A / T 1|Để phần mềm tự chỉnh tay nắm|Auto tangents
B / T 2|Bẻ tay nắm hai bên riêng nhau|Break tangents
0 / T 3|Đặt tay nắm nằm ngang|Zero angle
C / T 5|Chặn đường cong vọt lố|Clamp|L1.8
""",
"Object Manager và node": """
Alt+G|*Gom vào một Null|Group objects|L1.2
Shift+G|Bỏ nhóm|Ungroup objects
Alt+Create|*Tạo đối tượng mới làm cha|Create as parent|L1.2
Shift+Create|*Tạo đối tượng mới làm con|Create as child|L1.2
Ctrl+Drag|Kéo ra một bản sao|Duplicate by dragging|L1.2
MMB|Chọn vật cùng toàn bộ con|Select with children
S|Cuộn tới vật đang chọn|Scroll to first active
Ctrl+F|Mở ô tìm vật|Show search bar
Ctrl+I|Xem số mặt và bộ nhớ của cảnh|Scene information
C|Gọi node theo tên, trong Node Editor|Node Commander|L3.4
Shift+L|Xếp gọn mọi node, trong Node Editor|Arrange all nodes
L|Xếp gọn các node đang chọn|Arrange selected nodes
""",
"Render và cửa sổ": """
Ctrl+R|Render ngay trong khung nhìn|Render View
Shift+R|*Render ra Picture Viewer|Render to Picture Viewer
Alt+R|Vùng xem thử render kéo được|Interactive render region
Alt+B|Làm bản xem thử chuyển động|Create preview
Shift+F1|Object Manager|Object Manager
Shift+F2|Material Manager|Material Manager
Shift+Alt+F2|Node Editor|Node Editor|L3.4
Shift+F4|Layer Manager|Layer Manager
Shift+F5|Attribute Manager|Attribute Manager
Shift+F6|Picture Viewer|Picture Viewer
Shift+F7|Coordinates Manager|Coordinates Manager
Shift+F12|Bảng tra và đổi phím tắt (Command Manager)|Command Manager
""",
}
out = []; n = {}
for g, t in G.items():
    for r in t.strip().split("\n"):
        k, vi, en, *x = r.split("|"); x += ["", ""]
        if x[0]: assert x[0] in L, r
        must = vi.startswith("*"); s = re.sub(r"[^a-z0-9]+", "-", f"{g[:3]}-{en}".lower().encode("ascii", "ignore").decode()).strip("-")
        o = dict(id=f"{list(G).index(g)}-{s}", g=g, k=k, vi=vi.lstrip("*"), en=en)
        if must: o["must"] = 1
        if x[0]: o["l"] = x[0]
        if x[1]: o["std"] = 1
        out.append(o)
assert len({o["id"] for o in out}) == len(out), "trùng id"
json.dump(out, open("content/shortcuts.json", "w"), ensure_ascii=False, indent=1)
print(len(out), "phím,", sum("must" in o for o in out), "nên thuộc trước")
